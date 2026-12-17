/* ==========================================================================
 * Satvik Editorial Plan PDF Exporter (Phase 6a)
 * --------------------------------------------------------------------------
 * Exports a clean, botanical-styled PDF containing:
 *   1. Profile & Daily Targets Header (Name, Email, Plan Dates, Calorie/Protein/CAD Budget)
 *   2. 14-Day Meal Plan (Week 1 & Week 2)
 *   3. 14-Day Recommended Workout Routine
 *   4. Categorized CAD Grocery List with Checkboxes
 *
 * Uses jsPDF + jspdf-autotable (cached via Service Worker CDN) with an
 * automatic styled print-sheet fallback if the user is offline before
 * the CDN scripts have been cached.
 * ========================================================================== */
(function () {
  'use strict';

  const BOTANICAL = [46, 90, 68];      // #2E5A44
  const CHARCOAL = [28, 25, 23];       // #1C1917
  const MUTED = [87, 83, 78];          // #57534E
  const ALABASTER = [250, 249, 246];   // #FAF9F6
  const BORDER = [231, 229, 228];      // #E7E5E4
  const AMBER = [217, 119, 6];         // #D97706

  function formatDatePretty(iso) {
    if (!iso || typeof iso !== 'string') return '';
    const parts = iso.split('-').map(Number);
    if (parts.length !== 3) return iso;
    const d = new Date(parts[0], parts[1] - 1, parts[2]);
    return d.toLocaleDateString('en-CA', { weekday: 'short', month: 'short', day: 'numeric' });
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function buildPrintFallbackHTML(payload) {
    const {
      profileName,
      profileEmail,
      dateRangeLabel,
      targets,
      mealRows,
      workoutRows,
      grocerySections,
      grocerySummary,
      options
    } = payload;

    let html = `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><title>Satvik Plan — ${escapeHtml(profileName)}</title>
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: #1C1917; background: #fff; margin: 24px; font-size: 12px; line-height: 1.45; }
        h1 { font-family: Georgia, serif; color: #2E5A44; margin: 0 0 4px; font-size: 24px; }
        h2 { font-family: Georgia, serif; color: #2E5A44; margin: 22px 0 8px; font-size: 16px; border-bottom: 1.5px solid #2E5A44; padding-bottom: 4px; page-break-after: avoid; }
        .meta { color: #57534E; font-size: 11px; margin-bottom: 12px; }
        .kpi-row { display: flex; gap: 12px; flex-wrap: wrap; background: #FAF9F6; border: 1px solid #E7E5E4; border-radius: 10px; padding: 10px 14px; margin-bottom: 16px; }
        .kpi { min-width: 110px; }
        .kpi span { display: block; font-size: 10px; text-transform: uppercase; color: #57534E; }
        .kpi strong { font-size: 14px; color: #1C1917; }
        table { width: 100%; border-collapse: collapse; margin-bottom: 14px; }
        th { background: #2E5A44; color: #fff; text-align: left; padding: 6px 8px; font-size: 11px; }
        td { border-bottom: 1px solid #E7E5E4; padding: 6px 8px; vertical-align: top; }
        tr:nth-child(even) td { background: #FAF9F6; }
        .section-break { page-break-before: always; }
        @media print { body { margin: 10mm; } .no-print { display: none; } }
      </style></head><body>
      <div class="no-print" style="margin-bottom:14px;padding:10px 14px;background:#ecfdf5;border:1px solid #a7f3d0;border-radius:8px;font-size:12px;">
        <strong>Print / Save as PDF:</strong> Use your browser's Print dialog and select <em>Save as PDF</em>.
        <button onclick="window.print()" style="margin-left:10px;padding:4px 12px;background:#2E5A44;color:#fff;border:none;border-radius:99px;cursor:pointer;">Print / Save PDF</button>
      </div>
      <h1>Satvik Personalized Plan</h1>
      <div class="meta">${escapeHtml(profileName)}${profileEmail ? ' · ' + escapeHtml(profileEmail) : ''} · ${escapeHtml(dateRangeLabel)}</div>
      <div class="kpi-row">
        <div class="kpi"><span>Calorie Ceiling</span><strong>${escapeHtml(targets.calorieGoal)} kcal/day</strong></div>
        <div class="kpi"><span>Protein Target</span><strong>${escapeHtml(targets.proteinGoal)} g/day</strong></div>
        <div class="kpi"><span>Baseline Burn</span><strong>${escapeHtml(targets.baselineBurn)} kcal/day</strong></div>
        ${targets.dailyBudget ? `<div class="kpi"><span>Daily Food Budget</span><strong>$${escapeHtml(targets.dailyBudget)} CAD</strong></div>` : ''}
      </div>`;

    if (options.includeMeals && mealRows.length) {
      html += `<h2>Meal Plan (${escapeHtml(options.weekLabel)})</h2>
        <table><thead><tr><th>Day</th><th>Planned Meals</th><th>Calories</th><th>Protein</th><th>Est. CAD</th></tr></thead><tbody>`;
      mealRows.forEach((r) => {
        html += `<tr><td><strong>${escapeHtml(r.dayLabel)}</strong></td><td>${escapeHtml(r.mealsText).replace(/\n/g, '<br>')}</td><td>${escapeHtml(r.kcal)}</td><td>${escapeHtml(r.protein)}</td><td>${escapeHtml(r.cost)}</td></tr>`;
      });
      html += `</tbody></table>`;
    }

    if (options.includeWorkouts && workoutRows.length) {
      html += `<h2 class="${options.includeMeals ? 'section-break' : ''}">Recommended Workout Routine (${escapeHtml(options.weekLabel)})</h2>
        <table><thead><tr><th>Day</th><th>Focus</th><th>Workout Details</th><th>Est. Burn</th></tr></thead><tbody>`;
      workoutRows.forEach((r) => {
        html += `<tr><td><strong>${escapeHtml(r.dayLabel)}</strong></td><td>${escapeHtml(r.focus)}</td><td>${escapeHtml(r.details)}</td><td>${escapeHtml(r.burn)}</td></tr>`;
      });
      html += `</tbody></table>`;
    }

    if (options.includeGroceries && grocerySections.length) {
      html += `<h2 class="${(options.includeMeals || options.includeWorkouts) ? 'section-break' : ''}">CAD Grocery List — ${escapeHtml(grocerySummary.heading)}</h2>
        <div class="meta">${escapeHtml(grocerySummary.metaText)}</div>
        <table><thead><tr><th>Category</th><th>Item</th><th>Quantity</th><th>Status</th><th>Est. CAD</th></tr></thead><tbody>`;
      grocerySections.forEach((row) => {
        html += `<tr><td>${escapeHtml(row.category)}</td><td>[ ] ${escapeHtml(row.name)}</td><td>${escapeHtml(row.qty)}</td><td>${escapeHtml(row.status)}</td><td>${escapeHtml(row.cost)}</td></tr>`;
      });
      html += `</tbody></table>`;
    }

    html += `</body></html>`;
    return html;
  }

  function addFooters(doc, profileName) {
    const pageCount = doc.internal.getNumberOfPages();
    const pageW = doc.internal.pageSize.getWidth();
    const pageH = doc.internal.pageSize.getHeight();
    for (let i = 1; i <= pageCount; i += 1) {
      doc.setPage(i);
      doc.setDrawColor(...BORDER);
      doc.setLineWidth(0.25);
      doc.line(14, pageH - 12, pageW - 14, pageH - 12);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(...MUTED);
      doc.text(`Satvik Personalized Plan · ${profileName}`, 14, pageH - 7.5);
      doc.text(`Page ${i} of ${pageCount}`, pageW - 14, pageH - 7.5, { align: 'right' });
    }
  }

  const SatvikPDF = {
    isLibraryReady() {
      return Boolean(window.jspdf && typeof window.jspdf.jsPDF === 'function');
    },

    exportPlanPDF(payload) {
      const {
        profileName = 'Satvik Member',
        profileEmail = '',
        dateRangeLabel = '',
        targets = {},
        mealRows = [],
        workoutRows = [],
        grocerySections = [],
        grocerySummary = {},
        options = { includeMeals: true, includeWorkouts: true, includeGroceries: true, weekLabel: '2-Week Plan' },
        fileName = `Satvik-Plan-${new Date().toISOString().slice(0, 10)}.pdf`
      } = payload || {};

      // Graceful offline fallback if jsPDF CDN was not yet cached
      if (!this.isLibraryReady()) {
        const html = buildPrintFallbackHTML(payload);
        const w = window.open('', '_blank', 'width=920,height=740');
        if (w) {
          w.document.open();
          w.document.write(html);
          w.document.close();
          setTimeout(() => { try { w.print(); } catch (e) {} }, 350);
          return { mode: 'print-fallback' };
        }
        return { mode: 'blocked', error: 'Popup blocked while opening print view.' };
      }

      const { jsPDF } = window.jspdf;
      const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
      const pageW = doc.internal.pageSize.getWidth();

      // Top Editorial Header Band
      doc.setFillColor(...BOTANICAL);
      doc.rect(0, 0, pageW, 28, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFont('times', 'bold');
      doc.setFontSize(22);
      doc.text('Satvik', 14, 13);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9.5);
      doc.text('Personalized Vegetarian Meal, Workout & Grocery Plan', 14, 19.5);

      const rightMeta = profileEmail ? `${profileName} · ${profileEmail}` : profileName;
      doc.setFontSize(9);
      doc.text(rightMeta, pageW - 14, 12.5, { align: 'right' });
      doc.text(dateRangeLabel || `Generated ${new Date().toLocaleDateString('en-CA')}`, pageW - 14, 18.5, { align: 'right' });

      // Targets Strip
      let cursorY = 34;
      doc.setFillColor(...ALABASTER);
      doc.setDrawColor(...BORDER);
      doc.roundedRect(14, cursorY, pageW - 28, 16, 2.5, 2.5, 'FD');

      const kpis = [
        { label: 'CALORIE CEILING', value: `${targets.calorieGoal || '—'} kcal/day` },
        { label: 'PROTEIN TARGET', value: `${targets.proteinGoal || '—'} g/day` },
        { label: 'BASELINE BURN', value: `${targets.baselineBurn || '—'} kcal/day` },
        { label: 'DAILY BUDGET', value: targets.dailyBudget ? `$${targets.dailyBudget} CAD` : 'Flexible CAD' }
      ];
      const colW = (pageW - 28) / kpis.length;
      kpis.forEach((k, idx) => {
        const x = 18 + idx * colW;
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(7);
        doc.setTextColor(...MUTED);
        doc.text(k.label, x, cursorY + 5.5);
        doc.setFontSize(10.5);
        doc.setTextColor(...CHARCOAL);
        doc.text(String(k.value), x, cursorY + 11.8);
      });

      cursorY += 23;
      const hasAutoTable = typeof doc.autoTable === 'function';

      const drawSectionTitle = (title, subtitle) => {
        if (cursorY > 250) {
          doc.addPage();
          cursorY = 18;
        }
        doc.setFont('times', 'bold');
        doc.setFontSize(14);
        doc.setTextColor(...BOTANICAL);
        doc.text(title, 14, cursorY);
        if (subtitle) {
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(8.5);
          doc.setTextColor(...MUTED);
          doc.text(subtitle, 14, cursorY + 4.8);
          cursorY += 8.5;
        } else {
          cursorY += 4.5;
        }
      };

      // Section 1: Meal Plan
      if (options.includeMeals && mealRows.length) {
        drawSectionTitle(
          `Meal Plan (${options.weekLabel || '2-Week Schedule'})`,
          'Daily lacto-ovo vegetarian schedule matched to your calorie ceiling, protein goal, and CAD budget.'
        );
        if (hasAutoTable) {
          doc.autoTable({
            startY: cursorY,
            margin: { left: 14, right: 14, bottom: 18 },
            head: [['Day', 'Planned Meals', 'Kcal', 'Protein', 'CAD']],
            body: mealRows.map((r) => [r.dayLabel, r.mealsText, r.kcal, r.protein, r.cost]),
            theme: 'grid',
            styles: { font: 'helvetica', fontSize: 8, cellPadding: 2.4, textColor: CHARCOAL, lineColor: BORDER, valign: 'top' },
            headStyles: { fillColor: BOTANICAL, textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 8.5 },
            alternateRowStyles: { fillColor: ALABASTER },
            columnStyles: {
              0: { cellWidth: 27, fontStyle: 'bold' },
              1: { cellWidth: 'auto' },
              2: { cellWidth: 18, halign: 'right' },
              3: { cellWidth: 16, halign: 'right' },
              4: { cellWidth: 18, halign: 'right' }
            }
          });
          cursorY = doc.lastAutoTable.finalY + 10;
        }
      }

      // Section 2: Workout Routine
      if (options.includeWorkouts && workoutRows.length) {
        if (options.includeMeals && cursorY > 180) {
          doc.addPage();
          cursorY = 18;
        }
        drawSectionTitle(
          `Recommended Workout Routine (${options.weekLabel || '2-Week Schedule'})`,
          'Balanced movement split calibrated to your body weight and sustainable deficit pace.'
        );
        if (hasAutoTable) {
          doc.autoTable({
            startY: cursorY,
            margin: { left: 14, right: 14, bottom: 18 },
            head: [['Day', 'Focus', 'Prescribed Exercises', 'Est. Burn']],
            body: workoutRows.map((r) => [r.dayLabel, r.focus, r.details, r.burn]),
            theme: 'grid',
            styles: { font: 'helvetica', fontSize: 8.2, cellPadding: 2.5, textColor: CHARCOAL, lineColor: BORDER, valign: 'top' },
            headStyles: { fillColor: AMBER, textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 8.5 },
            alternateRowStyles: { fillColor: ALABASTER },
            columnStyles: {
              0: { cellWidth: 27, fontStyle: 'bold' },
              1: { cellWidth: 34, fontStyle: 'bold' },
              2: { cellWidth: 'auto' },
              3: { cellWidth: 22, halign: 'right' }
            }
          });
          cursorY = doc.lastAutoTable.finalY + 10;
        }
      }

      // Section 3: CAD Grocery List
      if (options.includeGroceries && grocerySections.length) {
        if ((options.includeMeals || options.includeWorkouts) && cursorY > 175) {
          doc.addPage();
          cursorY = 18;
        }
        drawSectionTitle(
          `CAD Grocery List — ${grocerySummary.heading || 'Weekly List'}`,
          grocerySummary.metaText || 'Check off items as you shop.'
        );
        if (hasAutoTable) {
          doc.autoTable({
            startY: cursorY,
            margin: { left: 14, right: 14, bottom: 18 },
            head: [['Category', 'Item', 'Quantity', 'Status', 'Est. CAD']],
            body: grocerySections.map((r) => [r.category, `[ ] ${r.name}`, r.qty, r.status, r.cost]),
            theme: 'grid',
            styles: { font: 'helvetica', fontSize: 8.2, cellPadding: 2.3, textColor: CHARCOAL, lineColor: BORDER },
            headStyles: { fillColor: CHARCOAL, textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 8.5 },
            alternateRowStyles: { fillColor: ALABASTER },
            columnStyles: {
              0: { cellWidth: 32, fontStyle: 'bold' },
              1: { cellWidth: 'auto' },
              2: { cellWidth: 24, halign: 'right' },
              3: { cellWidth: 22 },
              4: { cellWidth: 20, halign: 'right' }
            }
          });
          cursorY = doc.lastAutoTable.finalY + 8;
        }
      }

      addFooters(doc, profileName);
      doc.save(fileName);
      return { mode: 'jspdf', fileName };
    },

    formatDatePretty
  };

  window.SatvikPDF = SatvikPDF;
})();

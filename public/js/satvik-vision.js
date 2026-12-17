/* ==========================================================================
 * Satvik Vision — Phase 7a Photo Meal Recognition & Disambiguation Engine
 * --------------------------------------------------------------------------
 * - Client-side canvas image downscaling (<=1024px JPEG, ~80–150 KB)
 * - Structured JSON dish & thali disambiguation (3–5 ranked candidates)
 * - Indian, Pure Vegetarian, Eggetarian & Vegan culinary context
 * - Canonical-first matching against Satvik BASE_FOODS & household library
 * - Clean ephemeral snapshot generation for ingredients not in database
 * - Primary backend: Firebase AI Logic (Spark Free Tier); fallback: local BYOK
 * ========================================================================== */
(function (root) {
  'use strict';

  const DEFAULT_MODEL = 'gemini-3.5-flash-lite';
  const BYOK_STORAGE_KEY = 'satvik_gemini_api_key';
  const VALID_CATEGORIES = [
    'Legumes & Dal',
    'Dairy & Paneer',
    'Eggs & Plant Protein',
    'Grains & Rotis',
    'Vegetables & Greens',
    'Nuts & Seeds',
    'Fruits',
    'Oils & Fats',
    'Beverages & Extras',
    'Supplements'
  ];

  const DIET_LABELS = {
    pure_lacto: 'Pure Vegetarian (Lacto-Vegetarian: dairy allowed, NO eggs, NO meat/fish)',
    lacto_ovo: 'Eggetarian / Lacto-Ovo Vegetarian (dairy and eggs allowed, NO meat/fish)',
    vegan: 'Vegan (100% Plant-Based: NO dairy, NO ghee, NO paneer, NO eggs, NO honey, NO meat/fish)'
  };

  function getSavedLocalApiKey() {
    try {
      return String(window.localStorage.getItem(BYOK_STORAGE_KEY) || '').trim();
    } catch (e) {
      return '';
    }
  }

  function setSavedLocalApiKey(key) {
    try {
      const clean = String(key || '').trim();
      if (clean) window.localStorage.setItem(BYOK_STORAGE_KEY, clean);
      else window.localStorage.removeItem(BYOK_STORAGE_KEY);
      return clean;
    } catch (e) {
      return '';
    }
  }

  function normalizeText(str) {
    return String(str || '')
      .toLowerCase()
      .replace(/\([^)]*\)/g, ' ')
      .replace(/[^a-z0-9\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function tokenize(str) {
    const stop = new Set(['cooked', 'raw', 'plain', 'fresh', 'boiled', 'steamed', 'indian', 'home', 'style', 'regular', 'medium', 'small', 'large', 'with', 'and', 'the', 'for', 'in', 'of']);
    return normalizeText(str)
      .split(' ')
      .filter((t) => t.length >= 2 && !stop.has(t));
  }

  function clampNum(val, min, max, fallback) {
    const n = Number(val);
    if (!Number.isFinite(n)) return fallback;
    return Math.min(max, Math.max(min, n));
  }

  function roundSmart(val, decimals) {
    const p = Math.pow(10, decimals);
    return Math.round(val * p) / p;
  }

  function sanitizeCategory(raw) {
    const clean = String(raw || '').trim();
    if (VALID_CATEGORIES.includes(clean)) return clean;
    const lc = clean.toLowerCase();
    if (lc.includes('dal') || lc.includes('legume') || lc.includes('bean') || lc.includes('lentil')) return 'Legumes & Dal';
    if (lc.includes('dairy') || lc.includes('paneer') || lc.includes('milk') || lc.includes('curd') || lc.includes('yogurt') || lc.includes('cheese')) return 'Dairy & Paneer';
    if (lc.includes('egg') || lc.includes('tofu') || lc.includes('soy') || lc.includes('protein')) return 'Eggs & Plant Protein';
    if (lc.includes('grain') || lc.includes('roti') || lc.includes('rice') || lc.includes('bread') || lc.includes('oat') || lc.includes('millet')) return 'Grains & Rotis';
    if (lc.includes('veg') || lc.includes('green') || lc.includes('salad') || lc.includes('sabzi')) return 'Vegetables & Greens';
    if (lc.includes('nut') || lc.includes('seed')) return 'Nuts & Seeds';
    if (lc.includes('fruit')) return 'Fruits';
    if (lc.includes('oil') || lc.includes('fat') || lc.includes('ghee') || lc.includes('butter')) return 'Oils & Fats';
    if (lc.includes('supp')) return 'Supplements';
    return 'Beverages & Extras';
  }

  /**
   * Downscale and JPEG-compress a File/Blob in-memory so mobile uploads stay ~80-150 KB.
   */
  async function compressImageFile(file, opts) {
    const options = opts || {};
    const maxDim = clampNum(options.maxDim, 256, 2048, 1024);
    const quality = clampNum(options.quality, 0.4, 0.95, 0.80);

    if (!file) throw new Error('No image file selected.');

    let bitmap = null;
    let imgEl = null;
    let objectUrl = null;

    try {
      if (typeof createImageBitmap === 'function') {
        try {
          bitmap = await createImageBitmap(file);
        } catch (e) {
          bitmap = null;
        }
      }

      let srcW = 0;
      let srcH = 0;
      if (bitmap) {
        srcW = bitmap.width;
        srcH = bitmap.height;
      } else {
        objectUrl = URL.createObjectURL(file);
        imgEl = await new Promise((resolve, reject) => {
          const img = new Image();
          img.onload = () => resolve(img);
          img.onerror = () => reject(new Error('Could not decode this image file.'));
          img.src = objectUrl;
        });
        srcW = imgEl.naturalWidth || imgEl.width;
        srcH = imgEl.naturalHeight || imgEl.height;
      }

      if (!srcW || !srcH) throw new Error('Image dimensions could not be read.');

      const scale = Math.min(1, maxDim / Math.max(srcW, srcH));
      const dstW = Math.max(1, Math.round(srcW * scale));
      const dstH = Math.max(1, Math.round(srcH * scale));

      const canvas = document.createElement('canvas');
      canvas.width = dstW;
      canvas.height = dstH;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, dstW, dstH);
      ctx.drawImage(bitmap || imgEl, 0, 0, dstW, dstH);

      const dataUrl = canvas.toDataURL('image/jpeg', quality);
      const base64 = dataUrl.split(',')[1] || '';
      const byteSize = Math.round((base64.length * 3) / 4);

      return {
        base64,
        mimeType: 'image/jpeg',
        previewUrl: dataUrl,
        width: dstW,
        height: dstH,
        byteSize
      };
    } finally {
      if (bitmap && typeof bitmap.close === 'function') {
        try { bitmap.close(); } catch (e) {}
      }
      if (objectUrl) {
        try { URL.revokeObjectURL(objectUrl); } catch (e) {}
      }
    }
  }

  /**
   * Build a compact, token-efficient catalog of Satvik's local foods for Gemini.
   */
  function buildCatalogContext(foods) {
    if (!Array.isArray(foods) || !foods.length) return '';
    return foods
      .slice(0, 180)
      .map((f) => {
        const unit = f.unit || 'g';
        const gpu = Number(f.gramsPerUnit) || 1;
        return `${f.id}|${f.name}|${unit}|${gpu}g`;
      })
      .join('\n');
  }

  /**
   * Standard JSON Schema (OpenAPI 3.0 subset) accepted by both Firebase AI Logic
   * and the Gemini Developer REST API.
   */
  function getResponseSchema() {
    return {
      type: 'OBJECT',
      properties: {
        isAmbiguous: {
          type: 'BOOLEAN',
          description: 'True when the photo could plausibly be multiple distinct dishes or drinks (e.g., brown liquid = chai vs coffee vs Bournvita; yellow bowl = toor dal vs sambar vs kadhi).'
        },
        ambiguityReason: {
          type: 'STRING',
          description: 'Short, friendly 1-sentence note explaining why multiple options are shown or what is visible.'
        },
        isMultiItemPlate: {
          type: 'BOOLEAN',
          description: 'True if the photo contains a thali, platter, or multiple distinct items eaten together.'
        },
        candidates: {
          type: 'ARRAY',
          description: '3 to 5 ranked plausible interpretations of the meal or beverage in the photo, ordered from most likely to least likely.',
          items: {
            type: 'OBJECT',
            properties: {
              id: { type: 'STRING' },
              dishName: { type: 'STRING', description: 'Clear human-friendly meal name (e.g. Masala Chai, Bournvita Milk, North Indian Dal Roti Thali).' },
              confidencePct: { type: 'NUMBER', description: 'Estimated likelihood 5 to 99.' },
              dietTag: { type: 'STRING', description: 'One of: Vegan, Pure Veg, Eggetarian.' },
              visualCue: { type: 'STRING', description: 'Short distinguishing clue (max 14 words) helping the user pick the right option.' },
              servingSummary: { type: 'STRING', description: 'Estimated total portion visible (e.g. 1 medium mug ~200ml, or 2 phulkas + 1 katori dal).' },
              ingredients: {
                type: 'ARRAY',
                items: {
                  type: 'OBJECT',
                  properties: {
                    matchedFoodId: { type: 'STRING', description: 'Exact id from the provided SATVIK CATALOG if a good match exists, otherwise empty string.' },
                    name: { type: 'STRING', description: 'Ingredient name (clean, concise).' },
                    category: { type: 'STRING', description: 'One of Satvik categories: Legumes & Dal, Dairy & Paneer, Eggs & Plant Protein, Grains & Rotis, Vegetables & Greens, Nuts & Seeds, Fruits, Oils & Fats, Beverages & Extras, Supplements.' },
                    unit: { type: 'STRING', description: 'Practical unit: g, ml, pcs, katori, cup, tbsp, tsp, L.' },
                    qty: { type: 'NUMBER', description: 'Estimated quantity in the specified unit.' },
                    gramsPerUnit: { type: 'NUMBER', description: 'Grams (or ml) per 1 unit (e.g., 1 for g/ml, 35 for roti pcs, 150 for katori, 1000 for L).' },
                    kcalPer100g: { type: 'NUMBER' },
                    proteinPer100g: { type: 'NUMBER' },
                    fiberPer100g: { type: 'NUMBER' },
                    ironPer100g: { type: 'NUMBER' },
                    calciumPer100g: { type: 'NUMBER' },
                    b12Per100g: { type: 'NUMBER' }
                  },
                  required: ['name', 'unit', 'qty', 'gramsPerUnit', 'kcalPer100g', 'proteinPer100g']
                }
              }
            },
            required: ['dishName', 'confidencePct', 'dietTag', 'visualCue', 'servingSummary', 'ingredients']
          }
        }
      },
      required: ['isAmbiguous', 'ambiguityReason', 'isMultiItemPlate', 'candidates']
    };
  }

  function buildPrompt({ slotLabel, dietType, userHint, existingFoods, forcedDishName }) {
    const dietDesc = DIET_LABELS[dietType] || DIET_LABELS.lacto_ovo;
    const catalogText = buildCatalogContext(existingFoods);

    const lines = [
      'You are Satvik Vision, a nutritionist specialized in Indian, South Asian, vegetarian, vegan, and eggetarian home cooking and beverages.',
      `User dietary profile: ${dietDesc}.`,
      `Meal slot context: ${slotLabel || 'Meal'}.`,
      'Analyze the attached food/drink photo and return JSON matching the schema.',
      '',
      'CRITICAL RULES:',
      '1. Always handle visual ambiguity thoughtfully. For example, an opaque brown beverage in a mug could be Masala Chai, Filter/Instant Coffee with Milk, Bournvita / Horlicks / Chocolate Malt Milk, or Black Tea; a yellow bowl could be Toor Dal, Yellow Moong Dal, Sambar, or Kadhi; a savoury pancake could be Besan Chilla, Moong Dal Chilla, or Uttapam.',
      '2. Return 3 to 5 ranked candidates (ordered highest confidence first). Even when confident, include 2-3 plausible alternatives unless the user explicitly forced the exact dish name.',
      '3. Respect the user dietary profile when ranking candidates (e.g., for Vegan prefer plant milk/tofu/oil over dairy/paneer/ghee/egg; for Pure Vegetarian never include eggs).',
      '4. If the photo shows a multi-item plate or thali (e.g., rotis + dal + sabzi + curd + salad), set isMultiItemPlate=true and include ALL visible plate items in each candidate\'s ingredients list (with distinct plausible interpretations of any ambiguous bowls across candidates).',
      '5. For every ingredient, prefer matching an exact id from SATVIK CATALOG below (set matchedFoodId to that exact id) whenever it is a strong match. If not in the catalog, set matchedFoodId to "" and provide realistic per-100g nutrition values (IFCT 2017 / USDA calibrated).',
      '6. Account for typical home-cooked hidden cooking oil/ghee/sugar modestly when appropriate (e.g., 1 tsp oil/ghee or 1 tsp sugar in chai/Bournvita unless user hint says no sugar/oil).'
    ];

    if (userHint && String(userHint).trim()) {
      lines.push(`\nUSER HINT: "${String(userHint).trim()}" — incorporate this hint directly into your dish rankings and ingredients.`);
    }

    if (forcedDishName && String(forcedDishName).trim()) {
      lines.push(`\nUSER CORRECTION (AUTHORITATIVE): The user confirmed this photo is actually "${String(forcedDishName).trim()}". Make candidate #1 this exact dish (with 95% confidence), estimate realistic portion sizes visually from the photo, and include 1-2 helpful preparation variations (e.g. lighter oil / with sugar vs unsweetened) as candidates #2-#3.`);
    }

    if (catalogText) {
      lines.push('\nSATVIK CATALOG (format: id|name|unit|gramsPerUnit):');
      lines.push(catalogText);
    }

    return lines.join('\n');
  }

  /**
   * Robustly parse & sanitize raw JSON from Gemini into normalized candidate objects.
   */
  function normalizeVisionPayload(raw) {
    let parsed = raw;
    if (typeof raw === 'string') {
      const cleaned = raw.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/```$/i, '').trim();
      parsed = JSON.parse(cleaned);
    }
    if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.candidates) || !parsed.candidates.length) {
      throw new Error('AI returned no recognizable meal candidates. Try a clearer photo or add a short hint.');
    }

    const candidates = parsed.candidates
      .slice(0, 5)
      .map((c, idx) => {
        const dishName = String(c.dishName || c.name || `Option ${idx + 1}`).trim();
        const confidencePct = Math.round(clampNum(c.confidencePct, 5, 99, Math.max(15, 75 - idx * 20)));
        const dietTag = String(c.dietTag || 'Pure Veg').trim();
        const visualCue = String(c.visualCue || '').trim();
        const servingSummary = String(c.servingSummary || '').trim();
        const rawIngs = Array.isArray(c.ingredients) ? c.ingredients : [];

        const ingredients = rawIngs
          .filter((ing) => ing && String(ing.name || '').trim())
          .map((ing) => {
            const unit = String(ing.unit || 'g').trim().slice(0, 16) || 'g';
            const gramsPerUnit = clampNum(ing.gramsPerUnit, 0.1, 2000, unit.toLowerCase() === 'l' ? 1000 : 1);
            const qty = clampNum(ing.qty, 0.05, 5000, 1);
            return {
              matchedFoodId: String(ing.matchedFoodId || '').trim(),
              name: String(ing.name || '').trim(),
              category: sanitizeCategory(ing.category),
              unit,
              qty: roundSmart(qty, 2),
              gramsPerUnit: roundSmart(gramsPerUnit, 2),
              kcalPer100g: roundSmart(clampNum(ing.kcalPer100g, 0, 950, 100), 1),
              proteinPer100g: roundSmart(clampNum(ing.proteinPer100g, 0, 100, 3), 1),
              fiberPer100g: roundSmart(clampNum(ing.fiberPer100g, 0, 100, 1.5), 1),
              ironPer100g: roundSmart(clampNum(ing.ironPer100g, 0, 100, 0.8), 2),
              calciumPer100g: roundSmart(clampNum(ing.calciumPer100g, 0, 2000, 25), 1),
              b12Per100g: roundSmart(clampNum(ing.b12Per100g, 0, 500, 0), 2)
            };
          });

        return {
          id: String(c.id || `cand_${idx + 1}`),
          dishName,
          confidencePct,
          dietTag,
          visualCue,
          servingSummary,
          ingredients
        };
      })
      .filter((c) => c.ingredients.length > 0);

    if (!candidates.length) {
      throw new Error('Could not extract ingredients from this photo. Try adding a quick hint.');
    }

    candidates.sort((a, b) => b.confidencePct - a.confidencePct);

    return {
      isAmbiguous: Boolean(parsed.isAmbiguous || (candidates.length > 1 && candidates[0].confidencePct < 85)),
      ambiguityReason: String(parsed.ambiguityReason || (candidates.length > 1 ? 'Multiple dishes look similar — pick the closest match below.' : '')).trim(),
      isMultiItemPlate: Boolean(parsed.isMultiItemPlate),
      candidates
    };
  }

  /**
   * Match an AI ingredient to Satvik's local library (BASE_FOODS + household foods)
   * by exact matchedFoodId first, then fuzzy name/token overlap.
   */
  function findBestLibraryMatch(ing, libraryFoods) {
    if (!Array.isArray(libraryFoods) || !libraryFoods.length) return null;

    if (ing.matchedFoodId) {
      const exact = libraryFoods.find((f) => f.id === ing.matchedFoodId);
      if (exact) return exact;
    }

    const normQuery = normalizeText(ing.name);
    if (!normQuery) return null;

    // Exact normalized name match
    const exactName = libraryFoods.find((f) => normalizeText(f.name) === normQuery);
    if (exactName) return exactName;

    // Token Jaccard / containment score (high threshold so we never falsely merge e.g. Bournvita into Milk)
    const qTokens = tokenize(ing.name);
    if (!qTokens.length) return null;

    let bestFood = null;
    let bestScore = 0;

    libraryFoods.forEach((f) => {
      const fTokens = tokenize(f.name);
      if (!fTokens.length) return;
      const fSet = new Set(fTokens);
      let hits = 0;
      qTokens.forEach((t) => {
        if (fSet.has(t)) hits += 1;
      });
      if (!hits) return;
      const precision = hits / qTokens.length;
      const recall = hits / fTokens.length;
      const score = (precision * 0.65) + (recall * 0.35);
      if (score > bestScore) {
        bestScore = score;
        bestFood = f;
      }
    });

    return bestScore >= 0.78 ? bestFood : null;
  }

  /**
   * Convert an AI-estimated quantity in grams into a matched library food's native unit.
   */
  function convertQtyToLibraryUnit(ing, libFood) {
    const estGrams = Math.max(1, (Number(ing.qty) || 1) * (Number(ing.gramsPerUnit) || 1));
    const libUnit = String(libFood.unit || 'g').toLowerCase();
    const ingUnit = String(ing.unit || 'g').toLowerCase();

    // If units already match, keep Gemini's direct qty
    if (libUnit === ingUnit) {
      return roundSmart(clampNum(ing.qty, 0.05, 5000, libFood.defaultQty || 1), libUnit === 'l' ? 2 : 1);
    }

    if (libFood.basis === 'per_unit') {
      return roundSmart(clampNum(ing.qty, 0.25, 20, libFood.defaultQty || 1), 2);
    }

    const libGpu = Number(libFood.gramsPerUnit) || 1;
    const rawQty = estGrams / libGpu;

    if (libUnit === 'l') {
      return Math.max(0.05, roundSmart(rawQty, 2));
    }
    if (libUnit === 'g' || libUnit === 'ml') {
      return Math.max(5, Math.round(rawQty / 5) * 5);
    }
    if (libUnit === 'pcs' || libUnit === 'katori' || libUnit === 'cup' || libUnit === 'tbsp' || libUnit === 'tsp') {
      return Math.max(0.25, Math.round(rawQty * 4) / 4);
    }
    return Math.max(0.1, roundSmart(rawQty, 2));
  }

  /**
   * Resolve all ingredients of a selected candidate against Satvik's library.
   * - Matched items: linked directly to canonical foodId (inherits IFCT/USDA micros & CAD pricing)
   * - Unmatched items: clean ephemeral food objects (isEphemeral: true) ready for inline editing,
   *   1-tap online USDA/OFF verify, or snapshot-only logging without polluting state.foods.
   */
  function resolveCandidateIngredients(candidate, libraryFoods) {
    const ings = (candidate && Array.isArray(candidate.ingredients)) ? candidate.ingredients : [];
    const stamp = Date.now();

    return ings.map((ing, idx) => {
      const matched = findBestLibraryMatch(ing, libraryFoods);
      if (matched) {
        return {
          rowId: `pr_${stamp}_${idx}`,
          foodId: matched.id,
          isEphemeral: false,
          verifiedOnline: false,
          qty: convertQtyToLibraryUnit(ing, matched),
          food: { ...matched }
        };
      }

      const normUnit = String(ing.unit || 'g').trim() || 'g';
      const gpu = Number(ing.gramsPerUnit) || (normUnit.toLowerCase() === 'l' ? 1000 : 1);
      const ephemId = `photo_ephem_${stamp}_${idx}_${Math.random().toString(36).slice(2, 5)}`;
      const ephemFood = {
        id: ephemId,
        name: ing.name,
        category: sanitizeCategory(ing.category),
        unit: normUnit,
        basis: 'per_100g',
        defaultQty: ing.qty,
        gramsPerUnit: gpu,
        kcal: ing.kcalPer100g,
        protein: ing.proteinPer100g,
        fiber: ing.fiberPer100g || 0,
        iron: ing.ironPer100g || 0,
        calcium: ing.calciumPer100g || 0,
        b12: ing.b12Per100g || 0,
        source: 'AI Photo Estimate',
        sourceRef: 'Gemini Vision Photo Estimate (editable)',
        pricePer100g: null,
        pricePerUnit: null,
        currency: 'CAD'
      };

      return {
        rowId: `pr_${stamp}_${idx}`,
        foodId: ephemId,
        isEphemeral: true,
        verifiedOnline: false,
        qty: ing.qty,
        food: ephemFood
      };
    });
  }

  /**
   * Direct Gemini Developer REST API fallback when a local BYOK key is saved.
   */
  async function callDirectGeminiApi({ apiKey, modelName, promptText, imageBase64, mimeType, responseSchema }) {
    const model = modelName || DEFAULT_MODEL;
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;

    const body = {
      contents: [
        {
          role: 'user',
          parts: [
            { text: promptText },
            {
              inline_data: {
                mime_type: mimeType || 'image/jpeg',
                data: imageBase64
              }
            }
          ]
        }
      ],
      generationConfig: {
        temperature: 0.25,
        responseMimeType: 'application/json',
        responseSchema
      }
    };

    const resp = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });

    if (!resp.ok) {
      let detail = `HTTP ${resp.status}`;
      try {
        const errJson = await resp.json();
        if (errJson && errJson.error && errJson.error.message) detail = errJson.error.message;
      } catch (e) {}
      if (resp.status === 429) {
        const err = new Error('Gemini free-tier rate limit reached. Wait ~30 seconds and try again.');
        err.code = 'RATE_LIMITED';
        throw err;
      }
      if (resp.status === 400 || resp.status === 403) {
        const err = new Error(`Gemini API key error: ${detail}`);
        err.code = 'INVALID_KEY';
        throw err;
      }
      throw new Error(`Vision API failed (${detail})`);
    }

    const data = await resp.json();
    const text =
      data &&
      data.candidates &&
      data.candidates[0] &&
      data.candidates[0].content &&
      data.candidates[0].content.parts &&
      data.candidates[0].content.parts[0] &&
      data.candidates[0].content.parts[0].text;

    if (!text) {
      throw new Error('Gemini returned an empty response for this photo.');
    }
    return text;
  }

  /**
   * Main entry point: analyze a compressed meal photo via Firebase AI Logic (primary)
   * or local BYOK Gemini key (fallback).
   */
  async function analyzeMealPhoto(params) {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      const err = new Error('You are offline. Photo recognition needs an internet connection — you can still log from Presets or Custom Meal.');
      err.code = 'OFFLINE';
      throw err;
    }

    const { base64, mimeType, slotLabel, dietType, userHint, existingFoods, forcedDishName } = params || {};
    if (!base64) throw new Error('No photo data provided.');

    const promptText = buildPrompt({ slotLabel, dietType, userHint, existingFoods, forcedDishName });
    const responseSchema = getResponseSchema();
    const localKey = getSavedLocalApiKey();

    let rawText = null;
    let provider = 'firebase-ai';
    let firebaseErr = null;

    // 1. Primary path: Firebase AI Logic (Spark Free Tier, no exposed API key)
    const cloud = typeof window !== 'undefined' ? window.SatvikCloud : null;
    if (cloud && cloud.ready && typeof cloud.generateVisionJson === 'function') {
      try {
        rawText = await cloud.generateVisionJson({
          modelName: DEFAULT_MODEL,
          promptText,
          imageBase64: base64,
          mimeType: mimeType || 'image/jpeg',
          responseSchema
        });
      } catch (err) {
        firebaseErr = err;
        // Fall through to local BYOK key if configured
        if (!localKey) {
          throw err;
        }
      }
    }

    // 2. Fallback path: Local BYOK Gemini API key (for dev / local mode / before Firebase AI Logic is enabled)
    if (!rawText) {
      if (localKey) {
        provider = 'gemini-byok';
        rawText = await callDirectGeminiApi({
          apiKey: localKey,
          modelName: DEFAULT_MODEL,
          promptText,
          imageBase64: base64,
          mimeType: mimeType || 'image/jpeg',
          responseSchema
        });
      } else if (firebaseErr) {
        throw firebaseErr;
      } else {
        const err = new Error('AI Photo Recognition is not active yet. Sign in with Google (with Firebase AI Logic enabled) or enter an optional local Gemini API key below.');
        err.code = 'AI_NOT_ENABLED';
        throw err;
      }
    }

    const normalized = normalizeVisionPayload(rawText);
    normalized.provider = provider;
    return normalized;
  }

  const SatvikVision = {
    DEFAULT_MODEL,
    BYOK_STORAGE_KEY,
    getSavedLocalApiKey,
    setSavedLocalApiKey,
    compressImageFile,
    buildCatalogContext,
    getResponseSchema,
    buildPrompt,
    normalizeVisionPayload,
    findBestLibraryMatch,
    convertQtyToLibraryUnit,
    resolveCandidateIngredients,
    analyzeMealPhoto
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = SatvikVision;
  }
  if (root) {
    root.SatvikVision = SatvikVision;
  }
})(typeof window !== 'undefined' ? window : globalThis);

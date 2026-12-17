/* ==========================================================================
 * Satvik Editorial Art & Duotone Emblem System (Phase 5a.1)
 * - Bespoke flat-geometric SVG character figures & kitchen/botanical emblems
 * - 100% offline, 0ms load, Retina-crisp, Light & Warm Editorial Dark adaptive
 * - Uses semantic CSS custom properties (--art-*) defined in public/index.html
 * ========================================================================== */
(function (global) {
  'use strict';

  const HEROES = {
    /**
     * Welcome / Auth Gate: Friendly geometric character holding a warm
     * vegetarian bowl framed by botanical leaves and a subtle progress arc.
     */
    auth: `
      <svg viewBox="0 0 180 132" class="w-full h-full overflow-visible" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
        <!-- Soft geometric stage backdrop -->
        <ellipse cx="90" cy="116" rx="64" ry="8" fill="var(--art-sage-soft)" />
        <circle cx="90" cy="64" r="46" fill="var(--art-sage-soft)" />
        <path d="M138 30 C152 34 156 50 144 58 C134 52 132 38 138 30 Z" fill="var(--art-ochre-soft)" />
        <circle cx="38" cy="40" r="10" fill="var(--art-terracotta-soft)" />

        <!-- Botanical sprigs -->
        <path d="M40 96 C34 80 38 66 48 56" stroke="var(--art-sage)" stroke-width="2.2" stroke-linecap="round" />
        <path d="M44 76 C33 73 29 64 36 58 C43 62 46 69 44 76 Z" fill="var(--art-sage)" opacity="0.85" />
        <path d="M142 94 C146 80 142 66 132 58" stroke="var(--art-teal)" stroke-width="2.2" stroke-linecap="round" />
        <path d="M139 76 C149 72 153 63 146 58 C139 61 137 68 139 76 Z" fill="var(--art-teal)" opacity="0.85" />

        <!-- Minimal geometric character -->
        <!-- Torso tunic -->
        <path d="M64 114 C65 86 73 74 90 74 C107 74 115 86 116 114 Z" fill="var(--art-sage)" />
        <path d="M81 74 L90 86 L99 74 Z" fill="var(--art-paper)" opacity="0.9" />
        <!-- Neck & Head -->
        <rect x="85" y="62" width="10" height="14" rx="5" fill="var(--art-skin)" />
        <circle cx="90" cy="48" r="16" fill="var(--art-skin)" />
        <!-- Geometric hair cap -->
        <path d="M74 47 C74 34 84 29 94 31 C103 33 107 40 106 48 C101 42 95 40 88 41 C81 42 77 45 74 47 Z" fill="var(--art-hair)" />
        <circle cx="105" cy="42" r="5" fill="var(--art-hair)" />
        <!-- Calm smile & eyes -->
        <circle cx="84.5" cy="49" r="1.4" fill="var(--art-ink)" />
        <circle cx="95.5" cy="49" r="1.4" fill="var(--art-ink)" />
        <path d="M86 55 C88.2 57.5 91.8 57.5 94 55" stroke="var(--art-ink)" stroke-width="1.8" stroke-linecap="round" />

        <!-- Arms holding warm Satvik bowl -->
        <path d="M67 90 C68 98 73 102 79 101" stroke="var(--art-skin)" stroke-width="6" stroke-linecap="round" />
        <path d="M113 90 C112 98 107 102 101 101" stroke="var(--art-skin)" stroke-width="6" stroke-linecap="round" />

        <!-- Vegetarian bowl -->
        <path d="M72 95 H108 C107 107 99 113 90 113 C81 113 73 107 72 95 Z" fill="var(--art-ochre)" />
        <rect x="70" y="92" width="40" height="4.5" rx="2.25" fill="var(--art-paper)" stroke="var(--art-ochre)" stroke-width="1.5" />
        <!-- Greens & paneer toppings peeking out -->
        <circle cx="82" cy="90" r="4.5" fill="var(--art-sage)" />
        <rect x="88" y="85" width="7" height="7" rx="2" fill="var(--art-paper)" stroke="var(--art-ochre)" stroke-width="1.2" />
        <circle cx="99" cy="90" r="4" fill="var(--art-terracotta)" />

        <!-- Floating macro accent sparks -->
        <g class="satvik-hero-float">
          <circle cx="132" cy="36" r="5" fill="var(--art-ochre)" />
          <path d="M46 28 L48 33 L53 35 L48 37 L46 42 L44 37 L39 35 L44 33 Z" fill="var(--art-sage)" />
        </g>
      </svg>
    `,

    /**
     * 2-Week Meal Planner Spotlight: Geometric character with a stylized
     * 14-day calendar card and fresh produce tote.
     */
    mealPlanner: `
      <svg viewBox="0 0 160 120" class="w-full h-full overflow-visible" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
        <ellipse cx="82" cy="108" rx="58" ry="7" fill="var(--art-sage-soft)" />
        <circle cx="110" cy="54" r="36" fill="var(--art-ochre-soft)" />
        <circle cx="48" cy="64" r="28" fill="var(--art-sage-soft)" />

        <!-- Stylized Mini Calendar Card -->
        <g class="satvik-hero-float">
          <rect x="88" y="20" width="52" height="44" rx="10" fill="var(--art-paper)" stroke="var(--art-sage)" stroke-width="2" />
          <path d="M88 30 C88 24.5 92.5 20 98 20 H130 C135.5 20 140 24.5 140 30 V33 H88 V30 Z" fill="var(--art-sage)" />
          <circle cx="101" cy="43" r="3.5" fill="var(--art-ochre)" />
          <circle cx="114" cy="43" r="3.5" fill="var(--art-sage)" />
          <circle cx="127" cy="43" r="3.5" fill="var(--art-teal)" />
          <circle cx="101" cy="54" r="3.5" fill="var(--art-sage-soft)" />
          <circle cx="114" cy="54" r="3.5" fill="var(--art-terracotta)" />
          <circle cx="127" cy="54" r="3.5" fill="var(--art-ochre)" />
        </g>

        <!-- Friendly Planner Character -->
        <path d="M36 106 C38 80 46 70 60 70 C74 70 82 80 84 106 Z" fill="var(--art-teal)" />
        <rect x="55" y="58" width="10" height="13" rx="5" fill="var(--art-skin)" />
        <circle cx="60" cy="45" r="14.5" fill="var(--art-skin)" />
        <path d="M45.5 44 C46 32 54 27 64 29 C72 31 75 37 74.5 44 C69 39 62 38 55 39 C50 40 47.5 42 45.5 44 Z" fill="var(--art-hair)" />
        <circle cx="55.5" cy="46" r="1.3" fill="var(--art-ink)" />
        <circle cx="64.5" cy="46" r="1.3" fill="var(--art-ink)" />
        <path d="M56.5 51.5 C58.5 53.8 61.5 53.8 63.5 51.5" stroke="var(--art-ink)" stroke-width="1.6" stroke-linecap="round" />

        <!-- Grocery Tote with Fresh Greens -->
        <path d="M74 80 C74 73 84 73 84 80" stroke="var(--art-ochre)" stroke-width="2.5" stroke-linecap="round" />
        <path d="M72 79 C75 72 80 69 83 74 C80 79 75 81 72 79 Z" fill="var(--art-sage)" />
        <path d="M84 79 C87 71 93 70 94 76 C90 80 86 81 84 79 Z" fill="var(--art-sage)" opacity="0.8" />
        <rect x="66" y="79" width="28" height="26" rx="6" fill="var(--art-ochre)" />
        <path d="M72 90 H88" stroke="var(--art-paper)" stroke-width="2" stroke-linecap="round" opacity="0.85" />
        <path d="M75 96 H85" stroke="var(--art-paper)" stroke-width="2" stroke-linecap="round" opacity="0.65" />
      </svg>
    `,

    /**
     * Movement & Daily Burn: Energetic flat-geometric figure mid-stride
     * with warm ochre motion arcs.
     */
    workouts: `
      <svg viewBox="0 0 132 100" class="w-full h-full overflow-visible" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
        <ellipse cx="66" cy="90" rx="46" ry="6" fill="var(--art-ochre-soft)" />
        <circle cx="68" cy="48" r="34" fill="var(--art-ochre-soft)" />

        <!-- Motion arcs -->
        <path d="M22 44 C26 30 36 22 48 20" stroke="var(--art-ochre)" stroke-width="2.2" stroke-linecap="round" stroke-dasharray="4 4" />
        <path d="M104 28 C112 36 114 48 110 60" stroke="var(--art-terracotta)" stroke-width="2.2" stroke-linecap="round" stroke-dasharray="4 4" />

        <!-- Striding Geometric Character -->
        <!-- Legs -->
        <path d="M62 66 L50 86" stroke="var(--art-ink)" stroke-width="6.5" stroke-linecap="round" />
        <path d="M72 66 L86 84" stroke="var(--art-ink)" stroke-width="6.5" stroke-linecap="round" />
        <!-- Shoes -->
        <rect x="42" y="84" width="13" height="5" rx="2.5" fill="var(--art-ochre)" />
        <rect x="82" y="82" width="13" height="5" rx="2.5" fill="var(--art-ochre)" />
        <!-- Torso -->
        <path d="M54 44 C56 38 74 38 78 46 L76 68 H56 Z" fill="var(--art-terracotta)" />
        <!-- Arms -->
        <path d="M56 48 L41 58" stroke="var(--art-skin)" stroke-width="5.5" stroke-linecap="round" />
        <path d="M77 48 L92 38" stroke="var(--art-skin)" stroke-width="5.5" stroke-linecap="round" />
        <!-- Head -->
        <circle cx="67" cy="27" r="11.5" fill="var(--art-skin)" />
        <path d="M55.5 25 C56 16 64 13 72 15 C78 16.5 80 22 78.5 26 C73 22 65 21 55.5 25 Z" fill="var(--art-hair)" />
        <circle cx="71" cy="27.5" r="1.2" fill="var(--art-ink)" />
        <path d="M68 32 C70 33.5 72 33.2 73.5 31.8" stroke="var(--art-ink)" stroke-width="1.5" stroke-linecap="round" />

        <!-- Energy Spark -->
        <g class="satvik-hero-float">
          <path d="M100 18 L95 27 H101 L97 36 L108 24 H102 Z" fill="var(--art-ochre)" />
        </g>
      </svg>
    `,

    /**
     * Habit Tracker Empty State: Character gazing at a rising botanical
     * progress chart sprouting a leaf.
     */
    analyticsEmpty: `
      <svg viewBox="0 0 156 112" class="w-full h-full overflow-visible" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
        <ellipse cx="78" cy="100" rx="58" ry="6.5" fill="var(--art-sage-soft)" />
        <circle cx="96" cy="52" r="36" fill="var(--art-teal-soft)" />

        <!-- Rising Chart Card -->
        <rect x="64" y="24" width="72" height="58" rx="12" fill="var(--art-paper)" stroke="var(--art-sage)" stroke-width="2" />
        <rect x="76" y="58" width="10" height="16" rx="4" fill="var(--art-sage-soft)" />
        <rect x="92" y="48" width="10" height="26" rx="4" fill="var(--art-ochre)" />
        <rect x="108" y="36" width="10" height="38" rx="4" fill="var(--art-sage)" />
        <path d="M78 52 L96 42 L113 31" stroke="var(--art-teal)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />

        <!-- Sprout on top of highest bar -->
        <g class="satvik-hero-float">
          <path d="M113 31 C113 22 120 17 126 19 C125 26 120 30 113 31 Z" fill="var(--art-sage)" />
          <path d="M113 31 C111 23 105 20 101 23 C103 28 108 31 113 31 Z" fill="var(--art-teal)" />
        </g>

        <!-- Minimal Character -->
        <path d="M24 98 C26 76 33 67 45 67 C57 67 64 76 66 98 Z" fill="var(--art-indigo)" />
        <circle cx="45" cy="46" r="12.5" fill="var(--art-skin)" />
        <path d="M32.5 45 C33 34 40 30 49 32 C56 33.5 58 39 57.5 45 C52 40 45 39 32.5 45 Z" fill="var(--art-hair)" />
        <circle cx="49" cy="46.5" r="1.2" fill="var(--art-ink)" />
        <path d="M46 51.5 C48 53.2 50.5 53.2 52 51.5" stroke="var(--art-ink)" stroke-width="1.5" stroke-linecap="round" />
      </svg>
    `,

    /**
     * Meals & Eating Habits: Friendly geometric character with a warm
     * steaming vegetarian bowl, herbs, and fresh ingredients.
     */
    meals: `
      <svg viewBox="0 0 132 100" class="w-full h-full overflow-visible" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
        <ellipse cx="66" cy="90" rx="46" ry="6" fill="var(--art-sage-soft)" />
        <circle cx="64" cy="48" r="34" fill="var(--art-sage-soft)" />
        <circle cx="102" cy="34" r="12" fill="var(--art-ochre-soft)" />

        <!-- Character -->
        <path d="M32 88 C34 65 42 56 56 56 C70 56 78 65 80 88 Z" fill="var(--art-sage)" />
        <rect x="51" y="45" width="10" height="12" rx="5" fill="var(--art-skin)" />
        <circle cx="56" cy="34" r="13" fill="var(--art-skin)" />
        <path d="M43 33 C43.5 22 51 18 60 20 C67 21.5 70 27 69 33 C64 28 57 27 43 33 Z" fill="var(--art-hair)" />
        <circle cx="52" cy="34.5" r="1.2" fill="var(--art-ink)" />
        <circle cx="60" cy="34.5" r="1.2" fill="var(--art-ink)" />
        <path d="M53 39.5 C55 41.2 57.5 41.2 59 39.5" stroke="var(--art-ink)" stroke-width="1.5" stroke-linecap="round" />

        <!-- Steaming Vegetarian Bowl -->
        <g class="satvik-hero-float">
          <path d="M84 44 C84 40 87 39 87 35" stroke="var(--art-terracotta)" stroke-width="1.8" stroke-linecap="round" />
          <path d="M94 42 C94 38 97 37 97 33" stroke="var(--art-ochre)" stroke-width="1.8" stroke-linecap="round" />
        </g>
        <path d="M68 64 H108 C107 79 98 86 88 86 C78 86 69 79 68 64 Z" fill="var(--art-terracotta)" />
        <rect x="66" y="61" width="44" height="4.5" rx="2.25" fill="var(--art-paper)" stroke="var(--art-terracotta)" stroke-width="1.4" />
        <circle cx="79" cy="59" r="5" fill="var(--art-sage)" />
        <rect x="86" y="54" width="7.5" height="7.5" rx="2" fill="var(--art-paper)" stroke="var(--art-ochre)" stroke-width="1.3" />
        <circle cx="97" cy="59" r="4.2" fill="var(--art-ochre)" />
      </svg>
    `,

    /**
     * Spend & Budget Habits: Friendly geometric character with a fresh
     * produce basket and a crisp CAD value card.
     */
    spend: `
      <svg viewBox="0 0 132 100" class="w-full h-full overflow-visible" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
        <ellipse cx="66" cy="90" rx="46" ry="6" fill="var(--art-teal-soft)" />
        <circle cx="68" cy="48" r="34" fill="var(--art-teal-soft)" />
        <circle cx="30" cy="36" r="10" fill="var(--art-ochre-soft)" />

        <!-- Character -->
        <path d="M28 88 C30 66 37 57 50 57 C63 57 70 66 72 88 Z" fill="var(--art-teal)" />
        <circle cx="50" cy="36" r="12.5" fill="var(--art-skin)" />
        <path d="M37.5 35 C38 24 45 20 54 22 C60.5 23.5 63 29 62.5 35 C57 30 50 29 37.5 35 Z" fill="var(--art-hair)" />
        <circle cx="53.5" cy="36.5" r="1.2" fill="var(--art-ink)" />
        <path d="M50 41.5 C52 43.2 54.5 43.2 56 41.5" stroke="var(--art-ink)" stroke-width="1.5" stroke-linecap="round" />

        <!-- Crisp Receipt / Value Card -->
        <g class="satvik-hero-float">
          <rect x="74" y="20" width="38" height="44" rx="8" fill="var(--art-paper)" stroke="var(--art-teal)" stroke-width="2" />
          <circle cx="93" cy="35" r="7.5" fill="var(--art-ochre-soft)" stroke="var(--art-ochre)" stroke-width="1.6" />
          <path d="M93 30.5v9M90.5 33.2c0-1.1 1.1-1.7 2.5-1.7s2.5.6 2.5 1.7-1.1 1.6-2.5 1.8-2.5.7-2.5 1.8 1.1 1.7 2.5 1.7 2.5-.6 2.5-1.7" stroke="var(--art-ochre)" stroke-width="1.4" stroke-linecap="round" />
          <path d="M82 50 H104 M85 56 H101" stroke="var(--art-teal)" stroke-width="2" stroke-linecap="round" opacity="0.6" />
        </g>

        <!-- Produce Basket -->
        <path d="M68 69 H104 L100 88 H72 Z" fill="var(--art-ochre)" />
        <path d="M74 69 C76 62 82 61 84 66 C81 70 76 70 74 69 Z" fill="var(--art-sage)" />
        <circle cx="92" cy="66" r="4.5" fill="var(--art-rose)" />
      </svg>
    `,

    /**
     * Consistency & Discipline: Friendly geometric character holding a
     * classical golden laurel crest & 7-day streak calendar.
     */
    consistency: `
      <svg viewBox="0 0 132 100" class="w-full h-full overflow-visible" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
        <ellipse cx="66" cy="90" rx="46" ry="6" fill="var(--art-indigo-soft)" />
        <circle cx="66" cy="48" r="34" fill="var(--art-ochre-soft)" />

        <!-- Character -->
        <path d="M26 88 C28 66 36 57 48 57 C60 57 68 66 70 88 Z" fill="var(--art-indigo)" />
        <circle cx="48" cy="36" r="12.5" fill="var(--art-skin)" />
        <path d="M35.5 35 C36 24 43 20 52 22 C58.5 23.5 61 29 60.5 35 C55 30 48 29 35.5 35 Z" fill="var(--art-hair)" />
        <circle cx="51.5" cy="36.5" r="1.2" fill="var(--art-ink)" />
        <path d="M48 41.5 C50 43.2 52.5 43.2 54 41.5" stroke="var(--art-ink)" stroke-width="1.5" stroke-linecap="round" />

        <!-- Floating Classical Laurel Crest & 7-Day Streak Medal -->
        <g class="satvik-hero-float">
          <circle cx="92" cy="46" r="22" fill="var(--art-paper)" stroke="var(--art-ochre)" stroke-width="2.2" />
          <path d="M77 52 C74 44 76 35 83 30" stroke="var(--art-sage)" stroke-width="2.2" stroke-linecap="round" />
          <path d="M107 52 C110 44 108 35 101 30" stroke="var(--art-sage)" stroke-width="2.2" stroke-linecap="round" />
          <path d="M92 34 L94.8 40.5 L101.8 41.2 L96.5 45.8 L98 52.8 L92 49.2 L86 52.8 L87.5 45.8 L82.2 41.2 L89.2 40.5 Z" fill="var(--art-ochre)" />
        </g>
      </svg>
    `
  };

  /**
   * 7 Chronological Meal-Slot Duotone Emblems
   * Each slot has its own time-of-day color zone & crisp geometric motif.
   */
  const SLOT_STYLES = {
    morning_tea: {
      bg: 'var(--art-ochre-soft)',
      fg: 'var(--art-ochre)',
      svg: `<svg viewBox="0 0 24 24" class="w-4 h-4" fill="none" aria-hidden="true"><path d="M5 11h10v5a4 4 0 01-4 4H9a4 4 0 01-4-4v-5z" fill="currentColor" opacity="0.22"/><path d="M5 11h10v5a4 4 0 01-4 4H9a4 4 0 01-4-4v-5zm10 1h2a2.5 2.5 0 010 5h-2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M8 7c0-1.2 1-1.6 1-2.8M12 7c0-1.2 1-1.6 1-2.8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>`
    },
    breakfast: {
      bg: 'var(--art-ochre-soft)',
      fg: 'var(--art-terracotta)',
      svg: `<svg viewBox="0 0 24 24" class="w-4 h-4" fill="none" aria-hidden="true"><circle cx="12" cy="10" r="4" fill="currentColor" opacity="0.25"/><path d="M12 3v2M5.6 5.6l1.4 1.4M18.4 5.6l-1.4 1.4M4 13h16" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M6 13a6 6 0 0012 0" fill="currentColor" opacity="0.2"/><path d="M6 13a6 6 0 0012 0" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>`
    },
    lunch: {
      bg: 'var(--art-sage-soft)',
      fg: 'var(--art-sage)',
      svg: `<svg viewBox="0 0 24 24" class="w-4 h-4" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="8" fill="currentColor" opacity="0.18" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="12" r="3.5" fill="currentColor" opacity="0.35"/><path d="M12 8.5v7M8.5 12h7" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>`
    },
    evening_tea: {
      bg: 'var(--art-terracotta-soft)',
      fg: 'var(--art-terracotta)',
      svg: `<svg viewBox="0 0 24 24" class="w-4 h-4" fill="none" aria-hidden="true"><path d="M4 15h16" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M7 15a5 5 0 0110 0" fill="currentColor" opacity="0.25" stroke="currentColor" stroke-width="1.8"/><path d="M12 6v2M6.5 8.5l1.3 1.3M17.5 8.5l-1.3 1.3M7 19h10" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>`
    },
    snacks: {
      bg: 'var(--art-teal-soft)',
      fg: 'var(--art-teal)',
      svg: `<svg viewBox="0 0 24 24" class="w-4 h-4" fill="none" aria-hidden="true"><path d="M12 7c2.8-2.2 6.5-.2 6.5 3.6 0 4.2-2.9 8.4-6.5 8.4s-6.5-4.2-6.5-8.4C5.5 6.8 9.2 4.8 12 7z" fill="currentColor" opacity="0.22" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M12 7c0-2 1.2-3.5 3-4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>`
    },
    dinner: {
      bg: 'var(--art-indigo-soft)',
      fg: 'var(--art-indigo)',
      svg: `<svg viewBox="0 0 24 24" class="w-4 h-4" fill="none" aria-hidden="true"><path d="M19 13.5A7.5 7.5 0 0110.5 5a7.5 7.5 0 108.5 8.5z" fill="currentColor" opacity="0.22" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><circle cx="17.5" cy="6.5" r="1.2" fill="currentColor"/></svg>`
    },
    misc: {
      bg: 'var(--art-stone-soft)',
      fg: 'var(--art-ink)',
      svg: `<svg viewBox="0 0 24 24" class="w-4 h-4" fill="none" aria-hidden="true"><path d="M12 4l2.1 5.3L19.5 11l-5.4 1.7L12 18l-2.1-5.3L4.5 11l5.4-1.7L12 4z" fill="currentColor" opacity="0.2" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>`
    }
  };

  /**
   * 9 Food-Group Duotone Mini-Emblems (Database, Analytics Patterns, Spend)
   */
  const CATEGORY_STYLES = {
    'Vegetables & Greens': {
      fg: 'var(--art-sage)',
      svg: `<svg viewBox="0 0 20 20" class="w-3.5 h-3.5 shrink-0" fill="none" aria-hidden="true"><path d="M15.5 4.5C10 4.5 5.5 8 5.5 14.5c6.5 0 10-4.5 10-10z" fill="currentColor" opacity="0.25" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M4.5 15.5L11 9" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>`
    },
    'Legumes & Dal': {
      fg: 'var(--art-terracotta)',
      svg: `<svg viewBox="0 0 20 20" class="w-3.5 h-3.5 shrink-0" fill="none" aria-hidden="true"><ellipse cx="7.5" cy="11.5" rx="3.2" ry="4.4" transform="rotate(-22 7.5 11.5)" fill="currentColor" opacity="0.26" stroke="currentColor" stroke-width="1.5"/><ellipse cx="12.8" cy="8.8" rx="3" ry="4.1" transform="rotate(20 12.8 8.8)" fill="currentColor" opacity="0.2" stroke="currentColor" stroke-width="1.5"/></svg>`
    },
    'Dairy & Paneer': {
      fg: 'var(--art-teal)',
      svg: `<svg viewBox="0 0 20 20" class="w-3.5 h-3.5 shrink-0" fill="none" aria-hidden="true"><rect x="4" y="6" width="12" height="9" rx="2.5" fill="currentColor" opacity="0.22" stroke="currentColor" stroke-width="1.6"/><path d="M7.5 6V4.5a2.5 2.5 0 015 0V6" stroke="currentColor" stroke-width="1.5"/></svg>`
    },
    'Eggs & Plant Protein': {
      fg: 'var(--art-ochre)',
      svg: `<svg viewBox="0 0 20 20" class="w-3.5 h-3.5 shrink-0" fill="none" aria-hidden="true"><path d="M10 3.5C7 3.5 5 8.2 5 11.8a5 5 0 0010 0C15 8.2 13 3.5 10 3.5z" fill="currentColor" opacity="0.24" stroke="currentColor" stroke-width="1.6"/><circle cx="10" cy="12" r="2.1" fill="currentColor" opacity="0.55"/></svg>`
    },
    'Grains & Rotis': {
      fg: 'var(--art-ochre)',
      svg: `<svg viewBox="0 0 20 20" class="w-3.5 h-3.5 shrink-0" fill="none" aria-hidden="true"><circle cx="10" cy="10" r="6.2" fill="currentColor" opacity="0.22" stroke="currentColor" stroke-width="1.6"/><circle cx="8" cy="8.5" r="0.9" fill="currentColor"/><circle cx="12" cy="9.5" r="0.9" fill="currentColor"/><circle cx="9.5" cy="12.5" r="0.9" fill="currentColor"/></svg>`
    },
    'Nuts & Seeds': {
      fg: 'var(--art-terracotta)',
      svg: `<svg viewBox="0 0 20 20" class="w-3.5 h-3.5 shrink-0" fill="none" aria-hidden="true"><path d="M10 4c3.2 2.4 4.8 5.2 4.8 7.8a4.8 4.8 0 11-9.6 0C5.2 9.2 6.8 6.4 10 4z" fill="currentColor" opacity="0.24" stroke="currentColor" stroke-width="1.6"/><path d="M10 7.5v6.5" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>`
    },
    'Fruits & Beverages': {
      fg: 'var(--art-rose)',
      svg: `<svg viewBox="0 0 20 20" class="w-3.5 h-3.5 shrink-0" fill="none" aria-hidden="true"><circle cx="10" cy="11.5" r="5.2" fill="currentColor" opacity="0.24" stroke="currentColor" stroke-width="1.6"/><path d="M10 6.3c0-1.6 1.2-2.6 2.8-2.8" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>`
    },
    'Oils, Ghee & Sweeteners': {
      fg: 'var(--art-ochre)',
      svg: `<svg viewBox="0 0 20 20" class="w-3.5 h-3.5 shrink-0" fill="none" aria-hidden="true"><path d="M10 3.8C10 3.8 5.5 9.2 5.5 12.2a4.5 4.5 0 009 0C14.5 9.2 10 3.8 10 3.8z" fill="currentColor" opacity="0.26" stroke="currentColor" stroke-width="1.6"/></svg>`
    },
    'Supplements': {
      fg: 'var(--art-indigo)',
      svg: `<svg viewBox="0 0 20 20" class="w-3.5 h-3.5 shrink-0" fill="none" aria-hidden="true"><rect x="4.5" y="7" width="11" height="6" rx="3" transform="rotate(-35 10 10)" fill="currentColor" opacity="0.22" stroke="currentColor" stroke-width="1.6"/><path d="M8.5 8.5l3 3" stroke="currentColor" stroke-width="1.5"/></svg>`
    }
  };

  // Alias map for Analytics Behavioral Deduction bucket names
  const CATEGORY_ALIASES = {
    'Cooking Oils & Sugars': 'Oils, Ghee & Sweeteners',
    'Whole Grains & Rotis': 'Grains & Rotis',
    'Protein Staples': 'Eggs & Plant Protein',
    'Dairy & Fermented': 'Dairy & Paneer',
    'Fresh Produce': 'Vegetables & Greens'
  };

  /**
   * General Duotone Icons for Wizard Choice Cards, KPIs, Workouts & Nutrients
   */
  const ICONS = {
    // Wizard Step 1 Choice Emblems
    diet_lacto_ovo: {
      bg: 'var(--art-sage-soft)', fg: 'var(--art-sage)',
      svg: `<svg viewBox="0 0 24 24" class="w-5 h-5" fill="none" aria-hidden="true"><path d="M9.5 4.5C6.8 4.5 5 8.8 5 12.2a4.5 4.5 0 009 0c0-3.4-1.8-7.7-4.5-7.7z" fill="currentColor" opacity="0.25" stroke="currentColor" stroke-width="1.7"/><path d="M19 8.5c-3.5 0-6 2.2-6 6 3.8 0 6-2.5 6-6z" fill="currentColor" opacity="0.35" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>`
    },
    diet_pure_lacto: {
      bg: 'var(--art-teal-soft)', fg: 'var(--art-teal)',
      svg: `<svg viewBox="0 0 24 24" class="w-5 h-5" fill="none" aria-hidden="true"><rect x="4.5" y="10" width="9" height="9" rx="2.2" fill="currentColor" opacity="0.24" stroke="currentColor" stroke-width="1.7"/><path d="M19.5 5.5c-4 0-7 2.5-7 7 4.5 0 7-3 7-7z" fill="currentColor" opacity="0.3" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>`
    },
    whey_yes: {
      bg: 'var(--art-indigo-soft)', fg: 'var(--art-indigo)',
      svg: `<svg viewBox="0 0 24 24" class="w-5 h-5" fill="none" aria-hidden="true"><path d="M8 7h8l-1 12.5a1.5 1.5 0 01-1.5 1.5h-3A1.5 1.5 0 019 19.5L8 7z" fill="currentColor" opacity="0.22" stroke="currentColor" stroke-width="1.7"/><path d="M7 7h10M9.5 4h5v3h-5V4z" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><path d="M12.5 10.5L10.5 14h2l-.5 3 2.5-3.8h-2l.5-2.7z" fill="currentColor"/></svg>`
    },
    whey_no: {
      bg: 'var(--art-ochre-soft)', fg: 'var(--art-ochre)',
      svg: `<svg viewBox="0 0 24 24" class="w-5 h-5" fill="none" aria-hidden="true"><path d="M4.5 12h15a7.5 7.5 0 01-15 0z" fill="currentColor" opacity="0.24" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><circle cx="9.5" cy="9" r="2" fill="currentColor" opacity="0.5"/><circle cx="14.5" cy="8.5" r="2.2" fill="currentColor" opacity="0.35"/></svg>`
    },
    var_rotating: {
      bg: 'var(--art-sage-soft)', fg: 'var(--art-sage)',
      svg: `<svg viewBox="0 0 24 24" class="w-5 h-5" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="7" fill="currentColor" opacity="0.16"/><path d="M16.8 9A6 6 0 006.4 10M7.2 15A6 6 0 0017.6 14" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M16.5 6.5V9.5H13.5M7.5 17.5V14.5H10.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`
    },
    var_varied: {
      bg: 'var(--art-terracotta-soft)', fg: 'var(--art-terracotta)',
      svg: `<svg viewBox="0 0 24 24" class="w-5 h-5" fill="none" aria-hidden="true"><circle cx="7.5" cy="8" r="2.5" fill="currentColor" opacity="0.35" stroke="currentColor" stroke-width="1.6"/><circle cx="16.5" cy="8" r="2.5" fill="currentColor" opacity="0.2" stroke="currentColor" stroke-width="1.6"/><circle cx="12" cy="15.5" r="2.5" fill="currentColor" opacity="0.55" stroke="currentColor" stroke-width="1.6"/><circle cx="12" cy="8" r="1.2" fill="currentColor"/></svg>`
    },

    // Analytics Executive & Economic KPI Corner Badges
    kpi_deficit: {
      bg: 'var(--art-sage-soft)', fg: 'var(--art-sage)',
      svg: `<svg viewBox="0 0 20 20" class="w-4 h-4" fill="none" aria-hidden="true"><circle cx="10" cy="10" r="6.5" fill="currentColor" opacity="0.18" stroke="currentColor" stroke-width="1.6"/><circle cx="10" cy="10" r="2.6" fill="currentColor"/></svg>`
    },
    kpi_golden: {
      bg: 'var(--art-ochre-soft)', fg: 'var(--art-ochre)',
      svg: `<svg viewBox="0 0 20 20" class="w-4 h-4" fill="none" aria-hidden="true"><path d="M10 3.2l2 4.1 4.5.6-3.2 3.2.8 4.5L10 13.5 5.9 15.6l.8-4.5-3.2-3.2 4.5-.6 2-4.1z" fill="currentColor" opacity="0.26" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>`
    },
    kpi_cumulative: {
      bg: 'var(--art-teal-soft)', fg: 'var(--art-teal)',
      svg: `<svg viewBox="0 0 20 20" class="w-4 h-4" fill="none" aria-hidden="true"><path d="M4 13.5l4-4 3 3 5-6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M13 6.5h3v3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`
    },
    kpi_oil_sugar: {
      bg: 'var(--art-terracotta-soft)', fg: 'var(--art-terracotta)',
      svg: `<svg viewBox="0 0 20 20" class="w-4 h-4" fill="none" aria-hidden="true"><path d="M10 3.5S5.5 9 5.5 12a4.5 4.5 0 009 0C14.5 9 10 3.5 10 3.5z" fill="currentColor" opacity="0.26" stroke="currentColor" stroke-width="1.6"/></svg>`
    },
    kpi_spend_daily: {
      bg: 'var(--art-stone-soft)', fg: 'var(--art-ink)',
      svg: `<svg viewBox="0 0 20 20" class="w-4 h-4" fill="none" aria-hidden="true"><rect x="3.5" y="5.5" width="13" height="9" rx="2.2" fill="currentColor" opacity="0.16" stroke="currentColor" stroke-width="1.6"/><circle cx="10" cy="10" r="2" fill="currentColor"/></svg>`
    },
    kpi_spend_weekly: {
      bg: 'var(--art-indigo-soft)', fg: 'var(--art-indigo)',
      svg: `<svg viewBox="0 0 20 20" class="w-4 h-4" fill="none" aria-hidden="true"><rect x="3.5" y="4.5" width="13" height="11.5" rx="2.2" fill="currentColor" opacity="0.16" stroke="currentColor" stroke-width="1.6"/><path d="M3.5 8.5h13M7 3v3M13 3v3" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>`
    },
    kpi_spend_total: {
      bg: 'var(--art-sage-soft)', fg: 'var(--art-sage)',
      svg: `<svg viewBox="0 0 20 20" class="w-4 h-4" fill="none" aria-hidden="true"><path d="M5 7h10l1 9.5H4L5 7z" fill="currentColor" opacity="0.22" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M7.5 7V5.5a2.5 2.5 0 015 0V7" stroke="currentColor" stroke-width="1.6"/></svg>`
    },
    kpi_protein_value: {
      bg: 'var(--art-ochre-soft)', fg: 'var(--art-ochre)',
      svg: `<svg viewBox="0 0 20 20" class="w-4 h-4" fill="none" aria-hidden="true"><path d="M11 2.8L5.5 11H10l-1 6.2 5.5-8.2H10l1-6.2z" fill="currentColor" opacity="0.28" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>`
    },

    // Workout Quick-Add Pill Icons
    ex_jog: {
      bg: 'transparent', fg: 'var(--art-terracotta)',
      svg: `<svg viewBox="0 0 20 20" class="w-3.5 h-3.5 shrink-0" fill="none" aria-hidden="true"><circle cx="12" cy="4.5" r="1.8" fill="currentColor"/><path d="M7 10l2.5-2 2.5 1.5 2.5-1.5M9.5 8l-1 4.5-2.5 3M11.5 10.5l2.5 2v3.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`
    },
    ex_walk: {
      bg: 'transparent', fg: 'var(--art-sage)',
      svg: `<svg viewBox="0 0 20 20" class="w-3.5 h-3.5 shrink-0" fill="none" aria-hidden="true"><circle cx="10.5" cy="4.5" r="1.8" fill="currentColor"/><path d="M10.5 7.5l-1.5 4.5-2 4.5M10.5 7.5l2 4 1.5 5M7.5 10l3-2.5 3 2" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`
    },
    ex_pushups: {
      bg: 'transparent', fg: 'var(--art-ochre)',
      svg: `<svg viewBox="0 0 20 20" class="w-3.5 h-3.5 shrink-0" fill="none" aria-hidden="true"><circle cx="15" cy="9" r="1.6" fill="currentColor"/><path d="M4 13.5l8.5-2.5 2.5 3.5M12.5 11v4M3.5 16h13" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`
    },
    ex_weights: {
      bg: 'transparent', fg: 'var(--art-indigo)',
      svg: `<svg viewBox="0 0 20 20" class="w-3.5 h-3.5 shrink-0" fill="none" aria-hidden="true"><path d="M3.5 8v4M5.8 6.5v7M14.2 6.5v7M16.5 8v4M5.8 10h8.4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>`
    },
    ex_plank: {
      bg: 'transparent', fg: 'var(--art-teal)',
      svg: `<svg viewBox="0 0 20 20" class="w-3.5 h-3.5 shrink-0" fill="none" aria-hidden="true"><circle cx="15" cy="10" r="1.5" fill="currentColor"/><path d="M4 13.5l8.5-2.2 2 2.7M12.5 11.3l-.5 3.2M3.5 16h13" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`
    },

    // Micronutrient Mini-Emblems
    micro_protein: {
      bg: 'var(--art-sage-soft)', fg: 'var(--art-sage)',
      svg: `<svg viewBox="0 0 16 16" class="w-3 h-3" fill="none" aria-hidden="true"><path d="M8.8 2L4.2 8.8H8L7.2 14l4.6-6.8H8L8.8 2z" fill="currentColor" opacity="0.3" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg>`
    },
    micro_iron: {
      bg: 'var(--art-rose-soft)', fg: 'var(--art-rose)',
      svg: `<svg viewBox="0 0 16 16" class="w-3 h-3" fill="none" aria-hidden="true"><path d="M8 2.5S4.2 7 4.2 9.8a3.8 3.8 0 007.6 0C11.8 7 8 2.5 8 2.5z" fill="currentColor" opacity="0.3" stroke="currentColor" stroke-width="1.4"/></svg>`
    },
    micro_calcium: {
      bg: 'var(--art-teal-soft)', fg: 'var(--art-teal)',
      svg: `<svg viewBox="0 0 16 16" class="w-3 h-3" fill="none" aria-hidden="true"><circle cx="8" cy="8" r="4.8" fill="currentColor" opacity="0.25" stroke="currentColor" stroke-width="1.4"/><circle cx="8" cy="8" r="1.5" fill="currentColor"/></svg>`
    },
    micro_b12: {
      bg: 'var(--art-indigo-soft)', fg: 'var(--art-indigo)',
      svg: `<svg viewBox="0 0 16 16" class="w-3 h-3" fill="none" aria-hidden="true"><path d="M8 2.5l1.4 3.5L13 7.4l-3.6 1.4L8 12.5 6.6 8.8 3 7.4 6.6 6 8 2.5z" fill="currentColor" opacity="0.3" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/></svg>`
    },
    micro_fiber: {
      bg: 'var(--art-ochre-soft)', fg: 'var(--art-ochre)',
      svg: `<svg viewBox="0 0 16 16" class="w-3 h-3" fill="none" aria-hidden="true"><path d="M12.5 3.5C8 3.5 4.5 6.5 4.5 11.5c5 0 8-3.5 8-8z" fill="currentColor" opacity="0.3" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg>`
    },

    // Classical Greek Archetype Badges (Habit IQ Milestones)
    badge_spartan: {
      bg: 'var(--art-terracotta-soft)', fg: 'var(--art-terracotta)',
      svg: `<svg viewBox="0 0 32 32" class="w-7 h-7" fill="none" aria-hidden="true"><path d="M9 11c2-4 12-4 14 0l-1 4H10l-1-4z" fill="currentColor" opacity="0.28"/><path d="M10 15h12v5.5c0 3.2-2.5 5.5-6 6.5-3.5-1-6-3.3-6-6.5V15z" fill="currentColor" opacity="0.18" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M16 7v4M13 18h6M16 18v5.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M10 11c2.5-3.5 9.5-3.5 12 0" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>`
    },
    badge_stoic: {
      bg: 'var(--art-indigo-soft)', fg: 'var(--art-indigo)',
      svg: `<svg viewBox="0 0 32 32" class="w-7 h-7" fill="none" aria-hidden="true"><rect x="10.5" y="10" width="11" height="14" rx="1.5" fill="currentColor" opacity="0.18" stroke="currentColor" stroke-width="1.7"/><path d="M8.5 10h15M8.5 24h15M14 10v14M18 10v14" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><circle cx="10" cy="8.5" r="1.5" stroke="currentColor" stroke-width="1.4"/><circle cx="22" cy="8.5" r="1.5" stroke="currentColor" stroke-width="1.4"/></svg>`
    },
    badge_olympian: {
      bg: 'var(--art-ochre-soft)', fg: 'var(--art-ochre)',
      svg: `<svg viewBox="0 0 32 32" class="w-7 h-7" fill="none" aria-hidden="true"><path d="M16 6c2.8 2.8 3.5 5.4 2.2 7.5a3.2 3.2 0 01-4.4 0C12.5 11.4 13.2 8.8 16 6z" fill="currentColor" opacity="0.35" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M12 15h8l-2 10h-4l-2-10z" fill="currentColor" opacity="0.18" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M8 20c-1.5-2.5-1.2-5.5.8-7.5M24 20c1.5-2.5 1.2-5.5-.8-7.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>`
    },
    badge_athena: {
      bg: 'var(--art-sage-soft)', fg: 'var(--art-sage)',
      svg: `<svg viewBox="0 0 32 32" class="w-7 h-7" fill="none" aria-hidden="true"><path d="M10 13a6 6 0 0112 0v6.5a6 6 0 01-12 0V13z" fill="currentColor" opacity="0.18" stroke="currentColor" stroke-width="1.7"/><circle cx="13.5" cy="14" r="1.8" stroke="currentColor" stroke-width="1.5"/><circle cx="18.5" cy="14" r="1.8" stroke="currentColor" stroke-width="1.5"/><path d="M16 16l-1.2 1.8h2.4L16 16z" fill="currentColor"/><path d="M10 9.5L8 7.5M22 9.5L24 7.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>`
    },
    badge_hercules: {
      bg: 'var(--art-terracotta-soft)', fg: 'var(--art-terracotta)',
      svg: `<svg viewBox="0 0 32 32" class="w-7 h-7" fill="none" aria-hidden="true"><circle cx="16" cy="16" r="8.5" fill="currentColor" opacity="0.16" stroke="currentColor" stroke-width="1.7" stroke-dasharray="3 2.5"/><path d="M10 16h12M12 12.5v7M20 12.5v7M10 14v4M22 14v4" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>`
    },
    badge_hermes: {
      bg: 'var(--art-teal-soft)', fg: 'var(--art-teal)',
      svg: `<svg viewBox="0 0 32 32" class="w-7 h-7" fill="none" aria-hidden="true"><circle cx="16" cy="16" r="6.5" fill="currentColor" opacity="0.2" stroke="currentColor" stroke-width="1.7"/><path d="M7 13.5c2.5-1.5 4.8-1 6 .5M7 17.5c2-1 4.2-.8 5.2.5M25 13.5c-2.5-1.5-4.8-1-6 .5M25 17.5c-2-1-4.2-.8-5.2.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path d="M16 12.5v7M14.2 14.5c0-.8.8-1.3 1.8-1.3s1.8.5 1.8 1.3-.8 1.2-1.8 1.4-1.8.6-1.8 1.4.8 1.3 1.8 1.3 1.8-.5 1.8-1.3" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>`
    },
    badge_apollo: {
      bg: 'var(--art-ochre-soft)', fg: 'var(--art-ochre)',
      svg: `<svg viewBox="0 0 32 32" class="w-7 h-7" fill="none" aria-hidden="true"><circle cx="16" cy="16" r="5" fill="currentColor" opacity="0.3" stroke="currentColor" stroke-width="1.8"/><path d="M16 6.5v2.5M16 23v2.5M6.5 16H9M23 16h2.5M9.3 9.3l1.8 1.8M20.9 20.9l1.8 1.8M22.7 9.3l-1.8 1.8M11.1 20.9l-1.8 1.8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>`
    }
  };

  const SatvikArt = {
    hero(key) {
      return HEROES[key] || '';
    },

    slot(slotKey) {
      const s = SLOT_STYLES[slotKey] || SLOT_STYLES.misc;
      return `<span class="satvik-art-badge w-8 h-8 rounded-xl flex items-center justify-center shrink-0" style="background:${s.bg};color:${s.fg};">${s.svg}</span>`;
    },

    category(catName) {
      const resolved = CATEGORY_ALIASES[catName] || catName;
      const c = CATEGORY_STYLES[resolved];
      if (!c) return '';
      return `<span class="inline-flex items-center justify-center shrink-0" style="color:${c.fg};">${c.svg}</span>`;
    },

    icon(key, sizeClass = 'w-8 h-8 rounded-xl') {
      const ic = ICONS[key];
      if (!ic) return '';
      if (ic.bg === 'transparent') {
        return `<span class="inline-flex items-center justify-center shrink-0" style="color:${ic.fg};">${ic.svg}</span>`;
      }
      return `<span class="satvik-art-badge ${sizeClass} flex items-center justify-center shrink-0" style="background:${ic.bg};color:${ic.fg};">${ic.svg}</span>`;
    },

    archetype(key, unlocked = true) {
      const ic = ICONS['badge_' + key];
      if (!ic) return '';
      const style = unlocked
        ? `background:${ic.bg};color:${ic.fg};`
        : `background:var(--art-stone-soft);color:var(--muted);opacity:0.65;`;
      return `<span class="satvik-art-badge w-11 h-11 rounded-2xl flex items-center justify-center shrink-0" style="${style}">${ic.svg}</span>`;
    },

    micro(key) {
      return this.icon('micro_' + key, 'w-5 h-5 rounded-md');
    },

    hydrate(root = document) {
      if (!root || !root.querySelectorAll) return;
      root.querySelectorAll('[data-art-hero]').forEach((el) => {
        const key = el.getAttribute('data-art-hero');
        const svg = this.hero(key);
        if (svg) el.innerHTML = svg;
      });
      root.querySelectorAll('[data-art-icon]').forEach((el) => {
        const key = el.getAttribute('data-art-icon');
        const sz = el.getAttribute('data-art-size') || 'w-8 h-8 rounded-xl';
        const html = this.icon(key, sz);
        if (html) el.innerHTML = html;
      });
    }
  };

  global.SatvikArt = SatvikArt;
})(typeof window !== 'undefined' ? window : globalThis);

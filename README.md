# Satvik (`v1.7.4`)

An offline-first Progressive Web App for vegetarian and Indian households to manage daily calorie deficits, protein density, vegetarian micronutrients (iron, calcium, B12, fiber), workouts, 2-week meal planning, and Canadian (CAD) grocery spend in one place.

> **Public Showcase Notice:** This repository is a sanitized public showcase of the production household PWA. Personal emails, live Firebase project identifiers, and private household data have been replaced with safe placeholders. The live deployment is allowlist-gated for household privacy and AI quota protection; anyone interested in trying the app can request a live app invite directly.

---

## Why Satvik Exists (Five Daily Efficiency Scenarios)

Generic calorie trackers focus on packaged Western foods and barcode scanning. For households cooking fresh vegetarian meals, tracking breaks down across five recurring situations:

1. **Logging multi-item home-cooked plates:** Snap or upload a photo directly from the meal composer. Client-side Canvas processing downscales the image (max 1024px JPEG, ~80 to 150 KB) before sending it to `gemini-3.5-flash-lite` via Firebase AI Logic and Firebase App Check (`ReCaptchaEnterpriseProvider`). Satvik returns 3 to 5 ranked dish candidates filtered by diet mode (Pure Vegetarian, Eggetarian, or Vegan), matches ingredients canonical-first against the 102-item base library, and discards photos immediately after analysis.
2. **Closing late-day protein and micronutrient gaps on a budget:** A live 3-mode Recommendation Engine (`protein_focus`, `micro_balance`, `surplus`) scores foods against remaining daily calories, remaining protein, sex-aware micronutrient deficits (iron, calcium, B12, fiber), and CAD cost per 10g of protein. It deduplicates food families, never treats unpriced custom entries as free, and restricts surplus-day suggestions to light toppers at or under 120 kcal.
3. **Adding unfamiliar groceries or workouts without manual data entry:** Live API integrations query **USDA FoodData Central**, **Open Food Facts**, and the **wger Exercise API**, backed by an offline baseline of 102 verified base foods (USDA FDC + GTA Ontario CAD benchmarks), 44 extended auto-fill items, and the **2024 Compendium of Physical Activities** MET fallback.
4. **Planning two weeks of meals and shared household shopping:** A guided 14-day wizard builds rotating meal and workout schedules, aggregates **This Week**, **Next Week**, and **Household Combined** CAD grocery lists with price override audit logs, syncs shared libraries across household accounts in Cloud Firestore, and exports print-ready plans via `jsPDF` and `jspdf-autotable`.
5. **Tracking multi-habit consistency:** The **Habit IQ** analytics view combines Eating, Workouts, Spend, and Consistency into a composite Health Score backed by Chart.js trend charts and seven Classical Greek Archetype milestone badges.

---

## Product Snapshots (Anonymized Sample Data)

### 1. Today Dashboard & Live Recommendation Coach
![Today Dashboard and Live Recommendation Coach](docs/screenshots/snapshot_01_today_coach.png)

### 2. Photo Meal Recognition & Multi-Option Disambiguation
![Photo Meal Recognition and Disambiguation](docs/screenshots/snapshot_02_photo_scanner.png)

### 3. 2-Week Meal Planner & CAD Grocery List
![2-Week Meal Plan and CAD Grocery List](docs/screenshots/snapshot_03_meal_plan_grocery.png)

### 4. Habit IQ Health Score & Classical Archetypes
![Habit IQ Health Score and Classical Archetypes](docs/screenshots/snapshot_04_habit_iq.png)

---

## System Architecture

```mermaid
flowchart LR
    UI["Zero-Build PWA Client<br/>Vanilla JS · Tailwind · Chart.js · jsPDF · SW"]
    Vision["satvik-vision.js<br/>Canvas Downscale <=1024px"]
    Cloud["datastore-cloud.js<br/>Firestore persistentLocalCache"]

    UI --> Vision
    UI --> Cloud

    Vision -->|"App Check (reCAPTCHA Enterprise)"| AI["Firebase AI Logic<br/>gemini-3.5-flash-lite"]
    Cloud -->|"Google Sign-In Only"| Auth["Firebase Auth"]
    Cloud -->|"Private users/{uid}<br/>Shared households/primary"| FS["Cloud Firestore<br/>Email Allowlist Rules"]

    UI --> USDA["USDA FoodData Central API"]
    UI --> OFF["Open Food Facts API"]
    UI --> WGER["wger Exercise API + 2024 MET Fallback"]
```

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend & PWA** | Zero-build Vanilla JS, HTML5, Tailwind CSS, Chart.js 4.4, jsPDF + AutoTable, Service Worker (`public/sw.js`) |
| **AI & Vision** | Firebase AI Logic (`gemini-3.5-flash-lite`), Canvas JPEG compression, Firebase App Check (`ReCaptchaEnterpriseProvider` limited-use tokens), local BYOK fallback |
| **External Health APIs** | USDA FoodData Central, Open Food Facts, wger Exercise API, 2024 Compendium of Physical Activities MET dataset |
| **Backend & Sync** | Firebase Hosting, Firebase Auth (Google Sign-In only), Cloud Firestore (`persistentLocalCache`, debounced granular writes) |
| **Security & Isolation** | Private per-user logs (`users/{uid}/logs/{YYYY-MM-DD}`), shared household library (`households/primary/*`), verified email allowlist in `firestore.rules.example` |
| **CI/CD** | GitHub Actions PR preview channels (`.github/workflows/firebase-hosting-pull-request.yml`) and live Hosting + Rules deploys (`.github/workflows/firebase-hosting-merge.yml`) |

---

## Quickstart (Local Offline Mode in 30 Seconds)

When `public/js/firebase-config.js` contains placeholder values (the default in this showcase repository), Satvik automatically runs in offline LocalStorage mode with no cloud credentials required:

```bash
# 1. Clone the repository
git clone https://github.com/ShreyanshRanjanp/satvik-showcase.git
cd satvik-showcase

# 2. Serve the static PWA locally
python3 -m http.server 8080 --directory public

# 3. Open http://localhost:8080 in your browser
```

To enable cloud household sync and Firebase AI Logic photo scanning on your own Firebase project:
1. Create a Firebase project and enable **Google Sign-In**, **Cloud Firestore**, **Firebase Hosting**, **Firebase AI Logic**, and **App Check (reCAPTCHA Enterprise)**.
2. Copy `.firebaserc.example` to `.firebaserc` and `firestore.rules.example` to `firestore.rules`, replacing placeholders with your Firebase Project ID and household Gmail addresses.
3. Add your Firebase Web App config and App Check site key to `public/js/firebase-config.js`.
4. Deploy with `firebase deploy --only hosting,firestore:rules`.

---

## License

MIT License. See [LICENSE](LICENSE).

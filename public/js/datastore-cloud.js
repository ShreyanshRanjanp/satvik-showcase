/* ==========================================================================
 * Satvik Cloud DataStore Adapter (Path B — Firebase Auth + Cloud Firestore)
 * --------------------------------------------------------------------------
 * - Google Sign-In ONLY (OAuth 2.0 + 2FA/Passkey)
 * - Offline-first Firestore persistentLocalCache
 * - Private per-user profile & per-day logs: users/{uid}/meta/profile, users/{uid}/logs/{YYYY-MM-DD}
 * - Shared household databases: households/{id}/foods, /meals, /exercises
 * - Granular debounced writes + batched LocalStorage -> Cloud migration
 * ========================================================================== */
(function () {
  'use strict';

  const FIREBASE_SDK_VERSION = '13.4.0';
  const CDN_BASE = `https://www.gstatic.com/firebasejs/${FIREBASE_SDK_VERSION}`;

  function isConfigured() {
    const cfg = window.SATVIK_FIREBASE_CONFIG;
    if (!cfg || typeof cfg !== 'object') return false;
    const key = String(cfg.apiKey || '').trim();
    const projectId = String(cfg.projectId || '').trim();
    return Boolean(
      key &&
      projectId &&
      !key.startsWith('YOUR_') &&
      !projectId.startsWith('YOUR_')
    );
  }

  function getHouseholdId() {
    return (window.SATVIK_HOUSEHOLD_ID || 'primary').trim() || 'primary';
  }

  // Strip undefined values recursively (Firestore rejects explicit `undefined`)
  function sanitizeForFirestore(val) {
    if (val === undefined) return null;
    if (val === null || typeof val !== 'object') return val;
    if (Array.isArray(val)) {
      return val.map((item) => sanitizeForFirestore(item));
    }
    const out = {};
    Object.keys(val).forEach((k) => {
      if (val[k] !== undefined) {
        out[k] = sanitizeForFirestore(val[k]);
      }
    });
    return out;
  }

  function docIdSafe(id) {
    return String(id || '').replace(/[\/#?\[\]*]/g, '_').trim();
  }

  const SatvikCloud = {
    configured: isConfigured(),
    ready: false,
    user: null,
    syncStatus: 'local', // 'local' | 'connecting' | 'synced' | 'saving' | 'offline' | 'error'
    _fb: null,
    _app: null,
    _auth: null,
    _db: null,
    _unsubs: [],
    _callbacks: {},
    _timers: Object.create(null),
    _pendingCount: 0,

    isConfigured,

    _setSyncStatus(status, detail = '') {
      this.syncStatus = status;
      if (typeof this._callbacks.onSyncStatus === 'function') {
        this._callbacks.onSyncStatus(status, detail);
      }
    },

    _beginWrite() {
      this._pendingCount += 1;
      if (!navigator.onLine) {
        this._setSyncStatus('offline', 'Saved offline — will sync automatically');
      } else {
        this._setSyncStatus('saving', 'Syncing...');
      }
    },

    _endWrite(err) {
      this._pendingCount = Math.max(0, this._pendingCount - 1);
      if (err) {
        const code = err && err.code ? String(err.code) : '';
        if (code === 'permission-denied') {
          this._setSyncStatus('error', 'Access denied');
          if (typeof this._callbacks.onAccessDenied === 'function') {
            this._callbacks.onAccessDenied(this.user);
          }
          return;
        }
        if (!navigator.onLine || code === 'unavailable') {
          this._setSyncStatus('offline', 'Saved offline');
          return;
        }
        this._setSyncStatus('error', 'Sync error');
        return;
      }
      if (this._pendingCount === 0) {
        this._setSyncStatus(navigator.onLine ? 'synced' : 'offline');
      }
    },

    async init(callbacks = {}) {
      this._callbacks = callbacks || {};
      this.configured = isConfigured();

      if (!this.configured) {
        this._setSyncStatus('local', 'Local Mode');
        return { configured: false };
      }

      this._setSyncStatus('connecting', 'Connecting...');

      try {
        const [appMod, authMod, fsMod] = await Promise.all([
          import(`${CDN_BASE}/firebase-app.js`),
          import(`${CDN_BASE}/firebase-auth.js`),
          import(`${CDN_BASE}/firebase-firestore.js`)
        ]);

        this._fb = { appMod, authMod, fsMod };
        const existing = appMod.getApps();
        this._app = existing.length ? existing[0] : appMod.initializeApp(window.SATVIK_FIREBASE_CONFIG);

        // Initialize Firebase App Check (reCAPTCHA Enterprise) for Firebase AI Logic protection
        const appCheckKey = String(window.SATVIK_APP_CHECK_SITE_KEY || '').trim();
        if (appCheckKey) {
          try {
            const appCheckMod = await import(`${CDN_BASE}/firebase-app-check.js`);
            this._appCheckMod = appCheckMod;
            this._appCheck = appCheckMod.initializeAppCheck(this._app, {
              provider: new appCheckMod.ReCaptchaEnterpriseProvider(appCheckKey),
              isTokenAutoRefreshEnabled: true
            });
          } catch (acErr) {
            this._appCheckInitError = (acErr && acErr.message) || String(acErr);
            console.warn('[SatvikCloud] App Check init warning:', acErr);
          }
        }

        this._auth = authMod.getAuth(this._app);

        // Enable persistent IndexedDB offline cache (fallback cleanly in private tabs)
        try {
          this._db = fsMod.initializeFirestore(this._app, {
            localCache: fsMod.persistentLocalCache({
              tabManager: fsMod.persistentMultipleTabManager()
            })
          });
        } catch (cacheErr) {
          this._db = fsMod.getFirestore(this._app);
        }

        // Complete any pending mobile redirect sign-in result silently
        authMod.getRedirectResult(this._auth).catch(() => {});

        window.addEventListener('online', () => {
          if (this.user) this._setSyncStatus(this._pendingCount > 0 ? 'saving' : 'synced');
        });
        window.addEventListener('offline', () => {
          if (this.user) this._setSyncStatus('offline', 'Offline — changes saved locally');
        });

        this.ready = true;

        const unsubAuth = authMod.onAuthStateChanged(this._auth, async (user) => {
          this.user = user || null;
          this.unsubscribeAll();
          if (typeof this._callbacks.onAuthChange === 'function') {
            await this._callbacks.onAuthChange(this.user);
          }
        });
        this._authUnsub = unsubAuth;

        return { configured: true };
      } catch (err) {
        console.error('[SatvikCloud] Failed to initialize Firebase:', err);
        this._setSyncStatus('error', 'Cloud init failed');
        return { configured: true, error: err };
      }
    },

    async signInWithGoogle() {
      if (!this.ready || !this._auth || !this._fb) {
        throw new Error('Firebase Auth is not initialized.');
      }
      const { GoogleAuthProvider, signInWithPopup, signInWithRedirect } = this._fb.authMod;
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });

      const isStandalonePWA =
        (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
        window.navigator.standalone === true;

      try {
        if (isStandalonePWA && /iPhone|iPad|iPod/i.test(navigator.userAgent)) {
          await signInWithRedirect(this._auth, provider);
          return null;
        }
        const cred = await signInWithPopup(this._auth, provider);
        return cred.user;
      } catch (err) {
        if (
          err &&
          (err.code === 'auth/popup-blocked' ||
            err.code === 'auth/operation-not-supported-in-this-environment')
        ) {
          await signInWithRedirect(this._auth, provider);
          return null;
        }
        throw err;
      }
    },

    async signOut() {
      this.unsubscribeAll();
      if (this._auth && this._fb) {
        await this._fb.authMod.signOut(this._auth);
      }
      this.user = null;
      this._setSyncStatus('local', 'Signed out');
    },

    unsubscribeAll() {
      this._unsubs.forEach((fn) => {
        try { fn(); } catch (e) {}
      });
      this._unsubs = [];
    },

    async loadUserBundle(uid, daysBack = 45) {
      if (!this._db || !this._fb || !uid) return null;
      const { doc, getDoc, collection, getDocs, query, where, documentId } = this._fb.fsMod;
      const hhId = getHouseholdId();

      // Compute cutoff ISO date (YYYY-MM-DD) for recent logs
      const d = new Date();
      d.setDate(d.getDate() - daysBack);
      const cutoffISO = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

      try {
        const profileRef = doc(this._db, 'users', uid, 'meta', 'profile');
        const mealPlanRef = doc(this._db, 'users', uid, 'meta', 'mealPlan');
        const logsQuery = query(
          collection(this._db, 'users', uid, 'logs'),
          where(documentId(), '>=', cutoffISO)
        );
        const foodsCol = collection(this._db, 'households', hhId, 'foods');
        const mealsCol = collection(this._db, 'households', hhId, 'meals');
        const exCol = collection(this._db, 'households', hhId, 'exercises');
        const overridesCol = collection(this._db, 'households', hhId, 'receiptOverrides');
        const auditCol = collection(this._db, 'households', hhId, 'priceAuditLog');
        const memberGroceriesCol = collection(this._db, 'households', hhId, 'memberGroceries');
        const membersCol = collection(this._db, 'households', hhId, 'members');

        const [profileSnap, mealPlanSnap, logsSnap, foodsSnap, mealsSnap, exSnap, overridesSnap, auditSnap, memberGroceriesSnap, membersSnap] = await Promise.all([
          getDoc(profileRef),
          getDoc(mealPlanRef),
          getDocs(logsQuery),
          getDocs(foodsCol),
          getDocs(mealsCol),
          getDocs(exCol),
          getDocs(overridesCol),
          getDocs(auditCol),
          getDocs(memberGroceriesCol),
          getDocs(membersCol)
        ]);

        const logs = {};
        logsSnap.forEach((s) => {
          logs[s.id] = s.data();
        });

        const sharedFoods = [];
        foodsSnap.forEach((s) => sharedFoods.push(s.data()));

        const sharedMeals = [];
        mealsSnap.forEach((s) => sharedMeals.push(s.data()));

        const sharedExercises = [];
        exSnap.forEach((s) => sharedExercises.push(s.data()));

        const receiptOverrides = [];
        overridesSnap.forEach((s) => receiptOverrides.push(s.data()));

        const priceAuditLog = [];
        auditSnap.forEach((s) => priceAuditLog.push(s.data()));
        priceAuditLog.sort((a, b) => String(b.updatedAt || '').localeCompare(String(a.updatedAt || '')));

        const memberGroceries = {};
        memberGroceriesSnap.forEach((s) => {
          memberGroceries[s.id] = s.data();
        });

        const householdMembers = [];
        membersSnap.forEach((s) => {
          const data = s.data() || {};
          householdMembers.push({ email: s.id, ...data });
        });

        this._setSyncStatus(navigator.onLine ? 'synced' : 'offline');

        return {
          hasCloudProfile: profileSnap.exists(),
          profileMeta: profileSnap.exists() ? profileSnap.data() : null,
          mealPlan: mealPlanSnap.exists() ? mealPlanSnap.data() : null,
          logs,
          sharedFoods,
          sharedMeals,
          sharedExercises,
          receiptOverrides,
          priceAuditLog: priceAuditLog.slice(0, 200),
          memberGroceries,
          householdMembers
        };
      } catch (err) {
        if (err && err.code === 'permission-denied') {
          this._setSyncStatus('error', 'Not on household allowlist');
          if (typeof this._callbacks.onAccessDenied === 'function') {
            this._callbacks.onAccessDenied(this.user);
          }
          return { accessDenied: true };
        }
        throw err;
      }
    },

    subscribeHousehold({ onFoods, onMeals, onExercises, onReceiptOverrides, onPriceAuditLog, onMemberGroceries, onHouseholdMembers }) {
      if (!this._db || !this._fb) return;
      this.unsubscribeAll();
      const { collection, onSnapshot } = this._fb.fsMod;
      const hhId = getHouseholdId();

      const handleErr = (err) => {
        if (err && err.code === 'permission-denied' && typeof this._callbacks.onAccessDenied === 'function') {
          this._callbacks.onAccessDenied(this.user);
        }
      };

      if (typeof onFoods === 'function') {
        const unsub = onSnapshot(
          collection(this._db, 'households', hhId, 'foods'),
          (snap) => {
            const list = [];
            snap.forEach((s) => list.push(s.data()));
            onFoods(list);
          },
          handleErr
        );
        this._unsubs.push(unsub);
      }

      if (typeof onMeals === 'function') {
        const unsub = onSnapshot(
          collection(this._db, 'households', hhId, 'meals'),
          (snap) => {
            const list = [];
            snap.forEach((s) => list.push(s.data()));
            onMeals(list);
          },
          handleErr
        );
        this._unsubs.push(unsub);
      }

      if (typeof onExercises === 'function') {
        const unsub = onSnapshot(
          collection(this._db, 'households', hhId, 'exercises'),
          (snap) => {
            const list = [];
            snap.forEach((s) => list.push(s.data()));
            onExercises(list);
          },
          handleErr
        );
        this._unsubs.push(unsub);
      }

      if (typeof onReceiptOverrides === 'function') {
        const unsub = onSnapshot(
          collection(this._db, 'households', hhId, 'receiptOverrides'),
          (snap) => {
            const list = [];
            snap.forEach((s) => list.push(s.data()));
            onReceiptOverrides(list);
          },
          handleErr
        );
        this._unsubs.push(unsub);
      }

      if (typeof onPriceAuditLog === 'function') {
        const unsub = onSnapshot(
          collection(this._db, 'households', hhId, 'priceAuditLog'),
          (snap) => {
            const list = [];
            snap.forEach((s) => list.push(s.data()));
            list.sort((a, b) => String(b.updatedAt || '').localeCompare(String(a.updatedAt || '')));
            onPriceAuditLog(list.slice(0, 200));
          },
          handleErr
        );
        this._unsubs.push(unsub);
      }

      if (typeof onMemberGroceries === 'function') {
        const unsub = onSnapshot(
          collection(this._db, 'households', hhId, 'memberGroceries'),
          (snap) => {
            const map = {};
            snap.forEach((s) => {
              map[s.id] = s.data();
            });
            onMemberGroceries(map);
          },
          handleErr
        );
        this._unsubs.push(unsub);
      }

      if (typeof onHouseholdMembers === 'function') {
        const unsub = onSnapshot(
          collection(this._db, 'households', hhId, 'members'),
          (snap) => {
            const list = [];
            snap.forEach((s) => {
              const data = s.data() || {};
              list.push({ email: s.id, ...data });
            });
            onHouseholdMembers(list);
          },
          handleErr
        );
        this._unsubs.push(unsub);
      }
    },

    async loadDayLog(uid, dateISO) {
      if (!this._db || !this._fb || !uid || !dateISO) return null;
      const { doc, getDoc } = this._fb.fsMod;
      try {
        const snap = await getDoc(doc(this._db, 'users', uid, 'logs', dateISO));
        return snap.exists() ? snap.data() : null;
      } catch (e) {
        return null;
      }
    },

    saveProfileMeta(uid, metaObj, debounceMs = 450) {
      if (!this._db || !this._fb || !uid) return;
      const key = `profile:${uid}`;
      clearTimeout(this._timers[key]);
      this._timers[key] = setTimeout(async () => {
        this._beginWrite();
        try {
          const { doc, setDoc } = this._fb.fsMod;
          const payload = sanitizeForFirestore({
            ...metaObj,
            updatedAt: new Date().toISOString()
          });
          await setDoc(doc(this._db, 'users', uid, 'meta', 'profile'), payload, { merge: true });
          this._endWrite(null);
        } catch (err) {
          this._endWrite(err);
        }
      }, debounceMs);
    },

    saveDayLog(uid, dateISO, dayLog, debounceMs = 350) {
      if (!this._db || !this._fb || !uid || !dateISO || !dayLog) return;
      const key = `log:${uid}:${dateISO}`;
      clearTimeout(this._timers[key]);
      this._timers[key] = setTimeout(async () => {
        this._beginWrite();
        try {
          const { doc, setDoc } = this._fb.fsMod;
          const payload = sanitizeForFirestore({
            ...dayLog,
            date: dateISO,
            updatedAt: new Date().toISOString()
          });
          await setDoc(doc(this._db, 'users', uid, 'logs', dateISO), payload);
          this._endWrite(null);
        } catch (err) {
          this._endWrite(err);
        }
      }, debounceMs);
    },

    async upsertSharedFood(food) {
      if (!this._db || !this._fb || !this.user || !food || !food.id) return;
      const id = docIdSafe(food.id);
      if (!id) return;
      this._beginWrite();
      try {
        const { doc, setDoc } = this._fb.fsMod;
        const payload = sanitizeForFirestore({
          ...food,
          updatedAt: new Date().toISOString(),
          updatedBy: this.user.email || this.user.uid
        });
        await setDoc(doc(this._db, 'households', getHouseholdId(), 'foods', id), payload, { merge: true });
        this._endWrite(null);
      } catch (err) {
        this._endWrite(err);
      }
    },

    async deleteSharedFood(foodId) {
      if (!this._db || !this._fb || !this.user || !foodId) return;
      const id = docIdSafe(foodId);
      this._beginWrite();
      try {
        const { doc, deleteDoc } = this._fb.fsMod;
        await deleteDoc(doc(this._db, 'households', getHouseholdId(), 'foods', id));
        this._endWrite(null);
      } catch (err) {
        this._endWrite(err);
      }
    },

    async upsertSharedMeal(meal) {
      if (!this._db || !this._fb || !this.user || !meal || !meal.id) return;
      const id = docIdSafe(meal.id);
      if (!id) return;
      this._beginWrite();
      try {
        const { doc, setDoc } = this._fb.fsMod;
        const payload = sanitizeForFirestore({
          ...meal,
          updatedAt: new Date().toISOString(),
          updatedBy: this.user.email || this.user.uid
        });
        await setDoc(doc(this._db, 'households', getHouseholdId(), 'meals', id), payload, { merge: true });
        this._endWrite(null);
      } catch (err) {
        this._endWrite(err);
      }
    },

    async deleteSharedMeal(mealId) {
      if (!this._db || !this._fb || !this.user || !mealId) return;
      const id = docIdSafe(mealId);
      this._beginWrite();
      try {
        const { doc, deleteDoc } = this._fb.fsMod;
        await deleteDoc(doc(this._db, 'households', getHouseholdId(), 'meals', id));
        this._endWrite(null);
      } catch (err) {
        this._endWrite(err);
      }
    },

    async upsertSharedExercise(ex) {
      if (!this._db || !this._fb || !this.user || !ex || !ex.id) return;
      const id = docIdSafe(ex.id);
      if (!id) return;
      this._beginWrite();
      try {
        const { doc, setDoc } = this._fb.fsMod;
        const payload = sanitizeForFirestore({
          ...ex,
          updatedAt: new Date().toISOString(),
          updatedBy: this.user.email || this.user.uid
        });
        await setDoc(doc(this._db, 'households', getHouseholdId(), 'exercises', id), payload, { merge: true });
        this._endWrite(null);
      } catch (err) {
        this._endWrite(err);
      }
    },

    async upsertReceiptOverride(overrideObj) {
      if (!this._db || !this._fb || !this.user || !overrideObj || !overrideObj.foodId) return;
      const id = docIdSafe(overrideObj.foodId);
      if (!id) return;
      this._beginWrite();
      try {
        const { doc, setDoc } = this._fb.fsMod;
        const payload = sanitizeForFirestore({
          foodId: overrideObj.foodId,
          pricePer100g: overrideObj.pricePer100g ?? null,
          pricePerUnit: overrideObj.pricePerUnit ?? null,
          packPrice: overrideObj.packPrice ?? null,
          packSize: overrideObj.packSize ?? null,
          yieldFactor: overrideObj.yieldFactor ?? 1.0,
          currency: overrideObj.currency || 'CAD',
          priceSource: 'User Receipt',
          priceUpdatedAt: overrideObj.priceUpdatedAt || new Date().toISOString().slice(0, 10),
          updatedAt: new Date().toISOString(),
          updatedBy: this.user.email || this.user.uid
        });
        await setDoc(doc(this._db, 'households', getHouseholdId(), 'receiptOverrides', id), payload, { merge: true });
        this._endWrite(null);
      } catch (err) {
        this._endWrite(err);
      }
    },

    async deleteReceiptOverride(foodId) {
      if (!this._db || !this._fb || !this.user || !foodId) return;
      const id = docIdSafe(foodId);
      if (!id) return;
      this._beginWrite();
      try {
        const { doc, deleteDoc } = this._fb.fsMod;
        await deleteDoc(doc(this._db, 'households', getHouseholdId(), 'receiptOverrides', id));
        this._endWrite(null);
      } catch (err) {
        this._endWrite(err);
      }
    },

    async appendPriceAuditLog(auditEntry) {
      if (!this._db || !this._fb || !this.user || !auditEntry || !auditEntry.id) return;
      const id = docIdSafe(auditEntry.id);
      if (!id) return;
      this._beginWrite();
      try {
        const { doc, setDoc } = this._fb.fsMod;
        const payload = sanitizeForFirestore({
          ...auditEntry,
          updatedBy: auditEntry.updatedBy || this.user.email || this.user.uid,
          updatedAt: auditEntry.updatedAt || new Date().toISOString()
        });
        await setDoc(doc(this._db, 'households', getHouseholdId(), 'priceAuditLog', id), payload);
        this._endWrite(null);
      } catch (err) {
        this._endWrite(err);
      }
    },

    saveMealPlan(uid, mealPlanObj, debounceMs = 450) {
      if (!this._db || !this._fb || !uid || !mealPlanObj) return;
      const key = `mealPlan:${uid}`;
      clearTimeout(this._timers[key]);
      this._timers[key] = setTimeout(async () => {
        this._beginWrite();
        try {
          const { doc, setDoc } = this._fb.fsMod;
          const payload = sanitizeForFirestore({
            ...mealPlanObj,
            updatedAt: new Date().toISOString()
          });
          await setDoc(doc(this._db, 'users', uid, 'meta', 'mealPlan'), payload);
          this._endWrite(null);
        } catch (err) {
          this._endWrite(err);
        }
      }, debounceMs);
    },

    saveMemberGrocerySummary(uid, summaryObj, debounceMs = 500) {
      if (!this._db || !this._fb || !uid || !summaryObj) return;
      const key = `memberGroceries:${uid}`;
      clearTimeout(this._timers[key]);
      this._timers[key] = setTimeout(async () => {
        this._beginWrite();
        try {
          const { doc, setDoc } = this._fb.fsMod;
          const payload = sanitizeForFirestore({
            ...summaryObj,
            uid,
            updatedAt: new Date().toISOString()
          });
          await setDoc(doc(this._db, 'households', getHouseholdId(), 'memberGroceries', docIdSafe(uid)), payload);
          this._endWrite(null);
        } catch (err) {
          this._endWrite(err);
        }
      }, debounceMs);
    },

    async inviteHouseholdMember(rawEmail, displayName = '') {
      if (!this._db || !this._fb || !this.user) {
        throw new Error('Sign in with Google to invite household members.');
      }
      const email = String(rawEmail || '').trim().toLowerCase();
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        throw new Error('Please enter a valid Gmail or Google account email address.');
      }
      this._beginWrite();
      try {
        const { doc, setDoc } = this._fb.fsMod;
        const payload = sanitizeForFirestore({
          email,
          name: String(displayName || '').trim(),
          role: 'member',
          invitedBy: this.user.email || this.user.uid,
          invitedAt: new Date().toISOString()
        });
        await setDoc(doc(this._db, 'households', getHouseholdId(), 'members', email), payload, { merge: true });
        this._endWrite(null);
        return payload;
      } catch (err) {
        this._endWrite(err);
        throw err;
      }
    },

    async removeHouseholdMember(rawEmail) {
      if (!this._db || !this._fb || !this.user) {
        throw new Error('Sign in with Google to manage household members.');
      }
      const email = String(rawEmail || '').trim().toLowerCase();
      if (!email) return;
      this._beginWrite();
      try {
        const { doc, deleteDoc } = this._fb.fsMod;
        await deleteDoc(doc(this._db, 'households', getHouseholdId(), 'members', email));
        this._endWrite(null);
      } catch (err) {
        this._endWrite(err);
        throw err;
      }
    },

    async migrateLocalStateToCloud(uid, localState, baseFoodIds, baseMealIds, baseExerciseIds) {
      if (!this._db || !this._fb || !uid || !localState) return;
      const { doc, writeBatch } = this._fb.fsMod;
      const hhId = getHouseholdId();
      const nowISO = new Date().toISOString();

      this._beginWrite();
      try {
        // Chunk operations at <= 400 writes per batch (Firestore limit is 500)
        const ops = [];

        ops.push({
          ref: doc(this._db, 'users', uid, 'meta', 'profile'),
          data: sanitizeForFirestore({
            schemaVersion: Number(localState.schemaVersion) || 9,
            onboarded: Boolean(localState.onboarded),
            lastBackupAt: localState.lastBackupAt || null,
            profile: {
              currency: 'CAD',
              weeklyBudgetTarget: null,
              dailyFoodBudget: null,
              ...(localState.profile || {})
            },
            archivedFoods: localState.archivedFoods || {},
            hiddenBaseMealIds: Array.isArray(localState.hiddenBaseMealIds) ? localState.hiddenBaseMealIds : [],
            uiPrefs: localState.uiPrefs || { presetsCollapsed: null, theme: 'light', walkthroughSeen: false },
            migratedFromLocalAt: nowISO,
            updatedAt: nowISO
          }),
          merge: true
        });

        if (localState.mealPlan && typeof localState.mealPlan === 'object') {
          ops.push({
            ref: doc(this._db, 'users', uid, 'meta', 'mealPlan'),
            data: sanitizeForFirestore({
              ...localState.mealPlan,
              updatedAt: nowISO
            }),
            merge: false
          });
        }

        const logs = localState.logs || {};
        Object.keys(logs).forEach((dateISO) => {
          if (/^\d{4}-\d{2}-\d{2}$/.test(dateISO) && logs[dateISO]) {
            ops.push({
              ref: doc(this._db, 'users', uid, 'logs', dateISO),
              data: sanitizeForFirestore({
                ...logs[dateISO],
                date: dateISO,
                updatedAt: nowISO
              }),
              merge: false
            });
          }
        });

        // Upload custom foods to shared foods collection, and built-in User Receipt overrides to receiptOverrides
        (localState.foods || []).forEach((f) => {
          if (!f || !f.id) return;
          const isCustom = Boolean(f.isUserCustom) || !baseFoodIds.has(f.id);
          const isReceiptOverride = f.priceSource === 'User Receipt';
          if (isCustom) {
            ops.push({
              ref: doc(this._db, 'households', hhId, 'foods', docIdSafe(f.id)),
              data: sanitizeForFirestore({
                ...f,
                updatedAt: nowISO,
                updatedBy: (this.user && this.user.email) || uid
              }),
              merge: true
            });
          } else if (isReceiptOverride) {
            ops.push({
              ref: doc(this._db, 'households', hhId, 'receiptOverrides', docIdSafe(f.id)),
              data: sanitizeForFirestore({
                foodId: f.id,
                pricePer100g: f.pricePer100g ?? null,
                pricePerUnit: f.pricePerUnit ?? null,
                packPrice: f.packPrice ?? null,
                packSize: f.packSize ?? null,
                yieldFactor: f.yieldFactor ?? 1.0,
                currency: f.currency || 'CAD',
                priceSource: 'User Receipt',
                priceUpdatedAt: f.priceUpdatedAt || nowISO.slice(0, 10),
                updatedAt: nowISO,
                updatedBy: (this.user && this.user.email) || uid
              }),
              merge: true
            });
          }
        });

        // Upload local priceAuditLog entries (up to last 200)
        (Array.isArray(localState.priceAuditLog) ? localState.priceAuditLog.slice(0, 200) : []).forEach((entry) => {
          if (entry && entry.id) {
            ops.push({
              ref: doc(this._db, 'households', hhId, 'priceAuditLog', docIdSafe(entry.id)),
              data: sanitizeForFirestore({
                ...entry,
                updatedAt: entry.updatedAt || nowISO,
                updatedBy: entry.updatedBy || (this.user && this.user.email) || uid
              }),
              merge: false
            });
          }
        });

        // Upload custom meals
        (localState.customMeals || []).forEach((m) => {
          const isCustom = Boolean(m.isUserCustom) || !baseMealIds.has(m.id);
          if (isCustom && m.id) {
            ops.push({
              ref: doc(this._db, 'households', hhId, 'meals', docIdSafe(m.id)),
              data: sanitizeForFirestore({
                ...m,
                updatedAt: nowISO,
                updatedBy: (this.user && this.user.email) || uid
              }),
              merge: true
            });
          }
        });

        // Upload custom exercises (preserving optional Phase 5B met/source/sourceRef fields)
        (localState.exercisesLib || []).forEach((e) => {
          if ((!baseExerciseIds.has(e.id) || e.isUserCustom) && e.id) {
            ops.push({
              ref: doc(this._db, 'households', hhId, 'exercises', docIdSafe(e.id)),
              data: sanitizeForFirestore({
                ...e,
                updatedAt: nowISO,
                updatedBy: (this.user && this.user.email) || uid
              }),
              merge: true
            });
          }
        });

        for (let i = 0; i < ops.length; i += 400) {
          const batch = writeBatch(this._db);
          ops.slice(i, i + 400).forEach((op) => {
            if (op.merge) {
              batch.set(op.ref, op.data, { merge: true });
            } else {
              batch.set(op.ref, op.data);
            }
          });
          await batch.commit();
        }

        this._endWrite(null);
        return { uploadedCount: ops.length };
      } catch (err) {
        this._endWrite(err);
        throw err;
      }
    },

    /* ---------------- PHASE 7A: FIREBASE AI LOGIC (GEMINI VISION) ---------------- */
    _aiMod: null,
    _aiInstance: null,
    _appCheckMod: null,
    _appCheck: null,
    _appCheckInitError: '',

    async initAI() {
      if (!this.ready || !this._app) {
        const err = new Error('Firebase is not initialized yet.');
        err.code = 'AI_NOT_ENABLED';
        throw err;
      }
      if (this._aiInstance && this._aiMod) {
        return { ai: this._aiInstance, aiMod: this._aiMod };
      }
      try {
        const aiMod = await import(`${CDN_BASE}/firebase-ai.js`);
        const aiOpts = { backend: new aiMod.GoogleAIBackend() };
        if (this._appCheck) {
          aiOpts.useLimitedUseAppCheckTokens = true;
        }
        const ai = aiMod.getAI(this._app, aiOpts);
        this._aiMod = aiMod;
        this._aiInstance = ai;
        return { ai, aiMod };
      } catch (err) {
        const wrapped = new Error('Could not load Firebase AI Logic SDK. Check your internet connection.');
        wrapped.code = 'AI_SDK_LOAD_FAILED';
        wrapped.cause = err;
        throw wrapped;
      }
    },

    async generateVisionJson({ modelName = 'gemini-3.5-flash-lite', promptText, imageBase64, mimeType = 'image/jpeg', responseSchema }) {
      if (!navigator.onLine) {
        const err = new Error('You are offline. Photo analysis requires an internet connection.');
        err.code = 'OFFLINE';
        throw err;
      }
      const ver = window.SATVIK_APP_VERSION || 'unknown';
      if (this._appCheckInitError) {
        throw new Error(`App Check failed to initialize (${ver}): ${this._appCheckInitError}`);
      }
      if (this._appCheck && this._appCheckMod && typeof this._appCheckMod.getToken === 'function') {
        try {
          await this._appCheckMod.getToken(this._appCheck, false);
        } catch (tokErr) {
          const tMsg = (tokErr && tokErr.message) || String(tokErr);
          throw new Error(`App Check token exchange failed (${ver}): ${tMsg}. Verify your reCAPTCHA v3 Secret Key is saved in Firebase Console -> App Check -> Apps and that "${window.location.hostname}" is in your reCAPTCHA domains.`);
        }
      }
      const { ai, aiMod } = await this.initAI();
      try {
        const model = aiMod.getGenerativeModel(ai, {
          model: modelName,
          generationConfig: {
            temperature: 0.25,
            responseMimeType: 'application/json',
            responseSchema
          }
        });

        const result = await model.generateContent([
          promptText,
          {
            inlineData: {
              mimeType,
              data: imageBase64
            }
          }
        ]);

        const response = result && result.response;
        const text = response && typeof response.text === 'function' ? response.text() : '';
        if (!text) {
          throw new Error('AI returned an empty response. Try a clearer photo.');
        }
        return text;
      } catch (err) {
        const msg = String((err && err.message) || err || '');
        if (/app check/i.test(msg)) {
          throw new Error(`App Check rejected (${ver}): ${msg}`);
        }
        if (/403|permission|not enabled|api has not been used|firebaseai/i.test(msg)) {
          const wrapped = new Error(`Firebase AI Logic is not enabled on this Firebase project yet (${ver}). Enable "AI Logic -> Gemini Developer API (Free Tier)" in Firebase Console, or add a local Gemini API key below.`);
          wrapped.code = 'AI_NOT_ENABLED';
          wrapped.cause = err;
          throw wrapped;
        }
        if (/429|quota|rate limit|resource exhausted/i.test(msg)) {
          const wrapped = new Error('Gemini free-tier rate limit reached. Wait ~30 seconds and try again.');
          wrapped.code = 'RATE_LIMITED';
          wrapped.cause = err;
          throw wrapped;
        }
        throw err;
      }
    }
  };

  window.SatvikCloud = SatvikCloud;
})();

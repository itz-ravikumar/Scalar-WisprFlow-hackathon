const DB_NAME = 'bolKhataDB';
const DB_VERSION = 1;
const STORES = {
  CUSTOMERS: 'customers',
  TRANSACTIONS: 'transactions',
  SETTINGS: 'settings',
};

const DEFAULT_PROFILE = {
  storeName: 'Gupta Kirana & General Store',
  phone: '',
  upiVpa: '',
};

function safeJsonParse(raw, fallback) {
  if (!raw || typeof raw !== 'string') return fallback;
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

/**
 * Normalize legacy localStorage string values into structured v2 state.
 */
export function normalizeMigratedData({ rawCustomers, rawTodayTx, rawLang, rawProfile } = {}) {
  const parsedCustomers = safeJsonParse(rawCustomers, null);
  const parsedTodayTx = safeJsonParse(rawTodayTx, []);
  const parsedProfile = safeJsonParse(rawProfile, null);

  return {
    customers: Array.isArray(parsedCustomers) ? parsedCustomers : null,
    todayTransactions: Array.isArray(parsedTodayTx) ? parsedTodayTx : [],
    lang: typeof rawLang === 'string' && rawLang.trim() ? rawLang.trim() : 'hi',
    profile:
      parsedProfile && typeof parsedProfile === 'object'
        ? { ...DEFAULT_PROFILE, ...parsedProfile }
        : { ...DEFAULT_PROFILE },
  };
}

/**
 * Build a versioned JSON backup payload.
 */
export function buildBackupPayload({ customers = [], todayTransactions = [], profile = DEFAULT_PROFILE, lang = 'hi' }) {
  return {
    version: 1,
    app: 'bol-khata',
    exportedAt: new Date().toISOString(),
    data: {
      customers,
      todayTransactions,
      profile: { ...DEFAULT_PROFILE, ...profile },
      lang,
    },
  };
}

/**
 * Validate a parsed backup JSON payload before restoring.
 */
export function validateBackupPayload(payload) {
  if (!payload || typeof payload !== 'object') {
    return { ok: false, error: 'Backup file must be a JSON object.' };
  }
  const data = payload.data ?? payload;
  if (!Array.isArray(data.customers)) {
    return { ok: false, error: 'Backup is missing a valid customers array.' };
  }
  for (const c of data.customers) {
    if (!c || typeof c !== 'object' || !c.id || !c.name) {
      return { ok: false, error: 'Each customer record must include id and name.' };
    }
    if (typeof c.balance !== 'number' || !Number.isFinite(c.balance) || c.balance < 0) {
      return { ok: false, error: `Invalid balance for customer "${c.name}".` };
    }
  }
  if (data.todayTransactions !== undefined && !Array.isArray(data.todayTransactions)) {
    return { ok: false, error: 'todayTransactions must be an array.' };
  }
  return { ok: true, data };
}

function openDb() {
  if (typeof indexedDB === 'undefined') {
    return Promise.resolve(null);
  }
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = (event) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains(STORES.CUSTOMERS)) {
        db.createObjectStore(STORES.CUSTOMERS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORES.TRANSACTIONS)) {
        db.createObjectStore(STORES.TRANSACTIONS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORES.SETTINGS)) {
        db.createObjectStore(STORES.SETTINGS, { keyPath: 'key' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function runTx(db, storeName, mode, fn) {
  if (!db) return Promise.resolve(null);
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, mode);
    const store = tx.objectStore(storeName);
    const req = fn(store);
    tx.oncomplete = () => resolve(req ? req.result : true);
    tx.onerror = () => reject(tx.error);
  });
}

export async function loadAllFromDb(initialCustomers) {
  const db = await openDb();
  if (!db) {
    return {
      customers: initialCustomers,
      todayTransactions: [],
      lang: 'hi',
      profile: { ...DEFAULT_PROFILE },
      storageMode: 'memory',
    };
  }

  const migratedFlag = await runTx(db, STORES.SETTINGS, 'readonly', (s) => s.get('migratedFromLocalStorage'));

  if (!migratedFlag?.value && typeof localStorage !== 'undefined') {
    const migrated = normalizeMigratedData({
      rawCustomers: localStorage.getItem('bol_khata_customers'),
      rawTodayTx: localStorage.getItem('bol_khata_today_tx'),
      rawLang: localStorage.getItem('bol_khata_lang'),
      rawProfile: localStorage.getItem('bol_khata_profile'),
    });
    const customersToSave = migrated.customers ?? initialCustomers;
    await replaceAllInDb({
      customers: customersToSave,
      todayTransactions: migrated.todayTransactions,
      lang: migrated.lang,
      profile: migrated.profile,
    });
    await runTx(db, STORES.SETTINGS, 'readwrite', (s) =>
      s.put({ key: 'migratedFromLocalStorage', value: true })
    );
  }

  const [customers, todayTransactions, langSetting, profileSetting] = await Promise.all([
    runTx(db, STORES.CUSTOMERS, 'readonly', (s) => s.getAll()),
    runTx(db, STORES.TRANSACTIONS, 'readonly', (s) => s.getAll()),
    runTx(db, STORES.SETTINGS, 'readonly', (s) => s.get('lang')),
    runTx(db, STORES.SETTINGS, 'readonly', (s) => s.get('profile')),
  ]);

  const sortedTx = (todayTransactions || []).sort(
    (a, b) => Date.parse(b.timestamp || 0) - Date.parse(a.timestamp || 0)
  );

  return {
    customers: customers?.length ? customers : initialCustomers,
    todayTransactions: sortedTx,
    lang: langSetting?.value || 'hi',
    profile: profileSetting?.value ? { ...DEFAULT_PROFILE, ...profileSetting.value } : { ...DEFAULT_PROFILE },
    storageMode: 'indexeddb',
  };
}

export async function replaceAllInDb({ customers, todayTransactions, lang, profile }) {
  const db = await openDb();
  if (!db) return;

  await new Promise((resolve, reject) => {
    const tx = db.transaction([STORES.CUSTOMERS, STORES.TRANSACTIONS, STORES.SETTINGS], 'readwrite');
    const cStore = tx.objectStore(STORES.CUSTOMERS);
    const tStore = tx.objectStore(STORES.TRANSACTIONS);
    const sStore = tx.objectStore(STORES.SETTINGS);

    if (Array.isArray(customers)) {
      cStore.clear();
      for (const c of customers) cStore.put(c);
    }
    if (Array.isArray(todayTransactions)) {
      tStore.clear();
      for (const t of todayTransactions) tStore.put(t);
    }
    if (lang) sStore.put({ key: 'lang', value: lang });
    if (profile) sStore.put({ key: 'profile', value: profile });

    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function saveSettingInDb(key, value) {
  const db = await openDb();
  if (!db) return;
  await runTx(db, STORES.SETTINGS, 'readwrite', (s) => s.put({ key, value }));
}

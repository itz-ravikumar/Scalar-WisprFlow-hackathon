import { useState, useEffect, useCallback, useRef } from 'react';
import { INITIAL_CUSTOMERS } from '../data/mockCustomers';
import {
  loadAllFromDb,
  replaceAllInDb,
  saveSettingInDb,
  buildBackupPayload,
  validateBackupPayload,
} from '../storage/db';
import {
  applyTransactionToCustomers,
  revertTransactionFromCustomers,
} from './ledgerReducers';

const DEFAULT_PROFILE = {
  storeName: 'Gupta Kirana & General Store',
  phone: '',
  upiVpa: '',
};

export function useLedgerStore() {
  const [isHydrated, setIsHydrated] = useState(false);
  const [storageMode, setStorageMode] = useState('indexeddb');
  const [currentLang, setCurrentLangState] = useState('hi');
  const [customers, setCustomers] = useState(INITIAL_CUSTOMERS);
  const [todayTransactions, setTodayTransactions] = useState([]);
  const [shopProfile, setShopProfileState] = useState(DEFAULT_PROFILE);

  const customersRef = useRef(customers);
  const todayTxRef = useRef(todayTransactions);

  useEffect(() => {
    customersRef.current = customers;
  }, [customers]);

  useEffect(() => {
    todayTxRef.current = todayTransactions;
  }, [todayTransactions]);

  useEffect(() => {
    let active = true;
    loadAllFromDb(INITIAL_CUSTOMERS)
      .then((loaded) => {
        if (!active) return;
        customersRef.current = loaded.customers;
        todayTxRef.current = loaded.todayTransactions;
        setCustomers(loaded.customers);
        setTodayTransactions(loaded.todayTransactions);
        setCurrentLangState(loaded.lang);
        setShopProfileState(loaded.profile);
        setStorageMode(loaded.storageMode);
        setIsHydrated(true);
      })
      .catch((err) => {
        console.warn('IndexedDB hydration failed, using defaults:', err);
        if (active) {
          setStorageMode('memory');
          setIsHydrated(true);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const setCurrentLang = useCallback((lang) => {
    setCurrentLangState(lang);
    saveSettingInDb('lang', lang).catch((e) => console.warn('Failed to save lang:', e));
  }, []);

  const setShopProfile = useCallback((profile) => {
    setShopProfileState(profile);
    saveSettingInDb('profile', profile).catch((e) => console.warn('Failed to save profile:', e));
  }, []);

  const saveTransaction = useCallback((tx) => {
    const txId = tx.id || `tx_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const normalizedTx = { ...tx, id: txId };

    const nextCustomers = applyTransactionToCustomers(customersRef.current, normalizedTx);
    const nextTx = [normalizedTx, ...todayTxRef.current];

    customersRef.current = nextCustomers;
    todayTxRef.current = nextTx;
    setCustomers(nextCustomers);
    setTodayTransactions(nextTx);

    replaceAllInDb({ customers: nextCustomers, todayTransactions: nextTx }).catch((e) =>
      console.warn('Failed to persist transaction to IndexedDB:', e)
    );
  }, []);

  const undoLast = useCallback(() => {
    if (todayTxRef.current.length === 0) return;
    const lastTx = todayTxRef.current[0];
    const nextTx = todayTxRef.current.slice(1);
    const nextCustomers = revertTransactionFromCustomers(customersRef.current, lastTx);

    customersRef.current = nextCustomers;
    todayTxRef.current = nextTx;
    setCustomers(nextCustomers);
    setTodayTransactions(nextTx);

    replaceAllInDb({ customers: nextCustomers, todayTransactions: nextTx }).catch((e) =>
      console.warn('Failed to persist undo to IndexedDB:', e)
    );
  }, []);

  const resetData = useCallback(async () => {
    customersRef.current = INITIAL_CUSTOMERS;
    todayTxRef.current = [];
    setCustomers(INITIAL_CUSTOMERS);
    setTodayTransactions([]);
    await replaceAllInDb({ customers: INITIAL_CUSTOMERS, todayTransactions: [] });
  }, []);

  const exportBackup = useCallback(() => {
    return buildBackupPayload({
      customers: customersRef.current,
      todayTransactions: todayTxRef.current,
      profile: shopProfile,
      lang: currentLang,
    });
  }, [shopProfile, currentLang]);

  const importBackup = useCallback(async (rawJsonText) => {
    let parsed;
    try {
      parsed = JSON.parse(rawJsonText);
    } catch {
      return { ok: false, error: 'Invalid JSON file.' };
    }
    const validation = validateBackupPayload(parsed);
    if (!validation.ok) return validation;

    const { customers: nextCustomers, todayTransactions: nextTx = [], profile, lang } = validation.data;
    customersRef.current = nextCustomers;
    todayTxRef.current = nextTx;
    setCustomers(nextCustomers);
    setTodayTransactions(nextTx);
    if (profile) setShopProfileState({ ...DEFAULT_PROFILE, ...profile });
    if (lang) setCurrentLangState(lang);

    await replaceAllInDb({
      customers: nextCustomers,
      todayTransactions: nextTx,
      profile: profile ? { ...DEFAULT_PROFILE, ...profile } : undefined,
      lang,
    });
    return { ok: true, count: nextCustomers.length };
  }, []);

  return {
    isHydrated,
    storageMode,
    currentLang,
    setCurrentLang,
    customers,
    todayTransactions,
    shopProfile,
    setShopProfile,
    saveTransaction,
    undoLast,
    resetData,
    exportBackup,
    importBackup,
  };
}

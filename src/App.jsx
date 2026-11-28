import React, { useState, useMemo, useEffect, lazy, Suspense } from 'react';
import ScenarioBar from './components/ScenarioBar';
import SoundboxLedger from './components/SoundboxLedger';
import CustomerLedger from './components/CustomerLedger';
import { useLedgerStore } from './hooks/useLedgerStore';

const CustomerDetailModal = lazy(() => import('./components/CustomerDetailModal'));
const DailySummaryModal = lazy(() => import('./components/DailySummaryModal'));
const WhatsAppSlipModal = lazy(() => import('./components/WhatsAppSlipModal'));
const SpeedBenchmarkModal = lazy(() => import('./components/SpeedBenchmarkModal'));
const ShopSettingsModal = lazy(() => import('./components/ShopSettingsModal'));
const QuickEntrySheet = lazy(() => import('./components/QuickEntrySheet'));
import { SUPPORTED_LANGUAGES } from './engine/i18n';
import { formatIndianCurrency } from './engine/indicNumberParser';
import {
  Store,
  Calendar,
  Timer,
  RefreshCw,
  Globe,
  Settings
} from 'lucide-react';

export default function App() {
  const {
    isHydrated,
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
  } = useLedgerStore();

  // Modals (store IDs so open modals always reflect latest customer balance)
  const [selectedCustomerId, setSelectedCustomerId] = useState(null);
  const [whatsAppCustomerId, setWhatsAppCustomerId] = useState(null);
  const [isSummaryOpen, setIsSummaryOpen] = useState(false);
  const [isBenchmarkOpen, setIsBenchmarkOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isQuickEntryOpen, setIsQuickEntryOpen] = useState(false);
  const [hardwareViewMode, setHardwareViewMode] = useState(false);
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const goOnline = () => setIsOnline(true);
    const goOffline = () => setIsOnline(false);
    window.addEventListener('online', goOnline);
    window.addEventListener('offline', goOffline);
    return () => {
      window.removeEventListener('online', goOnline);
      window.removeEventListener('offline', goOffline);
    };
  }, []);

  const selectedCustomer = useMemo(
    () => customers.find((c) => c.id === selectedCustomerId) || null,
    [customers, selectedCustomerId]
  );
  const whatsAppCustomer = useMemo(
    () => customers.find((c) => c.id === whatsAppCustomerId) || null,
    [customers, whatsAppCustomerId]
  );

  const activeLangObj =
    SUPPORTED_LANGUAGES.find((l) => l.id === currentLang) || SUPPORTED_LANGUAGES[0];

  const todayTotalVolume = useMemo(
    () => todayTransactions.reduce((sum, tx) => sum + (tx.amount || 0), 0),
    [todayTransactions]
  );

  const handleRecordUpiPayment = (customer) => {
    if (!customer || customer.balance <= 0) return;
    saveTransaction({
      customerId: customer.id,
      customerName: customer.name,
      type: 'JAMA',
      amount: customer.balance,
      note: 'UPI Payment Received',
      timestamp: new Date().toISOString(),
      confirmedBy: 'upi_slip',
    });
  };

  const handleResetData = () => {
    if (window.confirm('Reset all customer records to Pan-India default Kirana data?')) {
      resetData();
    }
  };

  if (!isHydrated) {
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center text-brass font-mono text-sm">
        Loading Bol-Khata Ledger...
      </div>
    );
  }

  const handleSelectScenario = (scenario) => {
    if (scenario.lang && scenario.lang !== currentLang) {
      setCurrentLang(scenario.lang);
    }
    if (window.__simulateKiranaVoice) {
      window.__simulateKiranaVoice(scenario.transcript, scenario.lang);
    }
  };

  return (
    <div className="min-h-screen bg-surface flex flex-col text-[#e2e2e6]">
      {/* 1. Top Voice Scenario Strip */}
      <ScenarioBar
        onSelectScenario={handleSelectScenario}
        currentLang={currentLang}
      />

      {/* 2. Obsidian & Brushed Metallic Store Header */}
      <header className="bg-surface-low border-b border-surface-high/60 shadow-[0_6px_18px_rgba(0,0,0,0.55)] relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          {/* Left: Brass Stamped Store Identity */}
          <div className="flex items-center space-x-3.5">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-brass to-brass-container p-[2px] shadow-[0_4px_10px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.3)] shrink-0">
              <div className="w-full h-full rounded-[10px] bg-surface-lowest flex items-center justify-center">
                <Store className="w-5 h-5 text-brass" />
              </div>
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-base sm:text-lg font-extrabold tracking-tight text-[#e2e2e6]">
                  {shopProfile.storeName}
                </h1>
                <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded-full bg-surface-high text-brass border border-brass/25">
                  ESTD 1994
                </span>
                <span className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded-full bg-surface-lowest shadow-[inset_0_2px_4px_rgba(0,0,0,0.7)] border border-led-emerald/25">
                  <span className="w-2 h-2 rounded-full bg-led-emerald animate-pulse shadow-[0_0_8px_#5bde97]" />
                  <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-led-emerald">
                    Pan-India Voice Ready
                  </span>
                </span>
              </div>
              <p className="text-xs text-[#a98987] flex items-center space-x-2 mt-0.5">
                <span>Shop #14, Main Bazaar</span>
                <span>•</span>
                <span className="text-brass font-semibold">
                  {activeLangObj.flag} {activeLangObj.name} Mode Active
                </span>
              </p>
            </div>
          </div>

          {/* Right: Language Switcher + Speed Test + Aaj Ka Hisaab + Reset */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
            {/* Recessed Language Selector */}
            <div className="relative flex items-center bg-surface-lowest rounded-full border border-surface-high px-3 py-1.5 shadow-[inset_0_2px_4px_rgba(0,0,0,0.65)]">
              <Globe className="w-3.5 h-3.5 text-brass mr-1.5 shrink-0" />
              <select
                value={currentLang}
                onChange={(e) => setCurrentLang(e.target.value)}
                className="bg-transparent text-[#e2e2e6] font-mono font-bold text-xs focus:outline-none cursor-pointer pr-1"
                aria-label="Select Regional Language"
              >
                {SUPPORTED_LANGUAGES.map((l) => (
                  <option key={l.id} value={l.id} className="bg-surface-lowest text-[#e2e2e6]">
                    {l.flag} {l.name} ({l.englishName})
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={() => setIsBenchmarkOpen(true)}
              className="px-3 py-1.5 rounded-lg bg-surface-container hover:bg-surface-high text-brass border border-brass/30 text-xs font-semibold flex items-center space-x-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_2px_4px_rgba(0,0,0,0.4)] transition-all active:translate-y-0.5"
              title="Compare Speed: Bol-Khata vs Khatabook vs Notebook"
            >
              <Timer className="w-3.5 h-3.5 text-brass" />
              <span className="hidden sm:inline">Speed Test</span>
            </button>

            <button
              onClick={() => setIsSummaryOpen(true)}
              className="px-3 py-1.5 rounded-lg bg-surface-lowest hover:bg-surface-container text-[#e2e2e6] text-xs font-semibold flex items-center space-x-2 border border-surface-high shadow-[inset_0_2px_4px_rgba(0,0,0,0.6)] transition-all active:translate-y-0.5"
            >
              <Calendar className="w-3.5 h-3.5 text-brass" />
              <span className="hidden sm:inline text-[#a98987]">Aaj Ka Hisaab:</span>
              <span className="font-mono font-bold text-led-emerald">
                {formatIndianCurrency(todayTotalVolume)}
              </span>
            </button>

            <button
              onClick={() => setIsSettingsOpen(true)}
              className="px-3 py-1.5 rounded-lg bg-surface-container hover:bg-surface-high text-[#e2e2e6] border border-surface-high text-xs font-semibold flex items-center space-x-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_2px_4px_rgba(0,0,0,0.4)] transition-all active:translate-y-0.5"
              title="Shop Profile & UPI Setup"
            >
              <Settings className="w-3.5 h-3.5 text-brass" />
              <span className="hidden sm:inline">{shopProfile.upiVpa ? 'UPI Ready' : 'UPI Setup'}</span>
            </button>

            <button
              onClick={handleResetData}
              aria-label="Reset Demo Data"
              className="w-8 h-8 rounded-lg bg-surface-container hover:bg-surface-high text-[#a98987] hover:text-[#e2e2e6] flex items-center justify-center shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_2px_4px_rgba(0,0,0,0.4)] transition-all active:translate-y-0.5"
              title="Reset Demo Data"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* 3. Main Dual-Chassis Workspace */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Physical Smart Soundbox Console */}
        <div
          className={`transition-all ${
            hardwareViewMode
              ? 'lg:col-span-12 xl:col-span-12'
              : 'lg:col-span-5 xl:col-span-5'
          }`}
        >
          <SoundboxLedger
            customers={customers}
            onSaveTransaction={saveTransaction}
            onUndoLast={undoLast}
            onTriggerBalanceModal={(cust) => setSelectedCustomerId(cust?.id || null)}
            onTriggerSummaryModal={() => setIsSummaryOpen(true)}
            onOpenQuickEntry={() => setIsQuickEntryOpen(true)}
            isOnline={isOnline}
            hardwareViewMode={hardwareViewMode}
            setHardwareViewMode={setHardwareViewMode}
            currentLang={currentLang}
            onLanguageChange={(l) => setCurrentLang(l)}
          />
        </div>

        {/* Right Column: Tactile Lal Bahi-Khata Digital Ledger */}
        {!hardwareViewMode && (
          <div className="lg:col-span-7 xl:col-span-7">
            <CustomerLedger
              customers={customers}
              onSelectCustomer={(cust) => setSelectedCustomerId(cust?.id || null)}
              onOpenWhatsAppSlip={(cust) => setWhatsAppCustomerId(cust?.id || null)}
            />
          </div>
        )}
      </main>

      {/* 4. Modals (lazy-loaded to keep initial mobile bundle small) */}
      <Suspense fallback={null}>
        {selectedCustomer && (
          <CustomerDetailModal
            customer={selectedCustomer}
            onClose={() => setSelectedCustomerId(null)}
            onOpenWhatsAppSlip={(c) => {
              setSelectedCustomerId(null);
              setWhatsAppCustomerId(c?.id || null);
            }}
            onQuickVoiceEntry={(phrase) => {
              if (window.__simulateKiranaVoice) window.__simulateKiranaVoice(phrase);
            }}
          />
        )}

        {whatsAppCustomer && (
          <WhatsAppSlipModal
            customer={whatsAppCustomer}
            shopProfile={shopProfile}
            onClose={() => setWhatsAppCustomerId(null)}
            onOpenSettings={() => setIsSettingsOpen(true)}
            onRecordPayment={handleRecordUpiPayment}
            currentLang={currentLang}
          />
        )}

        {isQuickEntryOpen && (
          <QuickEntrySheet
            customers={customers}
            onSaveTransaction={saveTransaction}
            onClose={() => setIsQuickEntryOpen(false)}
          />
        )}

        {isSettingsOpen && (
          <ShopSettingsModal
            profile={shopProfile}
            onSave={setShopProfile}
            onClose={() => setIsSettingsOpen(false)}
            onExportBackup={exportBackup}
            onImportBackup={importBackup}
          />
        )}

        {isSummaryOpen && (
          <DailySummaryModal
            isOpen={isSummaryOpen}
            onClose={() => setIsSummaryOpen(false)}
            customers={customers}
            todayTransactions={todayTransactions}
          />
        )}

        {isBenchmarkOpen && (
          <SpeedBenchmarkModal
            isOpen={isBenchmarkOpen}
            onClose={() => setIsBenchmarkOpen(false)}
          />
        )}
      </Suspense>
    </div>
  );
}

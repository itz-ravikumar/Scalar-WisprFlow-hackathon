import React, { useState, useEffect } from 'react';
import ScenarioBar from './components/ScenarioBar';
import SoundboxLedger from './components/SoundboxLedger';
import CustomerLedger from './components/CustomerLedger';
import CustomerDetailModal from './components/CustomerDetailModal';
import DailySummaryModal from './components/DailySummaryModal';
import WhatsAppSlipModal from './components/WhatsAppSlipModal';
import SpeedBenchmarkModal from './components/SpeedBenchmarkModal';
import { INITIAL_CUSTOMERS } from './data/mockCustomers';
import { SUPPORTED_LANGUAGES } from './engine/i18n';
import { formatIndianCurrency } from './engine/indicNumberParser';
import {
  Store,
  Calendar,
  Timer,
  RefreshCw,
  Globe
} from 'lucide-react';

function safeLoadJson(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch (err) {
    console.warn(`Failed to parse localStorage key "${key}":`, err);
    return fallback;
  }
}

export default function App() {
  // Multilingual State
  const [currentLang, setCurrentLang] = useState(() => {
    try {
      return localStorage.getItem('bol_khata_lang') || 'hi';
    } catch {
      return 'hi';
    }
  });

  // Master customer and transaction states
  const [customers, setCustomers] = useState(() => {
    return safeLoadJson('bol_khata_customers', INITIAL_CUSTOMERS);
  });

  const [todayTransactions, setTodayTransactions] = useState(() => {
    return safeLoadJson('bol_khata_today_tx', []);
  });

  // Modals
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [whatsAppCustomer, setWhatsAppCustomer] = useState(null);
  const [isSummaryOpen, setIsSummaryOpen] = useState(false);
  const [isBenchmarkOpen, setIsBenchmarkOpen] = useState(false);
  const [hardwareViewMode, setHardwareViewMode] = useState(false);

  // Sync with localStorage
  useEffect(() => {
    localStorage.setItem('bol_khata_lang', currentLang);
  }, [currentLang]);

  useEffect(() => {
    localStorage.setItem('bol_khata_customers', JSON.stringify(customers));
  }, [customers]);

  useEffect(() => {
    localStorage.setItem('bol_khata_today_tx', JSON.stringify(todayTransactions));
  }, [todayTransactions]);

  const activeLangObj =
    SUPPORTED_LANGUAGES.find((l) => l.id === currentLang) || SUPPORTED_LANGUAGES[0];

  const todayTotalVolume = todayTransactions.reduce((sum, tx) => sum + (tx.amount || 0), 0);

  // Save Transaction
  const handleSaveTransaction = (tx) => {
    setCustomers((prevCustomers) => {
      const existing = prevCustomers.find(
        (c) =>
          c.id === tx.customerId ||
          c.name.toLowerCase() === tx.customerName.toLowerCase()
      );

      if (existing) {
        const delta = tx.type === 'UDHAAR' ? tx.amount : -tx.amount;
        const newBalance = Math.max(0, existing.balance + delta);
        const newTxItem = {
          id: 'tx_' + Date.now(),
          type: tx.type,
          amount: tx.amount,
          note: tx.note,
          date: tx.timestamp,
          confirmedBy: tx.confirmedBy
        };

        return prevCustomers.map((c) => {
          if (c.id === existing.id) {
            return {
              ...c,
              balance: newBalance,
              lastTransactionDate: tx.timestamp,
              transactions: [...(c.transactions || []), newTxItem]
            };
          }
          return c;
        });
      } else {
        const newCust = {
          id: 'cust_' + Date.now(),
          name: tx.customerName,
          phone: '+91 98000 00000',
          address: 'Neighbourhood Resident',
          balance: tx.type === 'UDHAAR' ? tx.amount : 0,
          isNew: true,
          lastTransactionDate: tx.timestamp,
          transactions: [
            {
              id: 'tx_' + Date.now(),
              type: tx.type,
              amount: tx.amount,
              note: tx.note,
              date: tx.timestamp,
              confirmedBy: tx.confirmedBy
            }
          ]
        };
        return [newCust, ...prevCustomers];
      }
    });

    setTodayTransactions((prev) => [tx, ...prev]);
  };

  const handleUndoLast = () => {
    if (todayTransactions.length === 0) return;
    const lastTx = todayTransactions[0];

    setCustomers((prev) => {
      return prev.map((c) => {
        if (
          c.id === lastTx.customerId ||
          c.name.toLowerCase() === lastTx.customerName.toLowerCase()
        ) {
          const delta = lastTx.type === 'UDHAAR' ? -lastTx.amount : lastTx.amount;
          return {
            ...c,
            balance: Math.max(0, c.balance + delta),
            transactions: (c.transactions || []).filter((t) => t.id !== lastTx.id)
          };
        }
        return c;
      });
    });

    setTodayTransactions((prev) => prev.slice(1));
  };

  const handleResetData = () => {
    if (window.confirm('Reset all customer records to Pan-India default Kirana data?')) {
      setCustomers(INITIAL_CUSTOMERS);
      setTodayTransactions([]);
      localStorage.removeItem('bol_khata_customers');
      localStorage.removeItem('bol_khata_today_tx');
    }
  };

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
                  Gupta Kirana &amp; General Store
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
              onClick={handleResetData}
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
            onSaveTransaction={handleSaveTransaction}
            onUndoLast={handleUndoLast}
            onTriggerBalanceModal={(cust) => setSelectedCustomer(cust)}
            onTriggerSummaryModal={() => setIsSummaryOpen(true)}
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
              onSelectCustomer={(cust) => setSelectedCustomer(cust)}
              onOpenWhatsAppSlip={(cust) => setWhatsAppCustomer(cust)}
            />
          </div>
        )}
      </main>

      {/* 4. Modals */}
      <CustomerDetailModal
        customer={selectedCustomer}
        onClose={() => setSelectedCustomer(null)}
        onOpenWhatsAppSlip={(c) => {
          setSelectedCustomer(null);
          setWhatsAppCustomer(c);
        }}
        onQuickVoiceEntry={(phrase) => {
          if (window.__simulateKiranaVoice) window.__simulateKiranaVoice(phrase);
        }}
      />

      <WhatsAppSlipModal
        customer={whatsAppCustomer}
        onClose={() => setWhatsAppCustomer(null)}
        currentLang={currentLang}
      />

      <DailySummaryModal
        isOpen={isSummaryOpen}
        onClose={() => setIsSummaryOpen(false)}
        customers={customers}
        todayTransactions={todayTransactions}
      />

      <SpeedBenchmarkModal
        isOpen={isBenchmarkOpen}
        onClose={() => setIsBenchmarkOpen(false)}
      />
    </div>
  );
}

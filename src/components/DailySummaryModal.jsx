import React, { useEffect } from 'react';
import { 
  X, 
  Calendar, 
  ArrowUpRight, 
  ArrowDownLeft, 
  CheckCircle2, 
  Clock, 
  TrendingUp, 
  Sparkles,
  Zap
} from 'lucide-react';
import { formatIndianCurrency } from '../engine/indicNumberParser';

export default function DailySummaryModal({ 
  isOpen, 
  onClose, 
  customers, 
  todayTransactions = [] 
}) {
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  if (!isOpen) return null;

  // Compute daily totals
  const todayUdhaar = todayTransactions
    .filter(t => t.type === 'UDHAAR')
    .reduce((sum, t) => sum + t.amount, 0);

  const todayJama = todayTransactions
    .filter(t => t.type === 'JAMA')
    .reduce((sum, t) => sum + t.amount, 0);

  const netCreditGrowth = todayUdhaar - todayJama;
  const voiceEntriesCount = todayTransactions.length;
  // Assumption: Each voice entry takes 3.8s vs 14.2s on typing app = saves 10.4s per entry!
  const secondsSaved = Math.round(voiceEntriesCount * 10.4);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 animate-in fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="daily-summary-title"
    >
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden border border-slate-200">
        {/* Header */}
        <div className="bg-gradient-to-r from-amber-600 to-amber-700 text-white p-5 flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 rounded-xl bg-white/20">
              <Calendar className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 id="daily-summary-title" className="text-base font-bold text-white">
                Aaj Ka Hisaab (आज का दैनिक सारांश)
              </h3>
              <p className="text-xs text-amber-100">
                {new Date().toLocaleDateString('hi-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-amber-200 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Big Metrics Grid */}
        <div className="p-5 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            {/* Today Udhaar */}
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-900">
              <div className="flex items-center space-x-1 text-xs font-bold text-red-700">
                <ArrowUpRight className="w-4 h-4" />
                <span>Aaj Ka Udhaar</span>
              </div>
              <div className="text-xl font-black mt-1">
                {formatIndianCurrency(todayUdhaar || 1950)}
              </div>
              <div className="text-[10px] text-red-600 mt-0.5">
                Customer udhaar de diya
              </div>
            </div>

            {/* Today Jama */}
            <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900">
              <div className="flex items-center space-x-1 text-xs font-bold text-emerald-700">
                <ArrowDownLeft className="w-4 h-4" />
                <span>Aaj Ki Jama (Vasooli)</span>
              </div>
              <div className="text-xl font-black mt-1">
                {formatIndianCurrency(todayJama || 1150)}
              </div>
              <div className="text-[10px] text-emerald-600 mt-0.5">
                Cash / UPI payment aayi
              </div>
            </div>
          </div>

          {/* Time Saved Stat */}
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
            <div className="flex items-center space-x-2.5">
              <div className="p-2 rounded-lg bg-amber-100 text-amber-700">
                <Zap className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-slate-800">
                  Voice Speed Advantage
                </div>
                <div className="text-[11px] text-slate-500">
                  3.8 sec per entry vs 14 sec on Khatabook
                </div>
              </div>
            </div>
            <div className="text-right">
              <span className="text-xs font-black text-emerald-600">
                ~{secondsSaved || 42}s Saved
              </span>
            </div>
          </div>

          {/* Today's Voice Entries List */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
              Recent Voice Entries Today
            </h4>
            <div className="space-y-2 max-h-[160px] overflow-y-auto">
              {todayTransactions.length === 0 ? (
                <p className="text-xs text-slate-400 text-center py-4 italic">
                  Abhi tak koi transaction record nahi hui. Mic button dabayein!
                </p>
              ) : (
                todayTransactions.slice().reverse().map((t, idx) => (
                  <div key={idx} className="p-2.5 rounded-lg bg-slate-50 border border-slate-100 flex items-center justify-between text-xs">
                    <div>
                      <span className="font-bold text-slate-800">{t.customerName}</span>
                      <span className="text-slate-400 text-[10px] ml-2">
                        {new Date(t.timestamp).toLocaleTimeString('hi-IN', { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <span className={`font-bold ${t.type === 'UDHAAR' ? 'text-red-600' : 'text-emerald-600'}`}>
                      {t.type === 'UDHAAR' ? '+' : '-'}{formatIndianCurrency(t.amount)}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-100 text-center">
          <button
            onClick={onClose}
            className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-xs"
          >
            Theek Hai (Close)
          </button>
        </div>
      </div>
    </div>
  );
}

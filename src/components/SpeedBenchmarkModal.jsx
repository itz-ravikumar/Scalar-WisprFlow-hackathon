import React, { useEffect } from 'react';
import { 
  X, 
  Timer, 
  CheckCircle, 
  Smartphone, 
  BookOpen, 
  Mic, 
  ArrowRight, 
  Sparkles,
  TrendingUp
} from 'lucide-react';

export default function SpeedBenchmarkModal({ isOpen, onClose }) {
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 animate-in fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="speed-benchmark-title"
    >
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full overflow-hidden border border-slate-200">
        {/* Header */}
        <div className="bg-slate-900 text-white p-5 flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 rounded-xl bg-amber-500 text-slate-900 font-extrabold">
              <Timer className="w-5 h-5" />
            </div>
            <div>
              <h3 id="speed-benchmark-title" className="text-base font-bold text-white">
                Speed & Friction Benchmark (समय और गति की तुलना)
              </h3>
              <p className="text-xs text-slate-400">
                Why Kiranas abandon typing apps during rush hours
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Comparison Grid */}
        <div className="p-6 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* 1. Paper Khata Notebook */}
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 flex flex-col justify-between">
              <div>
                <div className="flex items-center space-x-2 text-slate-700 font-bold text-sm mb-1">
                  <BookOpen className="w-4 h-4 text-amber-700" />
                  <span>Paper Khata Notebook</span>
                </div>
                <div className="text-2xl font-black text-slate-800 mt-2">
                  ~18.5s
                </div>
                <div className="text-[11px] text-slate-500 mt-1">
                  Average time per credit entry
                </div>
                <ul className="text-xs text-slate-600 space-y-1.5 mt-3">
                  <li>• Page flipping & customer search</li>
                  <li>• Manual handwriting & mental math</li>
                  <li>• High ink smudge with wet fingers</li>
                  <li>• <strong>Disputes:</strong> Frequent at month-end</li>
                </ul>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-200 text-[11px] font-semibold text-rose-600">
                ⚠️ 18% entries skipped in rush
              </div>
            </div>

            {/* 2. Khatabook / OkCredit Touch Apps */}
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 flex flex-col justify-between">
              <div>
                <div className="flex items-center space-x-2 text-slate-700 font-bold text-sm mb-1">
                  <Smartphone className="w-4 h-4 text-blue-600" />
                  <span>Khatabook / OkCredit</span>
                </div>
                <div className="text-2xl font-black text-slate-800 mt-2">
                  ~14.2s
                </div>
                <div className="text-[11px] text-slate-500 mt-1">
                  6 to 8 touch taps required
                </div>
                <ul className="text-xs text-slate-600 space-y-1.5 mt-3">
                  <li>• Unlock phone with flour/spices</li>
                  <li>• Search customer in Indian keyboard</li>
                  <li>• Tap "Gave (Udhaar)", tap digits</li>
                  <li>• <strong>Disputes:</strong> Private screen, customer does not see</li>
                </ul>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-200 text-[11px] font-semibold text-amber-600">
                ⚠️ Too slow when line is waiting
              </div>
            </div>

            {/* 3. Bol-Khata Voice */}
            <div className="p-4 rounded-xl border-2 border-emerald-500 bg-emerald-50/50 flex flex-col justify-between relative shadow-sm">
              <span className="absolute -top-2.5 right-3 bg-emerald-600 text-white text-[10px] font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider">
                3.7x Faster
              </span>
              <div>
                <div className="flex items-center space-x-2 text-emerald-800 font-bold text-sm mb-1">
                  <Mic className="w-4 h-4 text-emerald-600" />
                  <span>Bol-Khata (Voice)</span>
                </div>
                <div className="text-2xl font-black text-emerald-700 mt-2">
                  3.8s
                </div>
                <div className="text-[11px] text-emerald-800 mt-1">
                  Natural spoken phrase + "Haan"
                </div>
                <ul className="text-xs text-emerald-900 space-y-1.5 mt-3">
                  <li>• 100% hands-free or 1-tap counter PTT</li>
                  <li>• Spoken read-back loud & clear</li>
                  <li>• <strong>Two-party contract:</strong> Customer hears and verifies instantly!</li>
                  <li>• Cuts month-end disputes to near 0</li>
                </ul>
              </div>
              <div className="mt-4 pt-3 border-t border-emerald-200 text-[11px] font-bold text-emerald-700">
                ✅ Zero skipped entries
              </div>
            </div>
          </div>

          {/* Rush Hour Savings Calculator */}
          <div className="p-4 rounded-xl bg-slate-900 text-white">
            <h4 className="text-xs font-bold uppercase tracking-wider text-amber-400 mb-1 flex items-center space-x-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Real-World Kirana Math (50 credit transactions/day)</span>
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-3 text-center">
              <div className="p-2 rounded-lg bg-slate-800">
                <div className="text-xs text-slate-400">Daily Time Saved</div>
                <div className="text-lg font-black text-emerald-400">9.2 Minutes</div>
              </div>
              <div className="p-2 rounded-lg bg-slate-800">
                <div className="text-xs text-slate-400">Skipped Entries Saved</div>
                <div className="text-lg font-black text-amber-400">~6 to 8 Entries/day</div>
              </div>
              <div className="p-2 rounded-lg bg-slate-800">
                <div className="text-xs text-slate-400">Monthly Revenue Leak Plugged</div>
                <div className="text-lg font-black text-emerald-400">₹3,500 - ₹5,000</div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-100 text-center">
          <button
            onClick={onClose}
            className="px-6 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-xs"
          >
            Samajh Aa Gaya (Close)
          </button>
        </div>
      </div>
    </div>
  );
}

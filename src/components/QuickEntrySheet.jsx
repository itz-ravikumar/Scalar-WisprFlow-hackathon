import React, { useState, useEffect } from 'react';
import { X, Calculator, ArrowUpRight, ArrowDownLeft, Delete } from 'lucide-react';
import { formatIndianCurrency } from '../engine/indicNumberParser';
import { soundEffects } from '../engine/soundEffects';

export default function QuickEntrySheet({ customers = [], onSaveTransaction, onClose }) {
  const [selectedCustomerId, setSelectedCustomerId] = useState(customers[0]?.id || '');
  const [customName, setCustomName] = useState('');
  const [amountStr, setAmountStr] = useState('');

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const amount = Number(amountStr) || 0;
  const chosen = customers.find((c) => c.id === selectedCustomerId);
  const customerName = selectedCustomerId === '__new__' ? customName.trim() : chosen?.name;

  const appendDigit = (d) => {
    if (amountStr.length >= 6) return;
    setAmountStr((prev) => (prev === '0' ? d : prev + d));
  };

  const handleSubmit = (type) => {
    if (!customerName || amount <= 0) return;
    soundEffects.playSuccessSoundboxDing();
    onSaveTransaction({
      customerId: selectedCustomerId === '__new__' ? undefined : chosen?.id,
      customerName,
      amount,
      type,
      note: type === 'UDHAAR' ? 'Quick Keypad Credit' : 'Quick Keypad Payment',
      confirmedBy: 'quick-keypad',
      timestamp: new Date().toISOString(),
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-xs p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-entry-title"
    >
      <div className="bg-surface-container rounded-t-2xl sm:rounded-2xl shadow-2xl max-w-md w-full overflow-hidden border border-brass/30">
        <div className="bg-surface-low px-4 py-3.5 border-b border-surface-high flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Calculator className="w-5 h-5 text-brass" aria-hidden="true" />
            <h3 id="quick-entry-title" className="font-bold text-base text-[#e2e2e6]">
              Quick Entry (No-Mic Keypad)
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close quick entry"
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-surface-high transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 space-y-3">
          {/* Customer Picker */}
          <div>
            <label htmlFor="quick-customer-select" className="block text-xs font-semibold text-slate-300 mb-1">
              Customer
            </label>
            <select
              id="quick-customer-select"
              value={selectedCustomerId}
              onChange={(e) => setSelectedCustomerId(e.target.value)}
              className="w-full bg-surface-lowest text-[#e2e2e6] px-3 py-2.5 rounded-xl text-sm border border-surface-high focus:outline-none focus:border-brass"
            >
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({formatIndianCurrency(c.balance)})
                </option>
              ))}
              <option value="__new__">+ New Customer...</option>
            </select>
          </div>

          {selectedCustomerId === '__new__' && (
            <input
              type="text"
              value={customName}
              onChange={(e) => setCustomName(e.target.value)}
              placeholder="Enter customer name"
              className="w-full bg-surface-lowest text-[#e2e2e6] px-3 py-2 rounded-xl text-sm border border-surface-high focus:outline-none focus:border-brass"
            />
          )}

          {/* Amount Display */}
          <div className="bg-surface-lowest border border-surface-high rounded-xl px-4 py-3 flex items-center justify-between">
            <span className="font-mono text-xs text-slate-400 uppercase">Amount</span>
            <span className="font-mono text-2xl font-extrabold text-brass tabular-nums">
              {formatIndianCurrency(amount)}
            </span>
          </div>

          {/* Numeric Keypad */}
          <div className="grid grid-cols-3 gap-2">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9', '00', '0'].map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => appendDigit(d)}
                className="py-3 rounded-xl bg-surface-low hover:bg-surface-high text-[#e2e2e6] font-mono text-lg font-bold border border-surface-high transition-colors active:scale-95"
              >
                {d}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setAmountStr((p) => p.slice(0, -1))}
              aria-label="Backspace"
              className="py-3 rounded-xl bg-surface-low hover:bg-surface-high text-led-crimson flex items-center justify-center border border-surface-high transition-colors active:scale-95"
            >
              <Delete className="w-5 h-5" />
            </button>
          </div>

          {/* Submit Actions */}
          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <button
              type="button"
              disabled={!customerName || amount <= 0}
              onClick={() => handleSubmit('UDHAAR')}
              className="py-3 px-3 rounded-xl bg-kirana-red hover:bg-kirana-crimson disabled:opacity-40 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
            >
              <ArrowUpRight className="w-4 h-4" />
              <span>Udhaar (+)</span>
            </button>
            <button
              type="button"
              disabled={!customerName || amount <= 0}
              onClick={() => handleSubmit('JAMA')}
              className="py-3 px-3 rounded-xl bg-kirana-green hover:bg-kirana-emerald disabled:opacity-40 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
            >
              <ArrowDownLeft className="w-4 h-4" />
              <span>Jama (-)</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

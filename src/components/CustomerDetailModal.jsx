import React, { useEffect } from 'react';
import { 
  X, 
  Phone, 
  MapPin, 
  Calendar, 
  ArrowUpRight, 
  ArrowDownLeft, 
  MessageCircle, 
  Mic, 
  Clock, 
  ShieldCheck 
} from 'lucide-react';
import { formatIndianCurrency } from '../engine/indicNumberParser';

export default function CustomerDetailModal({ 
  customer, 
  onClose, 
  onOpenWhatsAppSlip,
  onQuickVoiceEntry 
}) {
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  if (!customer) return null;

  const hasDue = customer.balance > 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 animate-in fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="customer-detail-title"
    >
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-200">
        {/* Top Header */}
        <div className="bg-slate-900 text-white p-5 flex items-start justify-between">
          <div className="flex items-center space-x-3.5">
            <div className="w-12 h-12 rounded-full bg-amber-500 text-slate-900 font-extrabold text-lg flex items-center justify-center">
              {customer.name.substring(0, 2).toUpperCase()}
            </div>
            <div>
              <h3 id="customer-detail-title" className="text-lg font-bold text-white flex items-center space-x-2">
                <span>{customer.name}</span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-slate-800 text-amber-300 border border-slate-700">
                  Verified Khata
                </span>
              </h3>
              <p className="text-xs text-slate-400 flex items-center space-x-2 mt-0.5">
                <span className="flex items-center space-x-1">
                  <Phone className="w-3 h-3 text-slate-400" />
                  <span>{customer.phone}</span>
                </span>
                <span>•</span>
                <span className="flex items-center space-x-1">
                  <MapPin className="w-3 h-3 text-slate-400" />
                  <span>{customer.address}</span>
                </span>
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

        {/* Balance Card Banner */}
        <div className={`p-4 flex items-center justify-between border-b ${
          hasDue ? 'bg-red-50 border-red-200 text-red-900' : 'bg-emerald-50 border-emerald-200 text-emerald-900'
        }`}>
          <div>
            <span className="text-xs font-bold uppercase tracking-wider">
              {hasDue ? 'Kul Udhaar Baaki (Net Credit Due)' : 'Hisaab Barabar (Settled)'}
            </span>
            <div className="text-2xl font-black">
              {formatIndianCurrency(customer.balance)}
            </div>
          </div>

          <div className="flex space-x-2">
            <button
              onClick={() => onOpenWhatsAppSlip(customer)}
              className="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center space-x-1.5 shadow-sm transition-transform active:scale-95"
            >
              <MessageCircle className="w-4 h-4" />
              <span>WhatsApp Hisaab</span>
            </button>
          </div>
        </div>

        {/* Transaction History Timeline */}
        <div className="p-5 max-h-[320px] overflow-y-auto">
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center space-x-1.5">
              <Clock className="w-3.5 h-3.5" />
              <span>Pichla Len-Den (Audit Trail)</span>
            </h4>
            <span className="text-[11px] text-slate-400">
              {customer.transactions?.length || 0} entries
            </span>
          </div>

          {(!customer.transactions || customer.transactions.length === 0) ? (
            <p className="text-xs text-slate-400 italic text-center py-6">
              Abhi koi pichla hisaab darj nahi hai.
            </p>
          ) : (
            <div className="space-y-2.5">
              {customer.transactions.slice().reverse().map((tx) => {
                const isUdhaar = tx.type === 'UDHAAR';
                return (
                  <div
                    key={tx.id}
                    className="p-3 rounded-xl border border-slate-100 bg-slate-50/60 flex items-center justify-between"
                  >
                    <div className="flex items-center space-x-3">
                      <div className={`p-2 rounded-lg ${
                        isUdhaar ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'
                      }`}>
                        {isUdhaar ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownLeft className="w-4 h-4" />}
                      </div>
                      <div>
                        <div className="font-semibold text-slate-800 text-xs">
                          {tx.note || (isUdhaar ? 'Udhaar Saman' : 'Jama Rashi')}
                        </div>
                        <div className="text-[10px] text-slate-400 flex items-center space-x-2 mt-0.5">
                          <span>{new Date(tx.date).toLocaleDateString('hi-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>
                          <span>•</span>
                          <span className="text-emerald-600 font-medium flex items-center space-x-0.5">
                            <ShieldCheck className="w-3 h-3" />
                            <span>Voice Confirmed</span>
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className={`text-sm font-black ${
                      isUdhaar ? 'text-red-600' : 'text-emerald-600'
                    }`}>
                      {isUdhaar ? '+' : '-'}{formatIndianCurrency(tx.amount)}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Bottom Quick Voice CTA */}
        <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
          <span className="text-xs text-slate-500">
            Naya hisaab jodne ke liye bolein:
          </span>
          <button
            onClick={() => {
              onClose();
              onQuickVoiceEntry(`${customer.name}, do sau pachas udhaar`);
            }}
            className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs flex items-center space-x-1 shadow-xs"
          >
            <Mic className="w-3.5 h-3.5" />
            <span>Voice Entry Karein</span>
          </button>
        </div>
      </div>
    </div>
  );
}

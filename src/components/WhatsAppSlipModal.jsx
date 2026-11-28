import React, { useState } from 'react';
import { 
  X, 
  MessageCircle, 
  Copy, 
  Check, 
  Share2, 
  Globe 
} from 'lucide-react';
import { formatIndianCurrency } from '../engine/indicNumberParser';
import { getLexicon, SUPPORTED_LANGUAGES } from '../engine/i18n';

export default function WhatsAppSlipModal({ 
  customer, 
  onClose,
  currentLang = 'hi' 
}) {
  const [copied, setCopied] = useState(false);
  const [slipLang, setSlipLang] = useState(currentLang);

  if (!customer) return null;

  const shopName = "Gupta Kirana & General Store";
  const dateStr = new Date().toLocaleDateString('hi-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  const lex = getLexicon(slipLang);
  
  const slipText = lex.whatsAppTemplate(shopName, customer.name, customer.balance, dateStr);

  const handleCopy = () => {
    navigator.clipboard.writeText(slipText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleOpenWhatsApp = () => {
    const cleanPhone = customer.phone.replace(/[^\d]/g, '');
    const url = `https://api.whatsapp.com/send?phone=${cleanPhone}&text=${encodeURIComponent(slipText)}`;
    window.open(url, '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 animate-in fade-in">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden border border-slate-200">
        {/* Header with Language Selector */}
        <div className="bg-emerald-600 text-white p-4 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <MessageCircle className="w-5 h-5 text-white" />
            <h3 className="font-bold text-base">WhatsApp Khata Parchi (Slip)</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-emerald-100 hover:text-white hover:bg-emerald-700 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Language switch bar for slip */}
        <div className="bg-emerald-700 px-4 py-2 flex items-center justify-between text-xs text-emerald-100">
          <span className="flex items-center space-x-1">
            <Globe className="w-3.5 h-3.5" />
            <span>Slip Language:</span>
          </span>
          <select
            value={slipLang}
            onChange={(e) => setSlipLang(e.target.value)}
            className="bg-emerald-800 text-white text-xs font-semibold px-2 py-1 rounded border border-emerald-600 focus:outline-none"
          >
            {SUPPORTED_LANGUAGES.map(l => (
              <option key={l.id} value={l.id}>{l.flag} {l.name} ({l.englishName})</option>
            ))}
          </select>
        </div>

        {/* WhatsApp Preview Bubble */}
        <div className="p-5 bg-slate-100">
          <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 shadow-xs text-xs font-sans text-slate-800 whitespace-pre-line relative">
            {slipText}
            <div className="text-[10px] text-right text-emerald-800 font-medium mt-2">
              Just now • Read 11:58 AM ✓✓
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="p-4 bg-white border-t border-slate-100 flex items-center space-x-3">
          <button
            onClick={handleCopy}
            className="flex-1 py-2.5 px-3 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-700 font-bold text-xs flex items-center justify-center space-x-1.5 transition-colors"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? 'Copy Ho Gaya!' : 'Copy Message'}</span>
          </button>

          <button
            onClick={handleOpenWhatsApp}
            className="flex-1 py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center space-x-1.5 shadow-md transition-colors"
          >
            <Share2 className="w-4 h-4" />
            <span>Send on WhatsApp</span>
          </button>
        </div>
      </div>
    </div>
  );
}

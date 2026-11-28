import React, { useState, useEffect } from 'react';
import QRCode from 'qrcode';
import {
  X,
  MessageCircle,
  Copy,
  Check,
  Share2,
  Globe,
  QrCode,
  CheckCircle2,
  Settings,
  AlertCircle
} from 'lucide-react';
import { formatIndianCurrency } from '../engine/indicNumberParser';
import { getLexicon, SUPPORTED_LANGUAGES } from '../engine/i18n';
import { buildUpiLink } from '../utils/upi';

export default function WhatsAppSlipModal({
  customer,
  shopProfile,
  onClose,
  onOpenSettings,
  onRecordPayment,
  currentLang = 'hi'
}) {
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState('');
  const [slipLang, setSlipLang] = useState(currentLang);
  const [qrDataUrl, setQrDataUrl] = useState('');

  const shopName = shopProfile?.storeName || 'Gupta Kirana & General Store';
  const upiLink = customer
    ? buildUpiLink({
        vpa: shopProfile?.upiVpa,
        storeName: shopName,
        amount: customer.balance,
        note: `Udhaar - ${customer.name}`,
      })
    : null;

  useEffect(() => {
    let cancelled = false;
    if (!upiLink) {
      setQrDataUrl('');
      return;
    }
    QRCode.toDataURL(upiLink, { width: 160, margin: 1 })
      .then((url) => {
        if (!cancelled) setQrDataUrl(url);
      })
      .catch((err) => {
        console.warn('UPI QR generation failed:', err);
        if (!cancelled) setQrDataUrl('');
      });
    return () => {
      cancelled = true;
    };
  }, [upiLink]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  if (!customer) return null;

  const dateStr = new Date().toLocaleDateString('hi-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
  const lex = getLexicon(slipLang);
  const baseSlip = lex.whatsAppTemplate(shopName, customer.name, customer.balance, dateStr);
  const slipText = upiLink ? `${baseSlip}\n\nPay via UPI: ${upiLink}` : baseSlip;

  const handleCopy = async () => {
    setCopyError('');
    try {
      await navigator.clipboard.writeText(slipText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.warn('Clipboard write failed:', err);
      setCopyError('Copy blocked by browser — select text or use Send on WhatsApp.');
    }
  };

  const handleOpenWhatsApp = () => {
    const cleanPhone = (customer.phone || '').replace(/[^\d]/g, '');
    const url = `https://api.whatsapp.com/send?phone=${cleanPhone}&text=${encodeURIComponent(slipText)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleMarkPaid = () => {
    if (!onRecordPayment || customer.balance <= 0) return;
    onRecordPayment(customer);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="whatsapp-slip-title"
    >
      <div className="bg-surface-container rounded-2xl shadow-2xl max-w-md w-full overflow-hidden border border-brass/30">
        {/* Header */}
        <div className="bg-surface-low px-4 py-3.5 border-b border-surface-high flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <MessageCircle className="w-5 h-5 text-led-emerald" aria-hidden="true" />
            <h3 id="whatsapp-slip-title" className="font-bold text-base text-[#e2e2e6]">
              WhatsApp Khata Parchi
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close slip modal"
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-surface-high transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Language switch bar */}
        <div className="bg-surface-lowest px-4 py-2 border-b border-surface-high flex items-center justify-between text-xs text-slate-300">
          <span className="flex items-center space-x-1.5">
            <Globe className="w-3.5 h-3.5 text-brass" />
            <span>Slip Language:</span>
          </span>
          <select
            value={slipLang}
            onChange={(e) => setSlipLang(e.target.value)}
            className="bg-surface-high text-[#e2e2e6] text-xs font-semibold px-2.5 py-1 rounded-lg border border-brass/30 focus:outline-none focus:border-brass"
          >
            {SUPPORTED_LANGUAGES.map((l) => (
              <option key={l.id} value={l.id}>
                {l.flag} {l.name} ({l.englishName})
              </option>
            ))}
          </select>
        </div>

        {/* Parchment Slip Preview + UPI QR */}
        <div className="p-4 space-y-3 bg-surface">
          <div className="bahi-khata-parchment border border-kirana-saffron/40 rounded-xl p-4 shadow-inner text-xs font-sans text-[#2b1810] whitespace-pre-line break-all">
            {slipText}
          </div>

          {upiLink && qrDataUrl ? (
            <div className="flex items-center gap-3 bg-surface-low border border-surface-high rounded-xl p-3">
              <img
                src={qrDataUrl}
                alt={`UPI QR for ${customer.name}`}
                className="w-20 h-20 rounded-lg bg-white p-1 shrink-0"
              />
              <div className="min-w-0">
                <div className="font-mono text-[11px] font-bold text-led-emerald uppercase tracking-wider">
                  UPI Payment Ready
                </div>
                <div className="text-xs text-slate-300 truncate mt-0.5">
                  VPA: <span className="font-mono text-brass">{shopProfile.upiVpa}</span>
                </div>
                <div className="font-mono text-sm font-bold text-[#e2e2e6] mt-0.5 tabular-nums">
                  {formatIndianCurrency(customer.balance)}
                </div>
              </div>
            </div>
          ) : customer.balance > 0 ? (
            <div className="flex items-center justify-between gap-2 bg-surface-low border border-brass/25 rounded-xl px-3 py-2.5 text-xs">
              <span className="inline-flex items-center gap-1.5 text-slate-300">
                <QrCode className="w-4 h-4 text-brass shrink-0" />
                <span>Add your UPI ID to attach a pay link &amp; QR.</span>
              </span>
              {onOpenSettings && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenSettings();
                  }}
                  className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-brass/15 hover:bg-brass/25 text-brass font-semibold border border-brass/30 transition-colors"
                >
                  <Settings className="w-3.5 h-3.5" />
                  <span>Set UPI</span>
                </button>
              )}
            </div>
          ) : null}

          {copyError && (
            <div className="flex items-center gap-1.5 text-xs text-led-crimson">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{copyError}</span>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="p-4 bg-surface-low border-t border-surface-high space-y-2.5">
          <div className="flex items-center space-x-2.5">
            <button
              type="button"
              onClick={handleCopy}
              className="flex-1 py-2.5 px-3 rounded-xl border border-surface-high bg-surface-container hover:bg-surface-high text-[#e2e2e6] font-bold text-xs flex items-center justify-center space-x-1.5 transition-colors"
            >
              {copied ? <Check className="w-4 h-4 text-led-emerald" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? 'Copy Ho Gaya!' : 'Copy Message'}</span>
            </button>

            <button
              type="button"
              onClick={handleOpenWhatsApp}
              className="flex-1 py-2.5 px-3 rounded-xl bg-kirana-green hover:bg-kirana-emerald text-white font-bold text-xs flex items-center justify-center space-x-1.5 shadow-md transition-colors"
            >
              <Share2 className="w-4 h-4" />
              <span>Send on WhatsApp</span>
            </button>
          </div>

          {customer.balance > 0 && onRecordPayment && (
            <button
              type="button"
              onClick={handleMarkPaid}
              className="w-full py-2.5 px-3 rounded-xl bg-brass hover:bg-kirana-saffron text-brass-dark font-extrabold text-xs flex items-center justify-center space-x-1.5 transition-colors"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>
                Record Payment Received ({formatIndianCurrency(customer.balance)} Jama)
              </span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

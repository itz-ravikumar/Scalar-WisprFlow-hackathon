import React, { useState, useRef, useEffect } from 'react';
import {
  X,
  Store,
  Smartphone,
  QrCode,
  CheckCircle2,
  AlertCircle,
  Download,
  Upload
} from 'lucide-react';
import { isValidUpiVpa } from '../utils/upi';

export default function ShopSettingsModal({
  profile,
  onSave,
  onClose,
  onExportBackup,
  onImportBackup,
}) {
  const [storeName, setStoreName] = useState(profile?.storeName || 'Gupta Kirana & General Store');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [upiVpa, setUpiVpa] = useState(profile?.upiVpa || '');
  const [error, setError] = useState('');
  const [backupNotice, setBackupNotice] = useState('');
  const fileInputRef = useRef(null);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const handleExport = () => {
    if (!onExportBackup) return;
    const payload = onExportBackup();
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const dateStr = new Date().toISOString().slice(0, 10);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bol-khata-backup-${dateStr}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setBackupNotice('Backup downloaded.');
  };

  const handleImportFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !onImportBackup) return;
    try {
      const text = await file.text();
      const res = await onImportBackup(text);
      if (res.ok) {
        setError('');
        setBackupNotice(`Restored ${res.count} customer khatas.`);
      } else {
        setBackupNotice('');
        setError(res.error || 'Backup restore failed.');
      }
    } catch {
      setError('Could not read the selected backup file.');
    } finally {
      e.target.value = '';
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmedName = storeName.trim();
    const trimmedVpa = upiVpa.trim();

    if (!trimmedName) {
      setError('Store name cannot be empty.');
      return;
    }
    if (trimmedVpa && !isValidUpiVpa(trimmedVpa)) {
      setError('Enter a valid UPI ID (e.g. guptakirana@okicici or 9876543210@ybl).');
      return;
    }

    setError('');
    onSave({
      storeName: trimmedName,
      phone: phone.trim(),
      upiVpa: trimmedVpa,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="shop-settings-title"
    >
      <div className="bg-surface-container rounded-2xl shadow-2xl max-w-md w-full overflow-hidden border border-brass/30">
        <div className="bg-surface-low px-5 py-4 border-b border-surface-high flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <Store className="w-5 h-5 text-brass" aria-hidden="true" />
            <h3 id="shop-settings-title" className="font-bold text-base text-[#e2e2e6]">
              Shop Profile &amp; UPI Setup
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-surface-high transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Store Name
            </label>
            <input
              type="text"
              value={storeName}
              onChange={(e) => setStoreName(e.target.value)}
              placeholder="Gupta Kirana & General Store"
              className="w-full bg-surface-lowest text-[#e2e2e6] px-3.5 py-2.5 rounded-xl text-sm border border-surface-high focus:outline-none focus:border-brass"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              <span className="inline-flex items-center gap-1.5">
                <Smartphone className="w-3.5 h-3.5 text-brass" />
                Shop Phone (Optional)
              </span>
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 98765 43210"
              className="w-full bg-surface-lowest text-[#e2e2e6] px-3.5 py-2.5 rounded-xl text-sm border border-surface-high focus:outline-none focus:border-brass"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              <span className="inline-flex items-center gap-1.5">
                <QrCode className="w-3.5 h-3.5 text-led-emerald" />
                UPI ID (VPA) for Payment Links &amp; QR
              </span>
            </label>
            <input
              type="text"
              value={upiVpa}
              onChange={(e) => {
                setUpiVpa(e.target.value);
                if (error) setError('');
              }}
              placeholder="yourshop@okicici"
              className="w-full bg-surface-lowest font-mono text-[#e2e2e6] px-3.5 py-2.5 rounded-xl text-sm border border-surface-high focus:outline-none focus:border-brass"
            />
            <p className="text-[11px] text-slate-400 mt-1">
              Used to generate clickable UPI pay links &amp; QR codes in WhatsApp Khata slips.
            </p>
          </div>

          {error && (
            <div className="flex items-start gap-2 rounded-xl bg-kirana-crimson/40 border border-led-crimson/40 px-3 py-2 text-xs text-led-crimson">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {backupNotice && (
            <div className="flex items-start gap-2 rounded-xl bg-kirana-emerald/30 border border-led-emerald/40 px-3 py-2 text-xs text-led-emerald">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{backupNotice}</span>
            </div>
          )}

          {(onExportBackup || onImportBackup) && (
            <div className="pt-2 border-t border-surface-high">
              <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Ledger Backup &amp; Restore (IndexedDB)
              </div>
              <div className="flex items-center gap-2">
                {onExportBackup && (
                  <button
                    type="button"
                    onClick={handleExport}
                    className="flex-1 py-2 px-3 rounded-xl bg-surface-lowest hover:bg-surface-high border border-surface-high text-xs font-semibold text-[#e2e2e6] inline-flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Download className="w-3.5 h-3.5 text-brass" />
                    <span>Export JSON</span>
                  </button>
                )}
                {onImportBackup && (
                  <>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="application/json,.json"
                      onChange={handleImportFile}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="flex-1 py-2 px-3 rounded-xl bg-surface-lowest hover:bg-surface-high border border-surface-high text-xs font-semibold text-[#e2e2e6] inline-flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <Upload className="w-3.5 h-3.5 text-led-emerald" />
                      <span>Restore JSON</span>
                    </button>
                  </>
                )}
              </div>
            </div>
          )}

          <div className="pt-2 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-300 hover:bg-surface-high transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-brass hover:bg-kirana-saffron text-brass-dark font-bold text-xs inline-flex items-center gap-1.5 shadow-md transition-colors"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Save Profile</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

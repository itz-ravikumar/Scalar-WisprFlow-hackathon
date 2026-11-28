import React, { useState } from 'react';
import {
  Search,
  MessageCircle,
  ChevronRight,
  Phone,
  MapPin,
  BookOpen
} from 'lucide-react';
import { formatIndianCurrency } from '../engine/indicNumberParser';

export default function CustomerLedger({
  customers,
  onSelectCustomer,
  onOpenWhatsAppSlip
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('ALL'); // 'ALL' | 'DUE' | 'SETTLED'

  const filteredCustomers = customers.filter((cust) => {
    const matchesSearch =
      cust.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      cust.phone.includes(searchTerm) ||
      cust.address.toLowerCase().includes(searchTerm.toLowerCase());
    if (!matchesSearch) return false;

    if (filterType === 'DUE') return cust.balance > 0;
    if (filterType === 'SETTLED') return cust.balance === 0;
    return true;
  });

  const totalUdhaarDue = customers.reduce(
    (acc, c) => acc + (c.balance > 0 ? c.balance : 0),
    0
  );
  const activeDefaultersCount = customers.filter((c) => c.balance > 0).length;
  const settledCount = customers.length - activeDefaultersCount;

  return (
    <div className="relative w-full rounded-2xl bg-gradient-to-b from-kirana-crimson via-kirana-red to-[#50000a] p-1.5 shadow-[0_24px_48px_rgba(0,0,0,0.7),inset_0_2px_2px_rgba(255,255,255,0.22)] overflow-hidden">
      {/* Crimson Leatherette Stitched Header */}
      <div className="px-5 py-4 bg-gradient-to-r from-[#59020b] via-[#850d18] to-[#59020b] rounded-t-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_4px_10px_rgba(0,0,0,0.5)] relative">
        {/* Gold-foil stitched trim */}
        <div className="absolute top-1.5 left-4 right-4 border-t border-dashed border-brass/40 pointer-events-none" />

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-1">
          <div className="flex items-start space-x-2.5">
            <BookOpen className="w-6 h-6 text-brass shrink-0 mt-0.5" />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-lg font-extrabold text-brass tracking-tight drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
                  लाल बही-खाता (Lal Bahi-Khata)
                </h3>
                <span className="font-mono text-[10px] font-bold bg-brass text-brass-dark px-2 py-0.5 rounded shadow">
                  {customers.length} KHATAS
                </span>
              </div>
              <p className="text-xs text-[#ffdad7]/85 mt-0.5">
                Traditional Digital Credit &amp; Cash Ledger Roll
              </p>
            </div>
          </div>

          {/* Recessed Search Well */}
          <div className="relative min-w-[220px]">
            <Search className="w-4 h-4 absolute left-3 top-2 text-[#ffb3ae]/70" />
            <input
              type="text"
              placeholder="Search customer / phone..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-[#270004] text-[#ffbbb6] pl-9 pr-3 py-1.5 rounded-lg text-xs font-medium placeholder:text-[#ffb3ae]/50 shadow-[inset_0_2px_4px_rgba(0,0,0,0.7)] border border-white/10 focus:outline-none focus:ring-1 focus:ring-brass"
            />
          </div>
        </div>

        {/* Summary Metrics Strip */}
        <div className="grid grid-cols-3 gap-2 bg-[#360106]/90 p-2.5 rounded-lg shadow-[inset_0_2px_4px_rgba(0,0,0,0.7)] mt-3">
          <div>
            <div className="font-mono text-[9px] text-[#ffb3ae]/80 uppercase tracking-wider">
              TOTAL UDHAAR BAAKI
            </div>
            <div className="font-mono text-base sm:text-lg font-extrabold text-led-crimson">
              {formatIndianCurrency(totalUdhaarDue)}
            </div>
          </div>
          <div>
            <div className="font-mono text-[9px] text-[#ffb3ae]/80 uppercase tracking-wider">
              OWES MONEY
            </div>
            <div className="font-mono text-base sm:text-lg font-extrabold text-brass">
              {activeDefaultersCount} <span className="text-xs font-normal">Customers</span>
            </div>
          </div>
          <div>
            <div className="font-mono text-[9px] text-[#ffb3ae]/80 uppercase tracking-wider">
              HISAAB BARABAR
            </div>
            <div className="font-mono text-base sm:text-lg font-extrabold text-led-emerald">
              {settledCount} <span className="text-xs font-normal">Settled</span>
            </div>
          </div>
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap gap-2 mt-3">
          <button
            onClick={() => setFilterType('ALL')}
            className={`font-mono text-[11px] px-3 py-1 rounded font-bold transition-all ${
              filterType === 'ALL'
                ? 'bg-brass text-brass-dark shadow-[0_2px_4px_rgba(0,0,0,0.45)]'
                : 'bg-[#420108] text-[#ffdad7] hover:bg-[#5a020c]'
            }`}
          >
            Sabhi ({customers.length})
          </button>
          <button
            onClick={() => setFilterType('DUE')}
            className={`font-mono text-[11px] px-3 py-1 rounded font-bold transition-all ${
              filterType === 'DUE'
                ? 'bg-brass text-brass-dark shadow-[0_2px_4px_rgba(0,0,0,0.45)]'
                : 'bg-[#420108] text-[#ffdad7] hover:bg-[#5a020c]'
            }`}
          >
            Udhaar Baaki ({activeDefaultersCount})
          </button>
          <button
            onClick={() => setFilterType('SETTLED')}
            className={`font-mono text-[11px] px-3 py-1 rounded font-bold transition-all ${
              filterType === 'SETTLED'
                ? 'bg-brass text-brass-dark shadow-[0_2px_4px_rgba(0,0,0,0.45)]'
                : 'bg-[#420108] text-[#ffdad7] hover:bg-[#5a020c]'
            }`}
          >
            Hisaab Barabar ({settledCount})
          </button>
        </div>
      </div>

      {/* Aged Warm Ivory Parchment Ledger Body */}
      <div className="bahi-khata-parchment rounded-b-xl p-3 sm:p-4 shadow-[inset_0_3px_6px_rgba(0,0,0,0.18)] text-[#1c1917]">
        {/* Column Header Rule */}
        <div className="hidden sm:grid grid-cols-12 gap-2 pb-2 px-3 mb-2 border-b-2 border-[#b91c1c] text-[#78350f] font-mono text-[10px] tracking-wider uppercase font-bold">
          <div className="col-span-6">Grahak Vivaran (Customer)</div>
          <div className="col-span-4 text-right">Total Due (बाकी)</div>
          <div className="col-span-2 text-right">Action</div>
        </div>

        <div className="space-y-1.5 max-h-[500px] overflow-y-auto pr-0.5">
          {filteredCustomers.length === 0 ? (
            <div className="p-8 text-center text-[#78716c] text-sm font-medium">
              Koi customer nahi mila. Voice me bolein naya khata banane ke liye.
            </div>
          ) : (
            filteredCustomers.map((cust) => {
              const hasDue = cust.balance > 0;
              return (
                <div
                  key={cust.id}
                  onClick={() => onSelectCustomer(cust)}
                  className="p-3 rounded-lg bg-white/75 hover:bg-white shadow-[0_2px_4px_rgba(0,0,0,0.06)] border border-[#e8dfcf] hover:border-[#d49b35]/60 transition-all flex items-center justify-between cursor-pointer group"
                >
                  <div className="flex items-center space-x-3 min-w-0">
                    {/* Avatar */}
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm shrink-0 border ${
                        hasDue
                          ? 'bg-[#fef2f2] text-[#991b1b] border-[#fecaca]'
                          : 'bg-[#ecfdf5] text-[#065f46] border-[#a7f3d0]'
                      }`}
                    >
                      {cust.name.substring(0, 2).toUpperCase()}
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center space-x-2">
                        <h4 className="font-bold text-[#1c1917] text-sm truncate group-hover:text-[#a81d24] transition-colors">
                          {cust.name}
                        </h4>
                        {cust.isNew && (
                          <span className="font-mono text-[9px] px-1.5 py-0.5 rounded bg-[#fef3c7] text-[#92400e] font-bold uppercase">
                            NEW
                          </span>
                        )}
                      </div>
                      <div className="flex items-center space-x-3 text-xs text-[#78716c] mt-0.5">
                        <span className="flex items-center space-x-1">
                          <Phone className="w-3 h-3 text-[#a8a29e]" />
                          <span>{cust.phone}</span>
                        </span>
                        <span className="hidden sm:flex items-center space-x-1">
                          <MapPin className="w-3 h-3 text-[#a8a29e]" />
                          <span className="truncate max-w-[140px]">{cust.address}</span>
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Right side balance & WhatsApp action */}
                  <div className="flex items-center space-x-2.5 shrink-0">
                    <div className="text-right">
                      {hasDue ? (
                        <>
                          <div className="font-mono text-base font-extrabold text-[#b91c1c]">
                            {formatIndianCurrency(cust.balance)}
                          </div>
                          <div className="text-[10px] font-semibold text-[#78716c]">
                            Udhaar Baaki
                          </div>
                        </>
                      ) : (
                        <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#d1fae5] text-[#065f46] font-mono text-[11px] font-bold">
                          ₹0 CHUKTA
                        </span>
                      )}
                    </div>

                    {hasDue && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenWhatsAppSlip(cust);
                        }}
                        className="p-2 rounded-lg bg-[#22c55e]/15 hover:bg-[#22c55e]/25 text-[#15803d] transition-colors"
                        title="Send WhatsApp Slip"
                      >
                        <MessageCircle className="w-4 h-4" />
                      </button>
                    )}

                    <ChevronRight className="w-4 h-4 text-[#a8a29e] group-hover:text-[#a81d24] transition-colors" />
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

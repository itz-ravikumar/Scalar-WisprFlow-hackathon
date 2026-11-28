import React, { useState } from 'react';
import {
  ShieldAlert,
  HelpCircle,
  Search,
  ArrowDownLeft,
  ArrowUpRight,
  SlidersHorizontal
} from 'lucide-react';
import { PAN_INDIA_PRESET_SCENARIOS } from '../data/mockCustomers';
import { SUPPORTED_LANGUAGES } from '../engine/i18n';

export default function ScenarioBar({
  onSelectScenario,
  isProcessing,
  currentLang = 'hi'
}) {
  const [activeId, setActiveId] = useState(null);
  const [showAllLanguages, setShowAllLanguages] = useState(false);

  const handleTrigger = (scenario) => {
    setActiveId(scenario.id);
    onSelectScenario(scenario);
    setTimeout(() => setActiveId(null), 1200);
  };

  const filteredScenarios = showAllLanguages
    ? PAN_INDIA_PRESET_SCENARIOS
    : PAN_INDIA_PRESET_SCENARIOS.filter((s) => s.lang === currentLang || s.lang === 'en');

  const currentLangObj =
    SUPPORTED_LANGUAGES.find((l) => l.id === currentLang) || SUPPORTED_LANGUAGES[0];

  return (
    <div className="bg-surface-lowest border-b border-surface-high/70 px-4 sm:px-6 py-2.5 shadow-[0_2px_10px_rgba(0,0,0,0.45)] relative z-20">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
        {/* Left label */}
        <div className="hidden md:flex items-center space-x-2 shrink-0">
          <span className="w-2 h-2 rounded-full bg-brass animate-pulse shadow-[0_0_8px_#f9bc53]" />
          <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-brass">
            {currentLangObj.flag} PRESET SIMULATORS ({showAllLanguages ? 'ALL INDIA' : currentLangObj.name})
          </span>
        </div>

        {/* Horizontal tactile scenario chips */}
        <div className="flex items-center space-x-2 overflow-x-auto py-0.5 flex-1">
          {filteredScenarios.map((scen) => {
            const isActive = activeId === scen.id;
            const isPayment =
              scen.badge.includes('Payment') || scen.badge.includes('Jama');

            return (
              <button
                key={scen.id}
                onClick={() => handleTrigger(scen)}
                disabled={isProcessing}
                title={scen.description}
                className={`flex-shrink-0 flex items-center space-x-2 px-3 py-1.5 rounded-lg text-left transition-all duration-150 active:translate-y-0.5 ${
                  isActive
                    ? 'bg-brass-container text-brass-dark shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_2px_8px_rgba(249,188,83,0.35)] scale-[0.98]'
                    : 'bg-surface-container hover:bg-surface-high text-[#e2e2e6] shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_2px_4px_rgba(0,0,0,0.4)]'
                } ${isProcessing ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'}`}
              >
                <div
                  className={`p-1 rounded-md ${
                    isActive
                      ? 'bg-black/20 text-brass-dark'
                      : 'bg-surface-lowest shadow-[inset_0_1px_2px_rgba(0,0,0,0.6)]'
                  }`}
                >
                  {scen.tag === 'Disambiguation' ? (
                    <ShieldAlert className="w-3.5 h-3.5 text-purple-400" />
                  ) : scen.tag === 'Clarification' ? (
                    <HelpCircle className="w-3.5 h-3.5 text-sky-400" />
                  ) : scen.tag === 'Inquiry' ? (
                    <Search className="w-3.5 h-3.5 text-brass" />
                  ) : isPayment ? (
                    <ArrowDownLeft className="w-3.5 h-3.5 text-led-emerald" />
                  ) : (
                    <ArrowUpRight className="w-3.5 h-3.5 text-led-crimson" />
                  )}
                </div>

                <div className="min-w-0">
                  <div className="flex items-center space-x-1.5">
                    <span className="text-xs font-semibold whitespace-nowrap">
                      {scen.title}
                    </span>
                    <span
                      className={`font-mono text-[9px] px-1.5 py-0.5 rounded uppercase font-bold ${
                        isActive
                          ? 'bg-black/20 text-brass-dark'
                          : 'bg-surface-lowest text-brass border border-brass/20'
                      }`}
                    >
                      {scen.badge}
                    </span>
                  </div>
                  <p
                    className={`text-[11px] truncate max-w-[190px] italic ${
                      isActive ? 'text-brass-dark/80' : 'text-[#a98987]'
                    }`}
                  >
                    "{scen.transcript}"
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Toggle all languages pill */}
        <button
          onClick={() => setShowAllLanguages(!showAllLanguages)}
          className="shrink-0 flex items-center space-x-1.5 px-3 py-1.5 rounded-full bg-brass-container hover:bg-brass text-brass-dark font-mono text-[11px] font-bold tracking-wider uppercase shadow-[0_2px_6px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.25)] transition-all active:translate-y-0.5"
        >
          <span>{showAllLanguages ? 'Current Lang' : `All Scenarios (${PAN_INDIA_PRESET_SCENARIOS.length})`}</span>
          <SlidersHorizontal className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}

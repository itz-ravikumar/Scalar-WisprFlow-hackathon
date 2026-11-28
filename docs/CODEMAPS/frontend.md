# Frontend Codemap

## Component Tree
- `src/main.jsx`
  - `src/components/ErrorBoundary.jsx`
    - `src/App.jsx` (consumes `useLedgerStore`)
      - `src/components/ScenarioBar.jsx`
      - `src/components/SoundboxLedger.jsx` (uses `useVoiceTransaction.js` + `AudioVisualizer.jsx`)
      - `src/components/CustomerLedger.jsx`
      - `<Suspense>` (lazy-loaded modals):
        - `src/components/CustomerDetailModal.jsx`
        - `src/components/WhatsAppSlipModal.jsx` (UPI QR + `wa.me` + one-tap `JAMA`)
        - `src/components/ShopSettingsModal.jsx` (profile + UPI VPA + JSON export/restore)
        - `src/components/QuickEntrySheet.jsx` (3-tap no-mic keypad fallback)
        - `src/components/DailySummaryModal.jsx`
        - `src/components/SpeedBenchmarkModal.jsx`

## Key State (`useLedgerStore`)
- `isHydrated`, `storageMode` (`indexeddb` | `memory`)
- `currentLang`, `customers`, `todayTransactions`, `shopProfile`
- Actions: `saveTransaction`, `undoLast`, `resetData`, `exportBackup`, `importBackup`

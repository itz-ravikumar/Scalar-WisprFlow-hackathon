# Bol-Khata Architecture Codemap

**Type**: Single-page client-side React + Vite application (`"type": "module"`)
**Entry**: `index.html` → `src/main.jsx` (`ErrorBoundary`) → `src/App.jsx`

## Data Flow
```
Voice / ScenarioBar → SoundboxLedger.jsx
  → intentExtractor.js (i18n.js + indicNumberParser.js + phoneticMatcher.js)
  → 6s Read-Back (soundEffects.js) → useLedgerStore.saveTransaction()
  → ledgerReducers.js → React State + IndexedDB (bolKhataDB via src/storage/db.js)

CustomerLedger.jsx → WhatsAppSlipModal.jsx
  → upi.js (buildUpiLink) + qrcode → wa.me / One-Tap JAMA → useLedgerStore.saveTransaction()
```

## Module Boundaries
- `src/engine/` — Pure browser-agnostic voice NLU & Web Audio/Speech wrappers
- `src/storage/` — IndexedDB persistence (`bolKhataDB`), `localStorage` migration, JSON backup
- `src/hooks/` — `useLedgerStore` + pure `ledgerReducers`
- `src/utils/` — Pure `upi://pay` URI builder & VPA validator
- `src/components/` — UI components and lazy-loaded modals

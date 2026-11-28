# Project Instructions — Bol-Khata (Wisper)

## Tech Stack
- **Frontend**: React `18.3.1`, Vite `6.0.7` (`@vitejs/plugin-react`), Tailwind CSS `3.4.17`
- **Module System**: ESM (`"type": "module"` in `package.json`)
- **Persistence**: IndexedDB (`bolKhataDB` via `src/storage/db.js`) with one-time `localStorage` migration and JSON backup/restore
- **Payments & QR**: Client-side `upi://pay` URI builder (`src/utils/upi.js`) + `qrcode`
- **Browser APIs**: Web Speech API (`SpeechRecognition`), `SpeechSynthesis`, Web Audio API, Service Worker (`public/sw.js`)
- **Icons**: `lucide-react`

## Code Style & Conventions
- **Components**: PascalCase `.jsx` in `src/components/` (modals lazy-loaded in `src/App.jsx`)
- **Engine / Storage / Utils**: Pure, framework-agnostic camelCase `.js` in `src/engine/`, `src/storage/`, and `src/utils/`
- **Hooks & Reducers**: `src/hooks/useLedgerStore.js`, `src/hooks/useVoiceTransaction.js`, and pure `src/hooks/ledgerReducers.js`
- **Error Handling**: Top-level `ErrorBoundary`; explicit error states for mic, clipboard, UPI VPA, and backup validation
- **Theme Tokens**: Use `kirana.*`, `surface.*`, `brass.*`, and `led.*` colors in `tailwind.config.js`

## Testing
- Core + v2 suite: `npm test` (`node tests/verify_nlu.test.js && node --test tests/verify_v2_core.test.js`)
- Multilingual NLU suite: `node tests/verify_multilingual.test.js`
- No ESLint, Prettier, or browser E2E runner is configured.

## Build & Run
- Dev server: `npm run dev` (Vite on port `5173`, `host: true`)
- Production build: `npm run build`
- Preview: `npm run preview`
- Docker: `docker compose up --build` (serves on port `3000`)

## Project Structure
- `src/engine/` — Zero-key NLU (`indicNumberParser.js`, `phoneticMatcher.js`, `intentExtractor.js`, `i18n.js`, `soundEffects.js`, `noiseSimulator.js`)
- `src/storage/` — `db.js` (`bolKhataDB` IndexedDB + JSON backup/restore)
- `src/hooks/` — `useLedgerStore.js` & `ledgerReducers.js`
- `src/utils/` — `upi.js` (`upi://pay` builder + VPA validator)
- `src/components/` — Smart Soundbox UI, Lal Bahi-Khata ledger, and modals (including `ShopSettingsModal.jsx`)
- `src/data/mockCustomers.js` — Seed customers and preset voice scenarios
- `tests/` — Standalone Node ESM test suites
- `docs/` — Architecture and multilingual adaptation specs

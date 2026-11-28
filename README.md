# Bol-Khata (बोल-खाता) — Pan-India Voice Ledger & Smart Kirana Soundbox

[![License: MIT](https://img.shields.io/badge/License-MIT-f9bc53.svg)](LICENSE)
[![React](https://img.shields.io/badge/React-18.3-61dafb.svg)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-6.x-646cff.svg)](https://vite.dev/)
[![PWA](https://img.shields.io/badge/PWA-Offline--First-5bde97.svg)](public/manifest.webmanifest)

**Bol-Khata** is an offline-first, multilingual voice credit ledger (*Udhaar* / *Jama* Bahi-Khata) and UPI collection tool built for Indian Kirana and neighborhood retail stores. It pairs a tactile **Smart Soundbox** voice console with a digital **Lal Bahi-Khata** ledger—allowing shopkeepers to record credit, log payments, check balances, and collect dues via WhatsApp UPI links and QR codes across **9 Indian languages** with zero backend servers or external AI API keys.

---

## Table of Contents

- [Why Bol-Khata](#why-bol-khata)
- [Key Features](#key-features)
- [Technology Stack](#technology-stack)
- [System Architecture](#system-architecture)
- [Project Directory Structure](#project-directory-structure)
- [Getting Started](#getting-started)
- [Usage Examples](#usage-examples)
- [Testing & Verification](#testing--verification)
- [Documentation & ADRs](#documentation--adrs)
- [Contributing & Security](#contributing--security)
- [License](#license)

---

## Why Bol-Khata

Traditional digital ledger apps require manual typing and menu navigation, slowing down counter transactions during rush hours. Bol-Khata replaces manual entry with a **voice-first, two-party confirmation workflow** backed by durable local storage and instant UPI settlement:

1. **Zero-Key Client-Side NLU**: Parses spoken Indic numbers, regional credit/payment terms, and customer names directly in the browser—no external LLM API keys or backend required.
2. **Pan-India Multilingual Support**: Supports **9 language modes** (`hi`, `ta`, `te`, `bn`, `mr`, `gu`, `kn`, `pa`, `en`) with region-specific lexicons, honorific stripping, and spoken read-backs.
3. **High-Trust Acoustic Feedback**: Uses the Web Audio API and Web Speech Synthesis to speak transaction confirmations aloud so both shopkeeper and customer hear the entry before it commits.
4. **Offline-First & UPI-Ready**: Persists records in browser **IndexedDB** (`bolKhataDB`), installs as a **PWA**, and embeds clickable `upi://pay` links + QR codes into WhatsApp reminders.

---

## Key Features

- **Multilingual Voice NLU Engine (`src/engine/`)**:
  - **Indic Spoken Number Parser** (`indicNumberParser.js`): Parses direct digits (`250`), Hindi colloquialisms (`dedh sau` = 150, `dhai sau` = 250, `paune teen sau` = 275, `sawa do sau` = 225), and regional number words across Marathi, Gujarati, Bengali, Tamil, Telugu, Kannada, Punjabi, and English.
  - **Phonetic Customer Matcher & Ambiguity Guard** (`phoneticMatcher.js`): Strips regional honorifics (`ji`, `bhai`, `garu`, `avargale`, `dada`, `tai`, `ben`, etc.), computes phonetic codes (`indicPhoneticCode`) and `levenshteinDistance`, and prompts for disambiguation on name collisions.
  - **Conversational Intent Classifier** (`intentExtractor.js`): Classifies `RECORD_UDHAAR`, `RECORD_JAMA`, `CHECK_BALANCE`, `TRANSACTION_HISTORY`, `CONFIRMATION_YES`, `CONFIRMATION_NO`, and `UNDO_LAST`.
- **Smart Soundbox Console & No-Mic Fallback (`SoundboxLedger.jsx`, `QuickEntrySheet.jsx`)**:
  - Live Web Speech API (`SpeechRecognition`) capture with 6-second two-party read-back and `ONLINE` / `OFFLINE` OLED telemetry.
  - **Manual Quick-Entry Keypad** (`QuickEntrySheet.jsx`): 3-tap customer picker + numeric keypad for browsers without `SpeechRecognition` or noisy shop counters.
  - Real-time canvas waveform (`AudioVisualizer.jsx`), ambient shop noise simulator (`noiseSimulator.js`), and **Soundbox Solo** mode.
- **Lal Bahi-Khata Ledger & UPI Collection (`CustomerLedger.jsx`, `WhatsAppSlipModal.jsx`, `ShopSettingsModal.jsx`)**:
  - Searchable, filterable customer ledger (`Sabhi`, `Udhaar Baaki`, `Hisaab Barabar`).
  - **UPI Deep-Links & QR**: Configure store name and UPI VPA (`shop@upi`) in **Shop Settings** to attach `upi://pay` links and scannable QR codes to 9-language WhatsApp slips, with one-tap **Record Payment Received** (`JAMA`) settlement.
  - **IndexedDB Persistence & Backup (`src/storage/db.js`)**: Structured `bolKhataDB` storage with automatic one-time `localStorage` migration and schema-validated JSON export/restore.
- **Performance & Accessibility**:
  - All 6 modals are code-split with `React.lazy` + `Suspense`, keeping the initial JS chunk lean (`~76 kB` gzip).
  - WCAG 2.2 AA dialog semantics (`role="dialog"`, `aria-modal`, `Escape` dismissal) and `prefers-reduced-motion` support.

---

## Technology Stack

| Layer | Technology | Version / Details |
| :--- | :--- | :--- |
| UI Framework | React & React DOM | `18.3.1` |
| Build Tool & Dev Server | Vite (`@vitejs/plugin-react`) | `6.x` (`4.3.4`) |
| Styling | Tailwind CSS, PostCSS, Autoprefixer | `3.4.17` / `8.4.49` / `10.4.20` |
| QR Generation | `qrcode` | Client-side DataURL QR |
| Icons | `lucide-react` | `1.16.0` |
| Storage & Offline | IndexedDB (`bolKhataDB`), Service Worker (`public/sw.js`), Web App Manifest | Browser-native |
| Voice & Audio | Web Speech API, `SpeechSynthesis`, Web Audio API | Browser-native |
| Containerization | Docker (`node:20-alpine`) & Docker Compose | Port `3000` |

---

## System Architecture

Bol-Khata is a client-side React PWA with no backend database. All state is persisted locally in **IndexedDB** (`bolKhataDB`), with automatic migration from legacy `localStorage` keys and JSON backup/restore.

```mermaid
flowchart LR
    Input["Voice / ScenarioBar / QuickEntrySheet"] --> VoiceHook["useVoiceTransaction.js"]
    VoiceHook --> NLU["intentExtractor.js + indicNumberParser.js + phoneticMatcher.js"]
    NLU --> Soundbox["SoundboxLedger.jsx (OLED + 6s Read-Back)"]
    Soundbox --> Store["useLedgerStore.js + ledgerReducers.js"]
    Store --> DB["src/storage/db.js (IndexedDB bolKhataDB)"]
    Store --> Ledger["CustomerLedger.jsx & Lazy Modals"]
    Ledger --> UPI["WhatsAppSlipModal.jsx + upi.js + qrcode"]
```

---

## Project Directory Structure

```text
.
├── .github/ISSUE_TEMPLATE/             # Bug report & feature request templates
├── docs/
│   ├── CODEMAPS/                       # Token-lean architecture, frontend, data, deps maps
│   ├── adr/                            # Architecture Decision Records (0001–0003)
│   ├── PAN_INDIA_MULTILINGUAL_ADAPTATION.md
│   ├── PRODUCT_SPEC_AND_UX.md
│   └── VOICE_ENGINEERING_ARCHITECTURE.md
├── gan-harness/                        # Bol-Khata v2 product spec & eval rubric
├── public/
│   ├── icon.svg                        # PWA app icon
│   ├── manifest.webmanifest            # PWA installability manifest
│   ├── robots.txt                      # Search crawler directives
│   └── sw.js                           # Offline-first Service Worker
├── src/
│   ├── App.jsx                         # Root layout, online status, & lazy-loaded modals
│   ├── index.css                       # Tailwind styles, parchment rules, reduced-motion
│   ├── main.jsx                        # React entry point, ErrorBoundary, & SW registration
│   ├── components/
│   │   ├── AudioVisualizer.jsx         # Animated audio frequency bars
│   │   ├── CustomerDetailModal.jsx     # Customer history & quick voice entry
│   │   ├── CustomerLedger.jsx          # Lal Bahi-Khata customer list, search, & filters
│   │   ├── DailySummaryModal.jsx       # Aaj Ka Hisaab daily summary modal
│   │   ├── ErrorBoundary.jsx           # Top-level React error recovery boundary
│   │   ├── QuickEntrySheet.jsx         # 3-tap manual keypad fallback (no-mic mode)
│   │   ├── ScenarioBar.jsx             # Preset Pan-India voice scenario strip
│   │   ├── ShopSettingsModal.jsx       # Store profile, UPI VPA, & JSON backup/restore
│   │   ├── SoundboxLedger.jsx          # Smart Soundbox console & PTT mic UI
│   │   ├── SpeedBenchmarkModal.jsx     # Speed comparison modal
│   │   └── WhatsAppSlipModal.jsx       # Multilingual WhatsApp receipt, UPI QR, & Jama settle
│   ├── data/
│   │   └── mockCustomers.js            # Initial Pan-India customers & preset scenarios
│   ├── engine/
│   │   ├── i18n.js                     # 9 supported languages & regional lexicons
│   │   ├── indicNumberParser.js        # Multilingual spoken amount parser & formatter
│   │   ├── intentExtractor.js          # Intent classification & transaction extraction
│   │   ├── noiseSimulator.js           # Procedural Kirana ambient noise generator
│   │   ├── phoneticMatcher.js          # Honorific cleaning & phonetic collision detection
│   │   └── soundEffects.js             # Web Audio earcons & SpeechSynthesis read-back
│   ├── hooks/
│   │   ├── ledgerReducers.js           # Pure transaction & undo reducer helpers
│   │   ├── useLedgerStore.js           # Async IndexedDB hydration & ledger state hook
│   │   └── useVoiceTransaction.js      # Web Speech recognition, countdown, & NLU hook
│   ├── storage/
│   │   └── db.js                       # IndexedDB wrapper (bolKhataDB) & backup validation
│   └── utils/
│       └── upi.js                      # UPI VPA validation & upi://pay URI builder
├── tests/
│   ├── verify_multilingual.test.js     # Pan-India multilingual NLU suite (37 assertions)
│   ├── verify_nlu.test.js              # Core NLU unit & pipeline suite (30 assertions)
│   └── verify_v2_core.test.js          # UPI, backup/migration, & reducer suite (10 tests)
├── CLAUDE.md                           # AI assistant project instructions
├── CONTRIBUTING.md                     # Contribution workflow & conventions
├── LICENSE                             # MIT License
└── SECURITY.md                         # Security policy & local-first data model
```

---

## Getting Started

### Prerequisites
- **Node.js** `18+` (tested on `v22.22.0`) and **npm**
- A Chromium-based browser (Chrome/Edge) for live Web Speech API microphone input (the **Preset Simulators** bar and **Quick Entry** keypad work in any browser)

### Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:5173` (Vite binds `host: true` for LAN/mobile testing).

### Production Build & Preview

```bash
npm run build
npm run preview
```

### Docker Compose

```bash
docker compose up --build
```

Serves the production bundle at `http://localhost:3000`.

---

## Usage Examples

Click any chip in the **Preset Simulators** bar, tap **Manual Quick Entry**, or speak into the Soundbox microphone:

| Language | Spoken Input Example | Parsed Action |
| :--- | :--- | :--- |
| Hindi / Hinglish | `"Sharma ji 250 udhaar"` | Records ₹250 credit (`UDHAAR`) for *Sharma ji* after read-back |
| Hindi (Colloquial) | `"Ramesh ko dedh sau jama"` | Parses `dedh sau` as ₹150 payment (`JAMA`) |
| Hindi (Balance) | `"Verma ji ka kitna baaki hai?"` | Speaks current balance and opens *Verma ji*'s ledger modal |
| Tamil | `"Murugan 250 kadan"` | Records ₹250 credit (`kadan`) with Tamil read-back |
| Marathi | `"Patil saheb adichshe udhari"` | Parses `adichshe` as ₹250 credit (`udhari`) |
| Undo | `"galat ho gaya undo"` | Reverts the most recent transaction across ledger & history |

---

## Testing & Verification

Run the core NLU + v2 storage/UPI/reducer suites (`30` NLU + `10` v2 core assertions):

```bash
npm test
```

Run the extended Pan-India multilingual NLU suite (`37` assertions):

```bash
node tests/verify_multilingual.test.js
```

---

## Documentation & ADRs

- **Codemaps**: [architecture.md](docs/CODEMAPS/architecture.md), [frontend.md](docs/CODEMAPS/frontend.md), [data.md](docs/CODEMAPS/data.md), [dependencies.md](docs/CODEMAPS/dependencies.md)
- **Architecture Decision Records**: [docs/adr/README.md](docs/adr/README.md)
- **Product Spec**: [gan-harness/spec.md](gan-harness/spec.md)

---

## Contributing & Security

- Read [CONTRIBUTING.md](CONTRIBUTING.md) for development setup, conventions, and PR checklists.
- Read [SECURITY.md](SECURITY.md) for local-first data handling and vulnerability reporting.

---

## License

Licensed under the [MIT License](LICENSE).

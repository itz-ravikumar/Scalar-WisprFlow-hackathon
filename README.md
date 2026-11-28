# Bol-Khata (बोल-खाता) — Pan-India Voice Ledger & Smart Kirana Soundbox

**Bol-Khata** is a client-side, multilingual voice-first credit ledger (*Udhaar* / *Jama* Bahi-Khata) designed for Indian Kirana and neighborhood retail stores. It pairs a skeuomorphic **Smart Soundbox** voice console with a digital **Lal Bahi-Khata** ledger, enabling shopkeepers to record credit, log payments, check balances, and send WhatsApp receipts using natural spoken Indian languages without typing.

---

## Table of Contents

- [Project Overview & Objectives](#project-overview--objectives)
- [Key Features](#key-features)
- [Technology Stack](#technology-stack)
- [System Architecture](#system-architecture)
- [Project Directory Structure](#project-directory-structure)
- [How the Application Works](#how-the-application-works)
- [Prerequisites & Installation](#prerequisites--installation)
- [Environment Variables & Configuration](#environment-variables--configuration)
- [Running the Project](#running-the-project)
- [Usage Examples](#usage-examples)
- [Testing](#testing)
- [Known Limitations & Future Improvements](#known-limitations--future-improvements)
- [Troubleshooting](#troubleshooting)
- [Contributing](#contributing)
- [License & Maintainers](#license--maintainers)

---

## Project Overview & Objectives

Traditional digital ledger apps require manual typing and menu navigation, which slows down counter transactions in busy Indian retail shops. Bol-Khata replaces manual entry with a **voice-first, two-party confirmation workflow**:

1. **Zero-Key Client-Side NLU**: Parses spoken Indic numbers, regional credit/payment terms, and customer names directly in the browser—no external AI/LLM API keys or backend servers are required to run the app.
2. **Pan-India Multilingual Support**: Supports **9 language modes** (`hi`, `ta`, `te`, `bn`, `mr`, `gu`, `kn`, `pa`, `en`) with region-specific lexicons, honorific stripping, and spoken read-backs.
3. **High-Trust Acoustic Feedback**: Uses the Web Audio API and Web Speech Synthesis to play soundbox earcons and speak transaction confirmations aloud so both the shopkeeper and customer hear the entry before it is committed.

---

## Key Features

- **Multilingual Voice NLU Engine (`src/engine/`)**:
  - **Indic Spoken Number Parser** (`indicNumberParser.js`): Handles direct digits (`250`), Hindi colloquialisms (`dedh sau` = 150, `dhai sau` = 250, `paune teen sau` = 275, `sawa do sau` = 225), and regional number words across Marathi (`dhedshe`, `adichshe`), Gujarati (`dodi-so`, `adi-so`), Bengali (`dedh-sho`, `duisho ponchash`), Tamil (`irunootri aimbathu`, `aiyanooru`), Telugu (`rendu vandala yaabhai`), Kannada, Punjabi, and English.
  - **Phonetic Customer Matcher & Ambiguity Guard** (`phoneticMatcher.js`): Strips regional honorifics (`ji`, `bhai`, `garu`, `avargale`, `dada`, `tai`, `ben`, etc.), computes phonetic codes (`indicPhoneticCode`) and `levenshteinDistance`, and prompts for disambiguation when names collide (e.g., *Rakesh Verma* vs. *Ramesh Gupta*).
  - **Conversational Intent Classifier** (`intentExtractor.js`): Classifies `RECORD_UDHAAR`, `RECORD_JAMA`, `CHECK_BALANCE`, `TRANSACTION_HISTORY`, `CONFIRMATION_YES`, `CONFIRMATION_NO`, and `UNDO_LAST`.
- **Skeuomorphic Smart Soundbox Console (`SoundboxLedger.jsx`)**:
  - Live Web Speech API (`SpeechRecognition` / `webkitSpeechRecognition`) capture with interim and final transcripts.
  - Two-party audible read-back with a 6-second auto-confirm countdown and voice/button confirmation or cancellation.
  - Real-time canvas audio waveform (`AudioVisualizer.jsx`), procedural ambient shop noise simulator (`noiseSimulator.js`), and a toggleable **Soundbox Solo** hardware view mode.
- **Lal Bahi-Khata Digital Ledger (`CustomerLedger.jsx`)**:
  - Searchable, filterable customer ledger (`Sabhi`, `Udhaar Baaki`, `Hisaab Barabar`) with live outstanding totals and `localStorage` persistence.
  - **Customer Detail Modal** (`CustomerDetailModal.jsx`), **Daily Summary Modal** (`DailySummaryModal.jsx`), **WhatsApp Slip Generator** (`WhatsAppSlipModal.jsx`) in 9 languages, and **Speed Benchmark Modal** (`SpeedBenchmarkModal.jsx`).
- **Preset Voice Scenario Bar (`ScenarioBar.jsx`)**:
  - One-click simulated voice scenarios across languages for testing without a microphone.

---

## Technology Stack

| Layer | Technology | Version |
| :--- | :--- | :--- |
| UI Framework | React & React DOM | `18.3.1` |
| Build Tool & Dev Server | Vite (`@vitejs/plugin-react`) | `6.0.7` (`4.3.4`) |
| Styling | Tailwind CSS, PostCSS, Autoprefixer | `3.4.17` / `8.4.49` / `10.4.20` |
| Icons & Utilities | `lucide-react`, `clsx`, `tailwind-merge` | `1.16.0` / `2.1.1` / `2.6.0` |
| Browser APIs | Web Speech API, SpeechSynthesis, Web Audio API, `localStorage` | Browser-native |
| Containerization | Docker (`node:20-alpine`) & Docker Compose | Port `3000` |

---

## System Architecture

Bol-Khata is a single-page React application with no backend database. State is persisted locally in browser **IndexedDB** (`bolKhataDB`, with automatic one-time migration from legacy `localStorage` keys) and seeded from `src/data/mockCustomers.js`, with JSON backup/restore and client-side `upi://pay` QR generation.

```mermaid
flowchart LR
    User["Shopkeeper Voice / ScenarioBar"] --> Speech["Web Speech API or __simulateKiranaVoice"]
    Speech --> Intent["intentExtractor.js (classifyIntent + parseSpokenTransaction)"]
    Intent --> Num["indicNumberParser.js"]
    Intent --> Match["phoneticMatcher.js"]
    Intent --> Lex["i18n.js (REGIONAL_LEXICONS)"]
    Intent --> Soundbox["SoundboxLedger.jsx (OLED + 6s Read-Back)"]
    Soundbox --> Audio["soundEffects.js (Web Audio + SpeechSynthesis)"]
    Soundbox --> App["App.jsx (State + localStorage)"]
    App --> Ledger["CustomerLedger.jsx & Modals"]
```

---

## Project Directory Structure

```text
.
├── .dockerignore
├── .env.example
├── .gitignore
├── Dockerfile
├── docker-compose.yml
├── index.html
├── package.json
├── package-lock.json
├── postcss.config.js
├── tailwind.config.js
├── vite.config.js
├── docs/
│   ├── PAN_INDIA_MULTILINGUAL_ADAPTATION.md
│   ├── PRODUCT_SPEC_AND_UX.md
│   └── VOICE_ENGINEERING_ARCHITECTURE.md
├── src/
│   ├── App.jsx                         # Root state, localStorage persistence, header, and modals
│   ├── index.css                       # Tailwind directives and skeuomorphic CSS utilities
│   ├── main.jsx                        # React entry point wrapped in ErrorBoundary
│   ├── components/
│   │   ├── AudioVisualizer.jsx         # Animated audio frequency bars
│   │   ├── CustomerDetailModal.jsx     # Customer transaction history & quick voice entry
│   │   ├── CustomerLedger.jsx          # Lal Bahi-Khata customer list, search, and filters
│   │   ├── DailySummaryModal.jsx       # Aaj Ka Hisaab daily summary modal
│   │   ├── ErrorBoundary.jsx           # Top-level React error recovery boundary
│   │   ├── QuickEntrySheet.jsx         # 3-tap manual keypad fallback (no-mic mode)
│   │   ├── ScenarioBar.jsx             # Preset Pan-India voice scenario trigger strip
│   │   ├── ShopSettingsModal.jsx       # Store profile, UPI VPA setup, and JSON backup/restore
│   │   ├── SoundboxLedger.jsx          # Smart Soundbox console, PTT mic, and read-back UI
│   │   ├── SpeedBenchmarkModal.jsx     # Speed comparison modal
│   │   └── WhatsAppSlipModal.jsx       # Multilingual WhatsApp receipt, UPI QR, & Jama settle
│   ├── data/
│   │   └── mockCustomers.js            # Initial Pan-India customers and preset scenarios
│   ├── hooks/
│   │   ├── ledgerReducers.js           # Pure transaction & undo reducer helpers
│   │   ├── useLedgerStore.js           # Async IndexedDB hydration & ledger state hook
│   │   └── useVoiceTransaction.js      # Web Speech recognition, countdown, & NLU hook
│   ├── storage/
│   │   └── db.js                       # IndexedDB wrapper (bolKhataDB) & backup validation
│   ├── utils/
│   │   └── upi.js                      # UPI VPA validation & upi://pay URI builder
│   └── engine/
│       ├── i18n.js                     # 9 supported languages and regional lexicons
│       ├── indicNumberParser.js        # Multilingual spoken amount parser & currency formatter
│       ├── intentExtractor.js          # Intent classification & transaction extraction pipeline
│       ├── noiseSimulator.js           # Procedural Kirana ambient noise generator
│       ├── phoneticMatcher.js          # Honorific cleaning & phonetic collision detection
│       └── soundEffects.js             # Web Audio earcons & SpeechSynthesis read-back
└── tests/
    ├── verify_multilingual.test.js     # Pan-India multilingual NLU test suite
    ├── verify_nlu.test.js              # Core NLU unit and pipeline test suite
    └── verify_v2_core.test.js          # UPI, backup/migration, and ledger reducer tests
```

---

## How the Application Works

1. **Input Capture**: The user either clicks the **Press & Speak** microphone button in `SoundboxLedger.jsx` (using the browser's `SpeechRecognition` API configured with the active regional BCP-47 tag such as `hi-IN`, `ta-IN`, `te-IN`, etc.) or clicks a preset chip in `ScenarioBar.jsx` (which invokes `window.__simulateKiranaVoice`).
2. **NLU Processing**: `parseSpokenTransaction(transcript, customers, currentLang)` classifies the intent, extracts the spoken amount via `parseIndicSpokenAmount`, and resolves the customer via `matchCustomerWithAmbiguityCheck`.
3. **Interactive Resolution**:
   - **`CONFIRMATION_PENDING`**: Speaks the read-back aloud in the active language and starts a 6-second auto-confirm countdown. The user can confirm immediately, cancel, or speak an affirmation/negation.
   - **`AMBIGUOUS_NAME`**: Displays candidate customer cards when phonetic similarity triggers a collision.
   - **`CLARIFICATION_REQUIRED`**: Prompts for missing parameters (such as an amount).
   - **`BALANCE_RESULT` / `READY_TO_UNDO` / `READY_SUMMARY`**: Speaks the response and opens the relevant modal or rolls back the last transaction.
4. **Ledger Update & Persistence**: Confirmed transactions update `customers` and `todayTransactions` in `App.jsx` and are persisted to `localStorage`.

---

## Prerequisites & Installation

### Local Development Prerequisites
- **Node.js** (v18+ or v20+ recommended) and **npm**
- A Chromium-based browser (Chrome/Edge) for live Web Speech API microphone input (the Preset Simulators bar works in any modern browser)

### Docker Prerequisites
- **Docker** and **Docker Compose**

### Install Dependencies (Local)

```bash
npm install
```

---

## Environment Variables & Configuration

No `.env` file or secret API keys are required to start or use Bol-Khata. An optional `.env.example` file is included for reference:

```env
VITE_APP_NAME="Bol-Khata"
VITE_DEFAULT_LANGUAGE="hi"
# VITE_SPEECH_API_KEY=your_api_key_here
```

---

## Running the Project

### Option 1: Docker Compose (Recommended for One-Command Startup)

```bash
docker compose up --build
```

The production bundle is built inside `node:20-alpine` and served via `vite preview` on port `3000`. Open:

```text
http://localhost:3000
```

### Option 2: Local Development Server

```bash
npm run dev
```

Vite binds to all interfaces (`host: true` in `vite.config.js`) on port `5173`. Open:

```text
http://localhost:5173
```

### Option 3: Local Production Build & Preview

```bash
npm run build
npm run preview
```

---

## Usage Examples

Click any chip in the top **Preset Simulators** bar or speak into the Soundbox microphone:

| Language | Spoken Input Example | Parsed Action |
| :--- | :--- | :--- |
| Hindi / Hinglish | `"Sharma ji 250 udhaar"` | Records ₹250 credit (`UDHAAR`) for *Sharma ji* after read-back |
| Hindi (Colloquial) | `"Ramesh ko dedh sau jama"` | Parses `dedh sau` as ₹150 payment (`JAMA`) |
| Hindi (Balance) | `"Verma ji ka kitna baaki hai?"` | Speaks current balance and opens *Verma ji*'s ledger modal |
| Tamil | `"Murugan 250 kadan"` | Records ₹250 credit (`kadan`) with Tamil read-back |
| Marathi | `"Patil saheb adichshe udhari"` | Parses `adichshe` as ₹250 credit (`udhari`) |
| Undo | `"galat ho gaya undo"` | Reverts the most recent transaction in `todayTransactions` |

---

## Testing

Run the core NLU unit and end-to-end transaction pipeline test suite (30 assertions):

```bash
npm test
```

Run the extended Pan-India multilingual NLU test suite:

```bash
node tests/verify_multilingual.test.js
```

> **Note**: Both test scripts are standalone Node ESM scripts (`tests/verify_nlu.test.js` and `tests/verify_multilingual.test.js`). There is currently no automated browser/E2E test suite or ESLint script configured in `package.json`.

---

## Known Limitations & Future Improvements

- **Browser Speech API Dependency**: Live microphone recognition relies on the browser's built-in `SpeechRecognition` / `webkitSpeechRecognition` API, which is not supported in all browsers (e.g., Firefox) and requires internet connectivity in Chrome.
- **Client-Side Persistence Only**: Customer and transaction records are stored in `localStorage` and seeded from `mockCustomers.js`; clearing browser storage or clicking **Reset** restores the default dataset.
- **Future Improvements**: Add a backend database/sync layer, automated Playwright E2E tests, and an ESLint/Prettier configuration.

---

## Troubleshooting

- **Live microphone not supported**: If your browser does not support `SpeechRecognition`, the Soundbox OLED display shows a fallback notice—use the **Preset Simulators** bar at the top to test all voice flows.
- **`localhost:5173` not reachable on Windows**: `vite.config.js` sets `host: true` so both `http://localhost:5173` and `http://127.0.0.1:5173` work.
- **Corrupted local state**: `App.jsx` safely falls back to `INITIAL_CUSTOMERS` on invalid `localStorage` JSON, and `ErrorBoundary.jsx` provides a **Reset & Reload App** recovery button.

---

## Contributing

1. Fork the repository and create a feature branch (`git checkout -b feature/your-feature`).
2. Install dependencies (`npm install`) and verify existing tests pass (`npm test` and `node tests/verify_multilingual.test.js`).
3. Ensure `npm run build` completes cleanly before opening a Pull Request.

---

## License & Maintainers

- **License**: Not specified (no `LICENSE` file is currently present in the repository).
- **Repository**: [Scalar-WisprFlow-hackathon](https://github.com/itz-ravikumar/Scalar-WisprFlow-hackathon)

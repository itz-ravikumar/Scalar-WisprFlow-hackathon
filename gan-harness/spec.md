# Product Specification: Bol-Khata v2 (बोल-खाता)

> Generated from brief: "Bol-Khata v2 — Mobile PWA + IndexedDB + UPI payment collection"

## Vision
**Bol-Khata v2** transforms the browser-based Smart Soundbox and Lal Bahi-Khata prototype into an installable, offline-first Android/iOS Progressive Web App built for real Kirana shop counters. Shopkeepers speak *Udhaar* and *Jama* entries hands-free with zero data-loss risk, and close the cash-collection loop by sending one-tap UPI payment links inside multilingual WhatsApp reminders.

## Design Direction
- **Color palette**:
  - Hardware Soundbox Console: `#111316` (`surface.DEFAULT`) chassis, `#1e2023` (`surface.container`) inset bezel, `#0c0e11` (`surface.lowest`) OLED display, `#f9bc53` (`brass.DEFAULT`) and `#D49B35` (`kirana.saffron`) brushed-brass accents, `#5bde97` (`led.emerald`) active mic/Jama LED, `#ffb4ab` (`led.crimson`) alert LED.
  - Lal Bahi-Khata Ledger: `#FAF6EC` (`kirana.sand`) aged ivory parchment rows, `#A81D24` (`kirana.red`) traditional crimson ledger header/accents, `#0FA968` (`kirana.green`) settled/Jama badges.
- **Typography**:
  - Primary UI: `Inter` + `Noto Sans Devanagari` (`Hind` fallback) for crisp bilingual Devanagari/Latin rendering.
  - Monetary & OLED Readouts: `JetBrains Mono` with `tabular-nums` for aligned rupee totals and countdowns.
- **Layout philosophy**: Thumb-first mobile split-view (`100dvh` PWA shell on mobile with bottom-anchored Push-to-Talk Soundbox dock; side-by-side Soundbox + Lal Bahi-Khata ledger on tablet/desktop).
- **Visual identity**: Tactile hardware-meets-ledger skeuomorphism—physical brass PTT button, glowing OLED status strip, ledger-ruled `#FAF6EC` rows, and zero generic SaaS cards.
- **Anti-AI-slop directives**:
  - No purple/blue SaaS gradients, no generic glassmorphism cards, no stock vector illustrations.
  - No tiny desktop-only tables on 375px viewports; every ledger action must be thumb-reachable.
- **Inspiration**: Paytm/PhonePe Soundbox hardware clarity + Khatabook/OkCredit counter speed + traditional Indian *Lal Bahi-Khata* ledger warmth.

## Features (prioritized)

### Must-Have (Sprint 1–2)
1. **Installable Mobile PWA Shell**: `manifest.webmanifest`, app icons (`192x192`, `512x512`, maskable), iOS/Android meta tags, and a service worker (`sw.js`) caching all static assets for instant offline launch. *Acceptance*: Lighthouse PWA installability passes; app opens offline from home screen.
2. **IndexedDB Ledger Persistence (`bolKhataDB`)**: Replace `localStorage` with structured IndexedDB stores (`customers`, `transactions`, `settings`) with automatic one-time migration from existing `localStorage` keys (`bol_khata_customers`, `bol_khata_today_tx`). *Acceptance*: Refreshing or closing the PWA offline retains 100% of customers and transactions.
3. **Shopkeeper Profile & UPI VPA Setup**: First-run or Settings drawer where the shopkeeper enters Store Name, Phone, and UPI ID (`shop@upi`), persisted in IndexedDB `settings`. *Acceptance*: Invalid UPI VPA formats are rejected with inline validation.
4. **One-Tap UPI Deep-Link & QR in WhatsApp Slip**: `WhatsAppSlipModal.jsx` generates a standard `upi://pay?pa=<VPA>&pn=<Store>&am=<Amount>&cu=INR&tn=Udhaar` link + scannable QR code canvas and embeds the clickable payment link in the 9-language WhatsApp message. *Acceptance*: Clicking "Send on WhatsApp" opens `wa.me` with prefilled multilingual text + amount + UPI link.
5. **Mark-Paid-via-UPI Quick Settlement**: From any customer card or `WhatsAppSlipModal`, a "Record Payment Received" action logs a `JAMA` entry for the exact pending balance with one tap and plays the emerald *Jama* earcon. *Acceptance*: Customer balance drops to ₹0 and moves to `Hisaab Barabar`.
6. **Offline Sync Queue & Connectivity Indicator**: OLED display shows `ONLINE` (emerald LED) vs `OFFLINE` (brass LED). All voice/manual entries work identically offline and log to a local `pendingSync` queue. *Acceptance*: Airplane-mode test records transactions without errors.
7. **JSON Backup & Restore Export**: One-tap export of the entire IndexedDB ledger to a dated `.json` file (`bol-khata-backup-YYYY-MM-DD.json`) and safe import with schema validation and merge/replace confirmation. *Acceptance*: Exported file re-imports cleanly on a fresh browser profile.

### Should-Have (Sprint 3–4)
8. **Bottom-Thumb Mobile Soundbox Dock**: On viewports `< 768px`, pin the Push-to-Talk mic button and live OLED readout to a thumb-reachable bottom dock while the Lal Bahi-Khata ledger scrolls smoothly above. *Acceptance*: Zero horizontal overflow on `375x812`; PTT button >= 56px hit target.
9. **Manual Quick-Entry Fallback**: When `SpeechRecognition` is unavailable (e.g., Firefox, iOS Safari, or loud shop noise), provide a fast numeric keypad + customer picker sheet inside the Soundbox so the shopkeeper is never blocked. *Acceptance*: User can log ₹250 Udhaar in <= 3 taps without a mic.
10. **Customer Aging & Overdue Badges**: Highlight customers with unpaid *Udhaar* older than 7 / 15 / 30 days using subtle crimson/brass ledger tags and filterable `Overdue` pill in `CustomerLedger.jsx`. *Acceptance*: Overdue filter accurately surfaces stale balances.
11. **Voice-Triggered WhatsApp Reminder**: Saying `"Sharma ji ko reminder bhejo"` (or regional equivalent) opens `WhatsAppSlipModal` pre-populated for that customer. *Acceptance*: Phonetic matcher resolves customer and opens slip modal.
12. **PWA Update Toast**: Non-intrusive brass banner when a new service worker version is ready, with "Reload to Update" action. *Acceptance*: Does not interrupt an active 6-second voice confirmation countdown.

### Nice-to-Have (Sprint 5+)
13. **Thermal / PDF Khata Statement**: Generate a printable A4/80mm customer statement from `CustomerDetailModal.jsx`.
14. **Multi-Counter PIN Lock**: Optional 4-digit PIN lock for resetting or exporting the ledger.
15. **Daily Closing Audio Briefing**: One-tap spoken summary of today's total *Udhaar*, *Jama*, and top 3 pending collections in the active language.

## Technical Stack
- **Frontend**: React `18.3.1`, Vite `6.0.7`, Tailwind CSS `3.4.17`
- **Storage & Offline**: Native IndexedDB wrapper (`src/storage/db.js`, zero-bloat), Service Worker (`public/sw.js`), Web App Manifest (`public/manifest.webmanifest`)
- **Payments & QR**: Standard `upi://pay` deep-link builder + lightweight QR generator (`qrcode` or pure canvas QR)
- **Voice & Audio**: Web Speech API, Web Speech Synthesis, Web Audio API (`src/engine/`)
- **Testing**: Node ESM tests (`node --test`) for NLU, IndexedDB migration logic, and UPI URI generation

## Evaluation Criteria

### Design Quality (weight: 0.3)
- Preserves the authentic `#111316` Soundbox hardware + `#FAF6EC` / `#A81D24` Lal Bahi-Khata visual contrast.
- Mobile-first thumb ergonomics (`375px` viewport) with clear hierarchy between live OLED status, PTT trigger, and customer balances.

### Originality (weight: 0.2)
- Seamless blend of tactile Soundbox acoustics with actionable UPI collection inside WhatsApp slips—feels like a real counter instrument, not a generic CRUD finance app.

### Craft (weight: 0.3)
- Smooth 6s confirmation countdown transitions, crisp `tabular-nums` alignment, graceful offline/no-mic fallback states, and zero console errors or layout shifts.

### Functionality (weight: 0.2)
- Offline persistence via IndexedDB survives hard reloads; `localStorage` migration preserves existing data; UPI links & QR codes encode valid `pa`, `pn`, `am`, `cu=INR`; manual fallback works when mic API is absent.

## Sprint Plan

### Sprint 1: Offline Foundation & IndexedDB Migration
- **Goals**: Make Bol-Khata installable as a PWA and eliminate `localStorage` data-loss risk.
- **Features**: #1 (PWA Shell), #2 (IndexedDB + Migration), #6 (Offline Indicator), #7 (JSON Backup/Restore).
- **Definition of done**: App installs in Chrome, works in offline DevTools mode, migrates `localStorage` seamlessly, and passes `npm test` + `npm run build`.

### Sprint 2: UPI Collection Loop & Mobile Counter UX
- **Goals**: Enable shopkeepers to collect *Udhaar* via UPI + WhatsApp and record *Jama* in one tap.
- **Features**: #3 (Shopkeeper UPI Setup), #4 (UPI Link + QR in WhatsApp Slip), #5 (One-Tap Mark Paid), #8 (Mobile Thumb Dock), #9 (Manual Quick-Entry Fallback).
- **Definition of done**: End-to-end flow from voice/manual *Udhaar* → WhatsApp UPI reminder → one-tap *Jama* settlement verified on `375px` mobile and desktop viewports.

### Sprint 3: Retention & Field Polish
- **Goals**: Surface overdue collections and handle real-world counter edge cases.
- **Features**: #10 (Aging Badges), #11 (Voice Reminder Intent), #12 (PWA Update Toast).
- **Definition of done**: Overdue filters, voice reminder trigger, and SW update prompt tested without regressions.

# Evaluation Rubric: Bol-Khata v2

Evaluate the implemented application against `gan-harness/spec.md` using the weighted rubric below. Score each dimension `1–10` and compute the weighted total.

| Dimension | Weight | Pass Threshold | What to Verify |
| :--- | :---: | :---: | :--- |
| **Design Quality** | `0.3` | `>= 7.5` | Preserves `#111316` Soundbox + `#FAF6EC`/`#A81D24` Lal Bahi-Khata identity; zero generic SaaS cards; clean `375px` mobile layout with zero horizontal overflow. |
| **Originality** | `0.2` | `>= 7.0` | Tactile two-party acoustic read-back + UPI WhatsApp collection loop feels purpose-built for an Indian Kirana counter. |
| **Craft** | `0.3` | `>= 7.5` | Smooth 6s confirmation transitions, `tabular-nums` alignment, graceful offline/no-mic fallback states, clear inline UPI validation, zero console/runtime errors. |
| **Functionality** | `0.2` | `>= 8.0` | PWA manifest + SW offline load; IndexedDB persistence across reloads + `localStorage` migration; valid `upi://pay` URI + QR in `WhatsAppSlipModal`; one-tap *Jama* settlement; JSON backup/restore; `npm test` & `npm run build` pass. |

## Critical Test Scenarios
1. **Offline Reload**: Record a ₹250 *Udhaar* entry, toggle browser offline, hard-reload — entry persists from IndexedDB and OLED shows `OFFLINE`.
2. **UPI Collection Flow**: Configure `shop@upi` in Settings → open `WhatsAppSlipModal` for a customer with ₹500 balance → verify `upi://pay?pa=shop@upi...&am=500&cu=INR` and QR render → click "Mark Paid" → balance becomes ₹0.
3. **No-Mic Fallback**: In an environment without `SpeechRecognition`, open manual quick-entry and log a transaction in <= 3 taps.
4. **Backup & Restore**: Export JSON backup, clear IndexedDB, re-import JSON backup — all customers and transactions restore identically.

# Security Policy

## Architecture & Data Handling
- Bol-Khata runs **100% client-side** with no backend database or external AI/LLM API keys.
- Customer ledger data and shopkeeper settings are stored locally in the user's browser (`IndexedDB` / `localStorage`).
- UPI payment links (`upi://pay`) are constructed client-side and never transmitted to third-party servers.

## Reporting a Vulnerability
If you discover a security issue (e.g., XSS, unsafe URI handling, or dependency vulnerability):
1. **Do not** open a public GitHub issue with exploit details.
2. Contact the maintainers privately via GitHub Security Advisories (or repository contact) with steps to reproduce.
3. We will acknowledge receipt and release a fix as quickly as possible.

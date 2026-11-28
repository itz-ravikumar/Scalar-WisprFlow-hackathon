# ADR-0003: Client-Side `upi://pay` Deep-Link + One-Tap `JAMA` over Payment Gateway

**Date**: 2026-11-28
**Status**: accepted
**Deciders**: Bol-Khata Engineering

## Context
Shopkeepers need to collect *Udhaar* via WhatsApp without merchant KYC onboarding or backend server infrastructure.

## Decision
We generate standard `upi://pay` links and QR codes (`qrcode`) client-side in `WhatsAppSlipModal.jsx`, paired with a one-tap "Record Payment Received" (`JAMA`) action.

## Alternatives Considered

### Alternative 1: Razorpay / Cashfree Payment Links
- **Pros**: Automated webhook settlement.
- **Cons**: Requires backend servers, merchant KYC, and transaction fees.
- **Why not**: Breaks Bol-Khata's zero-backend, zero-key architecture.

## Consequences

### Positive
- Zero fees, instant setup with any UPI VPA, and 100% client-side operation.

### Negative
- Settlement relies on shopkeeper tap or voice confirmation (`JAMA`).

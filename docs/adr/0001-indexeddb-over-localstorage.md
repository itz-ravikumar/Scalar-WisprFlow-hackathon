# ADR-0001: Native IndexedDB Wrapper over `localStorage` and `Dexie`

**Date**: 2026-11-28
**Status**: accepted
**Deciders**: Bol-Khata Engineering

## Context
`localStorage` is synchronous, capped at ~5 MB, and vulnerable to browser storage eviction for shopkeeper ledgers.

## Decision
We use a zero-dependency native IndexedDB wrapper (`src/storage/db.js`) with one-time `localStorage` migration and JSON backup/restore.

## Alternatives Considered

### Alternative 1: Keep `localStorage`
- **Pros**: Synchronous reads, zero setup.
- **Cons**: 5 MB cap, main-thread blocking, easy accidental wipe.
- **Why not**: Insufficient durability for real Kirana ledgers.

### Alternative 2: `Dexie.js`
- **Pros**: Rich query sugar.
- **Cons**: Extra dependency weight for 3 simple stores.
- **Why not**: Unnecessary for `customers`, `transactions`, and `settings`.

## Consequences

### Positive
- Durable offline persistence with zero bundle bloat and schema-validated JSON backup/restore.

### Negative
- Requires an async `isHydrated` loading gate in `App.jsx`.

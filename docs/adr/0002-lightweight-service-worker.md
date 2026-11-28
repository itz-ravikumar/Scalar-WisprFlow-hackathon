# ADR-0002: Lightweight `public/sw.js` over `vite-plugin-pwa`

**Date**: 2026-11-28
**Status**: accepted
**Deciders**: Bol-Khata Engineering

## Context
Bol-Khata v2 needs offline PWA installability on Android/iOS without introducing build-plugin complexity.

## Decision
We maintain `public/manifest.webmanifest` and a custom `public/sw.js` using Network-First for HTML navigation and Cache-First for static assets.

## Alternatives Considered

### Alternative 1: `vite-plugin-pwa` (Workbox)
- **Pros**: Automated precache manifest generation.
- **Cons**: Extra build dependency and Workbox configuration overhead.
- **Why not**: Static shell + runtime asset caching in `sw.js` is simpler and deterministic.

## Consequences

### Positive
- Zero extra build dependencies and predictable offline behavior.

### Negative
- Requires bumping `CACHE_NAME` in `public/sw.js` on major releases.

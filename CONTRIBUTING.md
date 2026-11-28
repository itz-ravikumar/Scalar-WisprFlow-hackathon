# Contributing to Bol-Khata (बोल-खाता)

Thank you for helping improve Bol-Khata!

## Development Setup

```bash
git clone <repo-url>
cd Wisper
npm install
npm run dev
```

Open `http://localhost:5173` in a Chromium-based browser for live Web Speech API support (or use the top **Preset Simulators** bar in any browser).

## Running Tests & Build

Before opening a pull request, verify all checks pass:

```bash
npm test
node tests/verify_multilingual.test.js
npm run build
```

## Project Conventions
- **UI Components**: PascalCase `.jsx` in `src/components/`
- **NLU & Storage**: Pure, framework-agnostic ESM `.js` modules in `src/engine/`, `src/storage/`, and `src/utils/`
- **Design System**: Use the custom `kirana.*`, `surface.*`, `brass.*`, and `led.*` tokens in `tailwind.config.js`
- **Accessibility**: Modals should use `role="dialog"`, `aria-modal="true"`, `aria-labelledby`, and `Escape` dismissal
- **Commit Messages**: Conventional Commits (`feat:`, `fix:`, `docs:`, `refactor:`, `test:`, `chore:`)

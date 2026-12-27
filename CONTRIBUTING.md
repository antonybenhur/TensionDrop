# Contributing to TensionDrop

Thanks for taking an interest in TensionDrop! Contributions that keep the app calm, private, accessible, and fast are warmly welcomed.

## Design principles

- **Intentionally AI-free:** please don't add LLM/chatbot integrations, cloud APIs, telemetry, or account systems.
- **Local-first & portable:** any new persistent state should be validated in `src/services/schema.ts`, listed in `src-tauri/src/database.rs` (`KEYS`), and automatically supported by **Settings → Export backup / Restore**.
- **Accessible & calm:** respect Light, Dark, and System themes (`src/theme.css` and `src/dark.css`), reduced motion, keyboard navigation, and clear wellness disclaimers.
- **No medical claims:** keep copy grounded in general self-care and comfort.

## Local setup

### Prerequisites
- Node.js 20.19+ (or 22.12+) & npm
- Rust stable toolchain (for the native Tauri v2 desktop app)

```sh
npm ci
npm run desktop:dev   # Native desktop app
npm run dev           # Browser preview
```

## Checks before opening a PR

```sh
npm run lint
npm test
npm run build
cargo test --manifest-path src-tauri/Cargo.toml
```

## Platform notes

- **Idle and full-screen deferral** (`src-tauri/src/activity.rs`) are currently implemented on Windows. macOS and Linux builds compile cleanly and use manual Presentation mode / Quiet mode instead.
- If you add or change bundled media assets, document their source and license in `README.md`.

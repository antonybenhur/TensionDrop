# V1 implementation plan and audit

Baseline: 11 November 2026. Status: development; no release authorization.

## Repository audit

The repository is an existing React 19 / TypeScript / Vite application. There is no `.git` directory, branch/history, `src-tauri`, CI, import workflow, or configured unit-test runner. A feature branch cannot be created without inventing repository history; existing files are preserved in place. No push, publication, tag, signing, or relicensing is authorized.

README, feature guidance, App orchestration, libraries, sessions, scheduling helpers, storage, charts, audio, UI primitives, styles, and build configuration were inspected. Existing pages cover Overview, four exercise libraries, grouped eye routines, master routines, reminders, habits, fasting, weight, mood/essentials, insights, soundscapes, and preferences. Existing local browser QA scripts are ignored artifacts, not a portable regression suite.

Baseline commands: `npm run build` passed; `npm run lint` passed; `npm ls --depth=0` resolved; `npm audit --omit=dev` reported zero known advisories. Cargo/rustc 1.90 are available on Windows. Native compiler/linker/WebView prerequisites and native behavior still require verification.

### Gaps and risks

- High / data integrity: `store.ts` casts arbitrary JSON without validating its shape. Malformed data can crash a page; a fallback effect can overwrite corrupt records. Writes silently ignore storage exhaustion. No complete transactional restore exists.
- High / reliability: scheduling runs in a React interval and cannot deliver with the browser closed. Missed deadlines are not fully reconciled for weekday, sleep, or timezone changes. No native duplicate-claim mechanism exists.
- Medium / maintainability: App.tsx combines shared state, scheduling, navigation, settings, audio, and several page bodies. Extract services and new screens rather than adding orchestration there.
- Medium / regression: existing build and ignored Playwright scripts do not independently test domain logic, import validation, or native timing.
- Medium / accessibility: existing Radix focus management and reduced-motion support are useful; persistent overrides, high contrast, audio-only cues, resize/zoom checks, and native keyboard paths need coverage. Prior axe checks do not establish WCAG 2.2 conformance.
- Medium / release: no project LICENSE, contributor/security policy, packaging, or CI exists. Recommend MIT for original code, subject to maintainer approval. Existing photography, font, generated assets, and dependency notices require an inventory. Do not label the project licensed until approved.
- Third-party media: YouTube may show ads and requires Internet access; radio is an outbound official-player link. These optional services must remain separate from the offline core, without native IPC privileges.

## Milestones and acceptance criteria

### Phase 0 — baseline
- [x] Inventory actual repository and document risks.
- [x] Record baseline build/lint/dependency results and Git/native status.
- [ ] Run isolated browser workflow baseline.

### Phase 1 — boundaries and regression protection
- [ ] Extract pure scheduling decisions and session accounting into testable services.
- [ ] Introduce a unit runner and checked-in integration coverage.
- [ ] Add validated storage boundary that preserves malformed raw records for recovery.
- Acceptance: existing domain behavior covered; browser build/lint/tests pass; no user records removed.

### Phase 2 — native foundation
- [ ] Tauri v2 shell, minimal local-window capabilities, secure media/link handling.
- [ ] Tray show/hide/Quick Reset/pause/Quiet/Quit, opt-in close-to-tray.
- [ ] Optional autostart, native notifications, configurable conflict-safe shortcut.
- Acceptance: compile/check succeeds on available platform or exact toolchain blockers are recorded; browser does not require native APIs; disabled defaults remain disabled.

### Phase 3 — scheduling
- [ ] Native-owned persisted scheduling independent of React visibility.
- [ ] Quiet, presentation, idle/fullscreen where supported, active-session suppression.
- [ ] Coalescing, restart/sleep/timezone reconciliation, snooze, deduplicated delivery.
- Acceptance: deterministic scheduler tests including DST and no-flood cases pass; actual hidden-window delivery is separately tested, never inferred from a build.

### Phase 4 — wellness additions
- [ ] Six deterministic Quick Reset categories with short/medium/long options.
- [ ] Optional illustrated OSHA-informed workspace checklist, walkthrough, review reminder.
- [ ] Hand/wrist/forearm, standing/walking with seated alternatives, screen-free rest, grounding, shutdown.
- Acceptance: new practices available in builder and session engine; mobility preferences respected; readiness/skip/audio guidance works; no diagnosis or AI runtime.

### Phase 5 — persistence and sharing
- [ ] Native local SQLite with versioned migrations and restart recovery.
- [ ] Complete validated backup/preview/confirmation/conflict handling/rollback.
- [ ] Versioned declarative community packs, compatibility checks, preview, duplicate handling, examples.
- Acceptance: malformed and incompatible imports leave original data unchanged; browser-to-native export/import documented; ephemeral vent text never exported.

### Phase 6 — experience and accessibility
- [ ] Skippable onboarding, optional module grouping, persistent accessibility/mobility settings.
- [ ] Keyboard, focus, contrast, text resize, reduced motion, screen-free participation.
- Acceptance: automated accessibility and keyboard/mobile workflows recorded; hidden modules preserve data; no compulsory personal information.

### Phase 7 — release preparation
- [ ] Contributor/privacy/security/architecture/development/build/accessibility docs and templates.
- [ ] CI web/unit/integration/native matrix; unsigned packaging configuration.
- [ ] Asset/license inventory and maintainer decision flagged.
- [ ] Regression/native/performance report and honest readiness verdict.
- Acceptance: tested OS matrix, commands/results/limitations are recorded; unresolved critical requirements prevent a V1.0-ready verdict.

## Working decisions

Keep all legacy keys and optional modules. Use a browser/native platform adapter. SQLite is appropriate for desktop durability and scheduler transactions; browser preview retains local persistence with recoverable restore. No runtime AI, analytics, accounts, cloud database, or new remote infrastructure. Existing generated illustrations are static assets, not an AI feature. Native API references: [Tauri v2](https://v2.tauri.app/), [tray](https://v2.tauri.app/learn/system-tray/), [capabilities](https://v2.tauri.app/security/capabilities/), [shortcuts](https://v2.tauri.app/plugin/global-shortcut/), [autostart](https://v2.tauri.app/plugin/autostart/), [notifications](https://v2.tauri.app/plugin/notification/). Firecrawl's developer index was unavailable without credentials; official documentation was read through the available web browser tool.

Phase results, changed modules, evidence, and residual risks will be recorded here as work progresses. A checklist is completed only after the corresponding validation.

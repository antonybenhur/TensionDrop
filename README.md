# TensionDrop

**A calm, local-first, intentionally AI-free wellness app for your working day.**  
No accounts. No cloud. No subscriptions. No chatbots.

TensionDrop is a free, open-source **Tauri v2 + React + TypeScript** desktop app built to make daily pauses and self-care quiet, simple, and completely private. Everything stays on your device in a local SQLite database (with optional **AES-256 encryption** for your personal journal).

> **Why AI-free?**  
> Wellness apps don't need a chatbot analyzing your mood or sending your private thoughts to an API. Keeping TensionDrop intentionally AI-free preserves stillness, protects privacy, and ensures nothing breaks when an external service changes.

---

## Screenshots

### Main
| Today (Dark) | Today (Light) |
| --- | --- |
| ![Today dark theme](docs/screenshots/today-dark.png) | ![Today light theme](docs/screenshots/today-light.png) |

| Routines | Habits (inline heatmaps) |
| --- | --- |
| ![Routines studio](docs/screenshots/routines-light.png) | ![Habits inline heatmaps](docs/screenshots/habits-dark.png) |

| Reminders | Sound |
| --- | --- |
| ![Reminders schedule](docs/screenshots/reminders-dark.png) | ![Soundscapes](docs/screenshots/sound-dark.png) |

### Practices
| Eye care | Somatic release | Movement |
| --- | --- | --- |
| ![Eye care library](docs/screenshots/eye-care-light.png) | ![Somatic release](docs/screenshots/somatic-light.png) | ![Seated movement](docs/screenshots/movement-light.png) |

| Breathing | Meditation | Affirmations |
| --- | --- | --- |
| ![Guided breathing](docs/screenshots/breathing-light.png) | ![Meditation timer](docs/screenshots/meditation-dark.png) | ![Positive affirmations](docs/screenshots/affirmations-light.png) |

### Journals & Planning
| Fasting | Hydration | Sleep |
| --- | --- | --- |
| ![Fasting tracker](docs/screenshots/fasting-dark.png) | ![Hydration tracker](docs/screenshots/hydration-dark.png) | ![Sleep log](docs/screenshots/sleep-dark.png) |

| Supplements | Activity planner | Personal journal |
| --- | --- | --- |
| ![Supplements tracker](docs/screenshots/supplements-light.png) | ![Activity planner week view](docs/screenshots/activity-planner-light.png) | ![Personal journal](docs/screenshots/journal-dark.png) |

| Weight | Wellbeing | Insights |
| --- | --- | --- |
| ![Weight log](docs/screenshots/weight-dark.png) | ![Wellbeing stats](docs/screenshots/wellbeing-light.png) | ![Insights trends](docs/screenshots/insights-dark.png) |

### Workspace & Settings
| Workspace comfort | Settings & themes |
| --- | --- |
| ![Workspace comfort](docs/screenshots/workspace-light.png) | ![Settings and themes](docs/screenshots/settings-dark.png) |

---

## What's inside

### Main
- **Today** — overview of your next scheduled break, daily habits, fasting ring, upcoming reminders, weight sparkline, and daily note.
- **Routines** — combine eye care, somatic release, movement, and breathing into custom guided sequences (up to 20 practices each) with optional YouTube soundtracks.
- **Habits** — daily check-ins, skips (neutral to streaks), notes, **inline full-year heatmaps inside every card**, per-habit stats, weekday/month bar charts, and CSV export.
- **Reminders** — schedule ready-made or custom routines, plus personal reminders with **one-time, daily, weekly, or multiple-times-a-day interval frequency** (e.g. every 1 hour between 9:00 AM and 9:00 PM). Native OS notifications show the **actual reminder title and note**.
- **Sound** — synthesized local ambience (Forest rain, Ocean waves, Mountain air), saved YouTube links, and SomaFM radio links.

### Practices
- **Eye care** — 30 guided eye exercises (full-viewport tracking paths, off-screen rests, and grouped routines) with adjustable pace and range.
- **Somatic release** — gentle tension-release cues with pencil illustrations.
- **Movement** — seated practices with two-pose sketch animations.
- **Breathing** — unhurried and counted visual breathing rhythms without breath holds.
- **Meditation** — 6 guided sessions, timed phase cues, optional chime, and **custom session duration** (`1–180 min`).
- **Affirmations** — 20 grounded affirmations across 5 categories, favorites, auto-advance, copy, and custom entries.

### Journals & Planning
- **Fasting** — countdown and open-ended stopwatch modes with elapsed-time window estimates and history.
- **Hydration** — animated progress ring, quick-log cups (`+150 ml` to `+750 ml`), custom amount, daily goal presets, 7-day chart, and synced hourly reminders.
- **Sleep** — bedtime/wake log (handles overnight durations), quality rating (`1–5`), wind-down reminder, duration bars, and quality trend curve.
- **Supplements** — grouped by time of day (`Morning`–`Bedtime`), dosage badges, clickable 7-day dots, adherence chart, and synced daily reminders.
- **Activity planner** — **Week / Day / Month** calendar for workouts, yoga, dance, and **custom user-created categories** with colors and synced reminders.
- **Personal journal** — Notion-style `/` slash commands, rich formatting toolbar, text & highlight colors, tags, search, pin/delete, and optional **PBKDF2 + AES-GCM (256-bit) password lock**.
- **Weight** — dated log (`kg`/`lb`), optional goal, trend chart, and CSV export.
- **Wellbeing** — daily mood check-in, daily essentials checklist, mood trend curve, breakdown chart, and recent check-ins.
- **Insights** — 7-, 30-, and 90-day reset trends.
- **Workspace** — ergonomic desk self-review with guided walkthrough.

### Themes & Comfort
- **Light (`Sunlit Paper & Ink`)**, **Dark (`Warm Charcoal & Sage`)**, and **System** theme modes (one-click top-bar toggle + Settings selector).
- Reduce motion, higher contrast, seated-only alternatives, interface scaling (`100%–150%`), Quiet mode, show/hide toggles for every module, system tray, and optional global Quick Reset shortcut (`Ctrl+Shift+S`).
- **Idle and full-screen deferral** *(currently implemented on Windows; macOS/Linux use manual Presentation mode)*.

---

## Privacy, Storage & Backups

- **100% local:** desktop builds store all data in a local SQLite database (`tensiondrop.sqlite` inside your OS app-data directory). Browser previews use `localStorage`.
- **Unified backup & restore:** every module — including **Affirmations, Supplements, Activity planner, Journal, Hydration, and Sleep** — is validated by Zod schemas (`src/services/schema.ts`), registered in `src-tauri/src/database.rs`, and included in **Settings → Export backup / Restore**.
- **Encrypted Journal:** enabling a password in **Journal** derives a 256-bit key with **PBKDF2-SHA256 (120,000 iterations)** and encrypts your entries with **AES-GCM** before saving. Forgotten passwords cannot be recovered.
- **External links only when you click:** YouTube embeds and SomaFM radio links contact those providers only when used; local ambience and all trackers work fully offline.

---

## Download Installers (Windows & macOS)

Pre-built installers (`.msi` / `.exe` for Windows and `.dmg` for macOS) are built automatically via GitHub Actions on tagged releases (`v*`). Check the **[Releases](https://github.com/antonybenhur/TensionDrop/releases)** page.

> **Unsigned build note:** Until installers are code-signed, **Windows SmartScreen** may show *"More info → Run anyway"* and **macOS Gatekeeper** may ask you to right-click the app → **Open** on first launch.

---

## Run Locally

### Prerequisites
- **Node.js** 20.19+ (or 22.12+) & npm
- **Rust** stable toolchain (only needed for the native desktop app; not needed for browser dev)

### Commands

```sh
git clone https://github.com/antonybenhur/TensionDrop.git
cd TensionDrop
npm ci

# Run the native Tauri v2 desktop app (Windows / macOS / Linux)
npm run desktop:dev

# Or run the frontend in your browser
npm run dev
```

### Build & Verify

```sh
npm run build                                 # TypeScript check + Vite production bundle
npm test                                      # Vitest unit tests
cargo test --manifest-path src-tauri/Cargo.toml # Rust scheduler & database tests
npm run lint                                  # Oxlint check
npm run desktop:build                         # Build native installer locally
```

---

## Architecture

```text
TensionDrop/
├── .github/workflows/release.yml  # Automated Windows & macOS installer releases
├── public/
│   ├── images/                    # Bundled nature photography
│   └── sketches/                  # Original pencil illustrations & prompt records
├── src/
│   ├── App.tsx                    # App shell, navigation, reminders & themes
│   ├── components/                # All modules (Habits, Sleep, Hydration, Journal, etc.)
│   ├── lib/                       # Domain logic, scheduling & AES-GCM journal crypto
│   ├── services/                  # Platform bridge, Zod schemas, SQLite sync & backups
│   ├── theme.css                  # Light design system & component styles
│   └── dark.css                   # Warm Charcoal & Sage dark theme overrides
├── src-tauri/
│   └── src/
│       ├── lib.rs                 # Tauri commands, tray, shortcuts & real OS notifications
│       ├── database.rs            # SQLite migrations & validated record keys
│       ├── scheduler.rs           # DST-safe reminder scheduling
│       └── activity.rs            # Windows idle & full-screen detection
└── tests/unit/                    # Vitest tests for domain, songs & backup portability
```

---

## Wellness Disclaimer

TensionDrop is a general wellness and self-tracking tool. It does **not** provide medical advice, diagnose or treat health conditions, prescribe supplements or fasting schedules, correct eyesight, or replace professional care. Exercise instructions emphasize comfort, natural breathing, and stopping at any pain or discomfort.

---

## Assets & License

- **Code:** released under the **[MIT License](LICENSE)**. Contributions are welcome — see [CONTRIBUTING.md](CONTRIBUTING.md).
- **Photography (`public/images/`):** bundled from [Unsplash](https://unsplash.com/) under the Unsplash License:
  - [Alpine lake](https://images.unsplash.com/photo-1470770841072-f978cf4d019e)
  - [Forest](https://images.unsplash.com/photo-1448375240586-882707db888b)
  - [Ocean](https://images.unsplash.com/photo-1518837695005-2083093ee35b)
- **Illustrations (`public/sketches/`):** original pencil illustrations documented in `PROMPTS.json`, `LIBRARY-PROMPTS.json`, and `EXERCISE-PROMPTS.json` inside `public/sketches/`.

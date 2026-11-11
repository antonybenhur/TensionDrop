# TensionDrop interface

## Library expansion

Habits adds a dedicated journal and an Overview checklist. It uses open statistics, a compact daily list, a real-data year heatmap, and an inline creation/editing form. Selected weekdays, skipped days, notes, schedule history, reversible archiving, and confirmed deletion are documented in `HABIT-GUIDANCE.md`. It shares the existing forest palette and DM Sans typography; no demonstration check-ins are seeded.

The daily planning expansion gives Fasting and Weight dedicated journal pages and makes Reminders the configuration surface for ready-made and saved master-routine schedules and generic nudges. Overview reads the same routine library and schedule state and pairs a quiet landscape with live fasting time, today's routine list, and smaller reminder/note sections. `tracking.css` supplies the shared journal typography, tables, chart presentation, and mobile layouts. Source and behavior decisions are documented in `PLANNING-GUIDANCE.md`.

Navigation groups Master routines, four Exercise libraries (Eye care, Somatic release, Movement, Breathing), then Your daily rhythm (Reminders, wellbeing, insights, soundscapes). Routine creation uses a full page with a searchable practice picker and ordered composer. Desktop presents these alongside each other; phones stack a bounded picker above the sequence. Keyboard-accessible Up/Down controls supplement ordering.

The new collections use clean sans-serif headings, sage/sand/mist surfaces, numbered practice cards, open section dividers, and original transparent pencil illustrations. Sketches explain relevant poses without obstructing tracking or breathing animation. The master session preserves one continuous player and one completion record while changing practices. See `src/libraries.css`, `PracticeLibrary`, `RoutineStudio`, `MasterSession`, and `RoutineSoundtrack`.

## Visual thesis

A quiet botanical studio: deep forest surfaces, warm ivory typography, soft sage actions, and natural landscapes that offer a visual pause.

## Content and composition

The overview is a daily workspace for the current feature set. A dated introduction and compact activity summary lead into a forest-photo next-routine feature and live fasting status. The next row elevates habit check-ins with individual seven-day histories and today's scheduled master-routine agenda. Personal reminders, autosaved notes, weight/mood journals, library shortcuts, and Soundscapes/radio access complete the page. It uses actual saved state throughout, including empty, paused, stopwatch, countdown, and reached-target states. See `OVERVIEW-GUIDANCE.md`.

Use open sections and dividers for routine information. Reserve bounded surfaces for distinct interactions: the photo reset, fasting journal, habit checklist, personal reminders, note, and wellbeing journal. Keep the screen calm even when every module is enabled. Overview's container queries adapt to available workspace width and keep controls usable beside the persistent sidebar.

## Interaction thesis

1. The breathing orb expands slowly, introducing the cadence of the guided session.
2. Pages crossfade with a short upward entrance; interactions respond immediately.
3. Fullscreen reset flows reduce the workspace to one action. The vent pad releases words into a brief upward dissolve.

Respect reduced-motion preferences. Keep nonessential ambience motion paused when audio is off. Animate transforms and opacity wherever practical.

## Foundation

| Token      | Value            | Purpose                               |
| ---------- | ---------------- | ------------------------------------- |
| Background | `#151a17`        | Main workspace                        |
| Navigation | `#111612`        | Persistent sidebar                    |
| Surface    | `#1d251f`        | Elevated areas                        |
| Text       | `#eaece3`        | Primary content                       |
| Muted      | `#a0aaa0`        | Secondary content                     |
| Accent     | `#c0d6a2`        | Primary actions and enabled states    |
| Body       | DM Sans Variable | Navigation, labels, controls          |
| Display    | DM Sans Variable | Page titles, cards, sessions, numbers |

Typography uses one self-hosted variable family throughout the app. `--sans` is the body token and `--display` is the shared heading and display token. Headings use a medium 450 weight, comfortable line height, and slightly tighter tracking; larger page titles scale down on phones. The former condensed serif is removed, including its font imports.

Scrollbars share the global tokens in `src/index.css`: forest background track, muted sage thumb, lighter hover and accent active state. Chromium/WebView2 uses a 10-pixel rounded treatment without arrow buttons; Firefox uses its native thin scrollbar with matching colors. Page, sidebar, panel, dialog, calendar, and text-area scrolling use this shared treatment. High-contrast preferences strengthen the thumb, while Windows forced-colors mode retains system-controlled colors and sizing.

Muted warm clay identifies the immediate calm action. Avoid competing bright colors, ornamental metrics, and excessive rounded panels. Initial activity is real and empty; demonstration charts must say they use sample data.

## Component map

| File                             | Responsibility                                                          |
| -------------------------------- | ----------------------------------------------------------------------- |
| `src/components/ui.tsx`          | Accessible dialog, switch, slider, tooltip, and brand mark              |
| `src/components/Session.tsx`     | Guided resets, countdowns, breathing, movement, and private vent pad    |
| `src/components/SoundEngine.tsx` | Local ambience generation and volume ducking                            |
| `src/components/Insights.tsx`    | Lazy-loaded history and charts                                          |
| `src/lib/store.ts`               | Versioned persistence, types, and routine definitions                   |
| `src/App.tsx`                    | Workspace navigation, overview, wellbeing, soundscapes, and preferences |
| `src/index.css`                  | Fonts, palette, resets, focus, and reduced-motion defaults              |
| `src/App.css`                    | Component treatments and responsive layouts                             |

## Component choices

Eye care uses a separate library and session: `EyeLibrary.tsx` provides search, source filters, favorites, and timing controls; `EyeSession.tsx` handles preparation, real-target prompts, and personal practice; `EyeCanvas.tsx` draws all patterns at full-viewport scale. `src/lib/eyes.ts` holds the 30-entry inventory, geometry, and cue definitions. Three original transparent AI sketches in `public/sketches/` illustrate hand placement and real-world targets. Source coverage and clinical boundaries are documented in [EYE-CARE-GUIDANCE.md](EYE-CARE-GUIDANCE.md).

[Radix Dialog](https://www.radix-ui.com/primitives/docs/components/dialog) supplies dialog semantics, focus management, and keyboard dismissal. [Radix Switch](https://www.radix-ui.com/primitives/docs/components/switch) supplies controlled reminder toggles. The other Radix primitives follow the same custom styling. [Motion](https://motion.dev/docs/react-animation) supplies transition orchestration through the lighter `m` and `LazyMotion` API.

## Desktop integration boundary

The UI is runnable without Rust. Replace browser scheduling and persistence with Tauri commands and events in the native implementation. Do not imply that browser-only countdowns provide system-wide background operation or encrypted storage.

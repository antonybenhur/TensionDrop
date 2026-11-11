# TensionDrop

**Small pauses for your eyes, body, and mind—organized around your working day.**

TensionDrop is a personal wellness workspace for people who spend long stretches at a computer. It brings guided eye breaks, gentle tension release, movement, breathing, routine reminders, habit tracking, and personal journals into one calm interface.

Instead of repeatedly deciding what kind of break to take, you can build a routine once, schedule it, and follow its practices in sequence. Overview brings together what matters today: your next routine, habit check-ins, fasting timer, personal reminders, and a note for the day.

The interface uses forest greens, soft ivory, locally bundled photography, pencil illustrations, and restrained animation. The aim is to make a pause feel inviting and easy to follow.

> **Current version:** a working React/TypeScript application that runs in a browser. A native Tauri v2 desktop application is the intended direction, but the Rust backend, system tray, operating-system overlays, and background reminder service are not implemented yet.

## Contents

- [Who it is for](#who-it-is-for)
- [A typical day with TensionDrop](#a-typical-day-with-tensiondrop)
- [Pages at a glance](#pages-at-a-glance)
- [Features in detail](#features-in-detail)
- [Privacy, storage, and exports](#privacy-storage-and-exports)
- [What works today and what is planned](#what-works-today-and-what-is-planned)
- [Run the app locally](#run-the-app-locally)
- [Technical overview](#technical-overview)
- [Design, illustrations, and accessibility](#design-illustrations-and-accessibility)
- [Guidance and project documentation](#guidance-and-project-documentation)
- [Common questions](#common-questions)

## Who it is for

TensionDrop is intended for developers, designers, students, writers, remote workers, and anyone whose day involves extended screen use. It helps you make room for regular breaks, notice tension, and keep track of personal routines without maintaining several separate tools.

You can use only the parts you want. Fasting, weight, audio, and daily essentials are optional; you can take an individual practice without scheduling anything.

This is a general wellness and self-tracking tool. It does not diagnose or treat medical conditions, correct eyesight, measure metabolic changes, prescribe fasting, or replace professional care. Exercise instructions emphasize comfort, ordinary breathing, and stopping or skipping an uncomfortable practice. Fasting education is explanatory rather than a personalized health recommendation.

## A typical day with TensionDrop

1. **Choose a break.** Open Master routines and try a ready-made sequence, such as **Between meetings**.
2. **Make it yours.** Copy a starter or build a routine from eye care, somatic release, movement, and breathing. Adjust the order and duration of the practices.
3. **Set a reminder.** On Reminders, enable that routine, choose an interval or local time, and select the weekdays you want.
4. **Check Overview.** See the next scheduled routine and today's agenda, mark your habits, and leave yourself a short note.
5. **Take the break.** Follow preparation cues, illustrated movements, full-screen eye paths, and breathing visuals. Pause or move between practices as needed.
6. **Keep a personal record.** Optionally log mood or weight, track a fast, and review habit history or completed resets.
7. **Use Quiet mode when needed.** Automatic routine and personal reminders pause; manually starting a practice remains available.

Reminders currently require the application to remain open. Fasting uses a saved start timestamp, so reopening the same browser profile recalculates elapsed time even after the tab has been closed.

## Pages at a glance

| Page                | What you do there                                                                                                             |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| **Overview**        | See today's activity, next routine, habit checklist, live fasting status, personal reminders, notes, and wellbeing summaries. |
| **Master routines** | Use ready-made routines or create your own sequence across all four practice libraries.                                       |
| **Eye care**        | Browse individual eye practices and grouped eye routines; adjust tracking pace and movement range.                            |
| **Somatic release** | Follow gentle cues for the jaw, shoulders, hands, torso, and whole-body awareness.                                            |
| **Movement**        | Follow illustrated seated movements with two-pose demonstrations.                                                             |
| **Breathing**       | Choose natural breathing or a gentle counted visual rhythm.                                                                   |
| **Reminders**       | Schedule ready-made and saved master routines, and manage generic personal reminders.                                         |
| **Habits**          | Create habits, check in, review individual heatmaps, and explore streaks and consistency.                                     |
| **Fasting journal** | Use a countdown or open-ended stopwatch, view estimated time windows, and save fast history.                                  |
| **Weight journal**  | Record dated measurements, view trends, set an optional goal, and export weight data.                                         |
| **Daily wellbeing** | Record a mood check-in and manage your own daily essentials checklist.                                                        |
| **Your insights**   | Review completed resets and activity trends over 7, 30, or 90 days.                                                           |
| **Soundscapes**     | Play local ambience, open a YouTube video, or visit an official ambient radio player.                                         |

Preferences controls Quiet mode, optional modules, a display name, and personal-data export. Immediate calming and venting tools are also available within the app.

## Features in detail

### 1. Overview: a home for today

Overview combines live information from the other pages rather than showing a separate set of sample metrics:

- The current local date, completed master routines, due habit progress, and recorded practice minutes.
- A forest-photo feature for the next scheduled master routine, with a live time-to-reminder display and a start button.
- A ready-made routine to start manually when nothing is scheduled. It does not invent an automatic reminder.
- A checklist of today's habits, each with its **own seven-day history**.
- Today's routine agenda, next occurrences, and completion history.
- A fasting summary that follows the selected countdown or stopwatch mode and shows an estimated phase while running.
- Upcoming personal reminders, an autosaved daily note, and actual weight and mood summaries.
- Shortcuts to the four exercise libraries, Master routines, and Soundscapes.

When fasting is disabled and no fast is running, its summary gives way to a wellbeing check-in. An ongoing fast remains visible.

### 2. Eye-care library

The eye library contains **30 practices**: 15 entries adapted from the referenced Eye7 exercise inventory and 15 additional chart-based practices. These include tracking patterns, off-screen rests, real-target focus cues, and separately labeled clinician-guided exercises.

Tracking exercises use the full available viewport, with a moving dot and an unobtrusive path. Patterns include horizontal and vertical sweeps, diagonals, circles, infinity loops, spirals, rectangles, hourglasses, zigzags, and connected loops.

Five pace settings are available:

| Pace       | Time per path lap |
| ---------- | ----------------- |
| Unhurried  | 48 seconds        |
| Extra slow | 36 seconds        |
| Slow       | 24 seconds        |
| Medium     | 16 seconds        |
| Fast       | 8 seconds         |

These are interface speed settings, not treatment recommendations. Full-screen range is the default; a smaller range is available.

You can start a single practice or use a grouped eye routine: **Daily eye reset**, **Tracking flow**, or **Wind down**. Groups include transitions and per-exercise progress. Off-screen and real-target exercises wait for readiness before timing begins.

Clinician-guided practices use actual targets or equipment and manual instruction controls. They are excluded from automatic master sequences. The app does not interpret a moving on-screen dot as a substitute for changing focus between real distances.

### 3. Somatic release library

Six illustrated practices provide release and awareness cues:

- **Unclench your jaw** — notice and soften tension in the face and jaw.
- **Let your shoulders settle** — rest into the support beneath your arms.
- **Soften your hands** — release gripping in fingers, hands, and forearms.
- **Find your support** — notice the floor, chair, and contact beneath you.
- **A gentle body scan** — move attention through the body without forcing a change.
- **Make space around your middle** — notice bracing and allow ordinary breathing.

Each practice includes setup, written instructions, a relevant pencil sketch, and a timer. The separate quick somatic reset uses six gentle 20-second steps and lets you add time to the current step.

### 4. Movement library

Five seated practices are available:

- An easy seated twist.
- Look to either side.
- Open across your chest.
- A little seated march.
- Wake up your ankles.

Each has an original **two-pose pencil animation** showing a starting position and a movement position. The demonstrations appear on cards, in instruction previews, and in practice sessions.

You can pause a demonstration or select a pose manually. The preview changes pose every three seconds; this illustrates the movement rather than prescribing its cadence. Written instructions govern repetitions, pauses, comfortable range, and chair setup. Reduced-motion preferences disable automatic pose changes.

### 5. Breathing library and immediate calming tools

The dedicated breathing library offers:

- **An unhurried breath** — follow your natural breathing without counting.
- **Gentle counted breathing** — an optional five-count in and five-count out.
- **An easy four-count** — a shorter visual rhythm without breath holds.

The library uses expanding and contracting visuals alongside simple instructions. There is also an immediate calming flow and a private vent pad where typed text dissolves visually.

**Ctrl + Shift + S** opens the immediate calming flow while the interface has focus, provided another session is not active. This is currently an in-app shortcut, not a system-wide hotkey. Vent-pad text remains in memory and is excluded from persistence and data export.

### 6. Master routine library and builder

A master routine combines practices from any of the four libraries into one guided break.

Three starters are included:

| Routine                  | Intended use                                                             |
| ------------------------ | ------------------------------------------------------------------------ |
| **The complete reset**   | A cross-category break for eyes, tension release, movement, and breath.  |
| **Between meetings**     | A shorter, entirely seated sequence.                                     |
| **Leave the day behind** | A wind-down sequence for gaze, shoulders, body awareness, and breathing. |

You can use a starter directly, copy it into a personal version, or build a routine from scratch. The builder supports names, descriptions, practice ordering, repeated practices, duration adjustments, and up to **20 practices per routine**.

During a routine:

- Preparation and readiness screens do not consume practice time.
- Four-second transitions can be paused or bypassed.
- Pause/resume and Previous/Next controls remain available.
- Eye paths, movement sketches, and breathing guidance follow the current practice.
- History records active practice time and per-practice results; skipped practices are not claimed as completed.
- Closing cancels the session without recording a completion.

**Optional routine soundtrack:** choose a saved Soundscapes song or enter a YouTube video link, start position, and initial volume. A visible player stays with the routine across practices. Playback starts automatically when permitted, coordinates with explicit routine pauses, and stops when the routine exits. A Play soundtrack action is available if autoplay is blocked. A failed or unavailable video does not prevent completing the routine. Video-only links are supported; arbitrary playlist playback is not promised.

### 7. Reminders

The routine section on Reminders is driven by the **master routine library**, including both ready-made and saved custom routines. It does not schedule a separate legacy set of automatic eye, somatic, and movement cards.

Each routine reminder is opt-in and supports:

- An interval or a specified local time.
- Selected weekdays.
- Enable/disable controls and a persisted next occurrence.
- Deferral during Quiet mode or another active session.

Missed repetitions coalesce into one delivery rather than creating a backlog of repeated interruptions. Completing a routine resets its next interval when applicable.

A smaller **personal reminders** module handles generic tasks independently: a title, optional note, date/time, one-time/daily/weekly repetition, enable/disable, deletion, Done, and a ten-minute snooze. Closing a personal reminder snoozes it for ten minutes.

This version delivers reminders inside the open app. Browser throttling, device sleep, or closing the tab can affect delivery; there is no operating-system background service yet.

### 8. Habit journal and individual heatmaps

Create a habit with a name, optional description, colour, start date, selected weekdays, and a priority flag for **non-negotiables**. No habits are silently installed or marked complete on your behalf.

Daily records support completion, undo, explicit skip, and an optional note. You can review earlier dates and correct a past check-in. Future and off-schedule dates cannot be checked in.

The year heatmap follows the **chosen habit**. Selecting a habit updates the calendar, statistics, colour, legend, and day summary, and the choice is remembered on the device. An explicit **All habits** option provides a combined view. With no habits, the page prompts you to create one.

Statistics include lifetime completions, current streak, longest streak, and 30-day consistency. Streaks follow scheduled days: days off and explicit skips are neutral, while a missed scheduled day breaks a streak. An unfinished today remains pending until the day ends.

Other behavior includes:

- Year selection, date selection, keyboard calendar navigation, and horizontal scrolling on small screens.
- Weekday changes taking effect tomorrow so earlier history stays intact.
- Archive/restore without erasing check-ins; paused dates remain unscheduled.
- Confirmed permanent deletion of an archived habit and its records.
- CSV export of check-ins and notes.
- Shared daily check-ins between Habits and Overview.

Habit-specific automatic notifications are not implemented. You can create a generic personal reminder if you want a nudge.

### 9. Fasting journal: countdown and stopwatch

Two modes support different tracking preferences:

| Mode          | What it shows                                                                        |
| ------------- | ------------------------------------------------------------------------------------ |
| **Countdown** | A chosen target, remaining time, elapsed time, progress, and a target-reached state. |
| **Stopwatch** | Elapsed hours, minutes, and seconds with no required target or planned end.          |

Start now or enter your last meal time. While a fast is running, you can add, change, or remove a target without resetting its start time. Switching modes also keeps the current note.

Both modes use saved timestamps rather than relying on an uninterrupted on-screen timer. Ending a fast records its actual duration and note. History, totals, averages, and a seven-day chart use saved records. Stopwatch entries are clearly identified and do not count as targets reached.

The live timer includes **educational elapsed-time estimates**: after a meal, drawing on stored fuel, a gradual fuel shift, and an extended fast. These windows describe overlapping processes, not measured stages. Ketosis is unconfirmed, and autophagy is labeled **Timing unknown** rather than unlocking at a fixed hour. The page includes supporting sources and precautions; longer fasting is not presented as automatically better.

### 10. Weight journal and daily wellbeing

The dedicated Weight journal supports dated entries, optional notes, an optional personal goal, kg/lb display, a real-data trend chart, range filters, editing/deletion, and CSV export. Measurements are stored in kilograms and converted for display. Editing or deleting a weight entry preserves a mood check-in on the same date.

Daily wellbeing provides a five-level mood check-in, from very tense to feeling calm, and a user-defined daily essentials checklist. You choose the checklist items; the app does not prescribe supplements or doses.

### 11. Insights

Insights shows completed resets, recorded practice minutes, days with a pause, and daily completion trends across 7-, 30-, and 90-day views. An optional, explicitly labeled sample-data mode lets you preview the chart before you have a history. Sample data is not installed as personal activity.

### 12. Soundscapes, YouTube, and radio

Three local ambience options are synthesized with the browser's Web Audio API:

- **Forest rain** — rain-inspired white noise.
- **Ocean hush** — ocean-inspired brown noise.
- **Mountain stillness** — warm, low-frequency focus noise.

These are generated noise textures rather than recorded nature tracks. They work without fetching an audio stream, include volume controls, and lower automatically during resets.

Soundscapes also provides a **saved YouTube song library**. Loading a video saves its link locally and attempts automatic playback. Replay or rename songs, attach one to a new routine, or select one later from the master routine builder. Alternate links to the same video do not create duplicates. Removing a library entry leaves existing routine soundtracks attached. Songs are included in local desktop storage and backup/export; reopening the app does not start music by itself.

Curated links to **SomaFM Drone Zone, Deep Space One, and Groove Salad** open the broadcaster's official player; stations are not embedded or rebroadcast. TensionDrop stops its local ambience when opening a station, but cannot control volume or playback in that external tab.

YouTube uses visible player controls and pauses during another active reset or local ambience playback. Routine-attached music follows the routine's pause/resume controls. Internet availability, ads, embedding restrictions, and browser autoplay rules apply to third-party media; an explicit Play action remains available when automatic playback is blocked.

## Privacy, storage, and exports

The current application does not require an account or include a cloud-sync backend. Personal records are stored in **browser localStorage** with versioned `tdrop.v1.*` keys.

This includes routine definitions and schedules, habits and check-ins, fasting state/history, weight and mood entries, notes, preferences, and activity records. Storage belongs to a particular browser profile and origin: using `localhost` instead of `127.0.0.1`, changing the port, or switching browsers can show a different set of records.

Important limits:

- Browser storage is **not encrypted** and is not a cloud backup.
- Clearing site data or using a temporary/private profile can remove records.
- Storage failures may leave only the current in-memory session usable; persistence is not guaranteed when browser storage is unavailable.
- Vent-pad text is not saved or exported.
- YouTube playback and official radio pages contact their respective providers; local storage does not make those external services private or offline.

In **Preferences → Personal space → Export my data**, download a JSON snapshot containing the implemented export fields: settings, saved master routines, routine and personal reminders, daily notes, active fast and fasting history, eye preferences, activity history, weight/mood entries, habits, and habit logs. Habits and Weight also provide their own CSV exports.

The JSON export is a data snapshot, not a complete browser-storage backup. For example, custom essentials and some display/audio preferences are not included. There is currently no in-app import/restore workflow or synchronization between devices.

## What works today and what is planned

The original product direction includes a Tauri desktop engine. This repository currently implements the browser application and must not be mistaken for a completed native daemon.

| Capability                                                      | Current state                                                    |
| --------------------------------------------------------------- | ---------------------------------------------------------------- |
| Practice libraries, illustrations, sessions, and master builder | Implemented in the React application.                            |
| Routine/personal scheduling                                     | Implemented while the app is open, with locally saved deadlines. |
| Fasting, weight, habits, mood, notes, and activity tracking     | Implemented with browser-local persistence.                      |
| Soundscapes and supported YouTube playback                      | Implemented, subject to browser/provider controls.               |
| Immediate calming shortcut                                      | Works while the interface has focus.                             |
| Native Tauri v2 shell and Rust/Tokio scheduler                  | Planned; no `src-tauri` implementation is present.               |
| System tray, borderless OS overlays, click-through windows      | Planned. Current full-screen sessions stay inside the browser.   |
| System-wide hotkey and native notifications                     | Planned.                                                         |
| Input-idle detection and video-call/full-screen guardrails      | Planned.                                                         |
| Encrypted persistence or SQLite database                        | Planned; current storage is unencrypted localStorage.            |
| First-run setup wizard                                          | Not implemented; Preferences provides current personalization.   |
| Cloud accounts, cross-device sync, and backup import            | Not implemented.                                                 |
| Strict idle RAM/CPU targets from the PRD                        | Not established or validated in this browser version.            |

Some initial PRD ideas have evolved. The current scheduler centers on master routines, breathing options emphasize comfortable guidance, and fasting phases are clearly qualified estimates. The source and feature guidance describe the behavior that exists today.

## Run the app locally

### Requirements

- Node.js **20.19+ in the 20.x line, or 22.12+**, matching the installed Vite engine requirement.
- npm.
- A modern browser with localStorage, SVG, and Web Audio support.

Rust and Tauri tooling are not required to run this version. No API key or environment file is needed for the existing local features. YouTube and radio require an internet connection.

### Install and start

From the project directory:

```sh
npm ci
npm run dev
```

Open **[http://127.0.0.1:1420/](http://127.0.0.1:1420/)**. The development server binds to the local machine and uses a strict port. If port 1420 is occupied, stop the conflicting server before starting another instance.

### Available commands

| Command           | Purpose                                                                  |
| ----------------- | ------------------------------------------------------------------------ |
| `npm ci`          | Install dependencies from the project lockfile.                          |
| `npm run dev`     | Start Vite with live updates on port 1420.                               |
| `npm run build`   | Run TypeScript build checks and create a production build in `dist/`.    |
| `npm run preview` | Serve the production build locally; use the URL printed in the terminal. |
| `npm run lint`    | Check source with Oxlint.                                                |
| `npm run format`  | Format the configured source and documentation files with Prettier.      |

A production build can be served as a static web application. It does not create a Windows installer or add native background scheduling.

## Technical overview

The application uses **React 19**, **TypeScript**, and **Vite**, with custom product styling and the Tailwind Vite integration. Radix Primitives supply dialogs, switches, sliders, tabs, and tooltips; Motion handles animations; Lucide supplies icons; Recharts powers the Insights chart. DM Sans Variable is bundled locally through Fontsource.

`App.tsx` owns shared application state and page/session orchestration. Feature helpers calculate local-date schedules, habit history, fasting time, and exercise data. Feature pages are lazy-loaded, and a page boundary handles page-load failures without intentionally clearing saved data. There is no application backend in the current repository.

```text
TDrop/
├── public/
│   ├── images/              Bundled nature photography
│   └── sketches/            Original illustrations, pose sheets, and prompts
├── src/
│   ├── App.tsx              Navigation, shared state, reminders, preferences
│   ├── components/          Pages, practice sessions, players, and UI helpers
│   ├── lib/
│   │   ├── store.ts         Shared types and localStorage hook
│   │   ├── eyes.ts          Eye inventory, tracking paths, and grouped routines
│   │   ├── practices.ts     Somatic/movement/breathing inventory and starters
│   │   ├── planning.ts      Reminder, journal, and scheduling helpers
│   │   ├── fasting.ts       Shared timer calculations and phase estimates
│   │   ├── habits.ts        Habit schedules, records, statistics, and CSV logic
│   │   └── somatic.ts       Quick somatic-reset steps and timing
│   ├── overview.css         Overview composition and responsive layout
│   ├── habits.css           Habit journal and heatmap presentation
│   └── *.css                Shared and feature-specific styling
├── package.json             Commands and dependencies
├── package-lock.json        Dependency lockfile
├── vite.config.ts           Local server and build integration
└── *-GUIDANCE.md             Feature behavior, sources, and verification notes
```

For a code change, run `npm run build` and `npm run lint`, then verify the affected workflow in the browser. Existing local QA scripts and screenshots may be available under `output/playwright/`; that directory is ignored and is not a guaranteed part of a fresh checkout. There is no general `npm test` command configured.

## Design, illustrations, and accessibility

The visual system uses dark forest surfaces, sage accents, ivory text, DM Sans, quiet borders, generous spacing, and nature imagery. Overview is arranged around a clear next action; secondary journals and notes remain available without competing for the main focus.

Original AI-generated pencil illustrations explain relevant eye, somatic, movement, and breathing practices. Movement uses actual two-pose sprite sheets rather than simply shifting a static illustration. Prompt records are preserved in:

- [Eye illustration prompts](public/sketches/PROMPTS.json).
- [Library illustration prompts](public/sketches/LIBRARY-PROMPTS.json).
- [Exercise and movement sequence prompts](public/sketches/EXERCISE-PROMPTS.json).

Layouts adapt to desktop and narrow screens, with keyboard-accessible controls, labeled dialogs, calendar keyboard navigation, and reduced-motion alternatives. Feature guidance records browser and automated accessibility checks; those checks are not a full accessibility certification.

Bundled nature photography comes from Unsplash:

- [Alpine lake photograph](https://images.unsplash.com/photo-1470770841072-f978cf4d019e).
- [Forest photograph](https://images.unsplash.com/photo-1448375240586-882707db888b).
- [Ocean photograph](https://images.unsplash.com/photo-1518837695005-2083093ee35b).

## Guidance and project documentation

These documents explain implementation choices, source material, and verification in more detail:

| Document                                     | Covers                                                                                         |
| -------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| [DESIGN.md](DESIGN.md)                       | Visual system and component organization.                                                      |
| [OVERVIEW-GUIDANCE.md](OVERVIEW-GUIDANCE.md) | Daily workspace composition, real-data behavior, and responsive checks.                        |
| [EYE-CARE-GUIDANCE.md](EYE-CARE-GUIDANCE.md) | Eye inventory, grouped practices, pace settings, illustrations, and clinical boundaries.       |
| [SOMATIC-GUIDANCE.md](SOMATIC-GUIDANCE.md)   | Quick release sequence, timing, and instruction rationale.                                     |
| [LIBRARY-GUIDANCE.md](LIBRARY-GUIDANCE.md)   | Practice libraries, routine execution, soundtracks, and sketch animations.                     |
| [PLANNING-GUIDANCE.md](PLANNING-GUIDANCE.md) | Current master scheduling, personal reminders, fasting, weight, radio, and supporting sources. |
| [HABIT-GUIDANCE.md](HABIT-GUIDANCE.md)       | Selected-habit heatmaps, streak rules, historical schedules, archiving, and exports.           |

Where older documentation refers to scheduling only custom routines, the current behavior includes **both ready-made and saved master routines**, as documented in Planning guidance.

## Common questions

**Do I have to use every module?**  
No. Start with a single practice or routine and enable optional modules as needed.

**Can I create one break with eye exercises, movement, release, and breathing?**  
Yes. That is the purpose of Master routines. Schedule that routine on Reminders if you want automatic prompts while the app is open.

**Can I fast without deciding an end time?**  
Yes. Stopwatch mode records elapsed time without a target. It is a tracking option, not a recommendation to extend a fast.

**Does a phase label confirm ketosis or autophagy?**  
No. Phase labels use elapsed-time estimates. The app does not measure either process or promise an hour at which autophagy starts.

**Why is my heatmap different after selecting a habit?**  
Each habit has its own schedule and check-ins. The selected habit determines the map and statistics; All habits is the optional combined view.

**Will reminders work after I close the browser?**  
No. Saved deadlines remain, but delivery requires the open application. A future native scheduler is intended to address background operation.

**Can I use it offline?**  
Once served locally and loaded, bundled practices, illustrations, tracking, and synthesized ambience do not require external media. YouTube and radio do. There is no installed offline/PWA cache or native installer in this version.

**Why can I see different data in another browser or URL?**  
Records belong to the current browser profile and origin. There is no cross-browser or cross-device synchronization.

**Is it ready as a native desktop app?**  
The browser interface and workflows are implemented. Native Tauri integration remains future work.

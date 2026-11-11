# Overview daily workspace

Updated 11 November 2026.

The Overview combines the current routine library, saved reminder schedules, real habit check-ins, fasting mode, personal reminders, daily notes, weight, and mood entries. It preserves the existing DM Sans typography, forest palette, and shared state.

## Composition

- A compact dated introduction and a direct Soundscapes/radio shortcut.
- An open, small activity summary derived from today's completed routine records, practice seconds, and due habit records.
- A forest-photo next-routine feature alongside a compact live fasting journal. Scheduled routines take precedence; with no schedule, a ready-made routine is offered for manual use and labelled ready when you are. No automatic reminder is invented.
- A prominent habit checklist with a separate seven-day history for each due habit, alongside today's routine agenda.
- Personal reminders, an autosaved daily note, and a combined weight/mood journal area.
- Direct links to Eye care, Somatic release, Movement, Breathing, and Master routines.

The habit panel shows up to five due habits, priority-first, and links to the full journal. Each history belongs only to that habit and distinguishes completed, missed, pending, skipped, and off-schedule days. Checkboxes use the existing update path, including note-preserving undo. The combined progress excludes explicit skips from the number due and labels skipped records separately.

## Live data and actions

The featured routine and agenda read the same ready-made/custom routine library and reminder state as Reminders. Quiet mode is visible while manual routine starts remain available. Completed counts use actual records for the current local day; future records are excluded. Practice time sums actual recorded seconds.

Fasting uses the shared timing helper. Stopwatch shows elapsed seconds with no remaining target; Countdown shows remaining seconds, elapsed time, and reached-target state. Both include the existing approximate elapsed-time phase. The journal link opens the existing controls. A disabled, inactive fasting module gives way to a wellbeing check-in; an ongoing fast remains visible through App's existing logic.

Personal reminders exclude disabled and completed entries and show the earliest three plus the total when needed. Notes use the same local-day autosave state. Weight uses the latest dated entry, the saved kg/lb display preference, and a neutral comparison with the previous entry when available. Mood displays today's existing check-in and links to Daily wellbeing; no sample metrics are generated.

## UI implementation

`TodayOverview.tsx` handles the daily composition. `HabitOverview.tsx` supplies the interactive checklist and individual weekly history. `overview.css` scopes the new presentation under `.overview-v2` so other pages retain their layout. Container queries respond to actual content width, including when the sidebar is present. The forest image is an existing local asset, with explicit dimensions and high fetch priority. Motion uses the existing page entrance and small hover/progress transitions, with reduced-motion support.

Memoized routine, weight, reminder, and habit-history derivations depend on their stored data and local day; live fasting and next-reminder clocks continue to update from timestamps. Existing stored routines, habits, journals, and notes remain compatible.

## Verification

Production build and lint pass. Browser checks cover empty and populated states, actual routine starts, Quiet mode, individual habit histories and note-preserving undo, saved notes after reload, all destination links, fasting stopwatch/countdown/reached-target/disabled states, and kg/lb preferences. No render errors or horizontal overflow were found at 360, 390, 768, 1024, 1440, or 2048 pixels wide. Desktop and mobile layouts were visually reviewed; a targeted axe scan of the Overview main content returned no WCAG A/AA violations. These automated accessibility checks do not replace a full manual accessibility audit.

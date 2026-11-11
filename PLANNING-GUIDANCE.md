# Daily planning, personal journals, and radio

Updated 11 November 2026.

## The master routine library is the scheduling source

Reminders lists the three ready-made master routines (The complete reset, Between meetings, and Leave the day behind) alongside custom routines saved through Master routines. Each entry is labelled ready-made or saved and can be scheduled directly without making a custom copy. Reminders default to off. The same combined library feeds the scheduler and Overview, so enabled ready-made routines appear in today's list and next-routine summaries and launch their actual practice sequence. The former eye/release/movement automatic scheduler and its Preferences controls are removed. Exercises can still be launched manually from their libraries.

Each routine has an opt-in reminder with either an interval or a local time, selected weekdays, and a persisted next timestamp. Quiet mode and active sessions defer delivery. Missed repetitions coalesce into one delivery; completion resets that routine's next interval. Deleting a custom routine removes its reminder while preserving history. Legacy master preferences migrate only when enabled and pointing to a ready-made or saved routine. Existing new schedules take precedence over migration. Deadlines survive reload; native background scheduling is not implemented.

Personal reminders support a title, note, future date/time, one-time/daily/weekly repetition, enable/disable, delete, Done, and ten-minute snooze. Closing an alert snoozes it. Reminder delivery remains local while the application is open. Daily notes are stored separately by local calendar date.

## Overview

Overview derives its next routine from the same ready-made and saved routine schedule used by Reminders. It lists routines selected for today, their next occurrence, and today's actual master-routine completions. Fasting summaries show real elapsed and remaining hours when running. Weight links to the dedicated journal. Personal reminders and a daily autosaved note share a smaller secondary area.

## Fasting journal

The timer supports Countdown and Stopwatch modes. A numeric target is a countdown, preserving existing stored fasts; a null target is an open-ended stopwatch. Stopwatch shows elapsed hours/minutes/seconds, has no remaining time, planned end, target progress, or target-reached state. Countdown retains these goal-based displays. Users can start now or enter their last meal time, and can add, change, or remove a target during an active fast without changing the start timestamp. Switching modes also preserves the current unsaved note.

Both modes derive elapsed time from the original timestamp and survive reloads. Overview uses the same timing helper: a stopwatch shows time fasted and “No target,” while countdown shows remaining time. Ending saves actual duration and notes. New stopwatch logs store an explicit null target and display “Stopwatch” in history; they contribute to totals, averages, and the seven-day chart but not targets reached. Old `{ended, hours}` records are preserved with no invented target. Existing countdown logs remain unchanged.

The page highlights an educational time window from actual elapsed time: approximately 0–6 hours after a meal, 6–12 hours drawing on stored fuel, 12–24 hours with a possible shift toward fat and ketones, and 24+ hours as an extended fast. These are interface bins for overlapping processes, not measured biological boundaries. The estimated phase title, hour range, and subtitle appear inside the timer ring in both modes, with a short explanation directly below it. They update without restarting. Idle timers do not highlight a phase. Adjusting a start time or restoring a saved fast recalculates the estimate.

Ketosis remains explicitly unmeasured. Autophagy has a separate explanation marked “Timing unknown”; it never unlocks at a specified hour. Animal 24–48-hour findings are identified as animal evidence, not a human threshold. The app does not promise a biological state or benefit from elapsed time. Potential benefits are described as outcomes of repeated eating patterns, with limits and precautions. Research links are included on the page:

- [Energy-metabolism review](https://pmc.ncbi.nlm.nih.gov/articles/PMC8839160/): fed and postabsorptive metabolism, glycogen, and ketone production.
- [Anton et al.: Flipping the Metabolic Switch](https://pmc.ncbi.nlm.nih.gov/articles/PMC5783752/): a transition typically described around 12–36 hours, affected by starting glycogen and energy expenditure; ketones require measurement.
- [Cleveland Clinic: Autophagy](https://my.clevelandclinic.org/health/articles/24058-autophagy): cellular recycling, animal timing versus limited human timing evidence.

- [NIH News in Health: To Fast or Not to Fast](https://newsinhealth.nih.gov/2019/12/fast-or-not-fast): evidence, uncertainty, individual suitability, and potential risks.
- [Johns Hopkins Medicine: Intermittent fasting](https://www.hopkinsmedicine.org/health/expert-qa/intermittent-fasting-what-is-it-and-how-does-it-work): commonly studied schedules, why longer is not automatically better, and precautions for pregnancy, younger people, diabetes medication, and eating-disorder history.

Window options are tracking preferences, not prescribed regimens. The page adds a reminder about extended fasts past 24 hours; no hard-coded biological benefits unlock at an hour threshold.

## Weight journal

Weight has its own navigation destination, dated log, optional notes and personal goal, kg/lb display, real-data SVG trend chart, range filters, history editing/deletion, and CSV export. Storage remains canonical kilograms. Updating or deleting weight preserves any mood check-in on the same date. No target is supplied automatically and no medical weight classification is made.

## Soundscapes and station permissions

Soundscapes retains local ambience and the supported YouTube player and adds curated links for SomaFM Drone Zone, Deep Space One, and Groove Salad, with original descriptions of ambient, space, and downtempo music. The app stops local ambience when opening a station's official page in a new tab. The external station player controls its own playback; TensionDrop's volume control does not control that tab. Availability and programming can change.

Verified official sources:

- [Drone Zone](https://somafm.com/dronezone/)
- [Deep Space One](https://somafm.com/deepspaceone/)
- [Groove Salad](https://somafm.com/groovesalad/)
- [SomaFM terms, updated September 2026](https://somafm.com/contact/tos.html): third-party embedding and standalone clients are restricted. No streams, logos, artwork, or live metadata are embedded or rebroadcast by this app. These are outbound links to the official broadcaster.

## Validation

Production build and lint checks cover the implementation. Browser verification confirms ready-made and saved routine reminders, routine configuration, personal reminder creation, elapsed/remaining fasting time, reload persistence, saved fast history/notes, weight logging and conversion, goal/history/chart, CSV download, and mood preservation on weight deletion. A clock-driven check confirms that the old category scheduler stays inactive after 65 minutes, a personal reminder is delivered/completed, a saved routine launches and records a 20-second completion, and Quiet mode defers then resumes delivery.

The ready-made routine check confirms all three starters appear once and default to off, direct scheduling without copying, Overview integration, persistence after reload, a custom routine saved through the builder appearing alongside starters, and unchanged existing deadlines after saving. It verifies delivery of the actual Between meetings session, next-occurrence rescheduling, and Quiet mode deferral/resumption. The generic reminder module remains available. Normal-clock visual checks and 390/360-pixel overflow checks cover the updated list. Evidence: `output/playwright/check-starter-reminders.js` and `reminders-ready-made-*.png`.

The fasting phase check covers boundaries at 0, 6, 12, 24, 48, and 168 hours; an inactive timer; starting and adjusting a fast; and live transitions across 12 and 24 hours without a reload. The extended-fast caution remains present, autophagy never changes to a confirmed state, and history remains unchanged. The updated timeline was visually checked at 1440 and 360 pixels, with overflow checks passing at 390 and 360 pixels. Evidence: `output/playwright/check-fasting-phases.js` and `fasting-phases-*.png`.

Stopwatch verification uses the browser's normal clock to check starting from a last meal, actual upward and downward ticking, adding/removing/changing targets without resetting the fast, keeping a note across mode changes, Overview integration, reload persistence, and saving actual duration with an explicit null target. It confirms legacy logs survive, stopwatch logs never increment targets reached, numeric countdowns still reach and save their target, and the existing extended-fast guidance and elapsed-time phase apply to a 25-hour stopwatch fixture. Desktop and 390/360-pixel layouts were visually checked without overflow. Build and lint pass. Evidence: `output/playwright/check-fasting-stopwatch-real.js`, `stopwatch-desktop.png`, and `stopwatch-mobile.png`.

All five main updated pages were checked at 360, 390, 768, 1024, and 1440 pixels without document overflow. An automated axe WCAG 2 A/AA and 2.1 AA scan reported no violations on Overview, Reminders, Fasting, Weight, Daily wellbeing, or Soundscapes. This is not a full accessibility certification. Scripts and screenshots are under `output/playwright/`.

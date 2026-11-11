# Habit journal

Updated 11 November 2026.

Habits is a dedicated navigation destination, with a smaller shared checklist on Overview. Nothing is prefilled as completed or installed as a real habit. The empty state offers three optional starting ideas that open the editor.

## Daily use

Create a named habit with an optional description, colour, priority flag, start date, and selected weekdays. Priority habits appear first and are labelled non-negotiable. One habit has at most one record per local calendar date. A check-in can be completed, undone, or explicitly skipped, with an optional note. Undo preserves an existing note. Users can select earlier dates or choose a square in the calendar to correct historical check-ins. Future dates and off-schedule dates cannot be checked in.

The journal stores local `YYYY-MM-DD` dates and uses local noon plus calendar-day arithmetic to avoid UTC date shifts and fixed-24-hour assumptions. Habits can begin on a date from 2000 through today. Counts and heatmap intensity derive from real stored check-ins.

## Stats and heatmap

The year heatmap supports all habits or an individual habit, year selection, day selection, accessible date/status labels, and keyboard navigation. Arrow keys move by a day vertically and a week horizontally; Home and End select the first and last available date. It scrolls horizontally on small screens without making the document wider. Future cells are disabled. Intensity represents the share of due, non-skipped habits completed; days without a schedule and explicitly skipped days have distinct neutral treatments.

The calendar defaults to the first active habit. Selecting a habit name, its progress dropdown option, or recording a check-in makes that habit the current map and statistics scope. The choice is remembered on this device under `tdrop.v1.habitScope`. The calendar title, daily summary, stats, completed-cell colour, and legend follow the selection. An individual calendar shows only that habit's records; All habits is an explicit combined option with a completion-share legend. With no habits, the calendar gives a creation prompt instead of showing an empty year. A deleted selection falls back to another existing habit.

On small screens, the calendar reveals the selected day horizontally so recent activity is visible without first scrolling through earlier months. It does not move the page vertically.

Individual stats include lifetime completions, current streak, longest streak, and 30-day consistency. An all-habit summary combines completions and due opportunities, reports the longest individual streak, and counts active habits. A streak counts consecutive **scheduled** days completed. Unscheduled days and explicit skips neither increase nor break it. An elapsed scheduled day with no completion breaks it. Today remains pending until it ends, unless completed. Consistency excludes skipped and unscheduled days and excludes pending today from its denominator.

## Editing, archiving, and deletion

Rename, description, colour, and priority edits keep the habit ID and logs. Weekday changes take effect tomorrow through dated schedule versions, so they do not retroactively change earlier rates or streaks. The start date is fixed after creation.

Archiving hides a habit from active lists and the Overview checklist but preserves its definition, notes, check-ins, and statistics. Its schedule pauses from tomorrow, retaining today's already logged record. Restoration resumes the most recent non-empty weekday schedule today. Paused dates remain unscheduled in history. Permanently deleting an archived habit requires an explicit in-app confirmation and removes only that habit and its records. Cancelling preserves everything.

## Persistence and export

Definitions and logs use separate versioned local-storage keys, `tdrop.v1.habits` and `tdrop.v1.habitLogs`. Overview and the dedicated page read and update the same state. The global personal-data JSON export includes both arrays; the page also exports check-ins and notes as CSV, escaping quotes and neutralizing spreadsheet formulas. Browser storage is local persistence, not encrypted storage or cloud backup. Existing routine, fasting, weight, and mood data are untouched.

The Reminders link opens the existing personal reminder module for optional nudges. No automatic habit notifications, operating-system background delivery, or cloud synchronization are implied.

## Implementation

- `src/lib/habits.ts`: types, local-date helpers, schedule versions, daily records, streaks, consistency, and export.
- `src/components/HabitsPage.tsx`: creation/editing, daily and historical actions, stats, archive and deletion controls.
- `src/components/HabitHeatmap.tsx`: calendar visualization and keyboard exploration.
- `src/components/HabitOverview.tsx`: shared daily checklist.
- `src/habits.css`: responsive presentation in the existing forest palette and DM Sans typography.

Statistics and heatmap data are memoized against definitions, logs, scope, and the local day; the application's second-by-second fasting tick does not recalculate history on every tick.

## Verification

Production build and lint pass. Browser checks cover creation, daily and historical check-ins, heatmap intensity and date selection, keyboard navigation, notes, Overview synchronization, reload persistence, future-date protection, schedule-history preservation, CSV download, archive/restore, confirmed/cancelled deletion, and preservation of unrelated fasting/routine data. Deterministic calendar cases cover weekdays, skips, pending today, missed days, paused archive intervals, schedule changes, leap day, duplicate prevention, note-preserving undo, and CSV escaping. Evidence is in `output/playwright/check-habits.js`.

The page was visually checked at 1440 pixels and checked for document overflow at 390, 360, and 768 pixels. A targeted axe WCAG 2 A/AA and 2.1 AA scan of the Habits main content reported no violations; this is not a complete accessibility certification. A real personal-data JSON download was verified to include both the habit definitions and their check-ins. Final checks confirm menus close after actions and the selected heatmap date stays visible on mobile.

The chosen-habit check verifies an individual default, disjoint Reading/Walking histories, matching statistics and colours, selection through the row or a check-in, remembered selection after reload, the explicit combined view, fallback after deleting a selection, and a usable 360-pixel layout. Build and lint pass. Evidence: `output/playwright/check-habit-scope.js` and `habit-chosen-map-*.png`.

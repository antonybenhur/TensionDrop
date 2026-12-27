// Clean Today overview: direct labels, calm light surfaces, zero clutter.
import { useMemo } from "react";
import { m as motion } from "motion/react";
import {
  Activity,
  ArrowUpRight,
  Bell,
  Check,
  Clock3,
  Eye,
  Feather,
  Headphones,
  Heart,
  Moon,
  Play,
  Scale,
  Waves,
  Wind,
} from "lucide-react";
import {
  clock,
  localDate,
  useStored,
  type Completed,
  type Entry,
} from "../lib/store";
import { durationLabel, type MasterRoutine } from "../lib/practices";
import { fastingPhaseAt, fastingTiming } from "../lib/fasting";
import {
  habitDaySummary,
  habitDue,
  habitLogIndex,
  type Habit,
  type HabitLog,
} from "../lib/habits";
import HabitOverview from "./HabitOverview";
import {
  durationClock,
  hoursAndMinutes,
  timeOfDay,
  whenLabel,
  type RoutineReminder,
  type GenericReminder,
  type FastState,
} from "../lib/planning";

type Destination =
  | "quick"
  | "routines"
  | "reminders"
  | "habits"
  | "fasting"
  | "weight"
  | "wellbeing"
  | "eyes"
  | "somatic"
  | "movement"
  | "breathing"
  | "soundscapes";

const moodLabels = [
  "Very tense",
  "Slightly tense",
  "Neutral",
  "Good",
  "Calm",
];

const quickLibraries = [
  { page: "eyes", title: "Eye care", icon: Eye },
  { page: "somatic", title: "Somatic", icon: Waves },
  { page: "movement", title: "Movement", icon: Activity },
  { page: "breathing", title: "Breathing", icon: Wind },
  { page: "soundscapes", title: "Sound", icon: Headphones },
] as const;

export default function TodayOverview({
  routines,
  reminders,
  generic,
  completed,
  fast,
  showFasting,
  entries,
  habits,
  habitLogs,
  onHabitToggle,
  now,
  quiet,
  note,
  onNote,
  onNavigate,
  onStart,
}: {
  routines: MasterRoutine[];
  reminders: RoutineReminder[];
  generic: GenericReminder[];
  completed: Completed[];
  fast: FastState;
  showFasting: boolean;
  entries: Entry[];
  habits: Habit[];
  habitLogs: HabitLog[];
  onHabitToggle: (id: string, date: string) => void;
  now: number;
  quiet: boolean;
  note: string;
  onNote: (value: string) => void;
  onNavigate: (page: Destination) => void;
  onStart: (routine: MasterRoutine) => void;
}) {
  const dayKey = localDate(new Date(now));
  const [unit] = useStored<"kg" | "lb">("weightUnit", "kg");

  const scheduled = useMemo(
    () =>
      reminders
        .filter(
          (reminder) =>
            reminder.enabled &&
            routines.some((routine) => routine.id === reminder.routineId),
        )
        .sort((a, b) => a.nextAt - b.nextAt),
    [reminders, routines],
  );
  const upcoming = scheduled[0];
  const next = routines.find((routine) => routine.id === upcoming?.routineId);
  const featured =
    next ??
    routines.find((routine) => routine.id === "master:complete") ??
    routines[0];

  const today = completed.filter(
    (item) => localDate(new Date(item.at)) === dayKey && item.at <= now,
  );
  const routineDone = today.filter((item) => item.kind === "master");
  const todayMinutes = Math.round(
    today.reduce((sum, item) => sum + item.seconds, 0) / 60,
  );
  const todayScheduled = scheduled.filter((reminder) =>
    reminder.days.includes(new Date(now).getDay()),
  );

  const todayHabits = useMemo(
    () =>
      habitDaySummary(
        habits.filter((habit) => !habit.archived && habitDue(habit, dayKey)),
        habitLogIndex(habitLogs),
        dayKey,
      ),
    [habits, habitLogs, dayKey],
  );

  const stopwatch = fast.target === null;
  const { elapsed, remaining, reached, progress } = fastingTiming(fast, now);
  const phase = fast.started === null ? null : fastingPhaseAt(elapsed);

  const weights = useMemo(
    () =>
      entries
        .filter(
          (entry) => typeof entry.weight === "number" && entry.date <= dayKey,
        )
        .sort((a, b) => a.date.localeCompare(b.date)),
    [entries, dayKey],
  );
  const latestWeight = weights.at(-1);
  const previousWeight = weights.at(-2);
  const displayWeight = (kg: number) =>
    unit === "lb" ? kg * 2.2046226218 : kg;
  const weightChange =
    latestWeight && previousWeight
      ? displayWeight(latestWeight.weight! - previousWeight.weight!)
      : null;

  const weightSpark = useMemo(() => {
    const slice = weights.slice(-10);
    if (slice.length < 2) return null;
    const toDisplay = (kg: number) => (unit === "lb" ? kg * 2.2046226218 : kg);
    const vals = slice.map((e) => toDisplay(e.weight!));
    const min = Math.min(...vals);
    const max = Math.max(...vals);
    const range = max - min || 1;
    const w = 104;
    const h = 42;
    const padX = 5;
    const padY = 6;
    const pts = vals.map((v, i) => ({
      x: padX + (i / (vals.length - 1)) * (w - padX * 2),
      y: padY + (1 - (v - min) / range) * (h - padY * 2),
    }));
    const line = pts
      .map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`)
      .join(" ");
    const area = `${line} L${pts[pts.length - 1].x.toFixed(1)},${h} L${pts[0].x.toFixed(1)},${h} Z`;
    return { line, area, last: pts[pts.length - 1], w, h };
  }, [weights, unit]);

  const mood = entries.find((entry) => entry.date === dayKey)?.mood;
  const personalReminders = useMemo(
    () =>
      generic
        .filter((reminder) => reminder.enabled && !reminder.done)
        .sort((a, b) => a.when - b.when),
    [generic],
  );
  const resetSeconds =
    featured?.steps.reduce((sum, step) => sum + step.seconds, 0) ?? 0;

  return (
    <div className="td-today">
      <header className="td-header">
        <div>
          <h1>Today</h1>
          <p className="td-subtitle">
            {new Date(now).toLocaleDateString(undefined, {
              weekday: "long",
              month: "long",
              day: "numeric",
            })}
            <span className="td-sep">·</span>
            <span className="td-nums">
              {routineDone.length} break{routineDone.length === 1 ? "" : "s"}
            </span>
            {todayHabits.due > 0 && (
              <>
                <span className="td-sep">·</span>
                <span className="td-nums">
                  {todayHabits.done}/{todayHabits.due} habits
                </span>
              </>
            )}
            <span className="td-sep">·</span>
            <span className="td-nums">{todayMinutes} min</span>
          </p>
        </div>
        <button
          className="button secondary td-quick-btn"
          onClick={() => onNavigate("quick")}
        >
          <Feather size={14} /> Quick reset
        </button>
      </header>

      {/* Primary split: Next break + Habits today */}
      <div className="td-grid-top">
        <section className="td-hero" aria-label="Next break">
          <img
            src="/images/forest.jpg"
            alt="Sunlight through trees"
            width="800"
            height="533"
            fetchPriority="high"
          />
          <div className="td-hero-scrim" />
          <div className="td-hero-inner">
            <div className="td-hero-top">
              <span className="td-hero-tag">
                {quiet ? "Paused" : next ? "Next break" : "Suggested"}
              </span>
              {upcoming && (
                <span className="td-hero-pill td-nums">
                  {quiet
                    ? "Paused"
                    : upcoming.nextAt <= now
                      ? "Due now"
                      : `In ${upcoming.nextAt - now >= 3600000 ? durationClock(upcoming.nextAt - now) : clock(Math.ceil((upcoming.nextAt - now) / 1000))}`}
                </span>
              )}
            </div>

            <div className="td-hero-body">
              <h2>{featured?.name ?? "Create your first routine"}</h2>
              {featured && (
                <p className="td-hero-meta">
                  {featured.steps.length} practices ·{" "}
                  {durationLabel(resetSeconds)}
                </p>
              )}
            </div>

            <div className="td-hero-actions">
              <button
                className="button td-hero-btn"
                onClick={() =>
                  featured ? onStart(featured) : onNavigate("routines")
                }
              >
                <Play size={13} fill="currentColor" />
                {featured ? "Start" : "Create routine"}
              </button>
              <button
                className="td-hero-link"
                onClick={() => onNavigate(next ? "reminders" : "routines")}
              >
                {next ? "Schedule" : "All routines"} <ArrowUpRight size={14} />
              </button>
            </div>
          </div>
        </section>

        <HabitOverview
          habits={habits}
          logs={habitLogs}
          today={dayKey}
          onToggle={onHabitToggle}
          onOpen={() => onNavigate("habits")}
        />
      </div>

      {/* Middle split: Schedule + Daily note */}
      <div className="td-grid-mid">
        <section className="td-card" aria-labelledby="td-schedule-title">
          <div className="td-card-head">
            <h2 id="td-schedule-title">Schedule</h2>
            <button
              className="td-link"
              onClick={() => onNavigate("reminders")}
            >
              Manage <ArrowUpRight size={14} />
            </button>
          </div>
          {todayScheduled.length ? (
            <div className="td-schedule">
              {todayScheduled.map((reminder, i) => {
                const routine = routines.find(
                  (item) => item.id === reminder.routineId,
                )!;
                const count = routineDone.filter(
                  (item) => item.routineId === routine.id,
                ).length;
                return (
                  <div
                    className={`td-schedule-row${i === 0 ? " is-next" : ""}`}
                    key={reminder.id}
                  >
                    <span className="td-schedule-time td-nums">
                      {quiet
                        ? "Paused"
                        : reminder.nextAt <= now
                          ? "Now"
                          : localDate(new Date(reminder.nextAt)) === dayKey
                            ? timeOfDay(reminder.nextAt)
                            : whenLabel(reminder.nextAt, now)}
                    </span>
                    <div className="td-schedule-info">
                      <strong>{routine.name}</strong>
                      <span>
                        {durationLabel(
                          routine.steps.reduce((s, step) => s + step.seconds, 0),
                        )}
                        {" · "}
                        {reminder.mode === "interval"
                          ? `Every ${reminder.interval} min`
                          : reminder.time}
                        {count > 0 ? ` · Done ${count}×` : ""}
                      </span>
                    </div>
                    <button
                      className="icon-button"
                      aria-label={`Start ${routine.name}`}
                      onClick={() => onStart(routine)}
                    >
                      <Play size={14} />
                    </button>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="td-empty">
              <p>No routines scheduled for today.</p>
              <button
                className="button secondary"
                onClick={() => onNavigate("reminders")}
              >
                Add reminder
              </button>
            </div>
          )}
          {routineDone.length > 0 && (
            <details className="td-completed">
              <summary>
                <Check size={13} /> {routineDone.length} completed today
              </summary>
              {routineDone.map((item, i) => (
                <div key={`${item.at}-${i}`}>
                  <span>
                    {item.routineName ??
                      routines.find((r) => r.id === item.routineId)?.name ??
                      "Routine"}
                  </span>
                  <small className="td-nums">{timeOfDay(item.at)}</small>
                </div>
              ))}
            </details>
          )}
        </section>

        <section className="td-card td-note">
          <div className="td-card-head">
            <h2>
              <label htmlFor="today-note">Notes</label>
            </h2>
            <span className="td-card-meta td-nums">
              {note.length} / 2000
            </span>
          </div>
          <textarea
            id="today-note"
            value={note}
            maxLength={2000}
            onChange={(event) => onNote(event.target.value)}
            rows={5}
            placeholder="Write a quick note for today…"
          />
          <span className="td-note-saved">Saved locally</span>
        </section>
      </div>

      {/* Quiet bottom triad: Reminders, Fasting, Wellbeing */}
      <div className="td-grid-bottom">
        <button
          className="td-mini-card"
          onClick={() => onNavigate("reminders")}
        >
          <div className="td-mini-head">
            <Bell size={15} strokeWidth={1.75} />
            <span>Reminders</span>
            <ArrowUpRight size={14} className="td-mini-arrow" />
          </div>
          <div className="td-mini-row">
            {personalReminders.length ? (
              <div className="td-mini-body">
                <strong>{personalReminders[0].title}</strong>
                <span>
                  {whenLabel(personalReminders[0].when, now)}
                  {personalReminders.length > 1
                    ? ` · +${personalReminders.length - 1} more`
                    : ""}
                </span>
              </div>
            ) : (
              <div className="td-mini-body">
                <strong>None due</strong>
                <span>Add a personal reminder</span>
              </div>
            )}
            {personalReminders.length > 0 && (
              <div className="td-rem-timeline" aria-hidden="true">
                {personalReminders.slice(0, 3).map((r, i) => (
                  <motion.div
                    key={r.id}
                    className={`td-rem-node${i === 0 ? " is-soon" : ""}`}
                    initial={{ opacity: 0, x: 6 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{
                      duration: 0.35,
                      delay: 0.08 * i,
                      ease: [0.23, 1, 0.32, 1],
                    }}
                  >
                    <i />
                    <span>{timeOfDay(r.when)}</span>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </button>

        {showFasting ? (
          <button
            className="td-mini-card"
            onClick={() => onNavigate("fasting")}
          >
            <div className="td-mini-head">
              <Moon size={15} strokeWidth={1.75} />
              <span>Fasting</span>
              <ArrowUpRight size={14} className="td-mini-arrow" />
            </div>
            <div className="td-mini-row">
              <div className="td-mini-body">
                <strong
                  className="td-nums"
                  data-testid="overview-fast-clock"
                >
                  {fast.started === null
                    ? "Not started"
                    : durationClock(
                        stopwatch
                          ? Math.floor(elapsed / 1000) * 1000
                          : remaining!,
                      )}
                </strong>
                <span>
                  {fast.started === null
                    ? "Open fasting journal"
                    : stopwatch
                      ? `Elapsed · ${phase?.title ?? "Running"}`
                      : reached
                        ? `Target reached · ${hoursAndMinutes(elapsed)}`
                        : `Remaining · ${fast.target}h goal`}
                </span>
              </div>
              <div className="td-mini-ring" aria-hidden="true">
                <svg viewBox="0 0 56 56" width="54" height="54">
                  <circle
                    cx="28"
                    cy="28"
                    r="23"
                    fill="none"
                    stroke="rgba(28, 26, 23, 0.09)"
                    strokeWidth="4"
                  />
                  {fast.started !== null && (
                    <motion.circle
                      cx="28"
                      cy="28"
                      r="23"
                      fill="none"
                      stroke="var(--accent)"
                      strokeWidth="4"
                      strokeLinecap="round"
                      transform="rotate(-90 28 28)"
                      initial={{ pathLength: 0 }}
                      animate={{
                        pathLength: stopwatch
                          ? Math.min(1, elapsed / (24 * 3600000))
                          : Math.min(1, Math.max(0.03, progress ?? 0)),
                      }}
                      transition={{ duration: 0.9, ease: [0.23, 1, 0.32, 1] }}
                    />
                  )}
                </svg>
                <span className="td-nums">
                  {fast.started === null
                    ? "—"
                    : stopwatch
                      ? `${Math.floor(elapsed / 3600000)}h`
                      : `${Math.round((progress ?? 0) * 100)}%`}
                </span>
              </div>
            </div>
          </button>
        ) : (
          <button
            className="td-mini-card"
            onClick={() => onNavigate("wellbeing")}
          >
            <div className="td-mini-head">
              <Heart size={15} strokeWidth={1.75} />
              <span>Mood</span>
              <ArrowUpRight size={14} className="td-mini-arrow" />
            </div>
            <div className="td-mini-row">
              <div className="td-mini-body">
                <strong>{mood ? moodLabels[mood - 1] : "Not logged"}</strong>
                <span>Log today’s check-in</span>
              </div>
              <div className="td-mood-bars" aria-hidden="true">
                {[1, 2, 3, 4, 5].map((lvl) => (
                  <motion.span
                    key={lvl}
                    className={mood && lvl <= mood ? "is-active" : ""}
                    style={{ height: `${10 + lvl * 6}px` }}
                    initial={{ scaleY: 0 }}
                    animate={{ scaleY: 1 }}
                    transition={{
                      duration: 0.4,
                      delay: 0.05 * lvl,
                      ease: [0.23, 1, 0.32, 1],
                    }}
                  />
                ))}
              </div>
            </div>
          </button>
        )}

        <button
          className="td-mini-card"
          onClick={() => onNavigate(latestWeight ? "weight" : "wellbeing")}
        >
          <div className="td-mini-head">
            <Scale size={15} strokeWidth={1.75} />
            <span>Weight</span>
            <ArrowUpRight size={14} className="td-mini-arrow" />
          </div>
          <div className="td-mini-row">
            <div className="td-mini-body">
              <strong className="td-nums">
                {latestWeight
                  ? `${displayWeight(latestWeight.weight!).toFixed(1)} ${unit}`
                  : "No entries"}
              </strong>
              <span>
                {weightChange !== null
                  ? `${weightChange > 0 ? "+" : ""}${weightChange.toFixed(1)} ${unit} since last`
                  : mood
                    ? `Mood: ${moodLabels[mood - 1]}`
                    : "Track weight or mood"}
              </span>
            </div>
            {weightSpark && (
              <svg
                className="td-mini-spark"
                viewBox={`0 0 ${weightSpark.w} ${weightSpark.h}`}
                width={weightSpark.w}
                height={weightSpark.h}
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="tdWeightFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#2c5b43" stopOpacity="0.2" />
                    <stop offset="100%" stopColor="#2c5b43" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <motion.path
                  d={weightSpark.area}
                  fill="url(#tdWeightFill)"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.7, delay: 0.15 }}
                />
                <motion.path
                  d={weightSpark.line}
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.85, ease: [0.23, 1, 0.32, 1] }}
                />
                <motion.circle
                  cx={weightSpark.last.x}
                  cy={weightSpark.last.y}
                  r="3.2"
                  fill="var(--accent)"
                  stroke="#ffffff"
                  strokeWidth="1.5"
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.25, delay: 0.75 }}
                />
              </svg>
            )}
          </div>
        </button>
      </div>

      {/* Compact practice shortcuts */}
      <nav className="td-quick-links" aria-label="Quick practices">
        {quickLibraries.map(({ page, title, icon: Icon }) => (
          <button key={page} onClick={() => onNavigate(page)}>
            <Icon size={15} strokeWidth={1.75} />
            <span>{title}</span>
          </button>
        ))}
        <button onClick={() => onNavigate("routines")}>
          <Clock3 size={15} strokeWidth={1.75} />
          <span>All routines</span>
        </button>
      </nav>
    </div>
  );
}

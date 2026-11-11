// Daily overview: actual routines, habits, fasting, and personal journals.
import { useMemo } from "react";
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  Bell,
  Check,
  Clock3,
  Eye,
  Headphones,
  Heart,
  Leaf,
  Moon,
  Play,
  Scale,
  Sprout,
  StickyNote,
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
  "A little tense",
  "Somewhere in between",
  "Feeling good",
  "Feeling calm",
];
const libraries = [
  { page: "eyes", title: "Eye care", detail: "A fresh perspective", icon: Eye },
  {
    page: "somatic",
    title: "Release tension",
    detail: "A little room to soften",
    icon: Waves,
  },
  {
    page: "movement",
    title: "Movement",
    detail: "Step out of stillness",
    icon: Activity,
  },
  {
    page: "breathing",
    title: "Breathing",
    detail: "Find your own rhythm",
    icon: Wind,
  },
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
  const latestWeight = weights.at(-1),
    previousWeight = weights.at(-2);
  const displayWeight = (kg: number) =>
    unit === "lb" ? kg * 2.2046226218 : kg;
  const weightChange =
    latestWeight && previousWeight
      ? displayWeight(latestWeight.weight! - previousWeight.weight!)
      : null;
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
    <div className="today-overview overview-v2">
      <header className="overview-intro">
        <div>
          <span className="eyebrow overview-date">
            <span className="overview-date-mark" />
            {new Date(now).toLocaleDateString(undefined, {
              weekday: "long",
              month: "long",
              day: "numeric",
            })}
          </span>
          <h1>Your day, with a softer rhythm.</h1>
          <p>Your routines, habits, and little moments of care, together.</p>
          <button className="text-button overview-quick-link" onClick={()=>onNavigate("quick")}>How do you feel? Take a Quick Reset <ArrowRight size={15}/></button>
        </div>
        <button
          className="overview-sound-link"
          onClick={() => onNavigate("soundscapes")}
        >
          <Headphones size={17} strokeWidth={1.5} />
          <span>
            Set the mood<small>Soundscapes & radio</small>
          </span>
          <ArrowUpRight size={15} />
        </button>
      </header>
      <div className="overview-day-summary" aria-label="Today's activity">
        <span className="overview-summary-label">Today, so far</span>
        <span>
          <Check size={14} />
          <strong>{routineDone.length}</strong> routine
          {routineDone.length === 1 ? "" : "s"} completed
        </span>
        <span>
          <Leaf size={14} />
          <strong>
            {todayHabits.done}
            {todayHabits.due ? ` / ${todayHabits.due}` : ""}
          </strong>{" "}
          habit{todayHabits.scheduled === 1 ? "" : "s"} checked in
          {todayHabits.skipped ? ` · ${todayHabits.skipped} skipped` : ""}
        </span>
        <span>
          <Clock3 size={14} />
          <strong>
            {Math.round(
              today.reduce((sum, item) => sum + item.seconds, 0) / 60,
            )}{" "}
            min
          </strong>{" "}
          made for yourself
        </span>
      </div>
      <div className="today-hero-grid">
        <section className="today-next-routine" aria-label="Your next routine">
          <img
            src="/images/forest.jpg"
            alt="Soft daylight falling through a quiet green forest"
            width="800"
            height="533"
            fetchPriority="high"
          />
          <div className="today-hero-shade" />
          <div className="today-next-content">
            <div className="overview-reset-top">
              <span className="eyebrow">
                <span className="status-dot" />
                {quiet
                  ? "YOUR RHYTHM IS PAUSED"
                  : next
                    ? "YOUR NEXT LITTLE RESET"
                    : "READY WHEN YOU ARE"}
              </span>
              {upcoming && (
                <span className="overview-next-when">
                  {quiet
                    ? "Reminders paused"
                    : upcoming.nextAt <= now
                      ? "Due now"
                      : `In ${upcoming.nextAt - now >= 3600000 ? durationClock(upcoming.nextAt - now) : clock(Math.ceil((upcoming.nextAt - now) / 1000))}`}
                </span>
              )}
            </div>
            <div className="overview-reset-copy">
              <h2>{featured?.name ?? "A little space to begin again."}</h2>
              <p>
                {featured?.description ??
                  "Build a routine with a little care for your eyes, body, and breath."}
              </p>
              {featured && (
                <div className="overview-reset-meta">
                  <span>
                    <Sprout size={13} /> {featured.steps.length} practices
                  </span>
                  <span>
                    <Clock3 size={13} /> {durationLabel(resetSeconds)} +
                    transitions
                  </span>
                </div>
              )}
            </div>
            <div className="today-next-bottom">
              <button
                className="button light"
                onClick={() =>
                  featured ? onStart(featured) : onNavigate("routines")
                }
              >
                {featured ? (
                  <>
                    <Play size={13} fill="currentColor" /> Start routine now
                  </>
                ) : (
                  <>
                    Create a routine <ArrowRight size={15} />
                  </>
                )}
              </button>
              <div className="overview-reset-secondary">
                {upcoming && (
                  <span>
                    {quiet
                      ? "Manual breaks are always available"
                      : whenLabel(upcoming.nextAt, now)}
                  </span>
                )}
                <button
                  className="text-button"
                  onClick={() => onNavigate(next ? "reminders" : "routines")}
                >
                  {next ? "Your reminder schedule" : "Explore master routines"}
                  <ArrowUpRight size={14} />
                </button>
              </div>
            </div>
          </div>
        </section>
        <section
          className="today-fasting-summary"
          aria-label={showFasting ? "Fasting status" : "Daily check-in"}
        >
          <div className="section-heading">
            <span className="eyebrow">
              {showFasting ? "YOUR FASTING JOURNAL" : "A MOMENT FOR YOU"}
            </span>
            {showFasting ? (
              <Moon size={18} strokeWidth={1.3} />
            ) : (
              <Heart size={18} strokeWidth={1.3} />
            )}
          </div>
          {showFasting ? (
            <>
              <div className="overview-fast-body">
                <div
                  className={`mini-fast-dial${stopwatch ? " is-stopwatch" : ""}`}
                >
                  <svg viewBox="0 0 160 160" aria-hidden="true">
                    <circle cx="80" cy="80" r="65" />
                    {progress !== null && (
                      <circle
                        cx="80"
                        cy="80"
                        r="65"
                        strokeDasharray={408.4}
                        strokeDashoffset={408.4 * (1 - progress)}
                      />
                    )}
                  </svg>
                  <div>
                    {fast.started === null ? (
                      <Moon size={30} strokeWidth={1} />
                    ) : (
                      <strong data-testid="overview-fast-clock">
                        {durationClock(
                          stopwatch
                            ? Math.floor(elapsed / 1000) * 1000
                            : remaining!,
                        )}
                      </strong>
                    )}
                    <span>
                      {fast.started === null
                        ? "At your own pace"
                        : stopwatch
                          ? "time fasted"
                          : reached
                            ? "target reached"
                            : "remaining"}
                    </span>
                  </div>
                </div>
                <div className="overview-fast-copy">
                  <h2>
                    {fast.started === null
                      ? "A window, on your terms."
                      : stopwatch
                        ? "Stopwatch running."
                        : reached
                          ? "Your window is complete."
                          : "A little time for yourself."}
                  </h2>
                  <p>
                    {fast.started === null
                      ? "Count up freely, or choose a target. Your journal keeps the rhythm."
                      : stopwatch
                        ? "No target set. Your time keeps counting."
                        : `${fast.target}-hour countdown · End whenever you choose.`}
                  </p>
                  {phase && (
                    <div className="overview-fast-phase">
                      <span>ELAPSED-TIME ESTIMATE · {phase.range}</span>
                      <strong>{phase.title}</strong>
                    </div>
                  )}
                </div>
              </div>
              <div className="today-fast-times">
                <div>
                  <span>Fasted</span>
                  <strong>{hoursAndMinutes(elapsed)}</strong>
                </div>
                <div>
                  <span>{stopwatch ? "Target" : "Remaining"}</span>
                  <strong>
                    {stopwatch
                      ? "No target"
                      : fast.started === null
                        ? "Not started"
                        : hoursAndMinutes(remaining!)}
                  </strong>
                </div>
              </div>
              <button
                className="text-button overview-panel-link"
                onClick={() => onNavigate("fasting")}
              >
                {fast.started === null
                  ? "Open fasting journal"
                  : "View your fast"}
                <ArrowUpRight size={15} />
              </button>
            </>
          ) : (
            <div className="overview-checkin-empty">
              <img
                src="/sketches/breathing.png"
                alt=""
                width="155"
                height="150"
              />
              <h2>How are you, today?</h2>
              <p>
                {mood
                  ? moodLabels[mood - 1]
                  : "A quiet moment to check in with yourself."}
              </p>
              <button
                className="text-button"
                onClick={() => onNavigate("wellbeing")}
              >
                Daily wellbeing <ArrowRight size={15} />
              </button>
            </div>
          )}
        </section>
      </div>
      <div className="overview-core-grid">
        <HabitOverview
          habits={habits}
          logs={habitLogs}
          today={dayKey}
          onToggle={onHabitToggle}
          onOpen={() => onNavigate("habits")}
        />
        <section className="today-routine-list">
          <div className="overview-section-heading">
            <div>
              <span className="eyebrow">
                A LITTLE STRUCTURE, A LITTLE SPACE
              </span>
              <h2>Today’s routines.</h2>
            </div>
            <button
              className="text-button"
              onClick={() => onNavigate("reminders")}
            >
              Manage <ArrowUpRight size={14} />
            </button>
          </div>
          {todayScheduled.length ? (
            <div className="overview-agenda">
              {todayScheduled.map((reminder, position) => {
                const routine = routines.find(
                  (item) => item.id === reminder.routineId,
                )!;
                const count = routineDone.filter(
                  (item) => item.routineId === routine.id,
                ).length;
                return (
                  <article
                    className={`today-routine-row${position === 0 ? " is-next" : ""}`}
                    key={reminder.id}
                  >
                    <div className="overview-agenda-time">
                      <span>
                        {quiet
                          ? "Paused"
                          : reminder.nextAt <= now
                            ? "Due now"
                            : localDate(new Date(reminder.nextAt)) === dayKey
                              ? timeOfDay(reminder.nextAt)
                              : new Date(reminder.nextAt).toLocaleDateString(
                                  undefined,
                                  {
                                    weekday: "short",
                                    month: "short",
                                    day: "numeric",
                                  },
                                )}
                      </span>
                      <i />
                    </div>
                    <div>
                      <strong>{routine.name}</strong>
                      <span>
                        {durationLabel(
                          routine.steps.reduce(
                            (sum, step) => sum + step.seconds,
                            0,
                          ),
                        )}{" "}
                        ·{" "}
                        {reminder.mode === "interval"
                          ? `Every ${reminder.interval} min`
                          : `At ${reminder.time}`}
                      </span>
                      <small>
                        {count
                          ? `${count} completed today`
                          : quiet
                            ? "Reminder paused"
                            : `Next: ${whenLabel(reminder.nextAt, now)}`}
                      </small>
                    </div>
                    <button
                      className="icon-button"
                      aria-label={`Start ${routine.name}`}
                      onClick={() => onStart(routine)}
                    >
                      <Play size={15} />
                    </button>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="today-empty">
              <Sprout size={28} strokeWidth={1} />
              <div>
                <h3>A little room in your day.</h3>
                <p>No routine reminders set for today.</p>
                <button
                  className="text-button"
                  onClick={() => onNavigate("reminders")}
                >
                  Plan your next pause <ArrowRight size={14} />
                </button>
              </div>
            </div>
          )}
          {routineDone.length > 0 && (
            <details className="today-completed">
              <summary>
                <Check size={13} /> {routineDone.length} routine
                {routineDone.length === 1 ? "" : "s"} completed today
              </summary>
              {routineDone.map((item, i) => (
                <div key={`${item.at}-${i}`}>
                  <Check size={13} />
                  <span>
                    {item.routineName ??
                      routines.find((routine) => routine.id === item.routineId)
                        ?.name ??
                      "Saved routine"}
                  </span>
                  <small>{timeOfDay(item.at)}</small>
                </div>
              ))}
            </details>
          )}
        </section>
      </div>
      <div className="overview-support-grid">
        <section className="today-next-reminder overview-reminder-panel">
          <div className="overview-section-heading">
            <div>
              <span className="eyebrow">THE OTHER LITTLE THINGS</span>
              <h2>Gentle reminders.</h2>
            </div>
            <Bell size={18} strokeWidth={1.4} />
          </div>
          {personalReminders.length ? (
            <ul className="overview-reminder-list">
              {personalReminders.slice(0, 3).map((reminder) => (
                <li key={reminder.id}>
                  <span className="overview-reminder-dot" />
                  <div>
                    <strong>{reminder.title}</strong>
                    <span>
                      {quiet
                        ? "Paused · "
                        : reminder.when <= now
                          ? "Due now · "
                          : ""}
                      {whenLabel(reminder.when, now)}
                      {reminder.repeat !== "none"
                        ? ` · ${reminder.repeat}`
                        : ""}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p>
              A note to drink water, call home, or make a little room for
              yourself.
            </p>
          )}
          <button
            className="text-button overview-panel-link"
            onClick={() => onNavigate("reminders")}
          >
            {personalReminders.length
              ? `Your reminders${personalReminders.length > 3 ? ` · ${personalReminders.length} total` : ""}`
              : "Add a personal reminder"}
            <ArrowUpRight size={14} />
          </button>
        </section>
        <section className="today-notes">
          <div className="overview-section-heading">
            <div>
              <span className="eyebrow">A PLACE TO PUT IT DOWN</span>
              <h2>
                <label htmlFor="today-note">A note for today.</label>
              </h2>
            </div>
            <StickyNote size={18} strokeWidth={1.4} />
          </div>
          <textarea
            id="today-note"
            value={note}
            maxLength={2000}
            onChange={(event) => onNote(event.target.value)}
            rows={4}
            placeholder="Something to remember. Something to let go of…"
          />
          <div className="overview-note-footer">
            <span>
              <Check size={12} /> Autosaves on this device
            </span>
            <span>{note.length} / 2000</span>
          </div>
        </section>
        <section className="overview-wellbeing">
          <div className="overview-section-heading">
            <div>
              <span className="eyebrow">LOOK AFTER THE WHOLE YOU</span>
              <h2>Your wellbeing.</h2>
            </div>
            <Heart size={18} strokeWidth={1.4} />
          </div>
          <button
            className="overview-weight-link"
            onClick={() => onNavigate("weight")}
          >
            <span>
              <Scale size={15} /> Weight journal
            </span>
            <div>
              <strong>
                {latestWeight
                  ? displayWeight(latestWeight.weight!).toFixed(1)
                  : "—"}
              </strong>
              {latestWeight && <small>{unit}</small>}
              <ArrowUpRight size={16} />
            </div>
            <p>
              {latestWeight
                ? `Last logged ${new Date(`${latestWeight.date}T12:00:00`).toLocaleDateString(undefined, { month: "short", day: "numeric" })}`
                : "Your first entry starts a little perspective."}
            </p>
            {weightChange !== null && (
              <span className="overview-weight-change">
                {Math.abs(weightChange) < 0.05
                  ? "Unchanged"
                  : `${weightChange > 0 ? "+" : "−"}${Math.abs(weightChange).toFixed(1)} ${unit}`}{" "}
                since the previous entry
              </span>
            )}
          </button>
          <button
            className="overview-mood-link"
            onClick={() => onNavigate("wellbeing")}
          >
            <span>
              <Leaf size={14} />{" "}
              {mood ? moodLabels[mood - 1] : "How are you feeling?"}
              <small>
                {mood ? "Today’s check-in" : "Make a little time to check in"}
              </small>
            </span>
            <ArrowUpRight size={15} />
          </button>
        </section>
      </div>
      <section
        className="overview-libraries"
        aria-labelledby="overview-libraries-title"
      >
        <div className="overview-section-heading">
          <div>
            <span className="eyebrow">FIND A LITTLE SPACE, YOUR WAY</span>
            <h2 id="overview-libraries-title">
              A pause for every part of you.
            </h2>
          </div>
          <button
            className="text-button"
            onClick={() => onNavigate("routines")}
          >
            Master routines <ArrowUpRight size={14} />
          </button>
        </div>
        <div className="overview-library-links">
          {libraries.map(({ page, title, detail, icon: Icon }) => (
            <button key={page} onClick={() => onNavigate(page)}>
              <Icon size={23} strokeWidth={1.2} />
              <span>
                <strong>{title}</strong>
                <small>{detail}</small>
              </span>
              <ArrowUpRight size={15} />
            </button>
          ))}
        </div>
      </section>
      <div className="overview-closing">
        <Leaf size={14} strokeWidth={1.3} />
        <span>A pause is part of your day. You don’t have to earn it.</span>
      </div>
    </div>
  );
}

import { useState } from "react";
import {
  ArrowRight,
  Bell,
  CalendarDays,
  Check,
  Clock3,
  Plus,
  Sprout,
  StickyNote,
  Trash2,
} from "lucide-react";
import { Toggle } from "./ui";
import {
  durationLabel,
  starterRoutines,
  type MasterRoutine,
} from "../lib/practices";
import {
  dailyFrequencyCount,
  dateTimeInput,
  dayNames,
  formatClockLabel,
  genericIntervalOptions,
  genericRepeatLabel,
  makeRoutineReminder,
  nextRoutineTime,
  whenLabel,
  type RoutineReminder,
  type GenericReminder,
} from "../lib/planning";
export default function RemindersPage({
  routines,
  reminders,
  onChange,
  generic,
  onGeneric,
  now,
  quiet,
  onBuild,
  onStart,
}: {
  routines: MasterRoutine[];
  reminders: RoutineReminder[];
  onChange: (r: RoutineReminder) => void;
  generic: GenericReminder[];
  onGeneric: (list: GenericReminder[]) => void;
  now: number;
  quiet: boolean;
  onBuild: () => void;
  onStart: (r: MasterRoutine) => void;
}) {
  const [title, setTitle] = useState("");
  const [note, setNote] = useState("");
  const [when, setWhen] = useState(() => dateTimeInput(Date.now() + 3600000));
  const [repeat, setRepeat] = useState<GenericReminder["repeat"]>("none");
  const [intervalMinutes, setIntervalMinutes] = useState(60);
  const [allDay, setAllDay] = useState(false);
  const [windowStart, setWindowStart] = useState("09:00");
  const [windowEnd, setWindowEnd] = useState("21:00");
  const [error, setError] = useState("");
  const perDay = dailyFrequencyCount(
    intervalMinutes,
    allDay ? undefined : windowStart,
    allDay ? undefined : windowEnd,
  );
  const readyMadeCount = routines.filter((routine) =>
    starterRoutines.some((starter) => starter.id === routine.id),
  ).length;
  const savedCount = routines.length - readyMadeCount;
  const add = (e: React.FormEvent) => {
    e.preventDefault();
    const at = new Date(when).getTime();
    if (!title.trim() || !Number.isFinite(at) || at <= Date.now()) {
      setError("Add a title and choose a future time.");
      return;
    }
    const nextReminder: GenericReminder = {
      id: crypto.randomUUID(),
      title: title.trim(),
      note: note.trim(),
      when: at,
      repeat,
      ...(repeat === "interval"
        ? {
            intervalMinutes,
            ...(!allDay && windowStart && windowEnd && windowStart !== windowEnd
              ? { windowStart, windowEnd }
              : {}),
          }
        : {}),
      enabled: true,
      done: false,
    };
    onGeneric([...generic, nextReminder]);
    setTitle("");
    setNote("");
    setError("");
  };
  return (
    <div className="planner-page">
      <header className="tracker-heading">
        <div>
          <span className="eyebrow">A LITTLE HELP REMEMBERING</span>
          <h1>Your day, gently prompted.</h1>
          <p>Ready-made and saved master routines, on a schedule that fits.</p>
        </div>
        <button className="button secondary" onClick={onBuild}>
          Master routine library <ArrowRight size={15} />
        </button>
      </header>
      {quiet && (
        <div className="planner-notice">
          <Bell size={16} /> Quiet mode is on. Reminders wait until you turn it
          off.
        </div>
      )}
      <div className="planner-section-heading">
        <h2>Your routine reminders.</h2>
        <span>
          {readyMadeCount} ready-made · {savedCount} saved
        </span>
      </div>
      {routines.length ? (
        <div className="scheduled-routines">
          {routines.map((r) => {
            const readyMade = starterRoutines.some(
              (starter) => starter.id === r.id,
            );
            const reminder =
              reminders.find((x) => x.routineId === r.id) ??
              makeRoutineReminder(r.id);
            const update = (patch: Partial<RoutineReminder>) => {
              const next = { ...reminder, ...patch };
              onChange({ ...next, nextAt: nextRoutineTime(next) });
            };
            return (
              <article
                className={`scheduled-routine ${reminder.enabled ? "enabled" : ""}`}
                key={r.id}
              >
                <div className="scheduled-routine-heading">
                  <span className="schedule-seal">
                    <Sprout size={23} strokeWidth={1} />
                  </span>
                  <div>
                    <span className="scheduled-routine-origin">
                      {readyMade ? "Ready-made routine" : "Your saved routine"}
                    </span>
                    <h3>{r.name}</h3>
                    <p>
                      {r.steps.length} practice{r.steps.length === 1 ? "" : "s"}{" "}
                      ·{" "}
                      {durationLabel(
                        r.steps.reduce((n, s) => n + s.seconds, 0),
                      )}
                    </p>
                  </div>
                  <Toggle
                    label={`Remind me about ${r.name}`}
                    checked={reminder.enabled}
                    onChange={(enabled) => update({ enabled })}
                  />
                </div>
                <p className="scheduled-description">{r.description}</p>
                <div className="routine-schedule-form">
                  <label>
                    Remind me
                    <select
                      aria-label={`Schedule type for ${r.name}`}
                      value={reminder.mode}
                      onChange={(e) =>
                        update({
                          mode: e.target.value as RoutineReminder["mode"],
                        })
                      }
                    >
                      <option value="interval">At intervals</option>
                      <option value="time">At a set time</option>
                    </select>
                  </label>
                  {reminder.mode === "interval" ? (
                    <label>
                      Every
                      <select
                        aria-label={`Interval for ${r.name}`}
                        value={reminder.interval}
                        onChange={(e) =>
                          update({ interval: Number(e.target.value) })
                        }
                      >
                        {[15, 20, 30, 45, 60, 90, 120, 180, 240].map((t) => (
                          <option key={t} value={t}>
                            {t} minutes
                          </option>
                        ))}
                      </select>
                    </label>
                  ) : (
                    <label>
                      Time
                      <input
                        aria-label={`Time for ${r.name}`}
                        type="time"
                        value={reminder.time}
                        onChange={(e) => {
                          if (e.target.value) update({ time: e.target.value });
                        }}
                      />
                    </label>
                  )}
                </div>
                <div
                  className="schedule-days"
                  role="group"
                  aria-label={`Days for ${r.name}`}
                >
                  {dayNames.map((d, i) => (
                    <button
                      key={d}
                      aria-pressed={reminder.days.includes(i)}
                      onClick={() => {
                        const days = reminder.days.includes(i)
                          ? reminder.days.filter((v) => v !== i)
                          : [...reminder.days, i];
                        if (days.length) update({ days });
                      }}
                      title={
                        reminder.days.length === 1 && reminder.days[0] === i
                          ? "Keep at least one day selected"
                          : d
                      }
                    >
                      {d}
                    </button>
                  ))}
                </div>
                <div className="scheduled-routine-footer">
                  <span>
                    <Clock3 size={12} />
                    {reminder.enabled
                      ? `${quiet ? "Paused · " : ""}${reminder.nextAt <= now ? "Due now" : whenLabel(reminder.nextAt, now)}`
                      : "Reminder off"}
                  </span>
                  <button className="text-button" onClick={() => onStart(r)}>
                    Start now <ArrowRight size={14} />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="planner-empty">
          <Sprout size={38} strokeWidth={1} />
          <h2>Your routines belong here.</h2>
          <p>
            Create and save a master routine, then choose when to be reminded.
          </p>
          <button className="button primary" onClick={onBuild}>
            Create a master routine <Plus size={15} />
          </button>
        </div>
      )}
      <section
        className="generic-reminders"
        aria-labelledby="generic-reminders-title"
      >
        <div className="planner-section-heading">
          <div>
            <span className="eyebrow">THE OTHER LITTLE THINGS</span>
            <h2 id="generic-reminders-title">A reminder for anything.</h2>
          </div>
          <StickyNote size={22} strokeWidth={1} />
        </div>
        <div className="generic-reminder-layout">
          <form onSubmit={add} className="generic-reminder-form">
            <label>
              What would you like to remember?
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={100}
                required
                placeholder="Water the plants. Call home. Take a little pause."
              />
            </label>
            <label>
              A note, if you like
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                maxLength={500}
                rows={2}
                placeholder="A little context…"
              />
            </label>
            <div className="generic-time-fields">
              <label>
                When
                <input
                  type="datetime-local"
                  value={when}
                  required
                  onChange={(e) => setWhen(e.target.value)}
                />
              </label>
              <label>
                Repeat
                <select
                  value={repeat}
                  onChange={(e) =>
                    setRepeat(e.target.value as GenericReminder["repeat"])
                  }
                >
                  <option value="none">Just once</option>
                  <option value="interval">Multiple times a day</option>
                  <option value="daily">Every day</option>
                  <option value="weekly">Every week</option>
                </select>
              </label>
            </div>
            {repeat === "interval" && (
              <div className="generic-frequency-panel">
                <div className="generic-frequency-row">
                  <label>
                    How often
                    <select
                      aria-label="Reminder frequency"
                      value={intervalMinutes}
                      onChange={(e) =>
                        setIntervalMinutes(Number(e.target.value))
                      }
                    >
                      {genericIntervalOptions.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    From
                    <input
                      aria-label="Active window start"
                      type="time"
                      value={windowStart}
                      disabled={allDay}
                      onChange={(e) => setWindowStart(e.target.value)}
                    />
                  </label>
                  <label>
                    Until
                    <input
                      aria-label="Active window end"
                      type="time"
                      value={windowEnd}
                      disabled={allDay}
                      onChange={(e) => setWindowEnd(e.target.value)}
                    />
                  </label>
                </div>
                <div className="generic-frequency-meta">
                  <label className="generic-all-day">
                    <input
                      type="checkbox"
                      checked={allDay}
                      onChange={(e) => setAllDay(e.target.checked)}
                    />
                    <span>All day</span>
                  </label>
                  <span className="td-nums">
                    {perDay} {perDay === 1 ? "reminder" : "reminders"} a day
                    {allDay || windowStart === windowEnd
                      ? " · 24 hours"
                      : ` · ${formatClockLabel(windowStart)} – ${formatClockLabel(windowEnd)}`}
                  </span>
                </div>
              </div>
            )}
            <p className="form-error" role="alert">
              {error}
            </p>
            <button className="button primary" type="submit">
              Add reminder <Plus size={15} />
            </button>
          </form>
          <div className="generic-reminder-list">
            {generic.length ? (
              generic
                .slice()
                .sort(
                  (a, b) => Number(a.done) - Number(b.done) || a.when - b.when,
                )
                .map((r) => (
                  <article key={r.id} className={r.done ? "is-done" : ""}>
                    <div className="generic-reminder-title">
                      <Bell size={16} />
                      <h3>{r.title}</h3>
                      <button
                        className="icon-button"
                        aria-label={`Delete reminder ${r.title}`}
                        onClick={() =>
                          onGeneric(generic.filter((g) => g.id !== r.id))
                        }
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                    {r.note && <p>{r.note}</p>}
                    <div className="generic-reminder-details">
                      <span>
                        <CalendarDays size={12} />
                        {r.done ? "Completed" : whenLabel(r.when, now)}
                        {r.repeat !== "none" ? ` · ${genericRepeatLabel(r)}` : ""}
                      </span>
                      {r.done ? (
                        <Check size={15} />
                      ) : (
                        <Toggle
                          label={`Enable reminder ${r.title}`}
                          checked={r.enabled}
                          onChange={(enabled) =>
                            onGeneric(
                              generic.map((g) =>
                                g.id === r.id ? { ...g, enabled } : g,
                              ),
                            )
                          }
                        />
                      )}
                    </div>
                  </article>
                ))
            ) : (
              <div className="generic-empty">
                <Bell size={26} strokeWidth={1} />
                <p>A small nudge, right when you need it.</p>
                <span>Your personal reminders will appear here.</span>
              </div>
            )}
          </div>
        </div>
        <p className="tracker-footnote">
          Reminders run while this app is open. Saved schedules remain on this
          device.
        </p>
      </section>
    </div>
  );
}

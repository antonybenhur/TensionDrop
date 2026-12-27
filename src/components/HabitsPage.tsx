import { useMemo, useRef, useState, type CSSProperties } from "react";
import {
  Archive,
  ArrowDownToLine,
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  ListChecks,
  Minus,
  MoreHorizontal,
  Pencil,
  Plus,
  RotateCcw,
  Sprout,
  Trash2,
  X,
} from "lucide-react";
import { localDate, useStored } from "../lib/store";
import {
  archiveHabit,
  changeHabitPlan,
  habitColors,
  habitCsv,
  habitDayLabel,
  habitDays,
  habitDaySummary,
  habitDue,
  habitLogIndex,
  habitLogKey,
  habitPlan,
  habitScheduleLabel,
  habitStats,
  setHabitLog,
  shiftHabitDate,
  validHabitDate,
  type Habit,
  type HabitColor,
  type HabitLog,
  type HabitStatus,
} from "../lib/habits";
import HabitHeatmap from "./HabitHeatmap";

const freshDraft = (today: string) => ({
  name: "",
  description: "",
  color: "sage" as HabitColor,
  priority: false,
  startDate: today,
  days: [0, 1, 2, 3, 4, 5, 6],
});

export default function HabitsPage({
  habits,
  logs,
  now,
  onHabits,
  onLogs,
  onReminders,
}: {
  habits: Habit[];
  logs: HabitLog[];
  now: number;
  onHabits: (habits: Habit[]) => void;
  onLogs: (logs: HabitLog[]) => void;
  onReminders: () => void;
}) {
  const today = localDate(new Date(now));
  const [date, setDate] = useState(today);
  const [preferredScope, setScope] = useStored("habitScope", "");
  const fallbackHabit = habits.find((habit) => !habit.archived) ?? habits[0];
  const scope =
    habits.length && preferredScope === "all"
      ? "all"
      : (habits.find((habit) => habit.id === preferredScope)?.id ??
        fallbackHabit?.id ??
        "");
  const selectedHabit = habits.find((habit) => habit.id === scope);
  const [year, setYear] = useState(Number(today.slice(0, 4)));
  const [archived, setArchived] = useState(false);
  const [editor, setEditor] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState(() => freshDraft(today));
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const nameInput = useRef<HTMLInputElement>(null);
  const editorPanel = useRef<HTMLElement>(null);
  const dateInput = useRef<HTMLInputElement>(null);
  const index = useMemo(() => habitLogIndex(logs), [logs]);
  const stats = useMemo(
    () =>
      new Map(
        habits.map((habit) => [habit.id, habitStats(habit, index, today)]),
      ),
    [habits, index, today],
  );
  const scoped = useMemo(
    () =>
      scope === "all" ? habits : habits.filter((habit) => habit.id === scope),
    [habits, scope],
  );
  const visible = habits
    .filter((habit) => habit.archived === archived)
    .sort(
      (a, b) =>
        Number(b.priority) - Number(a.priority) || a.createdAt - b.createdAt,
    );
  const day = habitDaySummary(visible, index, date);
  const selectedDay = habitDaySummary(scoped, index, date);
  const total = scoped.reduce(
    (sum, habit) => sum + (stats.get(habit.id)?.completed ?? 0),
    0,
  );
  const due30 = scoped.reduce(
    (sum, habit) => sum + (stats.get(habit.id)?.due30 ?? 0),
    0,
  );
  const done30 = scoped.reduce(
    (sum, habit) => sum + (stats.get(habit.id)?.done30 ?? 0),
    0,
  );
  const best = Math.max(
    0,
    ...scoped.map((habit) => stats.get(habit.id)?.best ?? 0),
  );
  const current = scope !== "all" ? (stats.get(scope)?.current ?? 0) : 0;
  const firstYear = Math.min(
    Number(today.slice(0, 4)),
    ...habits.map((habit) => Number(habit.startDate.slice(0, 4))),
  );
  const years = Array.from(
    { length: Number(today.slice(0, 4)) - firstYear + 1 },
    (_, i) => Number(today.slice(0, 4)) - i,
  );
  const selectDate = (next: string) => {
    if (!validHabitDate(next) || next > today || next < "2000-01-01") return;
    setDate(next);
    setYear(Number(next.slice(0, 4)));
  };
  const openEditor = (habit?: Habit, suggestion?: string) => {
    setEditingId(habit?.id ?? null);
    setDraft(
      habit
        ? {
            name: habit.name,
            description: habit.description,
            color: habit.color,
            priority: habit.priority,
            startDate: habit.startDate,
            days: [...habitPlan(habit, shiftHabitDate(today, 1))],
          }
        : { ...freshDraft(today), name: suggestion ?? "" },
    );
    setError("");
    setEditor(true);
    requestAnimationFrame(() => {
      editorPanel.current?.scrollIntoView({ block: "start" });
      nameInput.current?.focus();
    });
  };
  const saveHabit = (event: React.FormEvent) => {
    event.preventDefault();
    const name = draft.name.trim();
    if (
      !name ||
      name.length > 80 ||
      !draft.days.length ||
      !validHabitDate(draft.startDate) ||
      draft.startDate > today ||
      draft.startDate < "2000-01-01"
    ) {
      setError(
        "Add a name, at least one day, and a valid start date through today.",
      );
      return;
    }
    if (
      habits.some(
        (habit) =>
          !habit.archived &&
          habit.id !== editingId &&
          habit.name.toLocaleLowerCase() === name.toLocaleLowerCase(),
      )
    ) {
      setError(
        "An active habit already has that name. Give this one a different name.",
      );
      return;
    }
    const existing = habits.find((habit) => habit.id === editingId);
    const tomorrow = shiftHabitDate(today, 1);
    const daysChanged =
      existing &&
      [...habitPlan(existing, tomorrow)].sort().join() !==
        [...draft.days].sort().join();
    const next: Habit = {
      id: existing?.id ?? crypto.randomUUID(),
      name,
      description: draft.description.trim(),
      color: draft.color,
      priority: draft.priority,
      startDate: existing?.startDate ?? draft.startDate,
      createdAt: existing?.createdAt ?? now,
      archived: false,
      plans: existing
        ? daysChanged
          ? changeHabitPlan(existing, tomorrow, draft.days)
          : existing.plans
        : [{ from: draft.startDate, days: [...draft.days].sort() }],
    };
    onHabits(
      existing
        ? habits.map((habit) => (habit.id === next.id ? next : habit))
        : [...habits, next],
    );
    setScope(next.id);
    setArchived(false);
    setEditor(false);
    setEditingId(null);
    setStatus(
      existing
        ? daysChanged
          ? "Habit updated. New scheduled days begin tomorrow; earlier history is preserved."
          : "Habit updated."
        : `${name} added. Your first check-in is ready.`,
    );
  };
  const write = (habit: Habit, nextStatus: HabitStatus, note?: string) => {
    if (!habitDue(habit, date) || date > today) return;
    setScope(habit.id);
    onLogs(setHabitLog(logs, habit.id, date, nextStatus, note));
    if (note === undefined)
      setStatus(
        nextStatus === "done"
          ? `${habit.name} completed for ${habitDayLabel(date)}.`
          : nextStatus === "skipped"
            ? `${habit.name} skipped. This day is neutral in your streak and completion rate.`
            : `${habit.name} check-in undone.`,
      );
  };
  const toggleArchive = (habit: Habit) => {
    onHabits(
      habits.map((item) =>
        item.id === habit.id ? archiveHabit(item, today) : item,
      ),
    );
    setStatus(
      habit.archived
        ? `${habit.name} restored. Tracking resumes today.`
        : `${habit.name} archived. History is kept; scheduled days pause from tomorrow.`,
    );
    if (editingId === habit.id) setEditor(false);
  };
  const deleteHabit = (habit: Habit) => {
    onHabits(habits.filter((item) => item.id !== habit.id));
    onLogs(logs.filter((log) => log.habitId !== habit.id));
    if (scope === habit.id) setScope("");
    setDeletingId(null);
    setStatus(`${habit.name} and its check-ins were deleted.`);
  };
  const download = () => {
    const url = URL.createObjectURL(
      new Blob([habitCsv(habits, logs)], { type: "text/csv;charset=utf-8" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = `tensiondrop-habits-${today}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };
  return (
    <div className="tracker-page habits-page">
      <header className="tracker-heading">
        <div>
          <span className="eyebrow">
            <ListChecks size={14} /> YOUR HABIT JOURNAL
          </span>
          <h1>Small things. A lasting rhythm.</h1>
          <p>
            A little intention, a little repetition. Make room for what matters
            to you.
          </p>
        </div>
        <div className="habit-header-actions">
          <button
            className="button secondary"
            disabled={!logs.length}
            onClick={download}
          >
            <ArrowDownToLine size={15} /> Export CSV
          </button>
          <button className="button primary" onClick={() => openEditor()}>
            <Plus size={15} /> New habit
          </button>
        </div>
      </header>
      {editor && (
        <section
          className="habit-inline-editor"
          ref={editorPanel}
          aria-labelledby="habit-editor-title"
        >
          <div className="section-heading">
            <h2 id="habit-editor-title">
              {editingId ? "Make it work for you." : "One small beginning."}
            </h2>
            <button
              className="icon-button"
              aria-label="Close habit editor"
              onClick={() => setEditor(false)}
            >
              <X size={18} />
            </button>
          </div>
          <form onSubmit={saveHabit}>
            <div className="habit-editor-grid">
              <label className="habit-name-field">
                Habit name
                <input
                  ref={nameInput}
                  value={draft.name}
                  maxLength={80}
                  required
                  placeholder="Read a few pages"
                  onChange={(event) =>
                    setDraft({ ...draft, name: event.target.value })
                  }
                />
              </label>
              <label>
                Start date
                <input
                  type="date"
                  value={draft.startDate}
                  min="2000-01-01"
                  max={today}
                  disabled={Boolean(editingId)}
                  required
                  onChange={(event) =>
                    setDraft({ ...draft, startDate: event.target.value })
                  }
                />
              </label>
              <label className="habit-description-field">
                A little context <span>(optional)</span>
                <input
                  value={draft.description}
                  maxLength={240}
                  placeholder="After my morning tea, before opening my laptop."
                  onChange={(event) =>
                    setDraft({ ...draft, description: event.target.value })
                  }
                />
              </label>
            </div>
            <fieldset className="habit-day-picker">
              <legend>Which days?</legend>
              <div role="group" aria-label="Habit scheduled days">
                {habitDays.map((label, i) => (
                  <button
                    type="button"
                    key={label}
                    aria-pressed={draft.days.includes(i)}
                    onClick={() =>
                      setDraft({
                        ...draft,
                        days: draft.days.includes(i)
                          ? draft.days.filter((day) => day !== i)
                          : [...draft.days, i],
                      })
                    }
                  >
                    {label}
                  </button>
                ))}
              </div>
              {editingId && (
                <p>
                  Schedule changes begin tomorrow. Your earlier check-ins stay
                  intact.
                </p>
              )}
            </fieldset>
            <div className="habit-editor-options">
              <fieldset className="habit-color-picker">
                <legend>A colour for your habit</legend>
                <div>
                  {Object.entries(habitColors).map(([name, color]) => (
                    <button
                      type="button"
                      key={name}
                      className="habit-color-swatch"
                      style={{ "--habit-color": color } as CSSProperties}
                      aria-label={`${name} colour`}
                      aria-pressed={draft.color === name}
                      onClick={() =>
                        setDraft({ ...draft, color: name as HabitColor })
                      }
                    >
                      {draft.color === name && <Check size={14} />}
                    </button>
                  ))}
                </div>
              </fieldset>
              <label className="habit-priority-control">
                <input
                  type="checkbox"
                  checked={draft.priority}
                  onChange={(event) =>
                    setDraft({ ...draft, priority: event.target.checked })
                  }
                />
                <span>
                  Make this a priority
                  <small>
                    Keep this non-negotiable at the top of your list.
                  </small>
                </span>
              </label>
            </div>
            <p className="form-error" role="alert">
              {error}
            </p>
            <div className="habit-editor-footer">
              <span>
                Saved on this device. One check-in per habit, per day.
              </span>
              <button className="button primary" type="submit">
                <Check size={15} />{" "}
                {editingId ? "Save changes" : "Create habit"}
              </button>
            </div>
          </form>
        </section>
      )}
      <p className="habit-stats-context" aria-live="polite">
        Progress for{" "}
        <strong>
          {selectedHabit?.name ??
            (scope === "all" ? "All habits" : "your chosen habit")}
        </strong>
      </p>
      <section
        className="habit-stats"
        aria-label={`Habit statistics for ${selectedHabit?.name ?? "all habits"}`}
      >
        <div>
          <strong>{total}</strong>
          <span>Completed check-ins</span>
        </div>
        <div>
          <strong>
            {due30 ? `${Math.round((100 * done30) / due30)}%` : "—"}
          </strong>
          <span>30-day consistency</span>
        </div>
        <div>
          <strong>
            {scope === "all" ? best : current}
            <small> days</small>
          </strong>
          <span>
            {scope === "all" ? "Best habit streak" : "Current streak"}
          </span>
        </div>
        <div>
          <strong>
            {scope === "all"
              ? habits.filter((habit) => !habit.archived).length
              : best}
          </strong>
          <span>
            {scope === "all"
              ? "Active habits"
              : "Longest streak · scheduled days"}
          </span>
        </div>
      </section>
      <div className="habit-checkin-heading">
        <div>
          <span className="eyebrow">ONE DAY AT A TIME</span>
          <h2>
            {date === today
              ? "Your habits, today."
              : "A look back at your day."}
          </h2>
        </div>
        <div className="habit-date-nav">
          <button
            className="icon-button"
            aria-label="Previous habit day"
            disabled={date <= "2000-01-01"}
            onClick={() => selectDate(shiftHabitDate(date, -1))}
          >
            <ChevronLeft size={17} />
          </button>
          <input
            ref={dateInput}
            aria-label="Check-in date"
            type="date"
            value={date}
            min="2000-01-01"
            max={today}
            onChange={(event) => selectDate(event.target.value)}
          />
          <button
            className="icon-button"
            aria-label="Next habit day"
            disabled={date >= today}
            onClick={() => selectDate(shiftHabitDate(date, 1))}
          >
            <ChevronRight size={17} />
          </button>
          {date !== today && (
            <button className="text-button" onClick={() => selectDate(today)}>
              Today
            </button>
          )}
        </div>
      </div>
      <div className="habit-list-toolbar">
        <div role="group" aria-label="Habit list">
          <button aria-pressed={!archived} onClick={() => setArchived(false)}>
            Active{" "}
            <span>{habits.filter((habit) => !habit.archived).length}</span>
          </button>
          <button aria-pressed={archived} onClick={() => setArchived(true)}>
            <Archive size={13} /> Archived{" "}
            <span>{habits.filter((habit) => habit.archived).length}</span>
          </button>
        </div>
        <span>
          {day.done} / {day.due} completed
          {day.skipped ? ` · ${day.skipped} skipped` : ""}
        </span>
      </div>
      {visible.length ? (
        <div className="habit-list" aria-label="Habit check-ins">
          {visible.map((habit) => {
            const entry = index.get(habitLogKey(habit.id, date)),
              due = habitDue(habit, date),
              done = entry?.status === "done";
            const plan = habit.archived
              ? (habit.plans.findLast((item) => item.days.length)?.days ?? [])
              : habitPlan(habit, shiftHabitDate(today, 1));
            return (
              <article
                key={habit.id}
                data-habit-id={habit.id}
                className={`habit-row${done ? " is-done" : ""}${scope === habit.id ? " is-selected" : ""}`}
                style={
                  { "--habit-color": habitColors[habit.color] } as CSSProperties
                }
              >
                <button
                  className="habit-check"
                  role="checkbox"
                  aria-checked={done}
                  disabled={!due}
                  aria-label={`${habit.name} for ${habitDayLabel(date)}`}
                  title={
                    !due
                      ? "Not scheduled on this day"
                      : done
                        ? "Undo this check-in"
                        : "Mark complete"
                  }
                  onClick={() => write(habit, done ? "pending" : "done")}
                >
                  {done ? (
                    <Check size={19} />
                  ) : !due || entry?.status === "skipped" ? (
                    <Minus size={18} />
                  ) : (
                    <span />
                  )}
                </button>
                <div className="habit-row-body">
                  <div className="habit-row-title">
                    <h3>
                      <button
                        onClick={() => setScope(habit.id)}
                        aria-pressed={scope === habit.id}
                        aria-label={`View stats for ${habit.name}`}
                      >
                        {habit.name}
                      </button>
                    </h3>
                    {habit.priority && (
                      <span className="habit-priority-tag">Non-negotiable</span>
                    )}
                  </div>
                  {habit.description && <p>{habit.description}</p>}
                  <div className="habit-row-meta">
                    <span>{habitScheduleLabel(plan)}</span>
                    <span>
                      {due
                        ? entry?.status === "skipped"
                          ? "Skipped for this day"
                          : done
                            ? "Done for this day"
                            : "Ready for a check-in"
                        : date < habit.startDate
                          ? "Before this habit began"
                          : "Day off"}
                    </span>
                  </div>
                  {due && (
                    <details className="habit-note" key={`${habit.id}-${date}`}>
                      <summary>
                        {entry?.note ? "Your note" : "Add a note"}
                      </summary>
                      <label>
                        <span className="sr-only">
                          Note for {habit.name} on {date}
                        </span>
                        <textarea
                          maxLength={500}
                          rows={2}
                          value={entry?.note ?? ""}
                          placeholder="What helped? What got in the way?"
                          onChange={(event) =>
                            write(
                              habit,
                              entry?.status ?? "pending",
                              event.target.value,
                            )
                          }
                        />
                      </label>
                    </details>
                  )}
                </div>
                <div className="habit-row-actions">
                  <span
                    className="habit-streak"
                    title="Consecutive scheduled days. Days off and skips are neutral."
                  >
                    {stats.get(habit.id)?.current ?? 0} in a row
                  </span>
                  {due && (
                    <button
                      className="habit-skip"
                      aria-label={`Skip ${habit.name} for ${date}`}
                      aria-pressed={entry?.status === "skipped"}
                      onClick={() =>
                        write(
                          habit,
                          entry?.status === "skipped" ? "pending" : "skipped",
                        )
                      }
                    >
                      {entry?.status === "skipped" ? "Skipped" : "Skip day"}
                    </button>
                  )}
                  <details className="habit-menu">
                    <summary aria-label={`Manage ${habit.name}`}>
                      <MoreHorizontal size={18} />
                    </summary>
                    <div>
                      {!habit.archived && (
                        <button
                          onClick={(event) => {
                            event.currentTarget
                              .closest("details")
                              ?.removeAttribute("open");
                            openEditor(habit);
                          }}
                        >
                          <Pencil size={13} /> Edit habit
                        </button>
                      )}
                      <button
                        aria-label={`${habit.archived ? "Restore" : "Archive"} ${habit.name}`}
                        onClick={(event) => {
                          event.currentTarget
                            .closest("details")
                            ?.removeAttribute("open");
                          toggleArchive(habit);
                        }}
                      >
                        {habit.archived ? (
                          <RotateCcw size={13} />
                        ) : (
                          <Archive size={13} />
                        )}
                        {habit.archived ? "Restore habit" : "Archive habit"}
                      </button>
                      {habit.archived && (
                        <button
                          aria-label={`Delete ${habit.name}`}
                          onClick={(event) => {
                            event.currentTarget
                              .closest("details")
                              ?.removeAttribute("open");
                            setDeletingId(habit.id);
                          }}
                        >
                          <Trash2 size={13} /> Delete permanently
                        </button>
                      )}
                    </div>
                  </details>
                </div>
                <HabitHeatmap
                  habits={[habit]}
                  label={habit.name}
                  combined={false}
                  index={index}
                  year={year}
                  today={today}
                  selected={date}
                  onSelect={selectDate}
                  compact
                />
                {deletingId === habit.id && (
                  <div
                    className="habit-delete-confirm"
                    role="group"
                    aria-label={`Confirm deletion of ${habit.name}`}
                  >
                    <p>
                      Delete this habit and all its check-ins? This cannot be
                      undone.
                    </p>
                    <button
                      className="button secondary"
                      onClick={() => setDeletingId(null)}
                    >
                      Keep habit
                    </button>
                    <button
                      className="button secondary"
                      onClick={() => deleteHabit(habit)}
                    >
                      Delete habit and history
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      ) : (
        <div className="habit-empty">
          <Sprout size={36} strokeWidth={1} />
          <div>
            <h3>
              {archived
                ? "Your history has a home here."
                : "Start small. Keep showing up."}
            </h3>
            <p>
              {archived
                ? "Archived habits keep their check-ins and can be restored whenever you like."
                : "Choose one simple action. Give it a place in your day."}
            </p>
            {!archived && (
              <div className="habit-starter-actions">
                {["Read a little", "Drink water", "Step outside"].map(
                  (name) => (
                    <button
                      className="button secondary"
                      key={name}
                      onClick={() => openEditor(undefined, name)}
                    >
                      <Plus size={13} /> {name}
                    </button>
                  ),
                )}
              </div>
            )}
          </div>
        </div>
      )}
      <p className="habit-status" role="status">
        {status}
      </p>
      <section
        className="habit-history"
        aria-labelledby="habit-history-title"
        style={
          {
            "--habit-heat-color": selectedHabit
              ? habitColors[selectedHabit.color]
              : habitColors.sage,
          } as CSSProperties
        }
      >
        <div className="habit-history-heading">
          <div>
            <span className="eyebrow">A YEAR OF SMALL BEGINNINGS</span>
            <h2 id="habit-history-title">
              {selectedHabit?.name ??
                (scope === "all" ? "All habits" : "Your habit, over time.")}
            </h2>
            <p>
              {selectedHabit
                ? "Yearly breakdown and weekday trends. Each habit’s calendar sits on its card above."
                : scope === "all"
                  ? "A combined view of check-ins across your habits."
                  : "Create a habit to start building your calendar."}
            </p>
          </div>
          <div className="habit-history-controls">
            <label>
              Progress for
              <select
                aria-label="Habit progress"
                value={scope}
                disabled={!habits.length}
                onChange={(event) => setScope(event.target.value)}
              >
                {habits.length ? (
                  <option value="all">All habits</option>
                ) : (
                  <option value="">Create a habit first</option>
                )}
                {habits.map((habit) => (
                  <option key={habit.id} value={habit.id}>
                    {habit.name}
                    {habit.archived ? " (archived)" : ""}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Year
              <select
                aria-label="Heatmap year"
                value={year}
                onChange={(event) => {
                  const next = Number(event.target.value);
                  setYear(next);
                  const end = `${next}-12-31`;
                  setDate(end < today ? end : today);
                }}
              >
                {years.map((value) => (
                  <option key={value} value={value}>
                    {value}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
        {scoped.length ? (
          <>
            <HabitHeatmap
              habits={scoped}
              label={selectedHabit?.name ?? "All habits"}
              combined={scope === "all"}
              index={index}
              year={year}
              today={today}
              selected={date}
              onSelect={selectDate}
              hideGrid={scope !== "all"}
            />
            <div className="habit-selected-day">
              <div>
                <strong>{habitDayLabel(date)}</strong>
                <span>
                  {selectedDay.done} completed ·{" "}
                  {Math.max(0, selectedDay.due - selectedDay.done)} remaining
                  {selectedDay.skipped
                    ? ` · ${selectedDay.skipped} skipped`
                    : ""}
                  {!selectedDay.scheduled ? " · No habits scheduled" : ""}
                </span>
              </div>
              <button
                className="text-button"
                onClick={() => {
                  dateInput.current?.scrollIntoView({ block: "center" });
                  dateInput.current?.focus();
                }}
              >
                Review this day <ArrowRight size={14} />
              </button>
            </div>
            <p className="habit-stat-explanation">
              Streaks count consecutive scheduled days. Days off and skips are
              neutral. Consistency uses the last 30 days; an unfinished today
              stays pending until the day ends.
            </p>
          </>
        ) : (
          <div className="habit-heatmap-empty">
            <Sprout size={25} strokeWidth={1} />
            <p>Your selected habit’s heatmap will appear here.</p>
            <button className="text-button" onClick={() => openEditor()}>
              Create a habit <ArrowRight size={14} />
            </button>
          </div>
        )}
      </section>
      <footer className="habit-footer">
        <span>
          Your habits and check-ins stay on this device. Include them in your
          personal data export for a backup.
        </span>
        <button className="text-button" onClick={onReminders}>
          Want a gentle nudge? Set a reminder <ArrowRight size={14} />
        </button>
      </footer>
    </div>
  );
}

// Clean daily habit checklist with per-habit 7-day history dots.
import { ArrowUpRight, Check, Circle, Minus } from "lucide-react";
import { useMemo, type CSSProperties } from "react";
import {
  habitColors,
  habitDayLabel,
  habitDaySummary,
  habitDue,
  habitLogIndex,
  habitLogKey,
  shiftHabitDate,
  type Habit,
  type HabitLog,
} from "../lib/habits";

export default function HabitOverview({
  habits,
  logs,
  today,
  onToggle,
  onOpen,
}: {
  habits: Habit[];
  logs: HabitLog[];
  today: string;
  onToggle: (id: string, date: string) => void;
  onOpen: () => void;
}) {
  const due = useMemo(
    () =>
      habits
        .filter((habit) => !habit.archived && habitDue(habit, today))
        .sort((a, b) => Number(b.priority) - Number(a.priority)),
    [habits, today],
  );
  const index = useMemo(() => habitLogIndex(logs), [logs]);
  const days = useMemo(
    () => Array.from({ length: 7 }, (_, i) => shiftHabitDate(today, i - 6)),
    [today],
  );
  const summary = habitDaySummary(due, index, today);

  return (
    <section className="td-card td-habits" aria-labelledby="today-habits-title">
      <div className="td-card-head">
        <div>
          <h2 id="today-habits-title">Habits</h2>
          {due.length > 0 && (
            <span className="td-card-meta">
              {summary.done}/{summary.due} done
              {summary.skipped ? ` · ${summary.skipped} skipped` : ""}
            </span>
          )}
        </div>
        <button className="td-link" onClick={onOpen}>
          All habits <ArrowUpRight size={14} />
        </button>
      </div>

      {due.length ? (
        <>
          <div
            className="td-progress"
            role="progressbar"
            aria-label="Today's habit completion"
            aria-valuemin={0}
            aria-valuemax={Math.max(1, summary.due)}
            aria-valuenow={summary.done}
            aria-valuetext={`${summary.done} completed, ${summary.skipped} skipped, ${summary.due} due`}
          >
            <i
              style={{
                transform: `scaleX(${summary.due ? summary.done / summary.due : 0})`,
              }}
            />
          </div>

          <div className="td-habit-list">
            {due.slice(0, 5).map((habit) => {
              const entry = index.get(habitLogKey(habit.id, today));
              const week = days.map((date) => {
                const status = index.get(habitLogKey(habit.id, date))?.status;
                return {
                  date,
                  state: !habitDue(habit, date)
                    ? "off"
                    : status === "done"
                      ? "done"
                      : status === "skipped"
                        ? "skipped"
                        : date === today
                          ? "pending"
                          : "missed",
                };
              });
              return (
                <div
                  key={habit.id}
                  className="td-habit-row"
                  style={
                    {
                      "--habit-color": habitColors[habit.color],
                    } as CSSProperties
                  }
                >
                  <button
                    className={`td-habit-toggle${entry?.status === "done" ? " is-done" : ""}`}
                    role="checkbox"
                    aria-checked={entry?.status === "done"}
                    onClick={() => onToggle(habit.id, today)}
                    aria-label={`${habit.name}, today${entry?.status === "skipped" ? ", skipped" : ""}`}
                  >
                    <span className="td-habit-check">
                      {entry?.status === "done" ? (
                        <Check size={12} strokeWidth={2.6} />
                      ) : entry?.status === "skipped" ? (
                        <Minus size={12} strokeWidth={2.4} />
                      ) : (
                        <Circle size={13} strokeWidth={1.6} />
                      )}
                    </span>
                    <span className="td-habit-name">
                      {habit.name}
                      {habit.priority && <small>Priority</small>}
                      {entry?.status === "skipped" && <small>Skipped</small>}
                    </span>
                  </button>
                  <div
                    className="td-habit-week"
                    role="img"
                    aria-label={`${habit.name}, last seven days: ${week.map((day) => `${habitDayLabel(day.date)}, ${day.state}`).join("; ")}`}
                  >
                    {week.map((day) => (
                      <span
                        key={day.date}
                        data-state={day.state}
                        className={day.date === today ? "is-today" : ""}
                        title={`${habitDayLabel(day.date)} · ${day.state}`}
                      />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
          {due.length > 5 && (
            <button className="td-link td-habit-more" onClick={onOpen}>
              View {due.length - 5} more
            </button>
          )}
        </>
      ) : (
        <div className="td-empty">
          <p>
            {habits.some((habit) => !habit.archived)
              ? "Nothing scheduled for today."
              : "Track daily habits and see your consistency over time."}
          </p>
          <button className="button secondary" onClick={onOpen}>
            {habits.length ? "Manage habits" : "New habit"}
          </button>
        </div>
      )}
    </section>
  );
}

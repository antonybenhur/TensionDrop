// Each seven-day history belongs to its own habit.
import {
  ArrowRight,
  Check,
  Circle,
  ListChecks,
  Minus,
  Sprout,
} from "lucide-react";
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
    <section className="today-habits" aria-labelledby="today-habits-title">
      <div className="section-heading">
        <span className="eyebrow">
          <ListChecks size={14} /> LITTLE THINGS, DONE OFTEN
        </span>
        <button className="text-button" onClick={onOpen}>
          Habits & heatmaps <ArrowRight size={14} />
        </button>
      </div>
      <div className="today-habit-title">
        <h2 id="today-habits-title">Your habits, today.</h2>
        {due.length > 0 && (
          <span>
            {summary.done} / {summary.due} done
            {summary.skipped ? ` · ${summary.skipped} skipped` : ""}
          </span>
        )}
      </div>
      {due.length ? (
        <>
          <div
            className="overview-habit-progress"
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
          <div className="overview-habit-list-heading">
            <span>A little consistency</span>
            <span>Past 7 days</span>
          </div>
          <div className="today-habit-checklist">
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
                  className="overview-habit-row"
                  style={
                    {
                      "--habit-color": habitColors[habit.color],
                    } as CSSProperties
                  }
                >
                  <button
                    className={entry?.status === "done" ? "is-done" : ""}
                    role="checkbox"
                    aria-checked={entry?.status === "done"}
                    onClick={() => onToggle(habit.id, today)}
                    aria-label={`${habit.name}, today${entry?.status === "skipped" ? ", skipped" : ""}`}
                  >
                    <span className="overview-habit-check">
                      {entry?.status === "done" ? (
                        <Check size={14} />
                      ) : entry?.status === "skipped" ? (
                        <Minus size={14} />
                      ) : (
                        <Circle size={13} />
                      )}
                    </span>
                    <span className="overview-habit-name">
                      {habit.name}
                      {habit.priority && <small>Priority</small>}
                      {entry?.status === "skipped" && (
                        <small>Skipped for today</small>
                      )}
                    </span>
                  </button>
                  <div
                    className="overview-habit-week"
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
          <div className="overview-habit-footer">
            <span>
              <i /> Completed
            </span>
            <span>Days off and skips stay neutral</span>
            {due.length > 5 && (
              <button className="text-button" onClick={onOpen}>
                View {due.length - 5} more <ArrowRight size={13} />
              </button>
            )}
          </div>
        </>
      ) : (
        <div className="overview-habit-empty">
          <Sprout size={27} strokeWidth={1.1} />
          <div>
            <h3>
              {habits.some((habit) => !habit.archived)
                ? "A little room to rest."
                : "Start with one small thing."}
            </h3>
            <p>
              {habits.some((habit) => !habit.archived)
                ? "No habits are scheduled for today. Your progress is waiting in your journal."
                : "Choose something that matters to you. We’ll keep a quiet record of the days you show up."}
            </p>
            <button className="text-button" onClick={onOpen}>
              {habits.length
                ? "Open your habit journal"
                : "Create your first habit"}{" "}
              <ArrowRight size={14} />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

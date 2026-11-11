import { useEffect, useMemo, useRef } from "react";
import {
  habitDate,
  habitDateRange,
  habitDayLabel,
  habitDaySummary,
  shiftHabitDate,
  type Habit,
  type HabitLog,
} from "../lib/habits";

export default function HabitHeatmap({
  habits,
  label,
  combined,
  index,
  year,
  today,
  selected,
  onSelect,
}: {
  habits: Habit[];
  label: string;
  combined: boolean;
  index: Map<string, HabitLog>;
  year: number;
  today: string;
  selected: string;
  onSelect: (date: string) => void;
}) {
  const first = `${year}-01-01`,
    last = `${year}-12-31`;
  const dates = useMemo(() => {
    const start = shiftHabitDate(first, -habitDate(first).getDay());
    const end = shiftHabitDate(last, 6 - habitDate(last).getDay());
    return habitDateRange(start, end).map((date) => ({
      date,
      ...habitDaySummary(habits, index, date),
    }));
  }, [habits, index, first, last]);
  const weeks = dates.length / 7;
  const focusDate =
    selected >= first && selected <= last
      ? selected
      : today < last
        ? today
        : last;
  const scrollRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const scroll = scrollRef.current;
    if (!scroll) return;
    const revealSelectedDay = () => {
      if (scroll.scrollWidth <= scroll.clientWidth) return;
      const cell = scroll.querySelector<HTMLButtonElement>(
        `[data-date="${focusDate}"]`,
      );
      if (!cell) return;
      const bounds = scroll.getBoundingClientRect();
      const day = cell.getBoundingClientRect();
      if (day.left < bounds.left || day.right > bounds.right) {
        scroll.scrollLeft +=
          day.left - bounds.left - scroll.clientWidth / 2 + day.width / 2;
      }
    };
    const observer = new ResizeObserver(revealSelectedDay);
    observer.observe(scroll);
    revealSelectedDay();
    return () => observer.disconnect();
  }, [focusDate]);
  return (
    <>
      <div
        className="habit-heatmap-scroll"
        ref={scrollRef}
        tabIndex={0}
        aria-label="Habit calendar. Scroll horizontally on smaller screens."
      >
        <div
          className="habit-heatmap-months"
          style={{ gridTemplateColumns: `repeat(${weeks}, minmax(10px, 1fr))` }}
          aria-hidden="true"
        >
          {Array.from({ length: weeks }, (_, week) => {
            const date = dates[week * 7].date;
            const stamp = dates
              .slice(week * 7, week * 7 + 7)
              .find(
                (day) =>
                  day.date.startsWith(String(year)) && day.date.endsWith("-01"),
              );
            return (
              <span key={date}>
                {stamp
                  ? habitDate(stamp.date).toLocaleDateString(undefined, {
                      month: "short",
                    })
                  : ""}
              </span>
            );
          })}
        </div>
        <div className="habit-heatmap-body">
          <div className="habit-heatmap-weekdays" aria-hidden="true">
            <span>Sun</span>
            <span />
            <span>Tue</span>
            <span />
            <span>Thu</span>
            <span />
            <span>Sat</span>
          </div>
          <div
            className="habit-heatmap-grid"
            role="group"
            aria-label={`${label} activity in ${year}`}
            style={{
              gridTemplateColumns: `repeat(${weeks}, minmax(10px, 1fr))`,
            }}
          >
            {dates.map((day) => {
              const disabled =
                day.date < first || day.date > last || day.date > today;
              const label = `${habitDayLabel(day.date)}: ${day.done} of ${day.due} due habits completed${day.skipped ? `, ${day.skipped} skipped` : ""}${!day.scheduled ? ", no habits scheduled" : ""}`;
              const level = day.done ? Math.ceil((4 * day.done) / day.due) : 0;
              return (
                <button
                  key={day.date}
                  className={`habit-heatmap-day${!day.scheduled ? " no-schedule" : ""}${day.skipped && !day.due ? " is-skipped" : ""}`}
                  data-date={day.date}
                  data-level={level}
                  disabled={disabled}
                  tabIndex={!disabled && day.date === focusDate ? 0 : -1}
                  aria-label={label}
                  title={label}
                  aria-pressed={day.date === selected}
                  onClick={() => onSelect(day.date)}
                  onKeyDown={(event) => {
                    const delta = {
                      ArrowRight: 7,
                      ArrowLeft: -7,
                      ArrowDown: 1,
                      ArrowUp: -1,
                    }[event.key];
                    let next =
                      delta !== undefined
                        ? shiftHabitDate(day.date, delta)
                        : event.key === "Home"
                          ? first
                          : event.key === "End"
                            ? today < last
                              ? today
                              : last
                            : "";
                    if (!next) return;
                    event.preventDefault();
                    next =
                      next < first
                        ? first
                        : next > last
                          ? last
                          : next > today
                            ? today
                            : next;
                    onSelect(next);
                    event.currentTarget.parentElement
                      ?.querySelector<HTMLButtonElement>(
                        `[data-date="${next}"]`,
                      )
                      ?.focus();
                  }}
                />
              );
            })}
          </div>
        </div>
      </div>
      <div className="habit-heatmap-legend">
        <span>{combined ? "Less" : "Not completed"}</span>
        {(combined ? [0, 1, 2, 3, 4] : [0, 4]).map((level) => (
          <i key={level} data-level={level} />
        ))}
        <span>{combined ? "More" : "Completed"}</span>
        <span className="habit-legend-explanation">
          {combined
            ? "Share of due habits completed"
            : "Days off and skips stay neutral"}
        </span>
      </div>
      <p className="habit-heatmap-help">
        Select a day to review or correct its check-ins. Use arrow keys to
        explore the calendar.
      </p>
    </>
  );
}

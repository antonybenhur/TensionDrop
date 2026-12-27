import { useEffect, useMemo, useRef } from "react";
import { m as motion } from "motion/react";
import {
  habitDate,
  habitDateRange,
  habitDayLabel,
  habitDays,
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
  compact = false,
  hideGrid = false,
}: {
  habits: Habit[];
  label: string;
  combined: boolean;
  index: Map<string, HabitLog>;
  year: number;
  today: string;
  selected: string;
  onSelect: (date: string) => void;
  compact?: boolean;
  hideGrid?: boolean;
}) {
  const first = `${year}-01-01`;
  const last = `${year}-12-31`;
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

  const analytics = useMemo(() => {
    const weekday = Array.from({ length: 7 }, () => ({ done: 0, due: 0 }));
    const monthly = Array.from({ length: 12 }, () => ({ done: 0, due: 0 }));
    let totalDone = 0;
    let totalDue = 0;
    let totalSkipped = 0;
    let missed = 0;
    let streak = 0;
    let bestStreak = 0;

    for (const day of dates) {
      if (day.date < first || day.date > last || day.date > today) continue;
      const d = habitDate(day.date);
      const dow = d.getDay();
      const mon = d.getMonth();
      const isToday = day.date === today;

      totalSkipped += day.skipped;
      if (day.due > 0) {
        const countDue = isToday ? Math.min(day.done, day.due) : day.due;
        totalDone += day.done;
        totalDue += countDue;
        weekday[dow].done += day.done;
        weekday[dow].due += countDue;
        monthly[mon].done += day.done;
        monthly[mon].due += countDue;
        if (!isToday) {
          missed += Math.max(0, day.due - day.done);
        }
        if (day.done >= day.due) {
          streak++;
          if (streak > bestStreak) bestStreak = streak;
        } else if (!isToday) {
          streak = 0;
        }
      }
    }

    const rate = totalDue > 0 ? Math.round((totalDone / totalDue) * 100) : null;
    const weekdayRates = weekday.map((w, i) => ({
      label: habitDays[i],
      pct: w.due > 0 ? Math.round((w.done / w.due) * 100) : 0,
      due: w.due,
      done: w.done,
    }));
    const bestDay = weekdayRates
      .filter((w) => w.due > 0)
      .sort((a, b) => b.pct - a.pct || b.done - a.done)[0];
    const maxMonthDone = Math.max(1, ...monthly.map((m) => m.done));
    return {
      rate,
      totalDone,
      totalDue,
      totalSkipped,
      missed,
      bestStreak,
      bestDay,
      weekdayRates,
      monthly: monthly.map((m, i) => {
        const fullLabel = new Date(year, i, 1).toLocaleDateString(undefined, {
          month: "short",
        });
        return {
          label: fullLabel.slice(0, 1),
          fullLabel,
          done: m.done,
          due: m.due,
          pct: m.due > 0 ? Math.round((m.done / m.due) * 100) : 0,
        };
      }),
      maxMonthDone,
    };
  }, [dates, first, last, today, year]);

  if (compact) {
    return (
      <div className="habit-inline-heatmap">
        <div
          className="habit-inline-heatmap-scroll"
          ref={scrollRef}
          tabIndex={0}
          aria-label={`${label} calendar in ${year}. Scroll horizontally on smaller screens.`}
        >
          <div
            className="habit-inline-months"
            style={{
              gridTemplateColumns: `repeat(${weeks}, 11px)`,
            }}
            aria-hidden="true"
          >
            {Array.from({ length: weeks }, (_, week) => {
              const date = dates[week * 7].date;
              const stamp = dates
                .slice(week * 7, week * 7 + 7)
                .find(
                  (day) =>
                    day.date.startsWith(String(year)) &&
                    day.date.endsWith("-01"),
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
          <div
            className="habit-inline-grid"
            role="group"
            aria-label={`${label} activity in ${year}`}
            style={{
              gridTemplateColumns: `repeat(${weeks}, 11px)`,
            }}
          >
            {dates.map((day) => {
              const disabled =
                day.date < first || day.date > last || day.date > today;
              const dayText = `${habitDayLabel(day.date)}: ${day.done} of ${day.due} due${day.skipped ? ", skipped" : ""}${!day.scheduled ? ", day off" : ""}`;
              const level = day.done ? Math.ceil((4 * day.done) / day.due) : 0;
              return (
                <button
                  key={day.date}
                  className={`habit-heatmap-day${!day.scheduled ? " no-schedule" : ""}${day.skipped && !day.due ? " is-skipped" : ""}`}
                  data-date={day.date}
                  data-level={level}
                  disabled={disabled}
                  tabIndex={!disabled && day.date === focusDate ? 0 : -1}
                  aria-label={dayText}
                  title={dayText}
                  aria-pressed={day.date === selected}
                  onClick={() => onSelect(day.date)}
                />
              );
            })}
          </div>
        </div>
        {analytics.totalDue > 0 && (
          <div className="habit-inline-stats td-nums">
            <div>
              <strong>{analytics.rate !== null ? `${analytics.rate}%` : "—"}</strong>
              <span>{year} rate</span>
            </div>
            <div>
              <strong>
                {analytics.totalDone}/{analytics.totalDue}
              </strong>
              <span>completed</span>
            </div>
            <div>
              <strong>
                {analytics.bestStreak} {analytics.bestStreak === 1 ? "day" : "days"}
              </strong>
              <span>best streak</span>
            </div>
            {analytics.bestDay && (
              <div>
                <strong>{analytics.bestDay.label}</strong>
                <span>best day ({analytics.bestDay.pct}%)</span>
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  return (
    <>
      {!hideGrid && (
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
                  const dayText = `${habitDayLabel(day.date)}: ${day.done} of ${day.due} due habits completed${day.skipped ? `, ${day.skipped} skipped` : ""}${!day.scheduled ? ", no habits scheduled" : ""}`;
                  const level = day.done ? Math.ceil((4 * day.done) / day.due) : 0;
                  return (
                    <button
                      key={day.date}
                      className={`habit-heatmap-day${!day.scheduled ? " no-schedule" : ""}${day.skipped && !day.due ? " is-skipped" : ""}`}
                      data-date={day.date}
                      data-level={level}
                      disabled={disabled}
                      tabIndex={!disabled && day.date === focusDate ? 0 : -1}
                      aria-label={dayText}
                      title={dayText}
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
      )}

      {analytics.totalDue > 0 && (
        <div
          className="hm-insights"
          aria-label={`${label} ${year} statistics`}
        >
          <div className="hm-kpis">
            <div className="hm-kpi">
              <span>{year} completion</span>
              <strong className="td-nums">
                {analytics.rate !== null ? `${analytics.rate}%` : "—"}
              </strong>
              <small className="td-nums">
                {analytics.totalDone} of {analytics.totalDue} due
              </small>
            </div>
            <div className="hm-kpi">
              <span>Best weekday</span>
              <strong>{analytics.bestDay ? analytics.bestDay.label : "—"}</strong>
              <small className="td-nums">
                {analytics.bestDay ? `${analytics.bestDay.pct}% rate` : "No data yet"}
              </small>
            </div>
            <div className="hm-kpi">
              <span>Best streak ({year})</span>
              <strong className="td-nums">
                {analytics.bestStreak}{" "}
                {analytics.bestStreak === 1 ? "day" : "days"}
              </strong>
              <small>Consecutive scheduled</small>
            </div>
            <div className="hm-kpi">
              <span>Missed / skipped</span>
              <strong className="td-nums">
                {analytics.missed}
                <span className="hm-kpi-sub"> / {analytics.totalSkipped}</span>
              </strong>
              <small>Skips don’t break streaks</small>
            </div>
          </div>

          <div className="hm-charts">
            <div className="hm-chart-card">
              <div className="hm-chart-head">
                <strong>By weekday</strong>
                <span>Completion %</span>
              </div>
              <div
                className="hm-bars"
                role="img"
                aria-label="Completion rate by weekday"
              >
                {analytics.weekdayRates.map((d, i) => {
                  const isBest =
                    analytics.bestDay?.label === d.label && d.pct > 0;
                  return (
                    <div
                      key={d.label}
                      className={`hm-bar-col${isBest ? " is-best" : ""}`}
                      title={`${d.label}: ${d.done}/${d.due} (${d.pct}%)`}
                    >
                      <span className="hm-bar-val td-nums">
                        {d.due > 0 ? `${d.pct}` : ""}
                      </span>
                      <div className="hm-bar-track">
                        <motion.i
                          style={{
                            height: `${d.due > 0 ? Math.max(4, d.pct) : 0}%`,
                          }}
                          initial={{ scaleY: 0 }}
                          animate={{ scaleY: 1 }}
                          transition={{
                            duration: 0.45,
                            delay: i * 0.04,
                            ease: [0.23, 1, 0.32, 1],
                          }}
                        />
                      </div>
                      <span className="hm-bar-label">
                        {d.label.slice(0, 2)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="hm-chart-card">
              <div className="hm-chart-head">
                <strong>By month ({year})</strong>
                <span>Completed</span>
              </div>
              <div
                className="hm-bars is-monthly"
                role="img"
                aria-label={`Completed check-ins by month in ${year}`}
              >
                {analytics.monthly.map((m, i) => {
                  const h =
                    m.done > 0
                      ? Math.max(
                          6,
                          Math.round((m.done / analytics.maxMonthDone) * 100),
                        )
                      : 0;
                  return (
                    <div
                      key={m.fullLabel}
                      className={`hm-bar-col${m.done > 0 && m.done === analytics.maxMonthDone ? " is-best" : ""}`}
                      title={`${m.fullLabel}: ${m.done} completed (${m.pct}%)`}
                    >
                      <span className="hm-bar-val td-nums">
                        {m.done > 0 ? m.done : ""}
                      </span>
                      <div className="hm-bar-track">
                        <motion.i
                          style={{ height: `${h}%` }}
                          initial={{ scaleY: 0 }}
                          animate={{ scaleY: 1 }}
                          transition={{
                            duration: 0.45,
                            delay: i * 0.025,
                            ease: [0.23, 1, 0.32, 1],
                          }}
                        />
                      </div>
                      <span className="hm-bar-label">{m.label}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

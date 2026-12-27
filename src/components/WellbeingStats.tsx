import { useMemo } from "react";
import { m as motion } from "motion/react";
import { localDate, type Entry } from "../lib/store";

const shortMood = ["Very tense", "A little tense", "Neutral", "Good", "Calm"];

function formatShortDate(iso: string) {
  const d = new Date(`${iso}T12:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

function dayDiff(a: string, b: string) {
  const da = new Date(`${a}T12:00:00`).getTime();
  const db = new Date(`${b}T12:00:00`).getTime();
  return Math.round((da - db) / 86400000);
}

export default function WellbeingStats({
  entries,
  moodLabels,
  essentialsCount,
  essentialsDone,
  showEssentials,
  now,
}: {
  entries: Entry[];
  moodLabels: readonly string[];
  essentialsCount: number;
  essentialsDone: number;
  showEssentials: boolean;
  now: number;
}) {
  const today = localDate(new Date(now));

  const stats = useMemo(() => {
    const moodEntries = entries
      .filter((e): e is Entry & { mood: number } => typeof e.mood === "number")
      .sort((a, b) => a.date.localeCompare(b.date));

    const total = moodEntries.length;
    const avg = total
      ? moodEntries.reduce((sum, e) => sum + e.mood, 0) / total
      : null;

    const last14 = moodEntries.filter(
      (e) => dayDiff(today, e.date) >= 0 && dayDiff(today, e.date) < 14,
    );
    const avg14 = last14.length
      ? last14.reduce((sum, e) => sum + e.mood, 0) / last14.length
      : null;

    // Consecutive check-in streak ending today or yesterday
    const dateSet = new Set(moodEntries.map((e) => e.date));
    let streak = 0;
    const cursor = new Date(`${today}T12:00:00`);
    if (!dateSet.has(today)) {
      cursor.setDate(cursor.getDate() - 1);
    }
    while (dateSet.has(localDate(cursor))) {
      streak++;
      cursor.setDate(cursor.getDate() - 1);
    }

    // Distribution across mood 1..5
    const counts = [0, 0, 0, 0, 0];
    for (const e of moodEntries) {
      if (e.mood >= 1 && e.mood <= 5) counts[e.mood - 1]++;
    }
    const maxCount = Math.max(1, ...counts);
    const topIndex = total ? counts.indexOf(Math.max(...counts)) : -1;

    // Trend chart geometry (last 14 logged entries)
    const slice = moodEntries.slice(-14);
    const w = 420;
    const h = 128;
    const padX = 28;
    const padY = 18;
    const points = slice.map((e, i) => ({
      date: e.date,
      mood: e.mood,
      x:
        slice.length === 1
          ? w / 2
          : padX + (i / (slice.length - 1)) * (w - padX * 2),
      y: padY + ((5 - e.mood) / 4) * (h - padY * 2),
    }));
    const linePath = points
      .map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`)
      .join(" ");
    const areaPath =
      points.length > 1
        ? `${linePath} L${points[points.length - 1].x.toFixed(1)},${h - padY} L${points[0].x.toFixed(1)},${h - padY} Z`
        : "";

    return {
      total,
      avg,
      avg14,
      last14Count: last14.length,
      streak,
      counts,
      maxCount,
      topIndex,
      points,
      linePath,
      areaPath,
      w,
      h,
      padX,
      padY,
      recent: moodEntries.slice(-6).reverse(),
    };
  }, [entries, today]);

  const essentialsPct =
    essentialsCount > 0
      ? Math.round((essentialsDone / essentialsCount) * 100)
      : null;

  return (
    <section className="wb-stats" aria-label="Wellbeing statistics">
      <div className="hm-kpis">
        <div className="hm-kpi">
          <span>Check-ins logged</span>
          <strong className="td-nums">{stats.total}</strong>
          <small className="td-nums">{stats.last14Count} in last 14 days</small>
        </div>
        <div className="hm-kpi">
          <span>Average mood</span>
          <strong className="td-nums">
            {stats.avg !== null ? `${stats.avg.toFixed(1)} / 5` : "—"}
          </strong>
          <small>
            {stats.avg !== null
              ? moodLabels[Math.round(stats.avg) - 1]
              : "Log a check-in to begin"}
          </small>
        </div>
        <div className="hm-kpi">
          <span>Check-in streak</span>
          <strong className="td-nums">
            {stats.streak} {stats.streak === 1 ? "day" : "days"}
          </strong>
          <small>Consecutive days logged</small>
        </div>
        <div className="hm-kpi">
          <span>{showEssentials ? "Essentials today" : "14-day average"}</span>
          <strong className="td-nums">
            {showEssentials
              ? essentialsCount > 0
                ? `${essentialsDone} / ${essentialsCount}`
                : "—"
              : stats.avg14 !== null
                ? `${stats.avg14.toFixed(1)} / 5`
                : "—"}
          </strong>
          <small>
            {showEssentials
              ? essentialsPct !== null
                ? `${essentialsPct}% complete`
                : "Add items above"
              : "Recent mood pace"}
          </small>
        </div>
      </div>

      {stats.total > 0 ? (
        <>
          <div className="hm-charts">
            <div className="hm-chart-card">
              <div className="hm-chart-head">
                <strong>Mood trend</strong>
                <span className="td-nums">
                  Last {stats.points.length}{" "}
                  {stats.points.length === 1 ? "entry" : "entries"}
                </span>
              </div>
              <svg
                className="wb-trend-svg"
                viewBox={`0 0 ${stats.w} ${stats.h}`}
                role="img"
                aria-label={`Mood trend across ${stats.points.length} check-ins`}
              >
                <defs>
                  <linearGradient id="wbMoodFill" x1="0" y1="0" x2="0" y2="1">
                    <stop
                      offset="0%"
                      stopColor="var(--accent)"
                      stopOpacity="0.22"
                    />
                    <stop
                      offset="100%"
                      stopColor="var(--accent)"
                      stopOpacity="0"
                    />
                  </linearGradient>
                </defs>
                {[1, 3, 5].map((lvl) => {
                  const y =
                    stats.padY + ((5 - lvl) / 4) * (stats.h - stats.padY * 2);
                  return (
                    <g key={lvl}>
                      <line
                        x1={stats.padX}
                        x2={stats.w - stats.padX}
                        y1={y}
                        y2={y}
                        stroke="var(--line)"
                        strokeWidth="1"
                      />
                      <text
                        x={stats.padX - 8}
                        y={y + 3.5}
                        textAnchor="end"
                        className="wb-axis-text td-nums"
                      >
                        {lvl}
                      </text>
                    </g>
                  );
                })}
                {stats.areaPath && (
                  <motion.path
                    d={stats.areaPath}
                    fill="url(#wbMoodFill)"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.6, delay: 0.15 }}
                  />
                )}
                {stats.points.length > 1 && (
                  <motion.path
                    d={stats.linePath}
                    fill="none"
                    stroke="var(--accent)"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.85, ease: [0.23, 1, 0.32, 1] }}
                  />
                )}
                {stats.points.map((p, i) => (
                  <motion.circle
                    key={p.date}
                    cx={p.x}
                    cy={p.y}
                    r="4"
                    fill="var(--accent)"
                    stroke="var(--surface)"
                    strokeWidth="1.6"
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.25, delay: 0.08 + i * 0.04 }}
                  >
                    <title>
                      {formatShortDate(p.date)}: {moodLabels[p.mood - 1]} (
                      {p.mood}/5)
                    </title>
                  </motion.circle>
                ))}
                {stats.points.length >= 2 && (
                  <>
                    <text
                      x={stats.padX}
                      y={stats.h - 2}
                      className="wb-axis-text"
                    >
                      {formatShortDate(stats.points[0].date)}
                    </text>
                    <text
                      x={stats.w - stats.padX}
                      y={stats.h - 2}
                      textAnchor="end"
                      className="wb-axis-text"
                    >
                      {formatShortDate(
                        stats.points[stats.points.length - 1].date,
                      )}
                    </text>
                  </>
                )}
              </svg>
            </div>

            <div className="hm-chart-card">
              <div className="hm-chart-head">
                <strong>Mood breakdown</strong>
                <span>All check-ins</span>
              </div>
              <div
                className="wb-dist-bars"
                role="img"
                aria-label="Mood check-in count by level"
              >
                {stats.counts.map((count, i) => {
                  const h =
                    count > 0
                      ? Math.max(8, Math.round((count / stats.maxCount) * 100))
                      : 0;
                  const isTop = i === stats.topIndex && count > 0;
                  return (
                    <div
                      key={shortMood[i]}
                      className={`hm-bar-col${isTop ? " is-best" : ""}`}
                      title={`${moodLabels[i]}: ${count}`}
                    >
                      <span className="hm-bar-val td-nums">
                        {count > 0 ? count : ""}
                      </span>
                      <div className="hm-bar-track">
                        <motion.i
                          style={{ height: `${h}%` }}
                          initial={{ scaleY: 0 }}
                          animate={{ scaleY: 1 }}
                          transition={{
                            duration: 0.45,
                            delay: i * 0.05,
                            ease: [0.23, 1, 0.32, 1],
                          }}
                        />
                      </div>
                      <span className="hm-bar-label">{i + 1}/5</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="wb-recent">
            <h3>Recent check-ins</h3>
            <div className="wb-recent-list">
              {stats.recent.map((e) => (
                <div key={e.date} className="wb-recent-row">
                  <span className="wb-recent-date td-nums">
                    {formatShortDate(e.date)}
                  </span>
                  <span className="wb-recent-label">
                    {moodLabels[e.mood - 1]}
                  </span>
                  <div
                    className="wb-dots"
                    aria-label={`Mood ${e.mood} out of 5`}
                  >
                    {[1, 2, 3, 4, 5].map((n) => (
                      <i key={n} className={n <= e.mood ? "is-on" : ""} />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      ) : (
        <div className="wb-empty">
          <strong>Your mood trend will appear here</strong>
          <p>
            Save your first daily check-in above to track streaks, averages, and
            patterns over time.
          </p>
        </div>
      )}
    </section>
  );
}

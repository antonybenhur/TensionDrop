import { useEffect, useMemo, useState } from "react";
import { m as motion } from "motion/react";
import {
  Bell,
  BellOff,
  Check,
  Moon,
  Trash2,
} from "lucide-react";
import { localDate } from "../lib/store";
import { readStored, writeStored } from "../services/storage";
import { formatClockLabel, type GenericReminder } from "../lib/planning";

type SleepEntry = {
  id: string;
  date: string; // wake date YYYY-MM-DD
  bedtime: string; // HH:MM
  wakeTime: string; // HH:MM
  durationMin: number;
  quality: number; // 1..5
  note: string;
};

type SleepState = {
  goalHours: number;
  entries: SleepEntry[];
};

const STORAGE_KEY = "tdrop.sleep.v1";
const REMINDER_ID = "sleep:bedtime";
const QUALITY_LABELS = ["Restless", "Light", "Okay", "Good", "Deep"] as const;

function calcDurationMinutes(bed: string, wake: string): number {
  const [bh, bm] = bed.split(":").map(Number);
  const [wh, wm] = wake.split(":").map(Number);
  if (![bh, bm, wh, wm].every(Number.isFinite)) return 480;
  let start = bh * 60 + bm;
  let end = wh * 60 + wm;
  if (end <= start) end += 1440;
  return Math.max(15, Math.min(1080, end - start));
}

function fmtDuration(min: number): string {
  const h = Math.floor(min / 60);
  const m = Math.round(min % 60);
  return `${h}h ${String(m).padStart(2, "0")}m`;
}

function shortDate(iso: string) {
  return new Date(`${iso}T12:00:00`).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
}

function loadState(): SleepState {
  const empty: SleepState = { goalHours: 8, entries: [] };
  const unified = readStored<SleepState>("sleep", empty);
  if (localStorage.getItem("tdrop.v1.sleep") !== null) return unified;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return empty;
    const parsed = JSON.parse(raw);
    const migrated: SleepState = {
      goalHours:
        typeof parsed.goalHours === "number" && parsed.goalHours >= 4
          ? parsed.goalHours
          : 8,
      entries: Array.isArray(parsed.entries) ? parsed.entries : [],
    };
    writeStored("sleep", migrated);
    return migrated;
  } catch {
    return empty;
  }
}

function sampleEntries(todayIso: string): SleepEntry[] {
  const rows: [number, string, string, number, string][] = [
    [-6, "23:15", "06:45", 4, "Easy wind-down"],
    [-5, "23:45", "06:30", 3, "Late scrolling"],
    [-4, "22:50", "06:50", 5, "Slept right through"],
    [-3, "23:10", "07:05", 4, ""],
    [-2, "00:05", "07:10", 3, "Stayed up reading"],
    [-1, "23:00", "07:00", 4, "Woke rested"],
    [0, "22:45", "06:55", 5, "Great morning energy"],
  ];
  return rows.map(([off, bedtime, wakeTime, quality, note]) => {
    const d = new Date(`${todayIso}T12:00:00`);
    d.setDate(d.getDate() + off);
    return {
      id: `sample-${off}`,
      date: localDate(d),
      bedtime,
      wakeTime,
      durationMin: calcDurationMinutes(bedtime, wakeTime),
      quality,
      note,
    };
  });
}

function nextBedtime(hhmm: string) {
  const [h, m] = hhmm.split(":").map(Number);
  const d = new Date();
  d.setHours(Number.isFinite(h) ? h : 22, Number.isFinite(m) ? m : 30, 0, 0);
  if (d.getTime() <= Date.now()) d.setDate(d.getDate() + 1);
  return d.getTime();
}

export default function SleepPage({
  now,
  reminders,
  onReminders,
  onNotify,
}: {
  now: number;
  reminders: GenericReminder[];
  onReminders: (updater: (list: GenericReminder[]) => GenericReminder[]) => void;
  onNotify: (msg: string) => void;
}) {
  const today = localDate(new Date(now));
  const [state, setState] = useState<SleepState>(loadState);
  const [customDate, setCustomDate] = useState<string | null>(null);
  const date = customDate ?? today;
  const setDate = (next: string) => setCustomDate(next === today ? null : next);
  const [bedtime, setBedtime] = useState("23:00");
  const [wakeTime, setWakeTime] = useState("07:00");
  const [quality, setQuality] = useState(4);
  const [note, setNote] = useState("");
  const [windDownTime, setWindDownTime] = useState("22:30");

  useEffect(() => {
    writeStored("sleep", state);
  }, [state]);

  const draftDuration = calcDurationMinutes(bedtime, wakeTime);

  const saveEntry = (e: React.FormEvent) => {
    e.preventDefault();
    const entry: SleepEntry = {
      id: crypto.randomUUID(),
      date,
      bedtime,
      wakeTime,
      durationMin: draftDuration,
      quality,
      note: note.trim(),
    };
    setState((prev) => ({
      ...prev,
      entries: [
        ...prev.entries.filter((x) => x.date !== date),
        entry,
      ].sort((a, b) => a.date.localeCompare(b.date)),
    }));
    setNote("");
    onNotify(`Sleep logged · ${fmtDuration(draftDuration)} (${QUALITY_LABELS[quality - 1]})`);
  };

  const deleteEntry = (id: string) => {
    setState((prev) => ({
      ...prev,
      entries: prev.entries.filter((e) => e.id !== id),
    }));
  };

  const reminderOn = reminders.some((r) => r.id === REMINDER_ID && r.enabled);
  const toggleReminder = () => {
    if (reminderOn) {
      onReminders((list) =>
        list.map((r) => (r.id === REMINDER_ID ? { ...r, enabled: false } : r)),
      );
      onNotify("Bedtime reminder paused.");
    } else {
      onReminders((list) => [
        ...list.filter((r) => r.id !== REMINDER_ID),
        {
          id: REMINDER_ID,
          title: "Time to wind down for sleep",
          note: `Goal: ${state.goalHours}h rest tonight`,
          when: nextBedtime(windDownTime),
          repeat: "daily",
          enabled: true,
          done: false,
        },
      ]);
      onNotify(`Daily bedtime reminder set for ${formatClockLabel(windDownTime)}`);
    }
  };

  const analytics = useMemo(() => {
    const sorted = state.entries.slice().sort((a, b) => a.date.localeCompare(b.date));
    const latest = sorted.at(-1) ?? null;
    const last7 = sorted.slice(-7);
    const avgMin = last7.length
      ? last7.reduce((s, e) => s + e.durationMin, 0) / last7.length
      : null;
    const avgQ = last7.length
      ? last7.reduce((s, e) => s + e.quality, 0) / last7.length
      : null;
    const goalMin = state.goalHours * 60;
    const maxMin = Math.max(goalMin, ...last7.map((e) => e.durationMin), 480);

    const w = 420;
    const h = 122;
    const padX = 28;
    const padY = 18;
    const qPts = last7.map((e, i) => ({
      date: e.date,
      quality: e.quality,
      x: last7.length === 1 ? w / 2 : padX + (i / (last7.length - 1)) * (w - padX * 2),
      y: padY + ((5 - e.quality) / 4) * (h - padY * 2),
    }));
    const linePath = qPts
      .map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`)
      .join(" ");
    const areaPath =
      qPts.length > 1
        ? `${linePath} L${qPts[qPts.length - 1].x.toFixed(1)},${h - padY} L${qPts[0].x.toFixed(1)},${h - padY} Z`
        : "";

    return {
      sorted: sorted.slice().reverse(),
      latest,
      last7,
      avgMin,
      avgQ,
      goalMin,
      maxMin,
      qPts,
      linePath,
      areaPath,
      w,
      h,
      padX,
      padY,
    };
  }, [state.entries, state.goalHours]);

  return (
    <div className="slp-page">
      <header className="td-header">
        <div>
          <h1>Sleep</h1>
          <p className="td-subtitle">
            Log bedtime, duration, and sleep quality to protect your rest.
          </p>
        </div>
        <button
          className={`button ${reminderOn ? "primary" : "secondary"}`}
          onClick={toggleReminder}
          aria-pressed={reminderOn}
        >
          {reminderOn ? <Bell size={14} /> : <BellOff size={14} />}
          {reminderOn ? "Wind-down on" : "Bedtime reminder"}
        </button>
      </header>

      <div className="hm-kpis">
        <div className="hm-kpi">
          <span>Last logged</span>
          <strong className="td-nums">
            {analytics.latest ? fmtDuration(analytics.latest.durationMin) : "—"}
          </strong>
          <small>
            {analytics.latest
              ? `${QUALITY_LABELS[analytics.latest.quality - 1]} · ${shortDate(analytics.latest.date)}`
              : "Log last night below"}
          </small>
        </div>
        <div className="hm-kpi">
          <span>7-day average</span>
          <strong className="td-nums">
            {analytics.avgMin !== null ? fmtDuration(analytics.avgMin) : "—"}
          </strong>
          <small className="td-nums">
            Goal {state.goalHours}h 00m
          </small>
        </div>
        <div className="hm-kpi">
          <span>Average quality</span>
          <strong className="td-nums">
            {analytics.avgQ !== null ? `${analytics.avgQ.toFixed(1)} / 5` : "—"}
          </strong>
          <small>
            {analytics.avgQ !== null
              ? QUALITY_LABELS[Math.round(analytics.avgQ) - 1]
              : "No logs yet"}
          </small>
        </div>
        <div className="hm-kpi">
          <span>Sleep goal</span>
          <strong className="td-nums">{state.goalHours}h</strong>
          <small>
            <span className="slp-goal-inline">
              {[7, 7.5, 8, 8.5, 9].map((g) => (
                <button
                  key={g}
                  type="button"
                  aria-pressed={state.goalHours === g}
                  onClick={() => setState((prev) => ({ ...prev, goalHours: g }))}
                >
                  {g}
                </button>
              ))}
            </span>
          </small>
        </div>
      </div>

      <form className="slp-form" onSubmit={saveEntry}>
        <div className="slp-form-head">
          <div className="slp-form-title">
            <Moon size={16} />
            <strong>Log sleep</strong>
            <span className="slp-dur-pill td-nums">{fmtDuration(draftDuration)}</span>
          </div>
          <label className="slp-winddown">
            <span>Wind-down</span>
            <input
              type="time"
              aria-label="Bedtime reminder time"
              value={windDownTime}
              onChange={(e) => {
                setWindDownTime(e.target.value);
                if (reminderOn) {
                  onReminders((list) =>
                    list.map((r) =>
                      r.id === REMINDER_ID
                        ? { ...r, when: nextBedtime(e.target.value) }
                        : r,
                    ),
                  );
                }
              }}
            />
          </label>
        </div>
        <div className="slp-form-grid">
          <label>
            Wake date
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </label>
          <label>
            Bedtime
            <input
              type="time"
              value={bedtime}
              onChange={(e) => setBedtime(e.target.value)}
              required
            />
          </label>
          <label>
            Wake time
            <input
              type="time"
              value={wakeTime}
              onChange={(e) => setWakeTime(e.target.value)}
              required
            />
          </label>
          <label>
            Note (optional)
            <input
              value={note}
              maxLength={120}
              placeholder="Screen off early, woke up refreshed…"
              onChange={(e) => setNote(e.target.value)}
            />
          </label>
        </div>
        <div className="slp-form-bottom">
          <div className="slp-quality" role="group" aria-label="Sleep quality">
            <span>Quality</span>
            {QUALITY_LABELS.map((lbl, idx) => (
              <button
                key={lbl}
                type="button"
                aria-pressed={quality === idx + 1}
                onClick={() => setQuality(idx + 1)}
              >
                {lbl}
              </button>
            ))}
          </div>
          <button type="submit" className="button primary">
            <Check size={14} /> Save night
          </button>
        </div>
      </form>

      {analytics.last7.length > 0 ? (
        <>
          <div className="hm-charts">
            <div className="hm-chart-card">
              <div className="hm-chart-head">
                <strong>Sleep duration</strong>
                <span className="td-nums">Last {analytics.last7.length} nights</span>
              </div>
              <div className="hm-bars" role="img" aria-label="Recent sleep durations">
                {analytics.last7.map((e, i) => {
                  const h = Math.max(8, Math.round((e.durationMin / analytics.maxMin) * 100));
                  const met = e.durationMin >= analytics.goalMin;
                  return (
                    <div
                      key={e.id}
                      className={`hm-bar-col${met ? " is-best" : ""}`}
                      title={`${shortDate(e.date)}: ${fmtDuration(e.durationMin)}`}
                    >
                      <span className="hm-bar-val td-nums">
                        {(e.durationMin / 60).toFixed(1)}h
                      </span>
                      <div className="hm-bar-track">
                        <motion.i
                          style={{ height: `${h}%` }}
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
                        {shortDate(e.date).split(" ")[1] ?? shortDate(e.date)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="hm-chart-card">
              <div className="hm-chart-head">
                <strong>Sleep quality</strong>
                <span>1–5 rating</span>
              </div>
              <svg
                className="wb-trend-svg"
                viewBox={`0 0 ${analytics.w} ${analytics.h}`}
                role="img"
                aria-label="Sleep quality trend"
              >
                <defs>
                  <linearGradient id="slpQFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#7a5fa6" stopOpacity="0.24" />
                    <stop offset="100%" stopColor="#7a5fa6" stopOpacity="0" />
                  </linearGradient>
                </defs>
                {[1, 3, 5].map((lvl) => {
                  const y =
                    analytics.padY + ((5 - lvl) / 4) * (analytics.h - analytics.padY * 2);
                  return (
                    <g key={lvl}>
                      <line
                        x1={analytics.padX}
                        x2={analytics.w - analytics.padX}
                        y1={y}
                        y2={y}
                        stroke="var(--line)"
                        strokeWidth="1"
                      />
                      <text
                        x={analytics.padX - 8}
                        y={y + 3.5}
                        textAnchor="end"
                        className="wb-axis-text td-nums"
                      >
                        {lvl}
                      </text>
                    </g>
                  );
                })}
                {analytics.areaPath && (
                  <motion.path
                    d={analytics.areaPath}
                    fill="url(#slpQFill)"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.6 }}
                  />
                )}
                {analytics.qPts.length > 1 && (
                  <motion.path
                    d={analytics.linePath}
                    fill="none"
                    stroke="#7a5fa6"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.8, ease: [0.23, 1, 0.32, 1] }}
                  />
                )}
                {analytics.qPts.map((p) => (
                  <circle
                    key={p.date}
                    cx={p.x}
                    cy={p.y}
                    r="4"
                    fill="#7a5fa6"
                    stroke="var(--surface)"
                    strokeWidth="1.5"
                  >
                    <title>
                      {shortDate(p.date)}: {QUALITY_LABELS[p.quality - 1]} ({p.quality}/5)
                    </title>
                  </circle>
                ))}
              </svg>
            </div>
          </div>

          <section className="wb-recent">
            <h3>Recent nights</h3>
            <div className="slp-log-list">
              {analytics.sorted.slice(0, 7).map((entry) => (
                <div key={entry.id} className="slp-log-row">
                  <span className="wb-recent-date td-nums">
                    {shortDate(entry.date)}
                  </span>
                  <span className="slp-log-times td-nums">
                    {formatClockLabel(entry.bedtime)} → {formatClockLabel(entry.wakeTime)}
                  </span>
                  <strong className="td-nums">{fmtDuration(entry.durationMin)}</strong>
                  <div className="wb-dots" aria-label={`Quality ${entry.quality} of 5`}>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <i key={n} className={n <= entry.quality ? "is-on is-sleep" : ""} />
                    ))}
                  </div>
                  <button
                    type="button"
                    className="icon-button"
                    aria-label={`Delete sleep entry for ${entry.date}`}
                    onClick={() => deleteEntry(entry.id)}
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              ))}
            </div>
          </section>
        </>
      ) : (
        <section className="sup-empty">
          <Moon size={30} strokeWidth={1.5} />
          <h2>No nights logged yet</h2>
          <p>
            Save your bedtime and wake time above to unlock duration and quality
            trends, or preview with a sample week.
          </p>
          <button
            type="button"
            className="button secondary"
            onClick={() =>
              setState((prev) => ({
                ...prev,
                entries: sampleEntries(today),
              }))
            }
          >
            Load sample week
          </button>
        </section>
      )}
    </div>
  );
}

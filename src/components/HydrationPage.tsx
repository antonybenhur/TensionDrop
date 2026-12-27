import { useEffect, useMemo, useState } from "react";
import { m as motion } from "motion/react";
import {
  Bell,
  BellOff,
  Droplets,
  Plus,
  Trash2,
  Undo2,
} from "lucide-react";
import { localDate } from "../lib/store";
import { readStored, writeStored } from "../services/storage";
import { formatClockLabel, type GenericReminder } from "../lib/planning";

type WaterEntry = {
  id: string;
  ml: number;
  at: number;
};

type HydrationState = {
  goalMl: number;
  logs: Record<string, WaterEntry[]>;
};

const STORAGE_KEY = "tdrop.hydration.v1";
const REMINDER_ID = "hydration:daily";

const QUICK_AMOUNTS = [
  { ml: 150, label: "Sip" },
  { ml: 250, label: "Glass" },
  { ml: 350, label: "Mug" },
  { ml: 500, label: "Bottle" },
  { ml: 750, label: "Flask" },
] as const;

const GOAL_PRESETS = [2000, 2500, 3000, 3500] as const;

function loadState(): HydrationState {
  const empty: HydrationState = { goalMl: 2500, logs: {} };
  const unified = readStored<HydrationState>("hydration", empty);
  if (localStorage.getItem("tdrop.v1.hydration") !== null) return unified;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return empty;
    const parsed = JSON.parse(raw);
    const migrated: HydrationState = {
      goalMl:
        typeof parsed.goalMl === "number" && parsed.goalMl >= 500
          ? parsed.goalMl
          : 2500,
      logs: parsed.logs && typeof parsed.logs === "object" ? parsed.logs : {},
    };
    writeStored("hydration", migrated);
    return migrated;
  } catch {
    return empty;
  }
}

function shiftDate(baseIso: string, delta: number) {
  const d = new Date(`${baseIso}T12:00:00`);
  d.setDate(d.getDate() + delta);
  return localDate(d);
}

function shortDay(iso: string) {
  return new Date(`${iso}T12:00:00`).toLocaleDateString(undefined, {
    weekday: "short",
  });
}

function formatLiters(ml: number) {
  return ml >= 1000 ? `${(ml / 1000).toFixed(ml % 1000 === 0 ? 0 : 2)} L` : `${ml} ml`;
}

function timeOf(ms: number) {
  return new Date(ms).toLocaleTimeString(undefined, {
    hour: "numeric",
    minute: "2-digit",
  });
}

export default function HydrationPage({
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
  const [state, setState] = useState<HydrationState>(loadState);
  const [customMl, setCustomMl] = useState("200");
  const [intervalMin, setIntervalMin] = useState(60);

  useEffect(() => {
    writeStored("hydration", state);
  }, [state]);

  const todayEntries = useMemo(
    () => (state.logs[today] ?? []).slice().sort((a, b) => b.at - a.at),
    [state.logs, today],
  );
  const todayTotal = todayEntries.reduce((sum, e) => sum + e.ml, 0);
  const pct = Math.min(100, Math.round((todayTotal / state.goalMl) * 100));
  const remaining = Math.max(0, state.goalMl - todayTotal);

  const addWater = (ml: number) => {
    const clean = Math.max(25, Math.min(3000, Math.round(ml)));
    const entry: WaterEntry = {
      id: crypto.randomUUID(),
      ml: clean,
      at: Date.now(),
    };
    setState((prev) => ({
      ...prev,
      logs: {
        ...prev.logs,
        [today]: [...(prev.logs[today] ?? []), entry],
      },
    }));
    const nextTotal = todayTotal + clean;
    if (todayTotal < state.goalMl && nextTotal >= state.goalMl) {
      onNotify(`Daily hydration goal reached (${formatLiters(state.goalMl)})!`);
    }
  };

  const removeEntry = (id: string) => {
    setState((prev) => ({
      ...prev,
      logs: {
        ...prev.logs,
        [today]: (prev.logs[today] ?? []).filter((e) => e.id !== id),
      },
    }));
  };

  const undoLast = () => {
    if (!todayEntries.length) return;
    removeEntry(todayEntries[0].id);
  };

  const linkedReminder = reminders.find((r) => r.id === REMINDER_ID);
  const reminderOn = Boolean(linkedReminder?.enabled);

  const toggleReminder = () => {
    if (reminderOn) {
      onReminders((list) =>
        list.map((r) => (r.id === REMINDER_ID ? { ...r, enabled: false } : r)),
      );
      onNotify("Hydration reminder paused.");
    } else {
      onReminders((list) => [
        ...list.filter((r) => r.id !== REMINDER_ID),
        {
          id: REMINDER_ID,
          title: "Drink a glass of water",
          note: `Goal: ${formatLiters(state.goalMl)} today`,
          when: Date.now() + intervalMin * 60000,
          repeat: "interval",
          intervalMinutes: intervalMin,
          windowStart: "09:00",
          windowEnd: "21:00",
          enabled: true,
          done: false,
        },
      ]);
      onNotify(
        `Hydration reminder set every ${intervalMin === 60 ? "1 hour" : `${intervalMin} min`} (${formatClockLabel("09:00")}–${formatClockLabel("21:00")})`,
      );
    }
  };

  const updateInterval = (next: number) => {
    setIntervalMin(next);
    if (reminderOn) {
      onReminders((list) =>
        list.map((r) =>
          r.id === REMINDER_ID
            ? {
                ...r,
                intervalMinutes: next,
                when: Date.now() + next * 60000,
              }
            : r,
        ),
      );
    }
  };

  const analytics = useMemo(() => {
    const days7 = Array.from({ length: 7 }, (_, i) => {
      const date = shiftDate(today, i - 6);
      const total = (state.logs[date] ?? []).reduce((s, e) => s + e.ml, 0);
      return {
        date,
        label: shortDay(date),
        total,
        met: total >= state.goalMl,
      };
    });
    const avg7 = Math.round(days7.reduce((s, d) => s + d.total, 0) / 7);
    const maxDay = Math.max(state.goalMl, ...days7.map((d) => d.total), 1);

    let streak = 0;
    let cursor = today;
    if (todayTotal < state.goalMl) cursor = shiftDate(today, -1);
    for (let i = 0; i < 365; i++) {
      const sum = (state.logs[cursor] ?? []).reduce((s, e) => s + e.ml, 0);
      if (sum >= state.goalMl) {
        streak++;
        cursor = shiftDate(cursor, -1);
      } else {
        break;
      }
    }
    return { days7, avg7, maxDay, streak };
  }, [state.logs, state.goalMl, today, todayTotal]);

  return (
    <div className="hyd-page">
      <header className="td-header">
        <div>
          <h1>Hydration</h1>
          <p className="td-subtitle">
            Quick-log water throughout the day and stay on top of your goal.
          </p>
        </div>
        <button
          className={`button ${reminderOn ? "primary" : "secondary"}`}
          onClick={toggleReminder}
          aria-pressed={reminderOn}
        >
          {reminderOn ? <Bell size={14} /> : <BellOff size={14} />}
          {reminderOn ? "Reminders on" : "Remind me"}
        </button>
      </header>

      <div className="hm-kpis">
        <div className="hm-kpi">
          <span>Today</span>
          <strong className="td-nums">{formatLiters(todayTotal)}</strong>
          <small className="td-nums">
            of {formatLiters(state.goalMl)} ({pct}%)
          </small>
        </div>
        <div className="hm-kpi">
          <span>Remaining</span>
          <strong className="td-nums">
            {remaining === 0 ? "Done" : formatLiters(remaining)}
          </strong>
          <small>
            {remaining === 0 ? "Daily goal reached" : "Left for today"}
          </small>
        </div>
        <div className="hm-kpi">
          <span>7-day average</span>
          <strong className="td-nums">{formatLiters(analytics.avg7)}</strong>
          <small>Per day</small>
        </div>
        <div className="hm-kpi">
          <span>Goal streak</span>
          <strong className="td-nums">
            {analytics.streak} {analytics.streak === 1 ? "day" : "days"}
          </strong>
          <small>Meeting daily target</small>
        </div>
      </div>

      <div className="hyd-layout">
        {/* Progress ring + quick add */}
        <section className="hyd-hero" aria-label="Daily water tracker">
          <div className="hyd-ring-wrap">
            <svg viewBox="0 0 210 210" width="204" height="204" aria-hidden="true">
              <circle
                cx="105"
                cy="105"
                r="90"
                fill="none"
                stroke="var(--line-strong)"
                strokeWidth="10"
              />
              <motion.circle
                cx="105"
                cy="105"
                r="90"
                fill="none"
                stroke="#3b82a6"
                strokeWidth="10"
                strokeLinecap="round"
                transform="rotate(-90 105 105)"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: Math.max(0.005, pct / 100) }}
                transition={{ duration: 0.7, ease: [0.23, 1, 0.32, 1] }}
              />
            </svg>
            <div className="hyd-ring-center">
              <Droplets size={20} className="hyd-drop-icon" />
              <strong className="td-nums">{pct}%</strong>
              <span className="td-nums">
                {todayTotal.toLocaleString()} / {state.goalMl.toLocaleString()} ml
              </span>
            </div>
          </div>

          <div className="hyd-quick-grid">
            {QUICK_AMOUNTS.map(({ ml, label }) => (
              <button
                key={ml}
                type="button"
                className="hyd-add-btn"
                onClick={() => addWater(ml)}
              >
                <strong className="td-nums">+{ml} ml</strong>
                <span>{label}</span>
              </button>
            ))}
          </div>

          <form
            className="hyd-custom-row"
            onSubmit={(e) => {
              e.preventDefault();
              const val = Number(customMl);
              if (Number.isFinite(val) && val > 0) addWater(val);
            }}
          >
            <input
              type="number"
              min={25}
              max={3000}
              step={25}
              value={customMl}
              aria-label="Custom water amount in ml"
              onChange={(e) => setCustomMl(e.target.value)}
            />
            <span className="hyd-unit">ml</span>
            <button type="submit" className="button primary">
              <Plus size={14} /> Add custom
            </button>
            <button
              type="button"
              className="button secondary"
              disabled={!todayEntries.length}
              onClick={undoLast}
            >
              <Undo2 size={14} /> Undo
            </button>
          </form>

          <div className="hyd-controls-bar">
            <div className="hyd-goal-group">
              <span>Daily goal</span>
              <div className="hyd-goal-pills">
                {GOAL_PRESETS.map((g) => (
                  <button
                    key={g}
                    type="button"
                    aria-pressed={state.goalMl === g}
                    onClick={() => setState((prev) => ({ ...prev, goalMl: g }))}
                  >
                    {formatLiters(g)}
                  </button>
                ))}
              </div>
            </div>
            <label className="hyd-interval-label">
              <span>Reminder every</span>
              <select
                value={intervalMin}
                onChange={(e) => updateInterval(Number(e.target.value))}
              >
                <option value={30}>30 min</option>
                <option value={45}>45 min</option>
                <option value={60}>1 hour</option>
                <option value={90}>1.5 hours</option>
                <option value={120}>2 hours</option>
              </select>
            </label>
          </div>
        </section>

        {/* Right column: Today's log + 7-day chart */}
        <div className="hyd-side">
          <section className="hm-chart-card">
            <div className="hm-chart-head">
              <strong>Last 7 days</strong>
              <span className="td-nums">Goal {formatLiters(state.goalMl)}</span>
            </div>
            <div className="hm-bars" role="img" aria-label="Last 7 days water intake">
              {analytics.days7.map((d, i) => {
                const h =
                  d.total > 0
                    ? Math.max(6, Math.round((d.total / analytics.maxDay) * 100))
                    : 0;
                return (
                  <div
                    key={d.date}
                    className={`hm-bar-col${d.met ? " is-best is-water" : " is-water-dim"}`}
                    title={`${d.label}: ${formatLiters(d.total)}`}
                  >
                    <span className="hm-bar-val td-nums">
                      {d.total > 0 ? (d.total / 1000).toFixed(1) : ""}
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
                    <span className="hm-bar-label">{d.label.slice(0, 2)}</span>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="hyd-log-card">
            <div className="hm-chart-head">
              <strong>Today’s log</strong>
              <span className="td-nums">{todayEntries.length} entries</span>
            </div>
            {todayEntries.length ? (
              <div className="hyd-log-list">
                {todayEntries.map((entry) => (
                  <div key={entry.id} className="hyd-log-row">
                    <span className="hyd-log-time td-nums">
                      {timeOf(entry.at)}
                    </span>
                    <strong className="td-nums">+{entry.ml} ml</strong>
                    <button
                      type="button"
                      className="icon-button"
                      aria-label={`Remove ${entry.ml} ml entry`}
                      onClick={() => removeEntry(entry.id)}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="hyd-log-empty">
                No water logged today yet. Tap a cup size to begin.
              </p>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

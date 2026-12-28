import { useEffect, useMemo, useState } from "react";
import { m as motion } from "motion/react";
import {
  Bell,
  BellOff,
  Calendar as CalendarIcon,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Dumbbell,
  Flame,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { localDate } from "../lib/store";
import { readStored, writeStored } from "../services/storage";
import { formatClockLabel, type GenericReminder } from "../lib/planning";

type WorkoutType = string;

type CustomCategory = {
  name: string;
  color: string;
  soft: string;
};

type WorkoutSlot = "Morning" | "Afternoon" | "Evening";

type WorkoutItem = {
  id: string;
  title: string;
  type: WorkoutType;
  time: string; // "HH:MM"
  duration: number; // minutes
  days: number[]; // 0=Sun..6=Sat
  note: string;
  remind: boolean;
  createdAt: number;
};

type WorkoutState = {
  items: WorkoutItem[];
  // `${dateKey}:${workoutId}` -> true
  completed: Record<string, boolean>;
  customCategories?: CustomCategory[];
};

const STORAGE_KEY = "tdrop.workouts.v1";

const WEEK_ORDER = [1, 2, 3, 4, 5, 6, 0] as const; // Mon..Sun
const DAY_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;
const DEFAULT_TYPES: readonly string[] = [
  "Cardio",
  "Strength",
  "HIIT",
  "Combat",
  "Yoga",
  "Dance",
  "Mobility",
  "Walk",
];

const SWATCH_PALETTE: readonly { name: string; color: string; soft: string }[] = [
  { name: "Pine", color: "#2c7a57", soft: "rgba(44, 122, 87, 0.14)" },
  { name: "Ocean", color: "#3b6fa0", soft: "rgba(59, 111, 160, 0.14)" },
  { name: "Clay", color: "#c25e36", soft: "rgba(194, 94, 54, 0.15)" },
  { name: "Lavender", color: "#7a5fa6", soft: "rgba(122, 95, 166, 0.15)" },
  { name: "Rose", color: "#b55678", soft: "rgba(181, 86, 120, 0.15)" },
  { name: "Amber", color: "#a47a28", soft: "rgba(164, 122, 40, 0.15)" },
];

const TYPE_META: Record<string, { color: string; soft: string }> = {
  Cardio: { color: "#2c7a57", soft: "rgba(44, 122, 87, 0.14)" },
  Strength: { color: "#3b6fa0", soft: "rgba(59, 111, 160, 0.14)" },
  HIIT: { color: "#c25e36", soft: "rgba(194, 94, 54, 0.15)" },
  Combat: { color: "#9e4f2f", soft: "rgba(158, 79, 47, 0.16)" },
  Yoga: { color: "#7a5fa6", soft: "rgba(122, 95, 166, 0.15)" },
  Dance: { color: "#b55678", soft: "rgba(181, 86, 120, 0.15)" },
  Mobility: { color: "#8c6d2f", soft: "rgba(140, 109, 47, 0.15)" },
  Walk: { color: "#5e7564", soft: "rgba(94, 117, 100, 0.14)" },
};

const FALLBACK_META = { color: "#5e7564", soft: "rgba(94, 117, 100, 0.14)" };

function slotForTime(hhmm: string): WorkoutSlot {
  const hour = Number(hhmm.split(":")[0]);
  if (hour < 12) return "Morning";
  if (hour < 17) return "Afternoon";
  return "Evening";
}

function starterItems(): WorkoutItem[] {
  const now = Date.now();
  return [
    {
      id: "w-run-mon",
      title: "Running",
      type: "Cardio",
      time: "06:00",
      duration: 40,
      days: [1, 4],
      note: "Easy 5 km pace outside",
      remind: false,
      createdAt: now,
    },
    {
      id: "w-hiit-mon",
      title: "HIIT",
      type: "HIIT",
      time: "18:00",
      duration: 30,
      days: [1, 5],
      note: "40s work / 20s rest × 6 rounds",
      remind: false,
      createdAt: now,
    },
    {
      id: "w-str-tue",
      title: "Strength training",
      type: "Strength",
      time: "06:00",
      duration: 50,
      days: [2, 4],
      note: "Compound lifts & core",
      remind: false,
      createdAt: now,
    },
    {
      id: "w-box-tue",
      title: "Boxing",
      type: "Combat",
      time: "18:00",
      duration: 45,
      days: [2, 5],
      note: "Shadowboxing + heavy bag rounds",
      remind: false,
      createdAt: now,
    },
    {
      id: "w-mob-wed",
      title: "Morning yoga",
      type: "Yoga",
      time: "06:30",
      duration: 30,
      days: [3, 0],
      note: "Sun salutations, hips & breathing",
      remind: false,
      createdAt: now,
    },
    {
      id: "w-walk-sat",
      title: "Long walk",
      type: "Walk",
      time: "07:30",
      duration: 60,
      days: [6],
      note: "Active recovery outdoors",
      remind: false,
      createdAt: now,
    },
  ];
}

function loadState(): WorkoutState {
  const fallback: WorkoutState = { items: [], completed: {}, customCategories: [] };
  const unified = readStored<WorkoutState>("workouts", fallback);
  if (localStorage.getItem("tdrop.v1.workouts") !== null) return unified;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    const migrated: WorkoutState = {
      items: Array.isArray(parsed.items) ? parsed.items : [],
      completed:
        parsed.completed && typeof parsed.completed === "object"
          ? parsed.completed
          : {},
      customCategories: Array.isArray(parsed.customCategories)
        ? parsed.customCategories
        : [],
    };
    writeStored("workouts", migrated);
    return migrated;
  } catch {
    return fallback;
  }
}

function dateFromKey(key: string): Date {
  return new Date(`${key}T12:00:00`);
}

function shiftDateKey(key: string, delta: number): string {
  const d = dateFromKey(key);
  d.setDate(d.getDate() + delta);
  return localDate(d);
}

function mondayOf(dateKey: string): string {
  const d = dateFromKey(dateKey);
  const diff = (d.getDay() + 6) % 7; // Mon=0..Sun=6
  d.setDate(d.getDate() - diff);
  return localDate(d);
}

function nextOccurrenceForDays(
  hhmm: string,
  days: number[],
  fromMs = Date.now(),
): number {
  const [h, m] = hhmm.split(":").map(Number);
  const allowed = days.length ? days : [0, 1, 2, 3, 4, 5, 6];
  for (let off = 0; off < 8; off++) {
    const d = new Date(fromMs);
    d.setDate(d.getDate() + off);
    d.setHours(Number.isFinite(h) ? h : 6, Number.isFinite(m) ? m : 0, 0, 0);
    if (d.getTime() > fromMs && allowed.includes(d.getDay())) {
      return d.getTime();
    }
  }
  return fromMs + 86400000;
}

const reminderIdFor = (workoutId: string) => `workout:${workoutId}`;

export default function WorkoutPlannerPage({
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
  const [state, setState] = useState<WorkoutState>(loadState);
  const [view, setView] = useState<"week" | "day" | "month">("week");
  const [focusDate, setFocusDate] = useState(today);
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form state
  const [title, setTitle] = useState("");
  const [type, setType] = useState<WorkoutType>("Cardio");
  const [time, setTime] = useState("06:00");
  const [duration, setDuration] = useState(40);
  const [days, setDays] = useState<number[]>([1]);
  const [note, setNote] = useState("");
  const [remind, setRemind] = useState(true);

  // New category composer state
  const [addingCat, setAddingCat] = useState(false);
  const [newCatName, setNewCatName] = useState("");
  const [newCatSwatch, setNewCatSwatch] = useState(0);

  const customCategories = useMemo(
    () => state.customCategories ?? [],
    [state.customCategories],
  );
  const allTypes = useMemo(
    () => [
      ...DEFAULT_TYPES,
      ...customCategories.map((c) => c.name),
    ],
    [customCategories],
  );
  const metaFor = (t: string) =>
    TYPE_META[t] ??
    customCategories.find((c) => c.name === t) ??
    FALLBACK_META;

  const createCategory = () => {
    const trimmed = newCatName.trim();
    if (!trimmed) return;
    if (allTypes.some((t) => t.toLowerCase() === trimmed.toLowerCase())) {
      const existing = allTypes.find(
        (t) => t.toLowerCase() === trimmed.toLowerCase(),
      )!;
      setType(existing);
      setNewCatName("");
      setAddingCat(false);
      return;
    }
    const swatch = SWATCH_PALETTE[newCatSwatch] ?? SWATCH_PALETTE[0];
    const entry: CustomCategory = {
      name: trimmed,
      color: swatch.color,
      soft: swatch.soft,
    };
    setState((prev) => ({
      ...prev,
      customCategories: [...(prev.customCategories ?? []), entry],
    }));
    setType(trimmed);
    setNewCatName("");
    setAddingCat(false);
    onNotify(`Added category “${trimmed}”`);
  };

  const deleteCategory = (catName: string) => {
    setState((prev) => ({
      ...prev,
      customCategories: (prev.customCategories ?? []).filter(
        (c) => c.name !== catName,
      ),
    }));
    if (type === catName) setType("Cardio");
  };

  useEffect(() => {
    writeStored("workouts", state);
  }, [state]);

  const syncReminder = (item: WorkoutItem, enabled: boolean) => {
    const rid = reminderIdFor(item.id);
    onReminders((list) => {
      const rest = list.filter((r) => r.id !== rid);
      if (!enabled) return rest;
      const sortedDays = [...new Set(item.days)].sort((a, b) => a - b);
      if (!sortedDays.length) return rest;
      const allDays = sortedDays.length === 7;
      return [
        ...rest,
        {
          id: rid,
          title: `${item.title} (${item.duration} min)`,
          note:
            item.note ||
            `${slotForTime(item.time)} · ${sortedDays.map((d) => DAY_SHORT[d]).join(", ")}`,
          when: nextOccurrenceForDays(item.time, sortedDays, Date.now()),
          repeat: allDays ? "daily" : "weekly",
          ...(allDays ? {} : { days: sortedDays }),
          enabled: true,
          done: false,
        },
      ];
    });
  };

  const resetForm = (presetDay?: number) => {
    setEditingId(null);
    setTitle("");
    setType("Cardio");
    setTime("06:00");
    setDuration(40);
    setDays(
      presetDay !== undefined ? [presetDay] : [dateFromKey(focusDate).getDay()],
    );
    setNote("");
    setRemind(true);
    setFormOpen(false);
  };

  const openAdd = (presetDay?: number, presetTime?: string) => {
    setEditingId(null);
    setTitle("");
    setType("Cardio");
    setTime(presetTime ?? "06:00");
    setDuration(40);
    setDays(
      presetDay !== undefined ? [presetDay] : [dateFromKey(focusDate).getDay()],
    );
    setNote("");
    setRemind(true);
    setFormOpen(true);
  };

  const openEdit = (item: WorkoutItem) => {
    const linked = reminders.find((r) => r.id === reminderIdFor(item.id));
    setEditingId(item.id);
    setTitle(item.title);
    setType(item.type);
    setTime(item.time);
    setDuration(item.duration);
    setDays(item.days);
    setNote(item.note);
    setRemind(Boolean(linked?.enabled ?? item.remind));
    setFormOpen(true);
  };

  const submitForm = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed || !days.length) return;
    const savedDays = [...days].sort((a, b) => a - b);
    const savedDuration = Math.max(5, Math.min(240, Number(duration) || 30));
    if (editingId) {
      const prevItem = state.items.find((i) => i.id === editingId);
      const updated: WorkoutItem = {
        id: editingId,
        title: trimmed,
        type,
        time,
        duration: savedDuration,
        days: savedDays,
        note: note.trim(),
        remind,
        createdAt: prevItem?.createdAt ?? Date.now(),
      };
      setState((prev) => ({
        ...prev,
        items: prev.items.map((i) => (i.id === editingId ? updated : i)),
      }));
      syncReminder(updated, remind);
      onNotify(
        remind
          ? `Updated ${trimmed} · reminder at ${formatClockLabel(time)}`
          : `Updated ${trimmed}`,
      );
    } else {
      const created: WorkoutItem = {
        id: crypto.randomUUID(),
        title: trimmed,
        type,
        time,
        duration: savedDuration,
        days: savedDays,
        note: note.trim(),
        remind,
        createdAt: Date.now(),
      };
      setState((prev) => ({ ...prev, items: [...prev.items, created] }));
      syncReminder(created, remind);
      onNotify(
        remind
          ? `Added ${trimmed} · reminder at ${formatClockLabel(time)}`
          : `Added ${trimmed}`,
      );
    }
    resetForm();
  };

  const deleteItem = (id: string) => {
    setState((prev) => {
      const nextComp: Record<string, boolean> = {};
      for (const [k, v] of Object.entries(prev.completed)) {
        if (!k.endsWith(`:${id}`)) nextComp[k] = v;
      }
      return {
        items: prev.items.filter((i) => i.id !== id),
        completed: nextComp,
      };
    });
    const rid = reminderIdFor(id);
    onReminders((list) => list.filter((r) => r.id !== rid));
    if (editingId === id) resetForm();
  };

  const toggleDone = (dateKey: string, workoutId: string) => {
    const key = `${dateKey}:${workoutId}`;
    setState((prev) => ({
      ...prev,
      completed: { ...prev.completed, [key]: !prev.completed[key] },
    }));
  };

  const toggleReminder = (item: WorkoutItem) => {
    const rid = reminderIdFor(item.id);
    const linked = reminders.find((r) => r.id === rid);
    const nextOn = !linked?.enabled;
    syncReminder({ ...item, remind: nextOn }, nextOn);
    setState((prev) => ({
      ...prev,
      items: prev.items.map((i) =>
        i.id === item.id ? { ...i, remind: nextOn } : i,
      ),
    }));
    onNotify(
      nextOn
        ? `Reminder enabled for ${item.title} (${formatClockLabel(item.time)})`
        : `Reminder paused for ${item.title}`,
    );
  };

  const itemsForDay = (dow: number) =>
    state.items
      .filter((i) => i.days.includes(dow))
      .sort((a, b) => a.time.localeCompare(b.time));

  // Week range starting Monday of focusDate
  const weekStart = mondayOf(focusDate);
  const weekDates = useMemo(
    () =>
      Array.from({ length: 7 }, (_, idx) => {
        const key = shiftDateKey(weekStart, idx);
        const d = dateFromKey(key);
        const dow = d.getDay();
        const sessions = state.items
          .filter((i) => i.days.includes(dow))
          .sort((a, b) => a.time.localeCompare(b.time));
        const doneCount = sessions.filter(
          (s) => state.completed[`${key}:${s.id}`],
        ).length;
        const totalMin = sessions.reduce((acc, s) => acc + s.duration, 0);
        return { key, d, dow, sessions, doneCount, totalMin };
      }),
    [weekStart, state.items, state.completed],
  );

  // Month grid (Mon..Sun aligned)
  const monthInfo = useMemo(() => {
    const fd = dateFromKey(focusDate);
    const year = fd.getFullYear();
    const month = fd.getMonth();
    const first = new Date(year, month, 1, 12);
    const startOffset = (first.getDay() + 6) % 7;
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells: { key: string; day: number; inMonth: boolean; dow: number }[] =
      [];
    for (let i = -startOffset; i < daysInMonth + ((7 - ((startOffset + daysInMonth) % 7)) % 7); i++) {
      const d = new Date(year, month, i + 1, 12);
      cells.push({
        key: localDate(d),
        day: d.getDate(),
        inMonth: d.getMonth() === month,
        dow: d.getDay(),
      });
    }
    const label = first.toLocaleDateString(undefined, {
      month: "long",
      year: "numeric",
    });
    return { cells, label, year, month };
  }, [focusDate]);

  // KPI metrics
  const todayDow = dateFromKey(today).getDay();
  const todaySessions = itemsForDay(todayDow);
  const todayDone = todaySessions.filter(
    (s) => state.completed[`${today}:${s.id}`],
  ).length;
  const todayMin = todaySessions.reduce((acc, s) => acc + s.duration, 0);
  const weekTotal = weekDates.reduce((acc, d) => acc + d.sessions.length, 0);
  const weekDone = weekDates.reduce((acc, d) => acc + d.doneCount, 0);
  const weekMinutes = weekDates.reduce((acc, d) => acc + d.totalMin, 0);
  const maxDayMinutes = Math.max(1, ...weekDates.map((d) => d.totalMin));
  const activeReminders = state.items.filter((i) =>
    reminders.some((r) => r.id === reminderIdFor(i.id) && r.enabled),
  ).length;

  const shiftPeriod = (dir: -1 | 1) => {
    if (view === "day") {
      setFocusDate(shiftDateKey(focusDate, dir));
    } else if (view === "week") {
      setFocusDate(shiftDateKey(focusDate, dir * 7));
    } else {
      const d = dateFromKey(focusDate);
      d.setMonth(d.getMonth() + dir);
      setFocusDate(localDate(d));
    }
  };

  const periodHeading =
    view === "day"
      ? dateFromKey(focusDate).toLocaleDateString(undefined, {
          weekday: "long",
          month: "short",
          day: "numeric",
        })
      : view === "week"
        ? `${dateFromKey(weekDates[0].key).toLocaleDateString(undefined, { month: "short", day: "numeric" })} – ${dateFromKey(weekDates[6].key).toLocaleDateString(undefined, { month: "short", day: "numeric" })}`
        : monthInfo.label;

  const dayFocusSessions = itemsForDay(dateFromKey(focusDate).getDay());

  return (
    <div className="wk-page">
      <header className="td-header">
        <div>
          <h1>Activity planner</h1>
          <p className="td-subtitle">
            Plan workouts, yoga, and dance across your week with reminders.
          </p>
        </div>
        <button className="button primary" onClick={() => openAdd()}>
          <Plus size={15} /> Add session
        </button>
      </header>

      <div className="hm-kpis">
        <div className="hm-kpi">
          <span>Today</span>
          <strong className="td-nums">
            {todaySessions.length ? `${todayDone} / ${todaySessions.length}` : "Rest"}
          </strong>
          <small className="td-nums">
            {todaySessions.length ? `${todayMin} min planned` : "Recovery day"}
          </small>
        </div>
        <div className="hm-kpi">
          <span>This week</span>
          <strong className="td-nums">
            {weekDone} / {weekTotal}
          </strong>
          <small className="td-nums">
            {weekTotal ? `${Math.round((weekDone / weekTotal) * 100)}% complete` : "No workouts yet"}
          </small>
        </div>
        <div className="hm-kpi">
          <span>Weekly volume</span>
          <strong className="td-nums">{weekMinutes} min</strong>
          <small>
            {(weekMinutes / 60).toFixed(1)} hrs scheduled
          </small>
        </div>
        <div className="hm-kpi">
          <span>Reminders active</span>
          <strong className="td-nums">{activeReminders}</strong>
          <small>Synced to Reminders</small>
        </div>
      </div>

      {/* Empty state for first-time users */}
      {state.items.length === 0 && !formOpen && (
        <section className="wk-card" style={{ textAlign: "center", padding: "36px 24px" }}>
          <Dumbbell size={26} style={{ opacity: 0.45, marginBottom: 10 }} />
          <h2 style={{ fontSize: 18, marginBottom: 6 }}>No sessions planned yet</h2>
          <p className="td-subtitle" style={{ maxWidth: 440, margin: "0 auto 18px" }}>
            Add your own workouts, yoga, or dance routines — or preview the planner with a balanced sample week.
          </p>
          <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
            <button className="button primary" onClick={() => openAdd()}>
              <Plus size={15} /> Add session
            </button>
            <button
              className="button secondary"
              onClick={() => {
                setState((prev) => ({ ...prev, items: starterItems() }));
                onNotify("Loaded a sample week — edit or delete anything freely.");
              }}
            >
              Load sample week
            </button>
          </div>
        </section>
      )}

      {/* Add / Edit workout form */}
      {formOpen && (
        <form className="wk-form" onSubmit={submitForm}>
          <div className="sup-form-head">
            <strong>{editingId ? "Edit session" : "Plan a session"}</strong>
            <button
              type="button"
              className="icon-button"
              aria-label="Close form"
              onClick={() => resetForm()}
            >
              <X size={16} />
            </button>
          </div>
          <div className="wk-form-grid">
            <label>
              Activity name
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Running, Yoga, Dance, Boxing"
                maxLength={80}
                required
                autoFocus
              />
            </label>
            <label>
              Time
              <input
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                required
              />
            </label>
            <label>
              Duration (min)
              <input
                type="number"
                min={5}
                max={240}
                value={duration}
                onChange={(e) => setDuration(Number(e.target.value))}
              />
            </label>
          </div>
          <div className="wk-form-sub">
            <span className="wk-field-label">Category</span>
            <div className="wk-type-pills" role="group" aria-label="Activity category">
              {allTypes.map((t) => {
                const isCustom = !DEFAULT_TYPES.includes(t);
                const m = metaFor(t);
                return (
                  <span key={t} className="wk-pill-wrap">
                    <button
                      type="button"
                      aria-pressed={type === t}
                      style={
                        type === t
                          ? {
                              background: m.soft,
                              borderColor: m.color,
                              color: m.color,
                            }
                          : undefined
                      }
                      onClick={() => setType(t)}
                    >
                      {t}
                    </button>
                    {isCustom && (
                      <button
                        type="button"
                        className="wk-pill-del"
                        aria-label={`Remove category ${t}`}
                        title={`Remove ${t}`}
                        onClick={() => deleteCategory(t)}
                      >
                        <X size={10} />
                      </button>
                    )}
                  </span>
                );
              })}
              <button
                type="button"
                className="wk-new-cat-btn"
                onClick={() => setAddingCat((v) => !v)}
                aria-expanded={addingCat}
              >
                <Plus size={12} /> New category
              </button>
            </div>
            {addingCat && (
              <div className="wk-new-cat-row">
                <input
                  value={newCatName}
                  maxLength={28}
                  placeholder="e.g. Pilates, Swimming, Cycling"
                  aria-label="New category name"
                  onChange={(e) => setNewCatName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      createCategory();
                    } else if (e.key === "Escape") {
                      setAddingCat(false);
                    }
                  }}
                />
                <div className="wk-swatches" role="group" aria-label="Category color">
                  {SWATCH_PALETTE.map((sw, idx) => (
                    <button
                      key={sw.name}
                      type="button"
                      title={sw.name}
                      aria-label={`${sw.name} color`}
                      aria-pressed={newCatSwatch === idx}
                      className={`wk-swatch${newCatSwatch === idx ? " is-active" : ""}`}
                      style={{ background: sw.color }}
                      onClick={() => setNewCatSwatch(idx)}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  className="button primary wk-cat-add-btn"
                  disabled={!newCatName.trim()}
                  onClick={createCategory}
                >
                  Add
                </button>
                <button
                  type="button"
                  className="icon-button"
                  aria-label="Cancel new category"
                  onClick={() => {
                    setAddingCat(false);
                    setNewCatName("");
                  }}
                >
                  <X size={14} />
                </button>
              </div>
            )}
          </div>
          <div className="wk-form-sub">
            <span className="wk-field-label">Repeat on</span>
            <div className="wk-day-pills" role="group" aria-label="Repeat days">
              {WEEK_ORDER.map((dow) => {
                const active = days.includes(dow);
                return (
                  <button
                    key={dow}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setDays((prev) =>
                        prev.includes(dow)
                          ? prev.length > 1
                            ? prev.filter((x) => x !== dow)
                            : prev
                          : [...prev, dow],
                      );
                    }}
                  >
                    {DAY_SHORT[dow]}
                  </button>
                );
              })}
            </div>
          </div>
          <label className="wk-note-field">
            Notes (optional)
            <input
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Intervals, weights, distance, gym location…"
              maxLength={140}
            />
          </label>
          <div className="sup-reminder-row">
            <label className="sup-reminder-toggle">
              <input
                type="checkbox"
                checked={remind}
                onChange={(e) => setRemind(e.target.checked)}
              />
              <Bell size={14} />
              <span>Remind me at {formatClockLabel(time || "06:00")}</span>
            </label>
            <span className="sup-reminder-hint">
              {remind
                ? "Synced to Reminders for chosen days"
                : "No reminder scheduled"}
            </span>
          </div>
          <div className="sup-form-actions">
            {editingId && (
              <button
                type="button"
                className="button secondary wk-del-btn"
                onClick={() => deleteItem(editingId)}
              >
                <Trash2 size={14} /> Delete
              </button>
            )}
            <button type="button" className="button secondary" onClick={() => resetForm()}>
              Cancel
            </button>
            <button type="submit" className="button primary">
              <Check size={14} /> {editingId ? "Save changes" : "Save session"}
            </button>
          </div>
        </form>
      )}

      {/* Calendar toolbar */}
      <div className="wk-toolbar">
        <div className="wk-nav">
          <button
            className="icon-button"
            aria-label="Previous period"
            onClick={() => shiftPeriod(-1)}
          >
            <ChevronLeft size={17} />
          </button>
          <strong className="wk-period">{periodHeading}</strong>
          <button
            className="icon-button"
            aria-label="Next period"
            onClick={() => shiftPeriod(1)}
          >
            <ChevronRight size={17} />
          </button>
          {focusDate !== today && (
            <button
              className="button secondary wk-today-btn"
              onClick={() => setFocusDate(today)}
            >
              Today
            </button>
          )}
        </div>
        <div className="wk-views" role="tablist" aria-label="Calendar view">
          {(["week", "day", "month"] as const).map((v) => (
            <button
              key={v}
              type="button"
              role="tab"
              aria-selected={view === v}
              className={view === v ? "is-active" : ""}
              onClick={() => setView(v)}
            >
              {v[0].toUpperCase() + v.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* WEEK VIEW */}
      {view === "week" && (
        <div className="wk-week-grid" aria-label="Weekly workout schedule">
          {weekDates.map(({ key, d, dow, sessions, totalMin }) => {
            const isToday = key === today;
            const isSelected = key === focusDate;
            return (
              <div
                key={key}
                className={`wk-day-col${isToday ? " is-today" : ""}${isSelected ? " is-selected" : ""}`}
              >
                <button
                  type="button"
                  className="wk-day-head"
                  onClick={() => {
                    setFocusDate(key);
                    setView("day");
                  }}
                >
                  <span className="wk-day-name">{DAY_SHORT[dow]}</span>
                  <strong className="wk-day-num td-nums">{d.getDate()}</strong>
                  <small className="td-nums">
                    {totalMin > 0 ? `${totalMin}m` : "Rest"}
                  </small>
                </button>
                <div className="wk-day-cards">
                  {sessions.map((s) => {
                    const done = Boolean(state.completed[`${key}:${s.id}`]);
                    const hasRem = reminders.some(
                      (r) => r.id === reminderIdFor(s.id) && r.enabled,
                    );
                    const meta = metaFor(s.type);
                    return (
                      <article
                        key={s.id}
                        className={`wk-chip${done ? " is-done" : ""}`}
                        style={{
                          borderLeftColor: meta.color,
                          background: done ? "var(--surface-subtle)" : meta.soft,
                        }}
                        onClick={() => openEdit(s)}
                      >
                        <div className="wk-chip-top">
                          <span className="wk-chip-time td-nums">
                            {formatClockLabel(s.time)}
                          </span>
                          <button
                            type="button"
                            className={`wk-chip-check${done ? " is-done" : ""}`}
                            aria-label={`Mark ${s.title} on ${key} ${done ? "incomplete" : "done"}`}
                            aria-pressed={done}
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleDone(key, s.id);
                            }}
                          >
                            {done && <Check size={10} strokeWidth={3} />}
                          </button>
                        </div>
                        <strong>{s.title}</strong>
                        <div className="wk-chip-meta td-nums">
                          <span>{s.duration} min</span>
                          {hasRem && <Bell size={10} />}
                        </div>
                      </article>
                    );
                  })}
                  <button
                    type="button"
                    className="wk-add-slot"
                    aria-label={`Add workout for ${DAY_SHORT[dow]}`}
                    onClick={() => openAdd(dow, sessions.some((s) => slotForTime(s.time) === "Morning") ? "18:00" : "06:00")}
                  >
                    <Plus size={12} /> Add
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* DAY VIEW */}
      {view === "day" && (
        <div className="wk-day-agenda">
          {(["Morning", "Afternoon", "Evening"] as const).map((slot) => {
            const list = dayFocusSessions.filter(
              (s) => slotForTime(s.time) === slot,
            );
            return (
              <section key={slot} className="sup-group">
                <div className="sup-group-head">
                  <h2>{slot}</h2>
                  <button
                    type="button"
                    className="text-button wk-slot-add"
                    onClick={() =>
                      openAdd(
                        dateFromKey(focusDate).getDay(),
                        slot === "Morning"
                          ? "06:00"
                          : slot === "Afternoon"
                            ? "13:00"
                            : "18:00",
                      )
                    }
                  >
                    <Plus size={13} /> Add {slot.toLowerCase()}
                  </button>
                </div>
                {list.length ? (
                  <div className="sup-list">
                    {list.map((s) => {
                      const done = Boolean(
                        state.completed[`${focusDate}:${s.id}`],
                      );
                      const hasRem = reminders.some(
                        (r) => r.id === reminderIdFor(s.id) && r.enabled,
                      );
                      const meta = metaFor(s.type);
                      return (
                        <article
                          key={s.id}
                          className={`sup-row wk-agenda-row${done ? " is-done" : ""}`}
                          style={{ borderLeft: `3px solid ${meta.color}` }}
                        >
                          <button
                            type="button"
                            className={`sup-check${done ? " is-done" : ""}`}
                            aria-pressed={done}
                            aria-label={`Mark ${s.title} done`}
                            onClick={() => toggleDone(focusDate, s.id)}
                          >
                            {done && <Check size={14} strokeWidth={2.5} />}
                          </button>
                          <div className="sup-row-info">
                            <div className="sup-row-title">
                              <strong>{s.title}</strong>
                              <span
                                className="sup-dosage"
                                style={{
                                  background: meta.soft,
                                  color: meta.color,
                                }}
                              >
                                {s.type}
                              </span>
                              <span className="sup-rem-pill td-nums">
                                <Clock3 size={11} /> {formatClockLabel(s.time)} ·{" "}
                                {s.duration} min
                              </span>
                            </div>
                            {s.note && <p>{s.note}</p>}
                          </div>
                          <div className="sup-row-actions">
                            <button
                              type="button"
                              className={`icon-button sup-bell-btn${hasRem ? " is-on" : ""}`}
                              aria-label={
                                hasRem ? "Pause reminder" : "Enable reminder"
                              }
                              onClick={() => toggleReminder(s)}
                            >
                              {hasRem ? <Bell size={14} /> : <BellOff size={14} />}
                            </button>
                            <button
                              type="button"
                              className="icon-button"
                              aria-label={`Edit ${s.title}`}
                              onClick={() => openEdit(s)}
                            >
                              <Pencil size={14} />
                            </button>
                            <button
                              type="button"
                              className="icon-button"
                              aria-label={`Delete ${s.title}`}
                              onClick={() => deleteItem(s.id)}
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                ) : (
                  <p className="wk-rest-line">
                    No {slot.toLowerCase()} workout scheduled.
                  </p>
                )}
              </section>
            );
          })}
        </div>
      )}

      {/* MONTH VIEW */}
      {view === "month" && (
        <div className="wk-month-wrap">
          <div className="wk-month-dow" aria-hidden="true">
            {WEEK_ORDER.map((d) => (
              <span key={d}>{DAY_SHORT[d]}</span>
            ))}
          </div>
          <div className="wk-month-grid">
            {monthInfo.cells.map((cell) => {
              const list = itemsForDay(cell.dow);
              const isToday = cell.key === today;
              return (
                <button
                  key={cell.key}
                  type="button"
                  className={`wk-month-cell${!cell.inMonth ? " is-muted" : ""}${isToday ? " is-today" : ""}`}
                  onClick={() => {
                    setFocusDate(cell.key);
                    setView("day");
                  }}
                >
                  <span className="wk-month-num td-nums">{cell.day}</span>
                  <div className="wk-month-dots">
                    {list.slice(0, 3).map((s) => (
                      <i
                        key={s.id}
                        style={{ background: metaFor(s.type).color }}
                        title={`${formatClockLabel(s.time)} ${s.title}`}
                      />
                    ))}
                  </div>
                  {list.length > 0 && (
                    <span className="wk-month-count td-nums">
                      {list.length} {list.length === 1 ? "session" : "sessions"}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Weekly volume bar chart */}
      <section className="hm-chart-card">
        <div className="hm-chart-head">
          <strong>
            <Flame size={13} style={{ display: "inline", marginRight: 6, verticalAlign: -2 }} />
            Weekly training minutes
          </strong>
          <span className="td-nums">{weekMinutes} min total</span>
        </div>
        <div className="hm-bars" role="img" aria-label="Planned workout minutes by day">
          {weekDates.map((d, i) => {
            const h =
              d.totalMin > 0
                ? Math.max(8, Math.round((d.totalMin / maxDayMinutes) * 100))
                : 0;
            const isBest = d.totalMin > 0 && d.totalMin === maxDayMinutes;
            return (
              <div
                key={d.key}
                className={`hm-bar-col${isBest ? " is-best" : ""}`}
                title={`${DAY_SHORT[d.dow]}: ${d.totalMin} min (${d.sessions.length} sessions)`}
              >
                <span className="hm-bar-val td-nums">
                  {d.totalMin > 0 ? d.totalMin : ""}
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
                  {DAY_SHORT[d.dow].slice(0, 2)}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      <div className="wk-legend">
        {allTypes.map((t) => (
          <span key={t}>
            <i style={{ background: metaFor(t).color }} />
            {t}
          </span>
        ))}
        <span className="wk-legend-note">
          <CalendarIcon size={12} /> Click any workout to edit or set a reminder
          <Dumbbell size={12} style={{ marginLeft: 8 }} />
        </span>
      </div>
    </div>
  );
}

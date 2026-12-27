import { useEffect, useMemo, useState } from "react";
import { m as motion } from "motion/react";
import {
  Bell,
  BellOff,
  Check,
  Pencil,
  Pill,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { localDate } from "../lib/store";
import { readStored, writeStored } from "../services/storage";
import { formatClockLabel, type GenericReminder } from "../lib/planning";

type Slot = "Morning" | "Afternoon" | "Evening" | "Bedtime" | "Anytime";

type SupplementItem = {
  id: string;
  name: string;
  dosage: string;
  slot: Slot;
  note: string;
  reminderTime?: string; // "HH:MM"
  createdAt: number;
};

const SLOT_DEFAULT_TIME: Record<Slot, string> = {
  Morning: "08:00",
  Afternoon: "13:00",
  Evening: "18:30",
  Bedtime: "21:30",
  Anytime: "10:00",
};

function nextOccurrenceAtTime(hhmm: string, fromMs = Date.now()): number {
  const [h, m] = hhmm.split(":").map(Number);
  const d = new Date(fromMs);
  d.setHours(Number.isFinite(h) ? h : 9, Number.isFinite(m) ? m : 0, 0, 0);
  if (d.getTime() <= fromMs) d.setDate(d.getDate() + 1);
  return d.getTime();
}

const reminderIdFor = (supplementId: string) => `supplement:${supplementId}`;

type SupplementState = {
  items: SupplementItem[];
  logs: Record<string, string[]>; // date ("YYYY-MM-DD") -> checked item IDs
};

const SLOTS: readonly Slot[] = [
  "Morning",
  "Afternoon",
  "Evening",
  "Bedtime",
  "Anytime",
];

const STARTERS: readonly { name: string; dosage: string; slot: Slot; note: string }[] = [
  { name: "Vitamin D3", dosage: "2000 IU", slot: "Morning", note: "With breakfast" },
  { name: "Omega-3", dosage: "1000 mg", slot: "Afternoon", note: "With lunch" },
  { name: "Magnesium glycinate", dosage: "200 mg", slot: "Bedtime", note: "30 min before sleep" },
  { name: "Vitamin B12", dosage: "500 mcg", slot: "Morning", note: "" },
  { name: "Electrolytes", dosage: "1 serving", slot: "Anytime", note: "In water bottle" },
];

const STORAGE_KEY = "tdrop.supplements.v1";

function loadState(): SupplementState {
  const empty: SupplementState = { items: [], logs: {} };
  const unified = readStored<SupplementState>("supplementStack", empty);
  if (localStorage.getItem("tdrop.v1.supplementStack") !== null) return unified;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return empty;
    const parsed = JSON.parse(raw);
    const migrated: SupplementState = {
      items: Array.isArray(parsed.items) ? parsed.items : [],
      logs: parsed.logs && typeof parsed.logs === "object" ? parsed.logs : {},
    };
    writeStored("supplementStack", migrated);
    return migrated;
  } catch {
    return empty;
  }
}

function shiftDate(baseIso: string, deltaDays: number) {
  const d = new Date(`${baseIso}T12:00:00`);
  d.setDate(d.getDate() + deltaDays);
  return localDate(d);
}

function shortDay(iso: string) {
  const d = new Date(`${iso}T12:00:00`);
  return d.toLocaleDateString(undefined, { weekday: "short" });
}

export default function SupplementsPage({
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
  const [state, setState] = useState<SupplementState>(loadState);
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [dosage, setDosage] = useState("");
  const [slot, setSlot] = useState<Slot>("Morning");
  const [note, setNote] = useState("");
  const [remindEnabled, setRemindEnabled] = useState(true);
  const [remindTime, setRemindTime] = useState(SLOT_DEFAULT_TIME.Morning);

  useEffect(() => {
    writeStored("supplementStack", state);
  }, [state]);

  const checkedToday = useMemo(
    () =>
      (state.logs[today] ?? []).filter((id) =>
        state.items.some((item) => item.id === id),
      ),
    [state.logs, state.items, today],
  );

  const toggleItem = (id: string, date = today) => {
    setState((prev) => {
      const current = prev.logs[date] ?? [];
      const next = current.includes(id)
        ? current.filter((x) => x !== id)
        : [...current, id];
      return { ...prev, logs: { ...prev.logs, [date]: next } };
    });
  };

  const syncReminder = (
    item: SupplementItem,
    enabled: boolean,
    time: string,
  ) => {
    const rid = reminderIdFor(item.id);
    onReminders((list) => {
      const rest = list.filter((r) => r.id !== rid);
      if (!enabled) return rest;
      return [
        ...rest,
        {
          id: rid,
          title: `Take ${item.name}${item.dosage ? ` (${item.dosage})` : ""}`,
          note: item.note || `${item.slot} supplement`,
          when: nextOccurrenceAtTime(time, Date.now()),
          repeat: "daily",
          enabled: true,
          done: false,
        },
      ];
    });
  };

  const resetForm = () => {
    setName("");
    setDosage("");
    setSlot("Morning");
    setNote("");
    setRemindEnabled(true);
    setRemindTime(SLOT_DEFAULT_TIME.Morning);
    setEditingId(null);
    setFormOpen(false);
  };

  const openEdit = (item: SupplementItem) => {
    const linked = reminders.find((r) => r.id === reminderIdFor(item.id));
    setEditingId(item.id);
    setName(item.name);
    setDosage(item.dosage);
    setSlot(item.slot);
    setNote(item.note);
    setRemindEnabled(Boolean(linked?.enabled));
    setRemindTime(item.reminderTime ?? SLOT_DEFAULT_TIME[item.slot]);
    setFormOpen(true);
  };

  const submitForm = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    const savedTime = remindTime || SLOT_DEFAULT_TIME[slot];
    if (editingId) {
      const existing = state.items.find((it) => it.id === editingId);
      const updated: SupplementItem = {
        id: editingId,
        name: trimmed,
        dosage: dosage.trim(),
        slot,
        note: note.trim(),
        reminderTime: savedTime,
        createdAt: existing?.createdAt ?? Date.now(),
      };
      setState((prev) => ({
        ...prev,
        items: prev.items.map((it) => (it.id === editingId ? updated : it)),
      }));
      syncReminder(updated, remindEnabled, savedTime);
      onNotify(
        remindEnabled
          ? `Updated · daily reminder at ${formatClockLabel(savedTime)}`
          : "Supplement updated.",
      );
    } else {
      const item: SupplementItem = {
        id: crypto.randomUUID(),
        name: trimmed,
        dosage: dosage.trim(),
        slot,
        note: note.trim(),
        reminderTime: savedTime,
        createdAt: Date.now(),
      };
      setState((prev) => ({ ...prev, items: [...prev.items, item] }));
      syncReminder(item, remindEnabled, savedTime);
      onNotify(
        remindEnabled
          ? `Added with daily reminder at ${formatClockLabel(savedTime)}`
          : "Supplement added.",
      );
    }
    resetForm();
  };

  const toggleItemReminder = (item: SupplementItem) => {
    const rid = reminderIdFor(item.id);
    const existing = reminders.find((r) => r.id === rid);
    const time = item.reminderTime ?? SLOT_DEFAULT_TIME[item.slot];
    if (existing?.enabled) {
      onReminders((list) =>
        list.map((r) => (r.id === rid ? { ...r, enabled: false } : r)),
      );
      onNotify(`Reminder paused for ${item.name}`);
    } else {
      syncReminder(item, true, time);
      onNotify(
        `Daily reminder set for ${item.name} at ${formatClockLabel(time)}`,
      );
    }
  };

  const addStarter = (s: (typeof STARTERS)[number]) => {
    if (state.items.some((i) => i.name.toLowerCase() === s.name.toLowerCase())) {
      return;
    }
    const item: SupplementItem = {
      id: crypto.randomUUID(),
      ...s,
      reminderTime: SLOT_DEFAULT_TIME[s.slot],
      createdAt: Date.now(),
    };
    setState((prev) => ({
      ...prev,
      items: [...prev.items, item],
    }));
    syncReminder(item, true, SLOT_DEFAULT_TIME[s.slot]);
    onNotify(
      `Added ${s.name} · daily reminder at ${formatClockLabel(SLOT_DEFAULT_TIME[s.slot])}`,
    );
  };

  const deleteItem = (id: string) => {
    setState((prev) => {
      const nextLogs: Record<string, string[]> = {};
      for (const [d, list] of Object.entries(prev.logs)) {
        nextLogs[d] = list.filter((x) => x !== id);
      }
      return {
        items: prev.items.filter((i) => i.id !== id),
        logs: nextLogs,
      };
    });
    const rid = reminderIdFor(id);
    onReminders((list) => list.filter((r) => r.id !== rid));
  };

  const analytics = useMemo(() => {
    const total = state.items.length;
    const itemIds = new Set(state.items.map((i) => i.id));
    const days7 = Array.from({ length: 7 }, (_, i) => {
      const date = shiftDate(today, i - 6);
      const done = (state.logs[date] ?? []).filter((id) => itemIds.has(id)).length;
      const pct = total > 0 ? Math.round((done / total) * 100) : 0;
      return { date, label: shortDay(date), done, total, pct };
    });
    const adherence7 = total
      ? Math.round(
          days7.reduce((sum, d) => sum + d.pct, 0) / days7.length,
        )
      : 0;

    // Streak of days with at least all supplements taken (or ≥1 if items exist)
    let streak = 0;
    if (total > 0) {
      let cursor = today;
      const todayDone = checkedToday.length >= total;
      if (!todayDone) cursor = shiftDate(today, -1);
      for (let i = 0; i < 365; i++) {
        const done = (state.logs[cursor] ?? []).filter((id) =>
          itemIds.has(id),
        ).length;
        if (done >= total) {
          streak++;
          cursor = shiftDate(cursor, -1);
        } else {
          break;
        }
      }
    }
    return { days7, adherence7, streak };
  }, [state.items, state.logs, today, checkedToday.length]);

  const total = state.items.length;
  const doneCount = checkedToday.length;
  const todayPct = total > 0 ? Math.round((doneCount / total) * 100) : 0;
  const grouped = SLOTS.map((s) => ({
    slot: s,
    items: state.items.filter((i) => i.slot === s),
  })).filter((g) => g.items.length > 0);

  return (
    <div className="sup-page">
      <header className="td-header">
        <div>
          <h1>Supplements</h1>
          <p className="td-subtitle">
            Track your daily stack, dosage, timing, and consistency.
          </p>
        </div>
        <button
          className="button primary"
          onClick={() => {
            resetForm();
            setFormOpen(true);
          }}
        >
          <Plus size={15} /> Add supplement
        </button>
      </header>

      <div className="hm-kpis">
        <div className="hm-kpi">
          <span>Today</span>
          <strong className="td-nums">
            {total > 0 ? `${doneCount} / ${total}` : "—"}
          </strong>
          <small className="td-nums">
            {total > 0 ? `${todayPct}% complete` : "Add your first item"}
          </small>
        </div>
        <div className="hm-kpi">
          <span>7-day adherence</span>
          <strong className="td-nums">
            {total > 0 ? `${analytics.adherence7}%` : "—"}
          </strong>
          <small>Average completion</small>
        </div>
        <div className="hm-kpi">
          <span>Full-day streak</span>
          <strong className="td-nums">
            {analytics.streak} {analytics.streak === 1 ? "day" : "days"}
          </strong>
          <small>All items checked off</small>
        </div>
        <div className="hm-kpi">
          <span>Active stack</span>
          <strong className="td-nums">{total}</strong>
          <small>Saved on this device</small>
        </div>
      </div>

      {total > 0 && (
        <div className="sup-progress-wrap" aria-label={`Today ${todayPct}% complete`}>
          <div className="sup-progress-bar">
            <motion.i
              initial={false}
              animate={{ width: `${todayPct}%` }}
              transition={{ duration: 0.45, ease: [0.23, 1, 0.32, 1] }}
            />
          </div>
          <span className="td-nums">
            {todayPct === 100
              ? "All done for today"
              : `${doneCount} of ${total} taken`}
          </span>
        </div>
      )}

      {formOpen && (
        <form className="sup-form" onSubmit={submitForm}>
          <div className="sup-form-head">
            <strong>{editingId ? "Edit supplement" : "New supplement"}</strong>
            <button
              type="button"
              className="icon-button"
              aria-label="Close form"
              onClick={resetForm}
            >
              <X size={16} />
            </button>
          </div>
          <div className="sup-form-grid">
            <label>
              Name
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Vitamin D3"
                maxLength={80}
                required
                autoFocus
              />
            </label>
            <label>
              Dosage
              <input
                value={dosage}
                onChange={(e) => setDosage(e.target.value)}
                placeholder="e.g. 2000 IU"
                maxLength={40}
              />
            </label>
            <label>
              Time of day
              <select
                value={slot}
                onChange={(e) => {
                  const next = e.target.value as Slot;
                  setSlot(next);
                  if (!editingId) setRemindTime(SLOT_DEFAULT_TIME[next]);
                }}
              >
                {SLOTS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Note (optional)
              <input
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="With food, glass of water…"
                maxLength={120}
              />
            </label>
          </div>
          <div className="sup-reminder-row">
            <label className="sup-reminder-toggle">
              <input
                type="checkbox"
                checked={remindEnabled}
                onChange={(e) => setRemindEnabled(e.target.checked)}
              />
              <Bell size={14} />
              <span>Remind me daily</span>
            </label>
            <input
              type="time"
              aria-label="Daily reminder time"
              value={remindTime}
              disabled={!remindEnabled}
              onChange={(e) => setRemindTime(e.target.value)}
            />
            <span className="sup-reminder-hint">
              {remindEnabled
                ? `Synced to Reminders · ${formatClockLabel(remindTime || SLOT_DEFAULT_TIME[slot])}`
                : "No reminder scheduled"}
            </span>
          </div>
          <div className="sup-form-actions">
            <button type="button" className="button secondary" onClick={resetForm}>
              Cancel
            </button>
            <button type="submit" className="button primary">
              <Check size={14} /> {editingId ? "Save changes" : "Add to stack"}
            </button>
          </div>
        </form>
      )}

      {grouped.length > 0 ? (
        <div className="sup-groups">
          {grouped.map((group) => (
            <section key={group.slot} className="sup-group">
              <div className="sup-group-head">
                <h2>{group.slot}</h2>
                <span className="td-nums">
                  {group.items.filter((i) => checkedToday.includes(i.id)).length}
                  /{group.items.length}
                </span>
              </div>
              <div className="sup-list">
                {group.items.map((item) => {
                  const done = checkedToday.includes(item.id);
                  const linked = reminders.find(
                    (r) => r.id === reminderIdFor(item.id),
                  );
                  const reminderOn = Boolean(linked?.enabled);
                  const displayTime =
                    item.reminderTime ?? SLOT_DEFAULT_TIME[item.slot];
                  return (
                    <article
                      key={item.id}
                      className={`sup-row${done ? " is-done" : ""}`}
                    >
                      <button
                        type="button"
                        className={`sup-check${done ? " is-done" : ""}`}
                        aria-pressed={done}
                        aria-label={`Mark ${item.name} ${done ? "not taken" : "taken"}`}
                        onClick={() => toggleItem(item.id)}
                      >
                        {done && <Check size={14} strokeWidth={2.5} />}
                      </button>
                      <div className="sup-row-info">
                        <div className="sup-row-title">
                          <strong>{item.name}</strong>
                          {item.dosage && (
                            <span className="sup-dosage">{item.dosage}</span>
                          )}
                          {reminderOn && (
                            <span className="sup-rem-pill td-nums">
                              <Bell size={11} /> {formatClockLabel(displayTime)}
                            </span>
                          )}
                        </div>
                        {item.note && <p>{item.note}</p>}
                      </div>
                      <div
                        className="sup-7d"
                        aria-label={`Last 7 days for ${item.name}`}
                      >
                        {analytics.days7.map((d) => {
                          const hit = (state.logs[d.date] ?? []).includes(
                            item.id,
                          );
                          return (
                            <button
                              key={d.date}
                              type="button"
                              className={`sup-dot${hit ? " is-on" : ""}${d.date === today ? " is-today" : ""}`}
                              title={`${d.label}: ${hit ? "Taken" : "Not logged"}`}
                              aria-label={`${item.name} on ${d.date}: ${hit ? "taken" : "not taken"}`}
                              onClick={() => toggleItem(item.id, d.date)}
                            />
                          );
                        })}
                      </div>
                      <div className="sup-row-actions">
                        <button
                          type="button"
                          className={`icon-button sup-bell-btn${reminderOn ? " is-on" : ""}`}
                          aria-pressed={reminderOn}
                          aria-label={
                            reminderOn
                              ? `Pause reminder for ${item.name}`
                              : `Enable daily reminder for ${item.name}`
                          }
                          title={
                            reminderOn
                              ? `Daily reminder on (${formatClockLabel(displayTime)}) — click to pause`
                              : `Enable daily reminder (${formatClockLabel(displayTime)})`
                          }
                          onClick={() => toggleItemReminder(item)}
                        >
                          {reminderOn ? (
                            <Bell size={14} />
                          ) : (
                            <BellOff size={14} />
                          )}
                        </button>
                        <button
                          type="button"
                          className="icon-button"
                          aria-label={`Edit ${item.name}`}
                          onClick={() => openEdit(item)}
                        >
                          <Pencil size={14} />
                        </button>
                        <button
                          type="button"
                          className="icon-button"
                          aria-label={`Delete ${item.name}`}
                          onClick={() => deleteItem(item.id)}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      ) : (
        <section className="sup-empty">
          <Pill size={30} strokeWidth={1.5} />
          <h2>Build your supplement checklist</h2>
          <p>
            Track only what you already take. Tap a starter below or add your
            own above.
          </p>
          <div className="sup-starters">
            {STARTERS.map((s) => (
              <button
                key={s.name}
                type="button"
                className="button secondary"
                onClick={() => addStarter(s)}
              >
                <Plus size={13} /> {s.name}
              </button>
            ))}
          </div>
        </section>
      )}

      {total > 0 && (
        <section className="hm-chart-card">
          <div className="hm-chart-head">
            <strong>Last 7 days</strong>
            <span>Completion %</span>
          </div>
          <div className="hm-bars" role="img" aria-label="7-day supplement completion">
            {analytics.days7.map((d, i) => (
              <div
                key={d.date}
                className={`hm-bar-col${d.pct === 100 ? " is-best" : ""}`}
                title={`${d.label}: ${d.done}/${d.total} (${d.pct}%)`}
              >
                <span className="hm-bar-val td-nums">
                  {d.done > 0 ? d.pct : ""}
                </span>
                <div className="hm-bar-track">
                  <motion.i
                    style={{ height: `${d.done > 0 ? Math.max(6, d.pct) : 0}%` }}
                    initial={{ scaleY: 0 }}
                    animate={{ scaleY: 1 }}
                    transition={{
                      duration: 0.4,
                      delay: i * 0.04,
                      ease: [0.23, 1, 0.32, 1],
                    }}
                  />
                </div>
                <span className="hm-bar-label">{d.label.slice(0, 2)}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      <p className="tracker-footnote">
        For personal routine tracking only — not medical advice. Data stays on
        this device.
      </p>
    </div>
  );
}

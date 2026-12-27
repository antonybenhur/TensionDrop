import { localDate } from "./store";
import { starterRoutines } from "./practices";
export type RoutineReminder = {
  id: string;
  routineId: string;
  enabled: boolean;
  mode: "interval" | "time";
  interval: number;
  time: string;
  days: number[];
  nextAt: number;
};
export type GenericReminder = {
  id: string;
  title: string;
  note: string;
  when: number;
  repeat: "none" | "interval" | "daily" | "weekly";
  intervalMinutes?: number;
  windowStart?: string;
  windowEnd?: string;
  days?: number[];
  enabled: boolean;
  done: boolean;
};

export const genericIntervalOptions = [
  { value: 15, label: "Every 15 min" },
  { value: 30, label: "Every 30 min" },
  { value: 45, label: "Every 45 min" },
  { value: 60, label: "Every 1 hour" },
  { value: 90, label: "Every 1.5 hours" },
  { value: 120, label: "Every 2 hours" },
  { value: 180, label: "Every 3 hours" },
  { value: 240, label: "Every 4 hours" },
  { value: 360, label: "Every 6 hours" },
  { value: 480, label: "Every 8 hours" },
  { value: 720, label: "Every 12 hours" },
] as const;

export function formatIntervalMinutes(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  if (minutes % 60 === 0) {
    const h = minutes / 60;
    return `${h} ${h === 1 ? "hr" : "hrs"}`;
  }
  return `${Number((minutes / 60).toFixed(1))} hrs`;
}

function parseClockMinutes(value?: string): number | null {
  if (!value) return null;
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(value);
  if (!match) return null;
  return Number(match[1]) * 60 + Number(match[2]);
}

export function formatClockLabel(value: string): string {
  const mins = parseClockMinutes(value);
  if (mins === null) return value;
  const d = new Date();
  d.setHours(Math.floor(mins / 60), mins % 60, 0, 0);
  return timeOfDay(d.getTime());
}

export function dailyFrequencyCount(
  intervalMinutes: number,
  windowStart?: string,
  windowEnd?: string,
): number {
  const step = Math.max(1, Math.round(intervalMinutes));
  const start = parseClockMinutes(windowStart);
  const end = parseClockMinutes(windowEnd);
  if (start === null || end === null || start === end) {
    return Math.max(1, Math.floor(1440 / step));
  }
  const span = end > start ? end - start : 1440 - start + end;
  return Math.max(1, Math.floor(span / step) + 1);
}

function formatDaysLabel(days: number[]): string {
  const order = [1, 2, 3, 4, 5, 6, 0];
  const unique = order.filter((d) => days.includes(d));
  return unique.map((d) => dayNames[d]).join(", ");
}

export function genericRepeatLabel(r: GenericReminder): string {
  if (r.repeat === "none") return "";
  const activeDays =
    r.days && r.days.length > 0 && r.days.length < 7 ? r.days : null;
  if (r.repeat === "daily") {
    return activeDays ? formatDaysLabel(activeDays) : "daily";
  }
  if (r.repeat === "weekly") {
    return activeDays ? formatDaysLabel(activeDays) : "weekly";
  }
  const every = `every ${formatIntervalMinutes(r.intervalMinutes ?? 60)}`;
  const windowLabel =
    r.windowStart && r.windowEnd && r.windowStart !== r.windowEnd
      ? `${formatClockLabel(r.windowStart)}–${formatClockLabel(r.windowEnd)}`
      : "all day";
  return activeDays
    ? `${every} · ${windowLabel} · ${formatDaysLabel(activeDays)}`
    : `${every} · ${windowLabel}`;
}
export type FastState = { started: number | null; target: number | null };
export type FastRecord = {
  id?: string;
  started?: number;
  ended: number;
  hours: number;
  target?: number | null;
  note?: string;
};
export const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
export function nextRoutineTime(r: RoutineReminder, from = Date.now()) {
  if (!r.days.length) return Infinity;
  const base = new Date(
    from + (r.mode === "interval" ? r.interval * 60000 : 0),
  );
  for (let offset = 0; offset < 9; offset++) {
    const candidate = new Date(base);
    candidate.setDate(base.getDate() + offset);
    if (r.mode === "time") {
      const [hour, minute] = r.time.split(":").map(Number);
      candidate.setHours(hour, minute, 0, 0);
    }
    if (candidate.getTime() > from && r.days.includes(candidate.getDay()))
      return candidate.getTime();
  }
  return from + 86400000;
}
export function makeRoutineReminder(routineId: string): RoutineReminder {
  return {
    id: crypto.randomUUID(),
    routineId,
    enabled: false,
    mode: "interval",
    interval: 60,
    time: "09:00",
    days: [0, 1, 2, 3, 4, 5, 6],
    nextAt: Date.now() + 3600000,
  };
}
export function migrateRoutineReminders() {
  try {
    const raw = localStorage.getItem("tdrop.v1.masterSchedule");
    const saved = JSON.parse(
      localStorage.getItem("tdrop.v1.masterRoutines") ?? "[]",
    );
    if (!raw) return [];
    const old = JSON.parse(raw);
    if (
      !old.enabled ||
      ![...starterRoutines, ...saved].some(
        (r: { id: string }) => r.id === old.routineId,
      )
    )
      return [];
    const migrated = {
      ...makeRoutineReminder(old.routineId),
      enabled: true,
      interval: Number(old.interval) || 60,
    };
    return [{ ...migrated, nextAt: nextRoutineTime(migrated) }];
  } catch {
    return [];
  }
}
export const timeOfDay = (at: number) =>
  new Date(at).toLocaleTimeString(undefined, {
    hour: "numeric",
    minute: "2-digit",
  });
export function whenLabel(at: number, now = Date.now()) {
  const d = new Date(at);
  return `${localDate(d) === localDate(new Date(now)) ? "Today" : d.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" })} · ${timeOfDay(at)}`;
}
export const hoursAndMinutes = (ms: number) => {
  const minutes = Math.max(0, Math.floor(ms / 60000));
  return `${Math.floor(minutes / 60)}h ${String(minutes % 60).padStart(2, "0")}m`;
};
export const durationClock = (ms: number) => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${String(Math.floor(s / 3600)).padStart(2, "0")}:${String(Math.floor(s / 60) % 60).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
};
export const dateTimeInput = (at: number) => {
  const d = new Date(at);
  return `${localDate(d)}T${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
};
export function nextGenericTime(r: GenericReminder, now = Date.now()) {
  const activeDays =
    r.days && r.days.length > 0 && r.days.length < 7 ? r.days : null;
  if (r.repeat === "interval") {
    const stepMs = Math.max(1, Math.round(r.intervalMinutes ?? 60)) * 60000;
    const startMin = parseClockMinutes(r.windowStart);
    const endMin = parseClockMinutes(r.windowEnd);
    const hasWindow =
      startMin !== null && endMin !== null && startMin !== endMin;

    const base = Math.max(r.when, now);
    let candidate = new Date(base + stepMs);
    candidate.setSeconds(0, 0);

    if (!hasWindow && !activeDays) return candidate.getTime();

    for (let i = 0; i < 14; i++) {
      if (hasWindow) {
        const mins = candidate.getHours() * 60 + candidate.getMinutes();
        if (endMin > startMin) {
          if (mins < startMin) {
            candidate.setHours(Math.floor(startMin / 60), startMin % 60, 0, 0);
          } else if (mins > endMin) {
            candidate.setDate(candidate.getDate() + 1);
            candidate.setHours(Math.floor(startMin / 60), startMin % 60, 0, 0);
          }
        } else if (mins > endMin && mins < startMin) {
          candidate.setHours(Math.floor(startMin / 60), startMin % 60, 0, 0);
        }
      }
      if (activeDays && !activeDays.includes(candidate.getDay())) {
        candidate.setDate(candidate.getDate() + 1);
        const h = hasWindow ? Math.floor(startMin / 60) : 0;
        const m = hasWindow ? startMin % 60 : 0;
        candidate.setHours(h, m, 0, 0);
        continue;
      }
      if (candidate.getTime() > now) return candidate.getTime();
      candidate = new Date(candidate.getTime() + stepMs);
    }
    return candidate.getTime();
  }
  const next = new Date(r.when);
  if (activeDays) {
    let guard = 0;
    while (
      (next.getTime() <= now || !activeDays.includes(next.getDay())) &&
      guard < 14
    ) {
      next.setDate(next.getDate() + 1);
      guard++;
    }
    return next.getTime();
  }
  const days = r.repeat === "weekly" ? 7 : 1;
  while (next.getTime() <= now) next.setDate(next.getDate() + days);
  return next.getTime();
}

// Provider pages verified 10 November 2026. Official players, no third-party rebroadcast.
export const radioStations = [
  {
    id: "dronezone",
    name: "Drone Zone",
    provider: "SomaFM",
    genre: "Ambient · Minimal beats",
    description:
      "Spacious textures for quiet concentration and a slower moment.",
    url: "https://somafm.com/dronezone/",
    tone: "forest",
  },
  {
    id: "deepspace",
    name: "Deep Space One",
    provider: "SomaFM",
    genre: "Deep ambient · Space music",
    description: "Slow electronic soundscapes with room to drift.",
    url: "https://somafm.com/deepspaceone/",
    tone: "mist",
  },
  {
    id: "groovesalad",
    name: "Groove Salad",
    provider: "SomaFM",
    genre: "Downtempo · Chillout",
    description: "An easy, gently rhythmic backdrop for your day.",
    url: "https://somafm.com/groovesalad/",
    tone: "sand",
  },
];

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
  repeat: "none" | "daily" | "weekly";
  enabled: boolean;
  done: boolean;
};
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
  const next = new Date(r.when);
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

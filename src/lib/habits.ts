import { localDate } from "./store";

export type HabitColor = "sage" | "mist" | "sand" | "clay";
export type Habit = {
  id: string;
  name: string;
  description: string;
  color: HabitColor;
  priority: boolean;
  startDate: string;
  createdAt: number;
  archived: boolean;
  plans: { from: string; days: number[] }[];
};
export type HabitStatus = "done" | "skipped" | "pending";
export type HabitLog = {
  habitId: string;
  date: string;
  status: HabitStatus;
  note: string;
};
export const habitDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
export const habitColors: Record<HabitColor, string> = {
  sage: "#c0d6a2",
  mist: "#abcabe",
  sand: "#d3c38f",
  clay: "#cda68d",
};
export const habitDate = (key: string) => new Date(`${key}T12:00:00`);
export const validHabitDate = (key: string) =>
  /^\d{4}-\d{2}-\d{2}$/.test(key) && localDate(habitDate(key)) === key;
export function shiftHabitDate(key: string, days: number) {
  const date = habitDate(key);
  date.setDate(date.getDate() + days);
  return localDate(date);
}
export function habitDateRange(from: string, through: string) {
  const result: string[] = [];
  for (let key = from; key <= through; key = shiftHabitDate(key, 1))
    result.push(key);
  return result;
}
export function habitPlan(habit: Habit, date: string) {
  return habit.plans.findLast((plan) => plan.from <= date)?.days ?? [];
}
export const habitDue = (habit: Habit, date: string) =>
  date >= habit.startDate &&
  habitPlan(habit, date).includes(habitDate(date).getDay());
export const habitLogKey = (habitId: string, date: string) =>
  `${habitId}:${date}`;
export const habitLogIndex = (logs: HabitLog[]) =>
  new Map(logs.map((log) => [habitLogKey(log.habitId, log.date), log]));
export function setHabitLog(
  logs: HabitLog[],
  habitId: string,
  date: string,
  status: HabitStatus,
  note?: string,
) {
  const previous = logs.find(
    (log) => log.habitId === habitId && log.date === date,
  );
  const next = {
    habitId,
    date,
    status,
    note: (note ?? previous?.note ?? "").slice(0, 500),
  };
  const other = logs.filter(
    (log) => log.habitId !== habitId || log.date !== date,
  );
  return status === "pending" && !next.note.trim() ? other : [...other, next];
}
export function changeHabitPlan(habit: Habit, from: string, days: number[]) {
  return [
    ...habit.plans.filter((plan) => plan.from < from),
    { from, days: [...days].sort() },
  ];
}
export function archiveHabit(habit: Habit, today: string): Habit {
  if (!habit.archived)
    return {
      ...habit,
      archived: true,
      plans: changeHabitPlan(habit, shiftHabitDate(today, 1), []),
    };
  const days = habit.plans.findLast((plan) => plan.days.length)?.days ?? [
    0, 1, 2, 3, 4, 5, 6,
  ];
  return {
    ...habit,
    archived: false,
    plans: changeHabitPlan(habit, today, days),
  };
}
export function habitStats(
  habit: Habit,
  index: Map<string, HabitLog>,
  today: string,
) {
  let completed = 0,
    current = 0,
    best = 0,
    due30 = 0,
    done30 = 0;
  const cutoff = shiftHabitDate(today, -29);
  for (const date of habitDateRange(habit.startDate, today)) {
    if (!habitDue(habit, date)) continue;
    const log = index.get(habitLogKey(habit.id, date));
    if (log?.status === "skipped") continue;
    const done = log?.status === "done";
    if (done) {
      completed++;
      current++;
      best = Math.max(best, current);
    } else if (date < today) current = 0;
    // An unfinished today is still pending, not a missed day.
    if (date >= cutoff && (date < today || done)) {
      due30++;
      if (done) done30++;
    }
  }
  return { completed, current, best, due30, done30 };
}
export function habitDaySummary(
  habits: Habit[],
  index: Map<string, HabitLog>,
  date: string,
) {
  let scheduled = 0,
    done = 0,
    skipped = 0;
  for (const habit of habits) {
    if (!habitDue(habit, date)) continue;
    scheduled++;
    const status = index.get(habitLogKey(habit.id, date))?.status;
    if (status === "done") done++;
    if (status === "skipped") skipped++;
  }
  return { scheduled, done, skipped, due: scheduled - skipped };
}
export const habitScheduleLabel = (days: number[]) =>
  days.length === 7
    ? "Every day"
    : days.map((day) => habitDays[day]).join(" · ");
export const habitDayLabel = (date: string) =>
  habitDate(date).toLocaleDateString(undefined, {
    weekday: "long",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
export function habitCsv(habits: Habit[], logs: HabitLog[]) {
  const cell = (text: string) =>
    `"${text.replace(/^[=+@\-\t\r]/, "'$&").replaceAll('"', '""')}"`;
  const names = new Map(habits.map((habit) => [habit.id, habit.name]));
  return [
    "Date,Habit,Status,Note",
    ...logs
      .slice()
      .sort((a, b) => b.date.localeCompare(a.date))
      .map((log) =>
        [log.date, names.get(log.habitId) ?? log.habitId, log.status, log.note]
          .map(cell)
          .join(","),
      ),
  ].join("\r\n");
}

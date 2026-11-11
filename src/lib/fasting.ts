import type { FastState } from "./planning";

/** A null target is a stopwatch, with no remaining time or goal progress. */
export function fastingTiming(fast: FastState, now: number) {
  const elapsed = fast.started === null ? 0 : Math.max(0, now - fast.started);
  const targetMs = fast.target === null ? null : fast.target * 3600000;
  const remaining = targetMs === null ? null : Math.max(0, targetMs - elapsed);
  return {
    elapsed,
    remaining,
    reached: fast.started !== null && remaining === 0,
    progress: targetMs === null ? null : Math.min(1, elapsed / targetMs),
  };
}

/** Educational time windows, not measured physiological boundaries. */
export const fastingPhases = [
  {
    id: "after-meal",
    from: 0,
    until: 6,
    range: "0–6 hours",
    title: "After your last meal",
    subtitle: "Digestion & absorption",
    description:
      "Your body is processing the meal and using or storing its nutrients. Meal size and composition affect how long this takes.",
    summary: "Digestion and absorption may still be underway.",
  },
  {
    id: "stored-fuel",
    from: 6,
    until: 12,
    range: "6–12 hours",
    title: "Drawing on stored fuel",
    subtitle: "The early fast",
    description:
      "The liver releases glucose from glycogen between meals. Fat also supplies energy; these fuel sources overlap throughout a fast.",
    summary: "Stored glycogen and fat help supply energy between meals.",
  },
  {
    id: "fuel-shift",
    from: 12,
    until: 24,
    range: "12–24 hours",
    title: "A gradual fuel shift",
    subtitle: "Fat use & early ketones",
    description:
      "As liver glycogen falls, reliance on fat and ketones may increase. The broader metabolic transition often falls around 12–36 hours and varies with food intake and activity.",
    summary:
      "Fat use and ketone production may be increasing. Ketosis is unconfirmed.",
  },
  {
    id: "extended-fast",
    from: 24,
    until: null,
    range: "24+ hours",
    title: "An extended fast",
    subtitle: "Ketones may rise further",
    description:
      "Ketone production may continue to increase. More time does not establish more benefit. Extended fasting needs individual medical guidance.",
    summary:
      "Ketones may rise further. Consider ending and seek medical guidance for extended fasting.",
  },
] as const;

export function fastingPhaseAt(elapsedMs: number) {
  const hours =
    Math.max(0, Number.isFinite(elapsedMs) ? elapsedMs : 0) / 3600000;
  return (
    fastingPhases.find(
      (phase) =>
        hours >= phase.from && (phase.until === null || hours < phase.until),
    ) ?? fastingPhases[0]
  );
}

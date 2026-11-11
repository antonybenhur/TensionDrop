// A brief, release-only adaptation. Sources and pacing rationale: SOMATIC-GUIDANCE.md.
export const somaticSteps = [
  {
    label: "Settle",
    title: "Let the chair support you.",
    instruction:
      "Rest your feet on the floor and your arms somewhere comfortable. Let your breathing find its usual rhythm.",
    reminder: "You don't need to change anything yet.",
    seconds: 20,
  },
  {
    label: "Jaw",
    title: "Give your jaw some room.",
    instruction:
      "Ease your teeth slightly apart. Let your tongue and the muscles around your mouth relax.",
    reminder: "A small softening is enough. Don't force your mouth open.",
    seconds: 20,
  },
  {
    label: "Shoulders",
    title: "Let your shoulders settle.",
    instruction:
      "Rest your hands and forearms. Notice whether your shoulders can ease away from your ears.",
    reminder: "Let them settle naturally, without pulling them down.",
    seconds: 20,
  },
  {
    label: "Breath",
    title: "Make room for an easy breath.",
    instruction:
      "Let your lower ribs and belly move gently as you breathe. Allow the breath to leave without pushing it out.",
    reminder:
      "Keep breathing comfortably. No breath holds or big breaths needed.",
    seconds: 20,
  },
  {
    label: "Pelvis",
    title: "Let go around your pelvis.",
    instruction:
      "As you breathe in comfortably, imagine the muscles between your sitting bones becoming softer and wider.",
    reminder:
      "Let go gently. Don't squeeze, push down, or strain. Skip this cue if it is uncomfortable.",
    seconds: 20,
  },
  {
    label: "Rest",
    title: "Stay here for a few breaths.",
    instruction:
      "Notice the support beneath your feet and seat. Let your jaw, shoulders, and belly stay as comfortable as they can.",
    reminder:
      "There is no need to feel perfectly relaxed. Return to your day gently.",
    seconds: 20,
  },
] as const;

export const SOMATIC_DURATION = somaticSteps.reduce(
  (sum, step) => sum + step.seconds,
  0,
);

export function somaticStepAt(elapsed: number, durations: readonly number[]) {
  let start = 0;
  for (let index = 0; index < durations.length; index++) {
    const end = start + durations[index];
    if (elapsed < end || index === durations.length - 1) {
      return { index, remaining: Math.max(0, end - elapsed) };
    }
    start = end;
  }
  return { index: 0, remaining: 0 };
}

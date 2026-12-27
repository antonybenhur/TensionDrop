import type { Practice, MasterRoutine } from "./practices";

const comfort =
  "Stay within an easy range. Stop at pain, tingling, numbness, dizziness, or discomfort. This is a general break, not treatment. Rest is always an option.";
export const wellnessPractices: Practice[] = [
  {
    id: "finger-rest",
    kind: "movement",
    name: "Open, then soften your fingers",
    description: "A small change from typing and gripping.",
    seconds: 60,
    focus: "Hands & wrists",
    sequence: {
      sheet: "fingers-woman-sequence",
      poses: ["Rest your fingers", "Open gently"],
    },
    setup:
      "Put down the mouse or phone. Support your forearms and keep wrists comfortable.",
    instructions: [
      "Let your fingers open gently, without spreading or straightening forcefully.",
      "Let the fingers return to a loose, resting shape. Keep your wrists easy.",
      "Repeat a few comfortable times, with a rest between movements. Less movement is fine.",
    ],
    note: comfort,
  },
  {
    id: "wrist-mobility",
    kind: "movement",
    name: "A little room for your wrists",
    description: "Easy wrist movement with supported forearms.",
    seconds: 60,
    focus: "Hands & wrists",
    sequence: {
      sheet: "wrists-woman-sequence",
      poses: ["Rest your wrist", "Move a little"],
    },
    setup:
      "Rest your forearms on a comfortable support with hands free to move. No weights or stretching tools.",
    instructions: [
      "Move one wrist a small amount up and down, without pulling with the other hand.",
      "Return to neutral and rest. Try the other wrist if comfortable.",
      "Keep the movement small and unforced. Stop rather than work through symptoms.",
    ],
    note: comfort,
  },
  {
    id: "forearm-rest",
    kind: "somatic",
    name: "Let your forearms rest",
    description: "Pause the grip and feel the support beneath your arms.",
    seconds: 60,
    focus: "Hands & arms",
    sketch: "release",
    setup:
      "Move your hands away from the keyboard. Support your forearms without a hard edge pressing into them.",
    instructions: [
      "Notice any gripping in your hands. Let the fingers rest loosely.",
      "Allow your forearms to feel their support. No massage or stretching is required.",
      "Before returning to work, try a lighter keyboard and mouse grip.",
    ],
    note: comfort,
  },
  {
    id: "standing-reset",
    kind: "movement",
    name: "One minute on your feet",
    description: "An optional change of position from sitting.",
    seconds: 60,
    focus: "Standing & walking",
    sequence: {
      sheet: "standing-woman-sequence",
      poses: ["Stand comfortably", "Shift gently"],
    },
    standing: true,
    seatedAlternative: "grounding",
    screenFree: true,
    setup:
      "If standing is comfortable, check for a clear space and a stable support. Otherwise use the seated alternative.",
    instructions: [
      "Stand at your own pace, with support if helpful. Keep breathing normally.",
      "Let your weight settle comfortably. You can gently shift position without balancing on one leg.",
      "Sit down or rest whenever you wish. There is no position you must hold.",
    ],
    note: comfort,
  },
  {
    id: "standing-mobility",
    kind: "movement",
    name: "An easy standing change",
    description: "A little comfortable movement, without a fixed posture.",
    seconds: 90,
    focus: "Standing & walking",
    sequence: {
      sheet: "standing-woman-sequence",
      poses: ["Find your support", "Change position gently"],
    },
    standing: true,
    seatedAlternative: "ankle-mobility",
    screenFree: true,
    setup:
      "Choose a clear, stable space beside a solid support. Use the seated ankle alternative if preferred.",
    instructions: [
      "Stand comfortably, holding support if useful. Let your arms rest.",
      "Try a small weight shift or a gentle ankle movement with both feet supported.",
      "Return to a comfortable stance, then sit or rest. Avoid movements that challenge balance.",
    ],
    note: comfort,
  },
  {
    id: "indoor-walk",
    kind: "movement",
    name: "A short indoor wander",
    description: "Two minutes away from the chair, if walking suits you.",
    seconds: 120,
    focus: "Standing & walking",
    sequence: {
      sheet: "walking-woman-sequence",
      poses: ["An easy step", "Continue at your pace"],
    },
    standing: true,
    seatedAlternative: "seated-march",
    screenFree: true,
    setup:
      "Choose a clear, familiar route. Keep mobility aids nearby if you use them. You do not need to watch the screen.",
    instructions: [
      "Walk at your own comfortable pace. No step count or speed target.",
      "Notice your surroundings and leave the screen behind. Rest whenever needed.",
      "Return when you are ready, even if the timer has not finished. A seated march is equally available.",
    ],
    note: comfort,
  },
  {
    id: "outdoor-walk",
    kind: "movement",
    name: "A little time outside",
    description: "An optional screen-free pause in a suitable outdoor space.",
    seconds: 300,
    focus: "Standing & walking",
    sequence: {
      sheet: "walking-woman-sequence",
      poses: ["An easy step", "Continue at your pace"],
    },
    standing: true,
    seatedAlternative: "quiet-awareness",
    screenFree: true,
    setup:
      "Only go outside if the route, weather, accessibility, and your surroundings suit you. Choose a seated quiet pause otherwise.",
    instructions: [
      "Leave the screen and choose your own comfortable route and pace.",
      "Pay attention to your surroundings. The timer is optional; you can return earlier or later.",
      "Take a moment to settle before returning to your work.",
    ],
    note: comfort,
  },
  {
    id: "five-senses",
    kind: "somatic",
    name: "Notice what is here",
    description:
      "A gentle five-senses grounding pause, with no test to complete.",
    seconds: 120,
    focus: "Grounding",
    sketch: "grounded-seat",
    setup:
      "Choose a supported position. Keep your eyes open or lower your gaze. Adapt or skip any sensory cue.",
    instructions: [
      "Notice a few things you can see or feel around you. There is no required number.",
      "Notice a nearby sound, a texture, or the temperature. Skip senses that are unavailable or uncomfortable.",
      "Return to the contact beneath you. You do not have to feel a particular way.",
    ],
    note: "These are optional attention cues, not treatment. Stop or choose an ordinary quiet pause if inward attention feels uncomfortable.",
  },
  {
    id: "nearby-sounds",
    kind: "somatic",
    name: "A moment to listen",
    description: "Notice ordinary sounds without needing to follow them.",
    seconds: 60,
    focus: "Grounding",
    sketch: "release",
    screenFree: true,
    setup:
      "Settle somewhere comfortable. If sound is uncomfortable or unavailable, notice a supported contact point instead.",
    instructions: [
      "Let your gaze rest away from the screen. Notice a sound, or the contact beneath your hands.",
      "Allow attention to move naturally. There is no need to search or label everything.",
      "Return gently to your surroundings when you choose.",
    ],
    note: "No particular feeling is required. You can pause, skip, or keep your eyes open.",
  },
  {
    id: "quiet-awareness",
    kind: "somatic",
    name: "One quiet minute",
    description: "Less to follow, and a little space to be.",
    seconds: 60,
    focus: "Grounding",
    sketch: "body-rest",
    screenFree: true,
    setup:
      "Choose a comfortable supported position. You can turn down other sounds and look away.",
    instructions: [
      "Let your attention rest on a neutral point around you, or the support beneath you.",
      "Breathe in your usual way. You do not need to clear your mind.",
      "Take your time returning. An unfinished thought can wait.",
    ],
    note: "A quiet pause is optional. Skip any cue that feels uncomfortable.",
  },
  {
    id: "shutdown-reflection",
    kind: "somatic",
    name: "Leave a note for tomorrow",
    description: "Set down an unfinished task and choose a place to resume.",
    seconds: 90,
    focus: "Workday shutdown",
    sketch: "reflection-woman",
    reflection: true,
    setup:
      "Use your daily note if helpful. Nothing needs to be finished before you stop working.",
    instructions: [
      "Write one outstanding task or a simple next step for tomorrow, if you wish.",
      "Notice one thing you did today, however small. Gratitude or reflection is optional.",
      "Choose to finish for now. Skipping this ritual carries no penalty.",
    ],
    note: "This note saves to today's daily notes on this device. Use the separate vent pad for text you do not want saved.",
  },
];
export type ThemePreference = "light" | "dark" | "system";
export type AccessibilityPreferences = {
  reducedMotion: boolean;
  highContrast: boolean;
  audioCues: boolean;
  textScale: number;
  seatedOnly: boolean;
  theme?: ThemePreference;
};
export const defaultAccessibility: AccessibilityPreferences = {
  reducedMotion: false,
  highContrast: false,
  audioCues: false,
  textScale: 1,
  seatedOnly: false,
  theme: "light",
};
export const quickCategories = [
  {
    id: "eyes",
    name: "Tired eyes",
    description: "Look away and let your gaze rest.",
    ids: ["eye:distance", "eye:blinking", "quiet-awareness"],
  },
  {
    id: "neck",
    name: "Neck and shoulders",
    description: "Support, a gentle turn, and an ordinary breath.",
    ids: ["shoulder-release", "neck-turns", "natural-breath"],
  },
  {
    id: "hands",
    name: "Tired hands and wrists",
    description: "Put down the grip and give your hands room.",
    ids: ["hands-release", "finger-rest", "forearm-rest"],
  },
  {
    id: "sitting",
    name: "Sitting too long",
    description: "An optional change of position, with seated alternatives.",
    ids: ["standing-reset", "indoor-walk", "natural-breath"],
  },
  {
    id: "stress",
    name: "Feeling stressed",
    description: "Notice your surroundings and the support beneath you.",
    ids: ["grounding", "five-senses", "natural-breath"],
  },
  {
    id: "tired",
    name: "Mentally tired",
    description: "A quiet pause with less to follow.",
    ids: ["quiet-awareness", "nearby-sounds", "natural-breath"],
  },
] as const;
export function adaptRoutine(
  routine: MasterRoutine,
  seatedOnly: boolean,
): MasterRoutine {
  if (!seatedOnly) return routine;
  return {
    ...routine,
    steps: routine.steps.map((step) => {
      const practice = wellnessPractices.find((p) => p.id === step.exerciseId);
      return practice?.standing
        ? { ...step, exerciseId: practice.seatedAlternative ?? "grounding" }
        : step;
    }),
  };
}
export function quickRoutine(
  category: string,
  duration: 120 | 240 | 420,
  seatedOnly = false,
): MasterRoutine {
  const c =
    quickCategories.find((c) => c.id === category) ?? quickCategories[0];
  return adaptRoutine(
    {
      id: "quick:" + c.id,
      name: c.name + " · a little reset",
      description: c.description,
      steps: c.ids.map((exerciseId, index) => ({
        key: "quick-" + index,
        exerciseId,
        seconds: duration / 3,
      })),
      youtubeUrl: "",
      musicStart: 0,
      musicVolume: 30,
    },
    seatedOnly,
  );
}

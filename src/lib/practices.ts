import { eyeExercises } from "./eyes";
import { wellnessPractices } from "./wellness";

export type LibraryKind = "somatic" | "movement" | "breathing";
export type MovementSequence = {
  sheet: string;
  poses: readonly [string, string];
};
export type Practice = {
  id: string;
  kind: LibraryKind;
  name: string;
  description: string;
  seconds: number;
  focus: string;
  setup: string;
  instructions: string[];
  note: string;
  sketch?: string;
  sequence?: MovementSequence;
  breath?: readonly [number, number];
  standing?: boolean;
  seatedAlternative?: string;
  screenFree?: boolean;
  reflection?: boolean;
};
export const libraries = {
  somatic: {
    name: "Somatic release",
    title: "A little less holding on.",
    description:
      "Notice the places you carry tension. Make a little room to soften.",
    sketch: "release",
    accent: "sage",
  },
  movement: {
    name: "Movement",
    title: "Make room to move.",
    description:
      "Step out of stillness. Small, comfortable movements for your working day.",
    sketch: "movement",
    accent: "sand",
  },
  breathing: {
    name: "Breathing",
    title: "Find your own rhythm.",
    description:
      "A quiet place to follow your breath, without needing to get it perfect.",
    sketch: "breathing",
    accent: "mist",
  },
} as const;
const soften =
  "Keep breathing normally. There is no need to force relaxation. Skip any cue that feels uncomfortable.";
const move =
  "Move within a comfortable range. Stop at pain or dizziness. Use a stable chair without wheels.";
const breathe =
  "Keep breaths gentle, without filling or emptying forcefully. If lightheaded or short of breath, stop and breathe normally. The visual pace is optional.";
export const practices: readonly Practice[] = [
  ...wellnessPractices,
  {
    id: "jaw-release",
    kind: "somatic",
    name: "Unclench your jaw",
    description: "Let your teeth part and your face soften.",
    seconds: 60,
    focus: "Jaw & face",
    sketch: "jaw-softening",
    setup: "Sit comfortably with your head supported in a neutral position.",
    instructions: [
      "Notice your face and jaw without changing anything yet.",
      "Let your teeth ease slightly apart. Rest your tongue comfortably.",
      "Allow your lips, forehead, and cheeks to soften. Keep your breath easy.",
    ],
    note: soften,
  },
  {
    id: "shoulder-release",
    kind: "somatic",
    name: "Let your shoulders settle",
    description: "Put down a little of what you are carrying.",
    seconds: 60,
    focus: "Shoulders",
    sketch: "release",
    setup: "Rest your forearms on a table or your lap.",
    instructions: [
      "Notice the weight of your arms resting on their support.",
      "Allow your shoulders to settle away from your ears without pulling them down.",
      "Stay with the support beneath your arms for a few easy breaths.",
    ],
    note: soften,
  },
  {
    id: "hands-release",
    kind: "somatic",
    name: "Soften your hands",
    description: "A quiet pause for busy fingers and forearms.",
    seconds: 60,
    focus: "Hands & arms",
    sketch: "resting-hands",
    setup: "Put down your phone or mouse. Support both forearms.",
    instructions: [
      "Rest your hands with your fingers loose. Notice any gripping.",
      "Allow your palms and fingers to soften. Avoid stretching or pulling.",
      "Notice the support under your forearms. Let your hands remain at rest.",
    ],
    note: soften,
  },
  {
    id: "grounding",
    kind: "somatic",
    name: "Find your support",
    description: "Feel the floor, the chair, and the present moment.",
    seconds: 90,
    focus: "Whole body",
    sketch: "grounded-seat",
    setup:
      "Sit with your feet resting on the floor, or choose another comfortable supported position.",
    instructions: [
      "Notice the contact between your feet and the surface beneath them.",
      "Feel where your seat and back are supported. You can keep your eyes open.",
      "Notice a few sounds around you, then return to the feeling of support.",
    ],
    note: soften,
  },
  {
    id: "body-scan",
    kind: "somatic",
    name: "A gentle body scan",
    description: "Move your attention through the body, one place at a time.",
    seconds: 120,
    focus: "Whole body",
    sketch: "body-rest",
    setup:
      "Choose a comfortable seated or lying position. No need to close your eyes.",
    instructions: [
      "Notice your face, jaw, and neck. Allow any softening that feels easy.",
      "Bring your attention to your shoulders, arms, and hands. Let them rest.",
      "Notice your torso, legs, and feet, then the support beneath your whole body.",
    ],
    note: soften,
  },
  {
    id: "belly-release",
    kind: "somatic",
    name: "Make space around your middle",
    description: "Let go of bracing for a few ordinary breaths.",
    seconds: 60,
    focus: "Torso",
    sketch: "breathing",
    setup:
      "Loosen restrictive clothing if comfortable and let your back rest against support.",
    instructions: [
      "Notice the usual movement around your lower ribs and belly.",
      "Let the muscles around your middle soften a little, without pushing outward.",
      "Allow your breathing to find its own size and rhythm.",
    ],
    note: soften,
  },
  {
    id: "seated-twist",
    kind: "movement",
    name: "An easy seated twist",
    description: "A small change of direction for your upper back.",
    seconds: 60,
    focus: "Seated",
    sequence: {
      sheet: "twist-sequence",
      poses: ["Face forward", "Turn gently"],
    },
    setup:
      "Use a stable chair. Sit upright with feet flat and arms crossed loosely over your chest.",
    instructions: [
      "Keep your hips facing forward. Gently turn your upper body left, within comfort.",
      "Hold for up to five seconds, return to centre, then try the right side.",
      "Alternate slowly, resting in the centre between turns. Fewer repetitions are fine.",
    ],
    note: move,
  },
  {
    id: "neck-turns",
    kind: "movement",
    name: "Look to either side",
    description: "Gentle neck turns with a pause at the centre.",
    seconds: 60,
    focus: "Seated",
    sequence: {
      sheet: "neck-sequence",
      poses: ["Look ahead", "Turn your head gently"],
    },
    setup: "Sit upright, shoulders comfortable, and look straight ahead.",
    instructions: [
      "Slowly turn your head left within a comfortable range. Hold for up to five seconds.",
      "Return to centre, then gently turn right and pause.",
      "Repeat slowly up to three times each side. Keep your shoulders still.",
    ],
    note: move,
  },
  {
    id: "chest-opening",
    kind: "movement",
    name: "Open across your chest",
    description: "Make some room after leaning toward a screen.",
    seconds: 60,
    focus: "Seated",
    sequence: {
      sheet: "chest-sequence-clean",
      poses: ["Rest your arms", "Open comfortably"],
    },
    setup:
      "Sit away from the chair back with feet flat. Give your arms enough space.",
    instructions: [
      "Let your arms rest slightly out to your sides, below shoulder height.",
      "Gently lift through your chest until you feel a comfortable stretch. Hold five to ten seconds.",
      "Return to rest before repeating. Keep your back comfortable and avoid arching.",
    ],
    note: move,
  },
  {
    id: "seated-march",
    kind: "movement",
    name: "A little seated march",
    description: "Alternate gentle lifts, with your chair for support.",
    seconds: 60,
    focus: "Seated",
    sequence: {
      sheet: "march-sequence",
      poses: ["Both feet resting", "Lift one knee gently"],
    },
    setup: "Sit upright on a stable chair. Hold its sides lightly if helpful.",
    instructions: [
      "With your knee bent, lift one foot a little within your comfortable range.",
      "Lower it with control, then try the other side.",
      "Alternate slowly, up to five lifts on each side. Rest whenever needed.",
    ],
    note: move,
  },
  {
    id: "ankle-mobility",
    kind: "movement",
    name: "Wake up your ankles",
    description: "Easy pointing and flexing for your feet.",
    seconds: 60,
    focus: "Seated",
    sequence: {
      sheet: "ankle-sequence",
      poses: ["Point your toes away", "Bring your toes back"],
    },
    setup: "Sit with your back comfortable. Hold the chair sides for support.",
    instructions: [
      "Straighten one leg a little and lift your foot comfortably off the floor.",
      "Gently point your toes away, then bring them back toward you, up to five times.",
      "Rest that foot, then try the other side. Keep the movement easy.",
    ],
    note: move,
  },
  {
    id: "natural-breath",
    kind: "breathing",
    name: "An unhurried breath",
    description: "Notice your breathing without changing its rhythm.",
    seconds: 120,
    focus: "At your own pace",
    sketch: "breathing",
    setup:
      "Sit or lie comfortably. Rest your hands wherever they feel supported.",
    instructions: [
      "Notice where you feel your breath most easily: nose, chest, or lower ribs.",
      "Follow a few ordinary breaths. There is no count to keep up with.",
      "When your attention wanders, gently return to the next breath.",
    ],
    note: breathe,
  },
  {
    id: "gentle-breath",
    kind: "breathing",
    name: "Gentle counted breathing",
    description: "An optional five-count in, and five-count out.",
    seconds: 300,
    focus: "Guided rhythm",
    sketch: "breathing",
    breath: [5, 5],
    setup:
      "Find a comfortable position with feet supported. The count is a guide, not a target.",
    instructions: [
      "Let air come in gently, through your nose if comfortable.",
      "Let the breath leave easily, through your mouth if comfortable.",
      "Repeat at a comfortable depth. Use a shorter count or your normal breath whenever needed.",
    ],
    note: breathe,
  },
  {
    id: "easy-breath",
    kind: "breathing",
    name: "An easy four-count",
    description: "A shorter visual rhythm, with no breath holds.",
    seconds: 120,
    focus: "Guided rhythm",
    sketch: "breathing",
    breath: [4, 4],
    setup:
      "Get comfortable and relax your hands. Follow only if the pace feels natural.",
    instructions: [
      "Breathe in gently as the circle grows. You do not need a large breath.",
      "Let the air out as the circle becomes smaller. Avoid pushing the breath out.",
      "Keep your face and shoulders at ease. Return to your own rhythm at any time.",
    ],
    note: breathe,
  },
];
export type RoutineStep = { key: string; exerciseId: string; seconds: number };
export type MasterRoutine = {
  id: string;
  name: string;
  description: string;
  steps: RoutineStep[];
  youtubeUrl: string;
  musicStart: number;
  musicVolume: number;
};
export type MasterResult = {
  exerciseId: string;
  seconds: number;
  completed: boolean;
};
export const exerciseOptions = [
  ...eyeExercises
    .filter((e) => !e.requiresPlan && e.seconds !== null)
    .map((e) => ({
      id: `eye:${e.id}`,
      name: e.name,
      description: e.description,
      kind: "eyes" as const,
      seconds: e.seconds!,
    })),
  ...practices.map((p) => ({
    id: p.id,
    name: p.name,
    description: p.description,
    kind: p.kind,
    seconds: p.seconds,
  })),
];
export const getPractice = (id: string) => practices.find((p) => p.id === id);
export const getOption = (id: string) =>
  exerciseOptions.find((p) => p.id === id);
export const categoryName = (kind: string) =>
  kind === "eyes" ? "Eye care" : (libraries[kind as LibraryKind]?.name ?? kind);
export const durationLabel = (seconds: number) =>
  seconds < 60
    ? `${seconds} sec`
    : `${Math.floor(seconds / 60)}${seconds % 60 ? `:${String(seconds % 60).padStart(2, "0")}` : ""} min`;
const steps = (ids: string[]) =>
  ids.map((id, i) => ({
    key: `step-${i}`,
    exerciseId: id,
    seconds: getOption(id)!.seconds,
  }));
export const starterRoutines: MasterRoutine[] = [
  {
    id: "master:complete",
    name: "The complete reset",
    description: "A little care for your eyes, your body, and your breath.",
    steps: steps([
      "eye:horizontal",
      "eye:infinity",
      "eye:distance",
      "jaw-release",
      "shoulder-release",
      "seated-twist",
      "easy-breath",
    ]),
    youtubeUrl: "",
    musicStart: 0,
    musicVolume: 30,
  },
  {
    id: "master:desk",
    name: "Between meetings",
    description: "A small pause, right where you are. Entirely seated.",
    steps: steps([
      "eye:distance",
      "hands-release",
      "seated-twist",
      "natural-breath",
    ]),
    youtubeUrl: "",
    musicStart: 0,
    musicVolume: 30,
  },
  {
    id: "master:evening",
    name: "Leave the day behind",
    description:
      "Let your gaze rest. Give your shoulders and breath some space.",
    steps: steps([
      "eye:palming",
      "shoulder-release",
      "body-scan",
      "natural-breath",
    ]),
    youtubeUrl: "",
    musicStart: 0,
    musicVolume: 30,
  },
  {
    id: "master:shutdown",
    name: "Finish the working day",
    description:
      "A note for tomorrow, a release for your hands and shoulders, and an easy breath.",
    steps: steps([
      "shutdown-reflection",
      "forearm-rest",
      "shoulder-release",
      "natural-breath",
    ]),
    youtubeUrl: "",
    musicStart: 0,
    musicVolume: 30,
  },
];
export function youtubeVideoId(value: string): string | null {
  try {
    const u = new URL(value);
    if (!["https:", "http:"].includes(u.protocol)) return null;
    if (
      ![
        "youtube.com",
        "www.youtube.com",
        "m.youtube.com",
        "youtu.be",
        "www.youtube-nocookie.com",
      ].includes(u.hostname)
    )
      return null;
    const id =
      u.hostname === "youtu.be"
        ? u.pathname.slice(1)
        : (u.searchParams.get("v") ??
          u.pathname.match(/^\/(?:embed|shorts|live)\/([\w-]+)$/)?.[1]);
    return id && /^[\w-]{11}$/.test(id) ? id : null;
  } catch {
    return null;
  }
}

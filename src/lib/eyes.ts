export type EyePattern =
  | "horizontal"
  | "vertical"
  | "diagonal"
  | "rectangle"
  | "hourglass"
  | "cross"
  | "circle"
  | "infinity"
  | "spiral"
  | "zigzag"
  | "horizontal-loops"
  | "vertical-loops"
  | "orbital";
export type EyeGroup = "tracking" | "rest" | "focus" | "guided";
export const eyePaces = [
  { seconds: 48, label: "Unhurried" },
  { seconds: 36, label: "Extra slow" },
  { seconds: 24, label: "Slow" },
  { seconds: 16, label: "Medium" },
  { seconds: 8, label: "Fast" },
] as const;
export const EYE_TRANSITION_SECONDS = 4;
export type EyeRoutine = {
  id: string;
  name: string;
  description: string;
  exerciseIds: readonly string[];
  seconds: number;
};
export type EyeExerciseResult = {
  exerciseId: string;
  seconds: number;
  completed: boolean;
};

const routineDefinitions = [
  {
    id: "routine:daily",
    name: "Daily eye reset",
    description:
      "Side to side, up and down, infinity, then a look into the distance.",
    exerciseIds: ["horizontal", "vertical", "infinity", "distance"],
  },
  {
    id: "routine:tracking",
    name: "Tracking flow",
    description: "Five different paths, with a screen-free pause to finish.",
    exerciseIds: [
      "horizontal",
      "vertical",
      "diagonal",
      "rectangle",
      "infinity",
      "distance",
    ],
  },
  {
    id: "routine:unwind",
    name: "Wind down",
    description: "Gentle blinking, a shaded rest, and a distant view.",
    exerciseIds: ["blinking", "palming", "distance"],
  },
] as const;
export type EyeExercise = {
  id: string;
  name: string;
  group: EyeGroup;
  source: "Eye7" | "Reference chart";
  sourceNumber?: number;
  description: string;
  seconds: number | null;
  pattern?: EyePattern;
  sketch?: "palming" | "near-far" | "temple";
  equipment?: string;
  requiresPlan?: boolean;
};

// Original, concise UI copy. Coverage and clinical boundaries: EYE-CARE-GUIDANCE.md.
export const eyeExercises: readonly EyeExercise[] = [
  {
    id: "palming",
    name: "Palming",
    group: "rest",
    source: "Eye7",
    sourceNumber: 1,
    description: "Shade closed eyes without pressing.",
    seconds: 120,
    sketch: "palming",
  },
  {
    id: "near-far",
    name: "Near & far focusing",
    group: "focus",
    source: "Eye7",
    sourceNumber: 2,
    description: "Alternate real near and distant targets.",
    seconds: 150,
    sketch: "near-far",
    equipment: "A thumb or pen, and a distant object.",
  },
  {
    id: "pencil",
    name: "Pencil push-ups",
    group: "guided",
    source: "Eye7",
    sourceNumber: 3,
    description: "Prescribed practice with a real pencil.",
    seconds: null,
    sketch: "near-far",
    equipment: "A real pencil and your prescribed exercise plan.",
    requiresPlan: true,
  },
  {
    id: "blinking",
    name: "Gentle blinking",
    group: "rest",
    source: "Eye7",
    sourceNumber: 4,
    description: "Slow, gentle complete blinks.",
    seconds: 80,
  },
  {
    id: "distance",
    name: "20–20–20 distance break",
    group: "rest",
    source: "Eye7",
    sourceNumber: 5,
    description: "Look away for a genuine screen break.",
    seconds: 20,
  },
  {
    id: "eye-rolling",
    name: "Eye rolling",
    group: "tracking",
    source: "Eye7",
    sourceNumber: 6,
    description: "Comfortable circles, with a direction change.",
    seconds: 60,
    pattern: "circle",
  },
  {
    id: "infinity",
    name: "Infinity loop",
    group: "tracking",
    source: "Eye7",
    sourceNumber: 7,
    description: "A slow figure eight across your screen.",
    seconds: 30,
    pattern: "infinity",
  },
  {
    id: "brock",
    name: "Brock string",
    group: "guided",
    source: "Eye7",
    sourceNumber: 8,
    description: "Use a real string and beads.",
    seconds: null,
    equipment: "A physical Brock string and your clinician’s setup.",
    requiresPlan: true,
  },
  {
    id: "zooming",
    name: "Thumb zooming",
    group: "guided",
    source: "Eye7",
    sourceNumber: 9,
    description: "Follow your real thumb as it moves.",
    seconds: null,
    sketch: "near-far",
    equipment: "Your thumb and guidance about a comfortable near point.",
    requiresPlan: true,
  },
  {
    id: "focus-shifting",
    name: "Focus shifting",
    group: "focus",
    source: "Eye7",
    sourceNumber: 10,
    description: "Move attention between two actual objects.",
    seconds: 120,
    sketch: "near-far",
    equipment: "Two actual targets at different distances.",
  },
  {
    id: "barrel",
    name: "Barrel card",
    group: "guided",
    source: "Eye7",
    sourceNumber: 11,
    description: "Use your prescribed physical barrel card.",
    seconds: null,
    equipment: "A real barrel card and your clinician’s instructions.",
    requiresPlan: true,
  },
  {
    id: "massage",
    name: "Massage around the eyes",
    group: "rest",
    source: "Eye7",
    sourceNumber: 12,
    description: "Light temple touch; avoid the eyeballs.",
    seconds: 120,
    sketch: "temple",
  },
  {
    id: "straight-ahead",
    name: "Straight-ahead rest",
    group: "rest",
    source: "Eye7",
    sourceNumber: 13,
    description: "Rest your gaze at eye level.",
    seconds: 60,
  },
  {
    id: "around-world",
    name: "Around the world",
    group: "tracking",
    source: "Eye7",
    sourceNumber: 14,
    description: "Follow a circle through four directions.",
    seconds: 120,
    pattern: "circle",
  },
  {
    id: "refocusing",
    name: "Refocusing",
    group: "focus",
    source: "Eye7",
    sourceNumber: 15,
    description: "Alternate targets, allowing time for clarity.",
    seconds: 120,
    sketch: "near-far",
    equipment: "A comfortable near target and a distant point.",
  },
  {
    id: "vertical",
    name: "Up & down",
    group: "tracking",
    source: "Reference chart",
    description: "An easy vertical sweep.",
    seconds: 30,
    pattern: "vertical",
  },
  {
    id: "horizontal",
    name: "Side to side",
    group: "tracking",
    source: "Reference chart",
    description: "A gentle sweep from left to right.",
    seconds: 30,
    pattern: "horizontal",
  },
  {
    id: "diagonal",
    name: "Diagonal sweeps",
    group: "tracking",
    source: "Reference chart",
    description: "Explore both diagonals at a comfortable range.",
    seconds: 45,
    pattern: "diagonal",
  },
  {
    id: "rectangle",
    name: "Rectangle",
    group: "tracking",
    source: "Reference chart",
    description: "Follow the four sides of an open frame.",
    seconds: 45,
    pattern: "rectangle",
  },
  {
    id: "hourglass",
    name: "Hourglass",
    group: "tracking",
    source: "Reference chart",
    description: "Vertical edges joined by a soft diagonal cross.",
    seconds: 45,
    pattern: "hourglass",
  },
  {
    id: "cross",
    name: "Cross & return",
    group: "tracking",
    source: "Reference chart",
    description: "Horizontal edges and two crossing diagonals.",
    seconds: 45,
    pattern: "cross",
  },
  {
    id: "zigzag",
    name: "Zigzag",
    group: "tracking",
    source: "Reference chart",
    description: "A measured series of peaks and valleys.",
    seconds: 45,
    pattern: "zigzag",
  },
  {
    id: "horizontal-loops",
    name: "Horizontal loops",
    group: "tracking",
    source: "Reference chart",
    description: "Small, connected loops moving across the view.",
    seconds: 60,
    pattern: "horizontal-loops",
  },
  {
    id: "vertical-loops",
    name: "Vertical loops",
    group: "tracking",
    source: "Reference chart",
    description: "Connected loops travelling down and back.",
    seconds: 60,
    pattern: "vertical-loops",
  },
  {
    id: "spiral",
    name: "Expanding spiral",
    group: "tracking",
    source: "Reference chart",
    description: "Unwind from the center, then return gently.",
    seconds: 60,
    pattern: "spiral",
  },
  {
    id: "orbital",
    name: "Orbital sweep",
    group: "tracking",
    source: "Reference chart",
    description: "Trace the horizontal oval in the globe diagram.",
    seconds: 45,
    pattern: "orbital",
  },
  {
    id: "finger-horizontal",
    name: "Finger targets · left & right",
    group: "focus",
    source: "Reference chart",
    description: "Alternate two real fingertip targets.",
    seconds: 60,
    sketch: "near-far",
    equipment: "Your hands, held comfortably away from your face.",
  },
  {
    id: "finger-diagonal",
    name: "Finger targets · diagonal",
    group: "focus",
    source: "Reference chart",
    description: "Place real targets on a gentle diagonal.",
    seconds: 60,
    sketch: "near-far",
    equipment: "Two fingertips at a comfortable viewing distance.",
  },
  {
    id: "finger-vertical",
    name: "Finger targets · up & down",
    group: "focus",
    source: "Reference chart",
    description: "Alternate a higher and lower fingertip.",
    seconds: 60,
    sketch: "near-far",
    equipment: "Two fingertips, without lifting your shoulders.",
  },
  {
    id: "finger-circles",
    name: "Finger circles",
    group: "guided",
    source: "Reference chart",
    description: "A physical fingertip-tracking practice.",
    seconds: null,
    sketch: "near-far",
    equipment: "Your clinician’s instructions for the two-finger pattern.",
    requiresPlan: true,
  },
];

export const eyeGroups: { id: EyeGroup | "all"; label: string }[] = [
  { id: "all", label: "All exercises" },
  { id: "tracking", label: "Tracking patterns" },
  { id: "rest", label: "Off-screen rests" },
  { id: "focus", label: "Focus & targets" },
  { id: "guided", label: "Clinician guided" },
];
export const getEyeExercise = (id: string) =>
  eyeExercises.find((exercise) => exercise.id === id) ??
  eyeExercises.find((exercise) => exercise.id === "infinity")!;
export const eyeRoutines: readonly EyeRoutine[] = routineDefinitions.map(
  (routine) => ({
    ...routine,
    seconds:
      routine.exerciseIds.reduce(
        (sum, id) => sum + (getEyeExercise(id).seconds ?? 0),
        0,
      ) +
      (routine.exerciseIds.length - 1) * EYE_TRANSITION_SECONDS,
  }),
);
export const getEyeRoutine = (id: string) =>
  eyeRoutines.find((routine) => routine.id === id);
export const getEyeSelection = (id: string) =>
  getEyeRoutine(id) ?? getEyeExercise(id);
export const eyeDurationLabel = (seconds: number | null) =>
  seconds === null
    ? "Your prescribed pace"
    : seconds < 60
      ? `${seconds} sec`
      : `${Math.floor(seconds / 60)}${seconds % 60 ? `:${String(seconds % 60).padStart(2, "0")}` : ""} min`;

type Point = { x: number; y: number };
const tau = Math.PI * 2;
function trace(vertices: Point[], t: number): Point {
  const scaled = (t % 1) * (vertices.length - 1);
  const index = Math.min(vertices.length - 2, Math.floor(scaled));
  const fraction = scaled - index;
  return {
    x:
      vertices[index].x +
      (vertices[index + 1].x - vertices[index].x) * fraction,
    y:
      vertices[index].y +
      (vertices[index + 1].y - vertices[index].y) * fraction,
  };
}
const points = (values: number[][]) => values.map(([x, y]) => ({ x, y }));
export function eyePatternPoint(pattern: EyePattern, t: number): Point {
  const a = t * tau;
  const u = t < 0.5 ? t * 2 : (1 - t) * 2;
  switch (pattern) {
    case "horizontal":
      return { x: 0.5 + 0.46 * Math.sin(a), y: 0.5 };
    case "vertical":
      return { x: 0.5, y: 0.5 + 0.44 * Math.sin(a) };
    case "diagonal":
      return trace(
        points([
          [0.5, 0.5],
          [0.95, 0.05],
          [0.5, 0.5],
          [0.05, 0.95],
          [0.5, 0.5],
          [0.05, 0.05],
          [0.5, 0.5],
          [0.95, 0.95],
          [0.5, 0.5],
        ]),
        t,
      );
    case "rectangle":
      return trace(
        points([
          [0.05, 0.05],
          [0.95, 0.05],
          [0.95, 0.95],
          [0.05, 0.95],
          [0.05, 0.05],
        ]),
        t,
      );
    case "hourglass":
      return trace(
        points([
          [0.05, 0.05],
          [0.05, 0.95],
          [0.95, 0.05],
          [0.95, 0.95],
          [0.05, 0.05],
        ]),
        t,
      );
    case "cross":
      return trace(
        points([
          [0.05, 0.05],
          [0.95, 0.05],
          [0.05, 0.95],
          [0.95, 0.95],
          [0.05, 0.05],
        ]),
        t,
      );
    case "circle":
      return { x: 0.5 + 0.45 * Math.sin(a), y: 0.5 - 0.45 * Math.cos(a) };
    case "infinity":
      return { x: 0.5 + 0.46 * Math.sin(a), y: 0.5 + 0.44 * Math.sin(2 * a) };
    case "spiral": {
      const r = 0.45 * u;
      return {
        x: 0.5 + r * Math.cos(u * tau * 3),
        y: 0.5 + r * Math.sin(u * tau * 3),
      };
    }
    case "zigzag":
      return trace(
        points([
          [0.05, 0.08],
          [0.23, 0.92],
          [0.41, 0.08],
          [0.59, 0.92],
          [0.77, 0.08],
          [0.95, 0.92],
          [0.77, 0.08],
          [0.59, 0.92],
          [0.41, 0.08],
          [0.23, 0.92],
          [0.05, 0.08],
        ]),
        t,
      );
    case "horizontal-loops":
      return {
        x: 0.08 + 0.84 * u + 0.055 * Math.sin(u * tau * 5),
        y: 0.5 + 0.43 * Math.cos(u * tau * 5),
      };
    case "vertical-loops":
      return {
        x: 0.5 + 0.43 * Math.cos(u * tau * 5),
        y: 0.08 + 0.84 * u + 0.055 * Math.sin(u * tau * 5),
      };
    case "orbital":
      return { x: 0.5 + 0.46 * Math.cos(a), y: 0.5 + 0.2 * Math.sin(a) };
  }
}

export function eyePatternPath(
  pattern: EyePattern,
  width: number,
  height: number,
  range = 1,
) {
  const round = pattern === "circle" || pattern === "spiral";
  const w = (round ? Math.min(width, height) : width) * range;
  const h = (round ? Math.min(width, height) : height) * range;
  return Array.from({ length: 601 }, (_, index) => {
    const point = eyePatternPoint(pattern, index / 600);
    const x = (width - w) / 2 + point.x * w;
    const y = (height - h) / 2 + point.y * h;
    return `${index ? "L" : "M"}${x.toFixed(2)},${y.toFixed(2)}`;
  }).join(" ");
}

export function eyeCue(exercise: EyeExercise, elapsed: number) {
  if (exercise.pattern)
    return {
      title: exercise.name,
      text:
        exercise.pattern === "circle"
          ? Math.floor(elapsed / 30) % 2
            ? "Follow the dot in the other direction."
            : "Follow the dot slowly. Keep the movement comfortable."
          : "Keep your head comfortable. Follow the dot, blinking naturally.",
      note: "A smaller range is fine. Stop if your eyes feel strained.",
    };
  if (exercise.id === "distance")
    return {
      title: "Let your gaze travel further.",
      text: "Look away from this screen at something about 20 feet / 6 metres away for 20 seconds.",
      note: "Keep your gaze easy. You do not need to stare.",
    };
  if (exercise.id === "blinking")
    return {
      title: elapsed % 8 < 2 ? "Close gently." : "Open softly.",
      text: "Let your eyelids meet without squeezing, then open comfortably. Blink normally between cues.",
      note: "These cues are optional. Keep your own comfortable rhythm.",
    };
  if (exercise.id === "palming")
    return {
      title: "A little less light.",
      text: "Let your eyelids rest. You can use cupped hands for shade, keeping pressure off your eyes.",
      note: "Hands are optional. Resting with your eyes closed is enough.",
    };
  if (exercise.id === "massage")
    return {
      title: "A lighter touch.",
      text: "With clean hands, make tiny, very light circles at your temples, outside the eye sockets.",
      note: "Keep your fingers off your eyeballs. Skip touch after an eye procedure, injury, or with irritation.",
    };
  if (exercise.id === "straight-ahead")
    return {
      title: "Let the room come into view.",
      text: "Find an easy point ahead of you, away from the screen. Rest your shoulders and let yourself blink.",
      note: "A soft gaze, without fixing or stretching your eyes.",
    };
  if (["near-far", "focus-shifting", "refocusing"].includes(exercise.id)) {
    const pace =
      exercise.id === "near-far"
        ? 15
        : exercise.id === "focus-shifting"
          ? 10
          : 5;
    const near = Math.floor(elapsed / pace) % 2 === 0;
    return {
      title: near
        ? "Notice your near target."
        : "Let your gaze move further away.",
      text: near
        ? "Look at your actual thumb, pen, or another comfortable near object. Give the image time to become clear."
        : "Look at your chosen object across the room or beyond. Let your eyes settle before switching again.",
      note: "A picture on this screen cannot change focus distance. Use real objects; stop at blur or double vision.",
    };
  }
  if (exercise.id.startsWith("finger-") && !exercise.requiresPlan)
    return {
      title:
        Math.floor(elapsed / 8) % 2
          ? "Gently find the second target."
          : "Gently find the first target.",
      text: "Use your two real fingertip targets. Keep them comfortably away from your face and alternate without rushing.",
      note: "Choose a small, comfortable movement. Keep blinking; do not force the range.",
    };
  return {
    title: "Follow your personal exercise plan.",
    text: "Use the real equipment and technique your eye-care professional has shown you.",
    note: "This guide has no prescribed timer or repetition target.",
  };
}

export const clinicianSteps: Record<string, { title: string; text: string }[]> =
  {
    pencil: [
      {
        title: "Prepare your real target.",
        text: "Use the pencil position and viewing distance in your plan.",
      },
      {
        title: "Move within your clear range.",
        text: "Move slowly as prescribed. Stop before the image splits or becomes uncomfortable.",
      },
      {
        title: "Rest and repeat as prescribed.",
        text: "Look away to relax between repetitions. Use your own prescribed count.",
      },
    ],
    brock: [
      {
        title: "Set up your physical string.",
        text: "Use the anchor, bead spacing, and head position your clinician showed you.",
      },
      {
        title: "Work with the prescribed bead.",
        text: "Follow your instructions about the bead and crossing strings. A screen drawing cannot replace the equipment.",
      },
      {
        title: "Change beads only as instructed.",
        text: "Take rests and use your personal repetition plan. Stop if symptoms worsen.",
      },
    ],
    barrel: [
      {
        title: "Use your actual barrel card.",
        text: "Use the card orientation and position in your clinician’s demonstration.",
      },
      {
        title: "Follow your target sequence.",
        text: "Use your prescribed order and keep the image clear and comfortable.",
      },
      {
        title: "Rest before continuing.",
        text: "Use the holding time and repetition count in your individual plan.",
      },
    ],
    zooming: [
      {
        title: "Begin at your comfortable distance.",
        text: "Hold your actual thumb at the position your eye-care professional recommends.",
      },
      {
        title: "Move slowly within your range.",
        text: "Stop before blur, double vision, or discomfort. Do not aim for a fixed distance from your nose.",
      },
      {
        title: "Return and rest.",
        text: "Follow the distance and repetition guidance in your plan.",
      },
    ],
    "finger-circles": [
      {
        title: "Set up the real fingertip targets.",
        text: "Use the positions demonstrated by your clinician.",
      },
      {
        title: "Use the prescribed circle pattern.",
        text: "Keep your movements small and comfortable. The reference drawing is not a personalized exercise plan.",
      },
      {
        title: "Rest between repetitions.",
        text: "Use your own prescribed number of repetitions and stop at symptoms.",
      },
    ],
  };

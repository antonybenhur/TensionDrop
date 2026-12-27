import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, m as motion } from "motion/react";
import {
  Bell,
  BellOff,
  Check,
  Clock3,
  Pause,
  Play,
  RotateCcw,
} from "lucide-react";
import { playCue, unlockCues } from "../services/audioCues";

type Preset = {
  id: string;
  name: string;
  focus: string;
  defaultMinutes: number;
  description: string;
  cues: readonly string[];
};

const presets: readonly Preset[] = [
  {
    id: "calm-presence",
    name: "Calm presence",
    focus: "Breath anchor",
    defaultMinutes: 5,
    description:
      "Rest your attention on the natural rhythm of your breathing.",
    cues: [
      "Sit comfortably and let your hands rest loosely.",
      "Notice the air moving in and out, without changing the pace.",
      "When your mind wanders, gently notice it and come back to your breath.",
      "Take one easy breath and slowly bring attention back to the room.",
    ],
  },
  {
    id: "mindful-pause",
    name: "Mindful pause",
    focus: "Quick reset",
    defaultMinutes: 2,
    description:
      "A brief stillness between tasks to clear mental clutter.",
    cues: [
      "Let go of the screen and soften your gaze.",
      "Feel the weight of your feet on the floor and your back supported.",
      "Release any tension around your jaw, eyes, and shoulders.",
      "Open your eyes when ready, carrying a little more space with you.",
    ],
  },
  {
    id: "body-scan",
    name: "Body scan",
    focus: "Full body",
    defaultMinutes: 7,
    description:
      "Move quietly through each part of the body, noticing without judging.",
    cues: [
      "Notice your forehead, eyes, and jaw. Let them soften slightly.",
      "Bring awareness to your neck, shoulders, arms, and resting hands.",
      "Sense your chest and belly rising and falling easily.",
      "Feel your hips, legs, and feet grounded on their support.",
    ],
  },
  {
    id: "open-awareness",
    name: "Letting thoughts pass",
    focus: "Open awareness",
    defaultMinutes: 5,
    description:
      "Observe sounds and thoughts like clouds drifting across an open sky.",
    cues: [
      "Listen to the quietest sounds around you without labeling them.",
      "Notice thoughts as they appear, without chasing or pushing them away.",
      "Rest in the quiet awareness holding each sensation.",
      "Return gently to the weight of your body before finishing.",
    ],
  },
  {
    id: "loving-kindness",
    name: "Loving-kindness",
    focus: "Compassion",
    defaultMinutes: 6,
    description:
      "Offer simple, steady wishes of ease to yourself and others.",
    cues: [
      "Silently wish yourself: May I be calm. May I be steady. May I be well.",
      "Bring someone you appreciate to mind and wish them the same ease.",
      "Extend a quiet wish of comfort to someone having a hard day.",
      "Pause in the warmth of that intention for a few unhurried breaths.",
    ],
  },
  {
    id: "deep-stillness",
    name: "Deep stillness",
    focus: "Silent timer",
    defaultMinutes: 10,
    description:
      "Unstructured quiet time with an optional start and finish chime.",
    cues: [
      "Find a sustainable posture you can hold without strain.",
      "Settle into silence. Nothing needs to be solved right now.",
      "Remain open to whatever is present in this moment.",
      "Notice how you feel as the timer draws gently to a close.",
    ],
  },
];

const durationChoices = [2, 5, 10, 15, 20] as const;

function formatClock(totalSeconds: number) {
  const s = Math.max(0, Math.ceil(totalSeconds));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
}

export default function MeditationPage({
  onComplete,
}: {
  onComplete: (seconds: number, label: string) => void;
}) {
  const [presetId, setPresetId] = useState(presets[0].id);
  const preset = presets.find((p) => p.id === presetId) ?? presets[0];
  const [minutes, setMinutes] = useState(preset.defaultMinutes);
  const [customOpen, setCustomOpen] = useState(false);
  const [customInput, setCustomInput] = useState(String(preset.defaultMinutes));
  const totalSeconds = minutes * 60;
  const [remaining, setRemaining] = useState(totalSeconds);
  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState(false);
  const [bell, setBell] = useState(true);
  const bellRef = useRef(bell);
  useEffect(() => {
    bellRef.current = bell;
  }, [bell]);
  const loggedRef = useRef(false);

  const selectPreset = (next: Preset) => {
    setPresetId(next.id);
    setMinutes(next.defaultMinutes);
    setCustomInput(String(next.defaultMinutes));
    setCustomOpen(
      !(durationChoices as readonly number[]).includes(next.defaultMinutes),
    );
    setRemaining(next.defaultMinutes * 60);
    setRunning(false);
    setFinished(false);
    loggedRef.current = false;
  };

  const selectMinutes = (m: number) => {
    const clamped = Math.max(1, Math.min(180, Math.round(m)));
    setMinutes(clamped);
    setCustomInput(String(clamped));
    setRemaining(clamped * 60);
    setRunning(false);
    setFinished(false);
    loggedRef.current = false;
  };

  const toggleRun = () => {
    if (finished) {
      setRemaining(totalSeconds);
      setFinished(false);
      loggedRef.current = false;
    }
    if (!running && bellRef.current) {
      unlockCues();
      playCue();
    }
    setRunning((r) => !r);
  };

  const reset = () => {
    setRunning(false);
    setFinished(false);
    setRemaining(totalSeconds);
    loggedRef.current = false;
  };

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          setRunning(false);
          setFinished(true);
          if (bellRef.current) playCue();
          if (!loggedRef.current) {
            loggedRef.current = true;
            onComplete(totalSeconds, preset.name);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, totalSeconds, onComplete, preset.name]);

  const progress = useMemo(
    () => (totalSeconds > 0 ? 1 - remaining / totalSeconds : 0),
    [remaining, totalSeconds],
  );
  const cueIndex = Math.min(
    preset.cues.length - 1,
    Math.floor(progress * preset.cues.length),
  );
  const activeCue = finished
    ? "Session complete. Take your time returning to your day."
    : preset.cues[cueIndex];

  return (
    <div className="med-page">
      <header className="td-header">
        <div>
          <h1>Meditation</h1>
          <p className="td-subtitle">
            Quiet timers and gentle cues to steady your mind.
          </p>
        </div>
        <button
          className="button secondary"
          onClick={() => {
            const next = !bell;
            setBell(next);
            if (next) {
              unlockCues();
              playCue();
            }
          }}
          aria-pressed={bell}
        >
          {bell ? <Bell size={14} /> : <BellOff size={14} />}
          {bell ? "Chime on" : "Chime off"}
        </button>
      </header>

      <div className="med-layout">
        <section className="med-stage" aria-label="Meditation timer">
          <div className="med-stage-head">
            <div>
              <span className="med-focus-badge">{preset.focus}</span>
              <h2>{preset.name}</h2>
            </div>
            <div className="med-duration-controls">
              <div
                className="med-durations"
                role="group"
                aria-label="Session length"
              >
                {durationChoices.map((m) => (
                  <button
                    key={m}
                    type="button"
                    aria-pressed={!customOpen && minutes === m}
                    onClick={() => {
                      setCustomOpen(false);
                      selectMinutes(m);
                    }}
                  >
                    {m}m
                  </button>
                ))}
                <button
                  type="button"
                  aria-pressed={customOpen}
                  onClick={() => {
                    setCustomOpen(true);
                    setCustomInput(String(minutes));
                  }}
                >
                  Custom
                </button>
              </div>
              {customOpen && (
                <label className="med-custom-input">
                  <span>Minutes</span>
                  <input
                    type="number"
                    min={1}
                    max={180}
                    step={1}
                    aria-label="Custom session minutes"
                    value={customInput}
                    onChange={(e) => {
                      const raw = e.target.value;
                      setCustomInput(raw);
                      const parsed = Number(raw);
                      if (Number.isFinite(parsed) && parsed >= 1 && parsed <= 180) {
                        const clamped = Math.round(parsed);
                        setMinutes(clamped);
                        setRemaining(clamped * 60);
                        setRunning(false);
                        setFinished(false);
                        loggedRef.current = false;
                      }
                    }}
                    onBlur={() => {
                      const parsed = Number(customInput);
                      if (!Number.isFinite(parsed) || parsed < 1) {
                        selectMinutes(1);
                      } else if (parsed > 180) {
                        selectMinutes(180);
                      } else {
                        selectMinutes(parsed);
                      }
                    }}
                  />
                  <span>min (1–180)</span>
                </label>
              )}
            </div>
          </div>

          <div className="med-dial-wrap">
            <motion.div
              className={`med-halo${running ? " is-breathing" : ""}`}
              animate={
                running
                  ? { scale: [1, 1.12, 1], opacity: [0.35, 0.7, 0.35] }
                  : { scale: 1, opacity: 0.25 }
              }
              transition={
                running
                  ? { duration: 8, repeat: Infinity, ease: "easeInOut" }
                  : { duration: 0.4 }
              }
              aria-hidden="true"
            />
            <svg
              className="med-ring"
              viewBox="0 0 220 220"
              width="220"
              height="220"
              aria-hidden="true"
            >
              <circle
                cx="110"
                cy="110"
                r="96"
                fill="none"
                stroke="var(--line-strong)"
                strokeWidth="5"
              />
              <motion.circle
                cx="110"
                cy="110"
                r="96"
                fill="none"
                stroke="var(--accent)"
                strokeWidth="5"
                strokeLinecap="round"
                transform="rotate(-90 110 110)"
                initial={false}
                animate={{ pathLength: Math.max(0.004, progress) }}
                transition={{ duration: 0.6, ease: [0.23, 1, 0.32, 1] }}
              />
            </svg>
            <div className="med-clock-center">
              <strong className="td-nums" aria-live="off">
                {formatClock(remaining)}
              </strong>
              <span>
                {finished
                  ? "Complete"
                  : running
                    ? `Step ${cueIndex + 1} of ${preset.cues.length}`
                    : `${minutes} min session`}
              </span>
            </div>
          </div>

          <div className="med-cue-box" aria-live="polite">
            <AnimatePresence mode="wait">
              <motion.p
                key={activeCue}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
              >
                {activeCue}
              </motion.p>
            </AnimatePresence>
          </div>

          <div className="med-controls">
            <button className="button primary med-primary-btn" onClick={toggleRun}>
              {running ? (
                <>
                  <Pause size={15} /> Pause
                </>
              ) : finished ? (
                <>
                  <Check size={15} /> Start again
                </>
              ) : (
                <>
                  <Play size={15} fill="currentColor" />{" "}
                  {remaining < totalSeconds ? "Resume" : "Begin session"}
                </>
              )}
            </button>
            <button
              className="button secondary"
              onClick={reset}
              disabled={!running && remaining === totalSeconds && !finished}
            >
              <RotateCcw size={14} /> Reset
            </button>
          </div>
        </section>

        <section className="med-presets" aria-label="Guided meditations">
          <h2>Guided sessions</h2>
          <div className="med-preset-list">
            {presets.map((item) => {
              const active = item.id === preset.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`med-preset-card${active ? " is-active" : ""}`}
                  aria-pressed={active}
                  onClick={() => selectPreset(item)}
                >
                  <div className="med-preset-top">
                    <strong>{item.name}</strong>
                    <span className="td-nums">
                      <Clock3 size={12} /> {item.defaultMinutes} min
                    </span>
                  </div>
                  <span className="med-preset-focus">{item.focus}</span>
                  <p>{item.description}</p>
                </button>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}

import {useReducedMotion} from "../hooks/useReducedMotion";
import { useEffect, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  Eye,
  Pause,
  Play,
  X,
} from "lucide-react";
import EyeCanvas from "./EyeCanvas";
import {
  clinicianSteps,
  eyeCue,
  eyeDurationLabel,
  eyePaces,
  type EyeExercise,
} from "../lib/eyes";
import { clock } from "../lib/store";

export default function EyeSession({
  exercise,
  cycleSeconds,
  range,
  onCycle,
  onRange,
  onClose,
  onBrowse,
  onComplete,
  onAutoComplete,
  routineContext,
}: {
  exercise: EyeExercise;
  cycleSeconds: number;
  range: number;
  onCycle: (value: number) => void;
  onRange: (value: number) => void;
  onClose: () => void;
  onBrowse: () => void;
  onComplete: (seconds: number) => void;
  onAutoComplete?: (seconds: number) => void;
  routineContext?: {
    name: string;
    index: number;
    exerciseNames: string[];
    onNext: (seconds: number) => void;
    onPrevious: (seconds: number) => void;
  };
}) {
  const [ready, setReady] = useState(Boolean(exercise.pattern));
  const [elapsed, setElapsed] = useState(0);
  const [paused, setPaused] = useState(false);
  const [manualStep, setManualStep] = useState(0);
  const reduced=useReducedMotion();
  const duration = exercise.seconds;
  const done = duration !== null && elapsed >= duration;
  const showDone = done && !routineContext;
  const cue = eyeCue(exercise, elapsed);
  const steps = clinicianSteps[exercise.id];
  useEffect(() => {
    if (!ready || paused || done) return;
    let last = Date.now();
    const timer = window.setInterval(() => {
      const now = Date.now();
      const delta = (now - last) / 1000;
      last = now;
      setElapsed((value) =>
        duration === null ? value + delta : Math.min(duration, value + delta),
      );
    }, 250);
    return () => clearInterval(timer);
  }, [ready, paused, done, duration]);
  useEffect(() => {
    if (!done || !onAutoComplete) return;
    const timer = window.setTimeout(
      () => onAutoComplete(Math.round(elapsed)),
      0,
    );
    return () => clearTimeout(timer);
  }, [done, elapsed, onAutoComplete]);
  const finish = () => onComplete(Math.round(elapsed));
  const displayCue = steps ? steps[manualStep] : cue;
  return (
    <Dialog.Root
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="session-backdrop" />
        <Dialog.Content
          className={`session eye-exercise-session ${exercise.pattern && !showDone ? "session--eyes" : "eye-guide-session"} ${routineContext ? "eye-routine-active" : ""}`}
        >
          <div className="session-top">
            <span className="eyebrow">
              <span className="status-dot" /> TENSIONDROP / EYE CARE
            </span>
            <div className="eye-session-top-actions">
              <button className="text-button" onClick={onBrowse}>
                <ArrowLeft size={13} /> Exercise library
              </button>
              <Dialog.Close
                className="icon-button"
                aria-label="Close eye exercise"
              >
                <X size={20} />
              </Dialog.Close>
            </div>
          </div>
          <div className="session-inner eye-session-inner">
            <span className="eyebrow">
              {showDone
                ? "TIME TO RETURN GENTLY"
                : exercise.requiresPlan
                  ? "YOUR PERSONAL PRACTICE"
                  : exercise.name.toUpperCase()}
            </span>
            <Dialog.Title>
              {showDone ? "A little change of focus." : exercise.name}
            </Dialog.Title>
            <Dialog.Description>
              {showDone
                ? "Give yourself a moment before returning to your screen."
                : exercise.pattern
                  ? cue.text
                  : exercise.description}
            </Dialog.Description>
            {routineContext && (
              <div className="eye-routine-context">
                <div>
                  <strong>{routineContext.name}</strong>
                  <span>
                    Exercise {routineContext.index + 1} of{" "}
                    {routineContext.exerciseNames.length} · {exercise.name}
                  </span>
                </div>
                <ol aria-label="Routine progress">
                  {routineContext.exerciseNames.map((name, index) => (
                    <li
                      key={name}
                      aria-current={
                        index === routineContext.index ? "step" : undefined
                      }
                      className={index < routineContext.index ? "visited" : ""}
                      title={name}
                    >
                      <span className="sr-only">
                        {index + 1}. {name}
                      </span>
                    </li>
                  ))}
                </ol>
              </div>
            )}
            {showDone ? (
              <div className="session-complete">
                <Check size={54} strokeWidth={1} />
              </div>
            ) : exercise.pattern ? (
              <>
                <EyeCanvas
                  pattern={exercise.pattern}
                  paused={paused}
                  reduced={reduced}
                  cycleSeconds={cycleSeconds}
                  range={range}
                  reverse={
                    exercise.pattern === "circle" &&
                    Math.floor(elapsed / 30) % 2 === 1
                  }
                />
                <div className="eye-canvas-settings">
                  <label>
                    Pace
                    <select
                      aria-label="Exercise tracking pace"
                      value={cycleSeconds}
                      onChange={(e) => onCycle(Number(e.target.value))}
                    >
                      {eyePaces.map((pace) => (
                        <option key={pace.seconds} value={pace.seconds}>
                          {pace.label}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Range
                    <select
                      aria-label="Exercise movement range"
                      value={range}
                      onChange={(e) => onRange(Number(e.target.value))}
                    >
                      <option value={1}>Full screen</option>
                      <option value={0.7}>Smaller</option>
                    </select>
                  </label>
                </div>
              </>
            ) : (
              <div
                className={`eye-guide-content ${exercise.sketch ? "has-sketch" : ""}`}
              >
                {exercise.sketch ? (
                  <img
                    className="eye-session-sketch"
                    src={`/sketches/${exercise.sketch}.webp`}
                    alt={
                      exercise.sketch === "palming"
                        ? "Sketch showing supported elbows and cupped hands shading the eyes"
                        : exercise.sketch === "temple"
                          ? "Sketch showing fingertips resting at the temples, away from the eyeballs"
                          : "Sketch showing a real thumb target and a distant window"
                    }
                    width="320"
                    height="320"
                  />
                ) : (
                  <div
                    className={`eye-guide-emblem ${exercise.id === "blinking" && ready && !paused ? "blink-emblem" : ""}`}
                    aria-hidden="true"
                  >
                    <Eye size={66} strokeWidth={0.7} />
                  </div>
                )}
                <div className="eye-guide-instructions">
                  {!ready ? (
                    <>
                      <span className="eyebrow">
                        {exercise.requiresPlan ? (
                          <>
                            <BookOpen size={12} /> CLINICIAN-GUIDED EXERCISE
                          </>
                        ) : (
                          "BEFORE YOU START"
                        )}
                      </span>
                      <h3>
                        {exercise.requiresPlan
                          ? "Bring your own exercise plan."
                          : "Get comfortable first."}
                      </h3>
                      <p>
                        {exercise.equipment ??
                          "Rest your shoulders and take a moment to prepare. There is no need to watch the screen throughout this exercise."}
                      </p>
                      {exercise.requiresPlan ? (
                        <p className="eye-guide-note">
                          Use this practice only when prescribed by an eye-care
                          professional. The app does not set a treatment dose or
                          replace physical equipment.
                        </p>
                      ) : (
                        <p className="eye-guide-note">{cue.note}</p>
                      )}
                      <button
                        className="button primary"
                        onClick={() => setReady(true)}
                      >
                        {exercise.requiresPlan
                          ? "Start my prescribed practice"
                          : "I'm ready"}
                        <ArrowRight size={15} />
                      </button>
                    </>
                  ) : (
                    <>
                      <div
                        className="eye-current-instruction"
                        aria-live="polite"
                        aria-atomic="true"
                      >
                        <span className="eyebrow">
                          {steps
                            ? `GUIDE ${manualStep + 1} OF ${steps.length}`
                            : "AT YOUR OWN COMFORTABLE PACE"}
                        </span>
                        <h3>{displayCue.title}</h3>
                        <p>{"text" in displayCue ? displayCue.text : ""}</p>
                      </div>
                      <p className="eye-guide-note">{cue.note}</p>
                      {steps && (
                        <div className="eye-guide-navigation">
                          <button
                            className="button secondary"
                            disabled={manualStep === 0}
                            onClick={() => setManualStep((value) => value - 1)}
                          >
                            <ArrowLeft size={14} /> Previous
                          </button>
                          {manualStep < steps.length - 1 && (
                            <button
                              className="button secondary"
                              onClick={() =>
                                setManualStep((value) => value + 1)
                              }
                            >
                              Next instruction <ArrowRight size={14} />
                            </button>
                          )}
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>
            )}
            <div className="session-controls">
              {showDone ? (
                <button className="button primary" onClick={finish}>
                  Back to your day <ArrowRight size={16} />
                </button>
              ) : ready ? (
                <>
                  <div
                    className="session-timer"
                    aria-label={
                      duration === null
                        ? "Time in this practice"
                        : "Time remaining"
                    }
                  >
                    {clock(
                      duration === null
                        ? elapsed
                        : Math.ceil(duration - elapsed),
                    )}
                    {duration === null && <small>elapsed</small>}
                  </div>
                  <button
                    className="button secondary"
                    onClick={() => setPaused((value) => !value)}
                  >
                    {paused ? <Play size={15} /> : <Pause size={15} />}
                    {paused ? "Resume" : "Pause"}
                  </button>
                  {duration === null ? (
                    <button className="button primary" onClick={finish}>
                      Finish practice <Check size={15} />
                    </button>
                  ) : (
                    <button className="text-button" onClick={onClose}>
                      Finish early
                    </button>
                  )}
                </>
              ) : (
                <span className="eye-before-start">
                  {eyeDurationLabel(duration)} · timer starts when you are ready
                </span>
              )}
            </div>
            {ready && duration !== null && (
              <div className="session-progress">
                <div
                  style={{
                    transform: `scaleX(${Math.min(1, elapsed / duration)})`,
                  }}
                />
              </div>
            )}
            {routineContext && (
              <div className="routine-exercise-navigation">
                <button
                  className="button secondary"
                  disabled={routineContext.index === 0}
                  aria-label="Previous exercise"
                  onClick={() => routineContext.onPrevious(Math.round(elapsed))}
                >
                  <ArrowLeft size={14} /> Previous
                </button>
                <button
                  className="button secondary"
                  aria-label={
                    routineContext.index ===
                    routineContext.exerciseNames.length - 1
                      ? "Finish routine"
                      : "Next exercise"
                  }
                  title="Skip the remainder of this exercise"
                  onClick={() => routineContext.onNext(Math.round(elapsed))}
                >
                  {routineContext.index ===
                  routineContext.exerciseNames.length - 1
                    ? "Finish routine"
                    : "Next exercise"}
                  <ArrowRight size={14} />
                </button>
              </div>
            )}
            {!exercise.pattern && (
              <p className="eye-session-comfort-note">
                Stop if you notice pain, dizziness, or double vision. Watering
                is not a target or a sign to push through.
              </p>
            )}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

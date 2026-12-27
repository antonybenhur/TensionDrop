import { useEffect, useRef, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { ArrowLeft, ArrowRight, Check, Pause, Play, X } from "lucide-react";
import EyeSession from "./EyeSession";
import {
  EYE_TRANSITION_SECONDS,
  eyeDurationLabel,
  eyePatternPath,
  getEyeExercise,
  type EyeExerciseResult,
  type EyeRoutine,
} from "../lib/eyes";
import { clock } from "../lib/store";

export default function EyeRoutineSession({
  routine,
  cycleSeconds,
  range,
  onCycle,
  onRange,
  onClose,
  onBrowse,
  onComplete,
}: {
  routine: EyeRoutine;
  cycleSeconds: number;
  range: number;
  onCycle: (value: number) => void;
  onRange: (value: number) => void;
  onClose: () => void;
  onBrowse: () => void;
  onComplete: (seconds: number, exercises: EyeExerciseResult[]) => void;
}) {
  const [index, setIndex] = useState(0);
  const [nextIndex, setNextIndex] = useState(1);
  const [phase, setPhase] = useState<"exercise" | "transition" | "complete">(
    "exercise",
  );
  const [visits, setVisits] = useState<EyeExerciseResult[]>([]);
  const [visitKey, setVisitKey] = useState(0);
  const [transitionPaused, setTransitionPaused] = useState(false);
  const [remaining, setRemaining] = useState(EYE_TRANSITION_SECONDS);
  const remainingRef = useRef(EYE_TRANSITION_SECONDS);
  const exercise = getEyeExercise(routine.exerciseIds[index]);
  const upcoming = getEyeExercise(
    routine.exerciseIds[nextIndex] ?? routine.exerciseIds[0],
  );
  const totalActive = visits.reduce((sum, visit) => sum + visit.seconds, 0);
  const completedCount = new Set(
    visits.filter((visit) => visit.completed).map((visit) => visit.exerciseId),
  ).size;
  const beginNext = () => {
    setIndex(nextIndex);
    setPhase("exercise");
    setVisitKey((value) => value + 1);
  };
  const move = (target: number, seconds: number, completed: boolean) => {
    setVisits((values) => [
      ...values,
      { exerciseId: exercise.id, seconds, completed },
    ]);
    if (target >= routine.exerciseIds.length) {
      setPhase("complete");
      return;
    }
    setNextIndex(target);
    setTransitionPaused(false);
    remainingRef.current = EYE_TRANSITION_SECONDS;
    setRemaining(EYE_TRANSITION_SECONDS);
    setPhase("transition");
  };
  useEffect(() => {
    if (phase !== "transition" || transitionPaused) return;
    let last = Date.now();
    const timer = window.setInterval(() => {
      const now = Date.now();
      const delta = (now - last) / 1000;
      last = now;
      remainingRef.current = Math.max(0, remainingRef.current - delta);
      setRemaining(remainingRef.current);
      if (remainingRef.current <= 0) {
        clearInterval(timer);
        setIndex(nextIndex);
        setVisitKey((value) => value + 1);
        setPhase("exercise");
      }
    }, 100);
    return () => clearInterval(timer);
  }, [phase, transitionPaused, nextIndex]);

  if (phase === "exercise")
    return (
      <EyeSession
        key={`${index}-${visitKey}`}
        exercise={exercise}
        cycleSeconds={cycleSeconds}
        range={range}
        onCycle={onCycle}
        onRange={onRange}
        onClose={onClose}
        onBrowse={onBrowse}
        onComplete={(seconds) => move(index + 1, seconds, true)}
        onAutoComplete={(seconds) => move(index + 1, seconds, true)}
        routineContext={{
          name: routine.name,
          index,
          exerciseNames: routine.exerciseIds.map(
            (id) => getEyeExercise(id).name,
          ),
          onNext: (seconds) => move(index + 1, seconds, false),
          onPrevious: (seconds) => move(Math.max(0, index - 1), seconds, false),
        }}
      />
    );

  return (
    <Dialog.Root
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="session-backdrop" />
        <Dialog.Content className="session eye-routine-interlude">
          <div className="session-top">
            <span className="eyebrow">
              <span className="status-dot" /> TENSIONDROP /{" "}
              {routine.name.toUpperCase()}
            </span>
            <div className="eye-session-top-actions">
              <button className="text-button" onClick={onBrowse}>
                <ArrowLeft size={13} /> Exercise library
              </button>
              <Dialog.Close
                className="icon-button"
                aria-label="Close eye routine"
              >
                <X size={20} />
              </Dialog.Close>
            </div>
          </div>
          <div className="session-inner">
            <span className="eyebrow">
              {phase === "complete"
                ? "A FEW DIFFERENT WAYS TO RESET"
                : `UP NEXT · EXERCISE ${nextIndex + 1} OF ${routine.exerciseIds.length}`}
            </span>
            <Dialog.Title>
              {phase === "complete"
                ? "Your eye routine is complete."
                : upcoming.name}
            </Dialog.Title>
            <Dialog.Description>
              {phase === "complete"
                ? `${completedCount} of ${routine.exerciseIds.length} exercises finished. ${clock(totalActive)} of active practice.`
                : "Let your eyes settle and blink naturally before the next exercise."}
            </Dialog.Description>
            {phase === "complete" ? (
              <div className="session-complete">
                <Check size={54} strokeWidth={1} />
              </div>
            ) : (
              <div className="routine-transition-preview">
                {upcoming.pattern ? (
                  <svg viewBox="0 0 320 160" fill="none" aria-hidden="true">
                    <path
                      d={eyePatternPath(upcoming.pattern, 320, 160, 0.9)}
                      stroke="currentColor"
                      strokeWidth="1.1"
                    />
                  </svg>
                ) : upcoming.sketch ? (
                  <img
                    src={`/sketches/${upcoming.sketch}.webp`}
                    width="220"
                    height="220"
                    alt=""
                  />
                ) : (
                  <span className="routine-transition-number">
                    {String(nextIndex + 1).padStart(2, "0")}
                  </span>
                )}
              </div>
            )}
            <ol className="routine-summary-steps" aria-label="Routine sequence">
              {routine.exerciseIds.map((id, position) => (
                <li
                  key={id}
                  aria-current={
                    phase === "transition" && position === nextIndex
                      ? "step"
                      : undefined
                  }
                >
                  <span>
                    {visits.some(
                      (visit) => visit.exerciseId === id && visit.completed,
                    ) ? (
                      <Check size={12} />
                    ) : (
                      position + 1
                    )}
                  </span>
                  {getEyeExercise(id).name}
                </li>
              ))}
            </ol>
            <div className="session-controls">
              {phase === "complete" ? (
                <button
                  className="button primary"
                  onClick={() => onComplete(totalActive, visits)}
                >
                  Back to your day <ArrowRight size={15} />
                </button>
              ) : (
                <>
                  <span className="routine-transition-count" role="status">
                    {transitionPaused
                      ? "Take your time."
                      : `Starting in ${Math.ceil(remaining)} sec`}
                  </span>
                  <button
                    className="button secondary"
                    onClick={() => setTransitionPaused((value) => !value)}
                    aria-label={
                      transitionPaused
                        ? "Resume transition"
                        : "Pause transition"
                    }
                  >
                    {transitionPaused ? (
                      <Play size={14} />
                    ) : (
                      <Pause size={14} />
                    )}
                    {transitionPaused ? "Resume" : "Pause"}
                  </button>
                  <button className="button primary" onClick={beginNext}>
                    Start next exercise <ArrowRight size={15} />
                  </button>
                </>
              )}
            </div>
            {phase === "transition" && (
              <p className="routine-transition-note">
                {eyeDurationLabel(upcoming.seconds)}
                {!upcoming.pattern
                  ? " · Prepare your real target before its timer starts."
                  : " · Your tracking pace and range carry over."}
              </p>
            )}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

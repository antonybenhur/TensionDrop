import { useReducedMotion } from "../hooks/useReducedMotion";
import { useEffect, useState, useMemo } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { ArrowLeft, ArrowRight, Check, Pause, Play, X } from "lucide-react";
import { eyeCue, eyePaces, getEyeExercise } from "../lib/eyes";
import {
  categoryName,
  getOption,
  getPractice,
  type MasterRoutine,
  type MasterResult,
} from "../lib/practices";
import { clock, localDate, useStored } from "../lib/store";
import { adaptRoutine, defaultAccessibility } from "../lib/wellness";
import { playCue } from "../services/audioCues";
import EyeCanvas from "./EyeCanvas";
import RoutineSoundtrack from "./RoutineSoundtrack";
import SketchSequence from "./SketchSequence";
import {
  initialSession,
  advanceSession,
  navigateSession,
  type SessionState,
} from "../services/session";

export default function MasterSession({
  routine: inputRoutine,
  single = false,
  cycleSeconds,
  range,
  onCycle,
  onRange,
  onClose,
  onComplete,
  audioEnabled = true,
}: {
  routine: MasterRoutine;
  single?: boolean;
  cycleSeconds: number;
  range: number;
  onCycle: (n: number) => void;
  onRange: (n: number) => void;
  onClose: () => void;
  onComplete: (seconds: number, results: MasterResult[]) => void;
  audioEnabled?: boolean;
}) {
  const [accessibility] = useStored("accessibility", defaultAccessibility);
  const routine = useMemo(
    () => adaptRoutine(inputRoutine, accessibility.seatedOnly),
    [inputRoutine, accessibility.seatedOnly],
  );
  const [notes, setNotes] = useStored<Record<string, string>>("dailyNotes", {});
  const [state, setState] = useState<SessionState>(initialSession);
  const reduced = useReducedMotion();
  const step = routine.steps[state.index];
  const option = getOption(step.exerciseId)!;
  const eye = step.exerciseId.startsWith("eye:")
    ? getEyeExercise(step.exerciseId.slice(4))
    : null;
  const practice = getPractice(step.exerciseId);
  const cue = eye ? eyeCue(eye, state.elapsed) : null;
  const tracking =
    Boolean(eye?.pattern) && state.phase === "practice" && state.ready;
  const total = state.results.reduce((n, r) => n + r.seconds, 0);
  const completeCount = new Set(
    state.results.filter((r) => r.completed).map((r) => r.stepKey),
  ).size;
  useEffect(() => {
    if (
      accessibility.audioCues &&
      (state.phase === "complete" || state.phase === "transition")
    )
      playCue();
  }, [state.phase, accessibility.audioCues]);
  useEffect(() => {
    if (
      state.paused ||
      state.phase === "complete" ||
      (state.phase === "practice" && !state.ready)
    )
      return;
    let last = Date.now();
    const timer = window.setInterval(() => {
      const now = Date.now();
      const delta = (now - last) / 1000;
      last = now;
      setState((s) => advanceSession(s, delta, routine));
    }, 100);
    return () => clearInterval(timer);
  }, [state.paused, state.phase, state.ready, routine]);
  const navigate = (offset: number) =>
    setState((s) => navigateSession(s, offset, routine));
  const breath = practice?.breath;
  const cycle = breath ? breath[0] + breath[1] : 0;
  const inhale = breath ? state.elapsed % cycle < breath[0] : true;
  const phaseElapsed = breath
    ? inhale
      ? state.elapsed % cycle
      : (state.elapsed % cycle) - breath[0]
    : 0;
  const breathScale = breath
    ? inhale
      ? 0.72 + 0.38 * (phaseElapsed / breath[0])
      : 1.1 - 0.38 * (phaseElapsed / breath[1])
    : 1;
  const instructionIndex = Math.min(
    2,
    Math.floor(state.elapsed / (step.seconds / 3)),
  );
  const sketch = eye?.sketch ?? practice?.sketch;
  const remaining =
    state.phase === "transition"
      ? routine.steps.slice(state.index + 1).reduce((n, s) => n + s.seconds, 0)
      : routine.steps
          .slice(state.index + 1)
          .reduce((n, s) => n + s.seconds, 0) +
        Math.ceil(step.seconds - state.elapsed);
  return (
    <Dialog.Root
      open
      onOpenChange={(v) => {
        if (!v) onClose();
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="session-backdrop" />
        <Dialog.Content
          className={`session master-session ${tracking ? "master-tracking" : ""} ${routine.youtubeUrl && audioEnabled ? "has-soundtrack" : ""}`}
        >
          <header className="session-top">
            <div>
              <span className="eyebrow">
                TENSIONDROP /{" "}
                {single
                  ? categoryName(option.kind).toUpperCase()
                  : "YOUR COMPLETE BREAK"}
              </span>
              <strong>
                {routine.name}
                {tracking ? ` · ${option.name}` : ""}
              </strong>
            </div>
            <Dialog.Close className="icon-button" aria-label="Close routine">
              <X size={20} />
            </Dialog.Close>
          </header>
          <div className="master-session-progress">
            <span>
              {single
                ? "YOUR PRACTICE"
                : `PRACTICE ${state.index + 1} OF ${routine.steps.length}`}
            </span>
            <ol aria-label="Routine progress">
              {routine.steps.map((s, i) => (
                <li
                  key={s.key}
                  className={
                    i < state.index || state.phase === "complete"
                      ? "finished"
                      : ""
                  }
                  aria-current={
                    i === state.index && state.phase !== "complete"
                      ? "step"
                      : undefined
                  }
                  title={getOption(s.exerciseId)?.name}
                >
                  <span className="sr-only">
                    {getOption(s.exerciseId)?.name}
                  </span>
                </li>
              ))}
            </ol>
            <span>
              {state.phase === "complete"
                ? `${clock(total)} practised`
                : `${clock(remaining)} practice left`}
            </span>
          </div>
          <div className="master-session-body">
            <span className="eyebrow">
              {state.phase === "complete"
                ? "A MOMENT WELL SPENT"
                : state.phase === "transition"
                  ? "A LITTLE ROOM BETWEEN"
                  : " " + categoryName(option.kind).toUpperCase()}
            </span>
            <Dialog.Title>
              {state.phase === "complete"
                ? "Take a little ease with you."
                : state.phase === "transition"
                  ? `Up next: ${getOption(routine.steps[state.index + 1].exerciseId)?.name}`
                  : option.name}
            </Dialog.Title>
            <Dialog.Description>
              {state.phase === "complete"
                ? `${completeCount} of ${routine.steps.length} practices finished. ${clock(total)} of active practice.`
                : state.phase === "transition"
                  ? "Rest your gaze and settle before the next practice."
                  : !state.ready
                    ? (practice?.setup ??
                      eye?.equipment ??
                      "Get comfortable. Keep your head at ease and blink naturally.")
                    : (cue?.text ?? practice?.description)}
            </Dialog.Description>
            {state.phase === "complete" ? (
              <>
                <div className="master-complete-mark">
                  <Check size={58} strokeWidth={1} />
                </div>
                <button
                  className="button primary"
                  onClick={() => onComplete(total, state.results)}
                >
                  Back to your day <ArrowRight size={15} />
                </button>
              </>
            ) : state.phase === "transition" ? (
              <div className="master-transition">
                <span className="transition-count">
                  {Math.ceil(state.transition)}
                </span>
                <p>
                  {state.paused
                    ? "Transition paused."
                    : "Your next practice is coming."}
                </p>
                <div>
                  <button
                    className="button secondary"
                    onClick={() =>
                      setState((s) => ({ ...s, paused: !s.paused }))
                    }
                  >
                    {state.paused ? <Play size={15} /> : <Pause size={15} />}{" "}
                    {state.paused ? "Resume transition" : "Pause transition"}
                  </button>
                  <button
                    className="button primary"
                    onClick={() => navigate(1)}
                  >
                    Start next <ArrowRight size={15} />
                  </button>
                </div>
              </div>
            ) : (
              <>
                {!state.ready ? (
                  <div className="practice-preparation">
                    {practice?.sequence ? (
                      <div className="session-sketch-sequence preparation-sequence">
                        <SketchSequence
                          key={practice.id}
                          sequence={practice.sequence}
                          name={practice.name}
                        />
                      </div>
                    ) : sketch ? (
                      <img
                        src={`/sketches/${sketch}.webp`}
                        alt=""
                        width="280"
                        height="240"
                      />
                    ) : (
                      <div className="preparation-emblem">
                        <span />
                        <span />
                        <span />
                      </div>
                    )}
                    <p>{practice?.note ?? cue?.note}</p>
                    <button
                      className="button primary"
                      onClick={() => setState((s) => ({ ...s, ready: true }))}
                    >
                      I'm ready <ArrowRight size={15} />
                    </button>
                  </div>
                ) : (
                  <>
                    {practice?.screenFree && (
                      <p className="screen-free-note">
                        Look away whenever you are ready. You do not need to
                        keep watching this screen.
                        {accessibility.audioCues
                          ? " A gentle sound marks the end."
                          : " Audio cues can be enabled in Comfort & access."}
                      </p>
                    )}
                    {practice?.reflection && (
                      <label className="reflection-note">
                        Your note for tomorrow
                        <textarea
                          maxLength={2000}
                          value={notes[localDate()] ?? ""}
                          onChange={(e) =>
                            setNotes((values) => ({
                              ...values,
                              [localDate()]: e.target.value,
                            }))
                          }
                        />
                        <small>Autosaves to today's daily note.</small>
                      </label>
                    )}
                    {tracking && eye?.pattern ? (
                      <>
                        <div className="master-eye-settings">
                          <label>
                            Pace{" "}
                            <select
                              value={cycleSeconds}
                              onChange={(e) => onCycle(Number(e.target.value))}
                            >
                              {eyePaces.map((p) => (
                                <option value={p.seconds} key={p.seconds}>
                                  {p.label}
                                </option>
                              ))}
                            </select>
                          </label>
                          <label>
                            Range{" "}
                            <select
                              value={range}
                              onChange={(e) => onRange(Number(e.target.value))}
                            >
                              <option value={1}>Full screen</option>
                              <option value={0.7}>Smaller</option>
                            </select>
                          </label>
                        </div>
                        <div className="master-tracking-canvas">
                          <EyeCanvas
                            pattern={eye.pattern}
                            paused={state.paused}
                            reduced={reduced}
                            cycleSeconds={cycleSeconds}
                            range={range}
                          />
                        </div>
                      </>
                    ) : breath ? (
                      <div className="master-breath-guide">
                        <div
                          className="master-breath-ring"
                          style={{
                            transform: `scale(${reduced ? 1 : breathScale})`,
                          }}
                        />
                        <div>
                          <strong>
                            {inhale ? "Breathe in" : "Breathe out"}
                          </strong>
                          <span>
                            {Math.ceil(breath[inhale ? 0 : 1] - phaseElapsed)}
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div
                        className={`master-practice-visual ${sketch || practice?.sequence ? "illustrated" : ""}`}
                      >
                        {practice?.sequence ? (
                          <div className="session-sketch-sequence">
                            <SketchSequence
                              key={practice.id}
                              sequence={practice.sequence}
                              name={practice.name}
                              paused={state.paused}
                            />
                          </div>
                        ) : (
                          sketch && (
                            <img
                              src={`/sketches/${sketch}.webp`}
                              alt=""
                              width="250"
                              height="250"
                            />
                          )
                        )}
                        <div aria-live="polite" aria-atomic="true">
                          <span className="eyebrow">
                            {practice
                              ? `CUE ${instructionIndex + 1} OF 3`
                              : cue?.title}
                          </span>
                          <p>
                            {practice?.instructions[instructionIndex] ??
                              cue?.text}
                          </p>
                        </div>
                      </div>
                    )}
                    <p className="master-practice-note">
                      {practice?.note ?? cue?.note}
                    </p>
                    <div className="master-practice-controls">
                      <span className="session-timer">
                        {clock(Math.ceil(step.seconds - state.elapsed))}
                      </span>
                      <button
                        className="button secondary"
                        onClick={() =>
                          setState((s) => ({ ...s, paused: !s.paused }))
                        }
                      >
                        {state.paused ? (
                          <Play size={15} />
                        ) : (
                          <Pause size={15} />
                        )}{" "}
                        {state.paused ? "Resume" : "Pause"}
                      </button>
                      <button
                        className="text-button"
                        onClick={() => navigate(1)}
                      >
                        {state.index === routine.steps.length - 1
                          ? "Finish early"
                          : "Skip practice"}
                      </button>
                    </div>
                    <div
                      className="master-step-progress"
                      role="progressbar"
                      aria-label="Practice time"
                      aria-valuemin={0}
                      aria-valuemax={step.seconds}
                      aria-valuenow={Math.floor(state.elapsed)}
                    >
                      <span
                        style={{
                          transform: `scaleX(${state.elapsed / step.seconds})`,
                        }}
                      />
                    </div>
                  </>
                )}
                {!single && (
                  <div className="master-session-navigation">
                    <button
                      className="text-button"
                      disabled={state.index === 0}
                      onClick={() => navigate(-1)}
                    >
                      <ArrowLeft size={14} /> Previous
                    </button>
                    <button className="text-button" onClick={() => navigate(1)}>
                      {state.index === routine.steps.length - 1
                        ? "Finish routine"
                        : "Next practice"}{" "}
                      <ArrowRight size={14} />
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
          {routine.youtubeUrl && audioEnabled && (
            <RoutineSoundtrack
              url={routine.youtubeUrl}
              start={routine.musicStart}
              volume={routine.musicVolume}
              paused={state.paused || state.phase === "complete"}
            />
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

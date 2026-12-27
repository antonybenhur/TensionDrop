import {useReducedMotion} from "../hooks/useReducedMotion";
import { useEffect, useState } from "react";
import { AnimatePresence, m as motion } from "motion/react";
import { ArrowRight, Check, Pause, Play, Plus, X } from "lucide-react";
import * as Dialog from "@radix-ui/react-dialog";
import { clock, type SessionKind } from "../lib/store";
import { SOMATIC_DURATION, somaticStepAt, somaticSteps } from "../lib/somatic";

const config = {
  release: {
    title: "You can let go now.",
    subtitle: "Six gentle steps. Breathe comfortably, with nothing to force.",
    duration: SOMATIC_DURATION,
    tag: "SOMATIC RESET",
  },
  movement: {
    title: "A little movement goes a long way.",
    subtitle:
      "Move slowly and comfortably. Skip anything that feels uncomfortable.",
    duration: 180,
    tag: "MOVEMENT BREAK",
  },
  breathing: {
    title: "Come back to your breath.",
    subtitle:
      "Follow a comfortable pace. You can return to normal breathing at any time.",
    duration: 300,
    tag: "BOX BREATHING",
  },
  sigh: {
    title: "One breath at a time.",
    subtitle: "Let your jaw soften. Let your shoulders settle.",
    duration: 60,
    tag: "A MOMENT OF CALM",
  },
  vent: {
    title: "Let it out. Then let it go.",
    subtitle: "This space is private. Your words are never saved.",
    duration: 60,
    tag: "CLEAR YOUR MIND",
  },
};
const moves = [
  "Stand beside your chair. Try a few slow calf raises.",
  "Sit comfortably. Gently stretch one leg, then the other.",
  "Look straight ahead. Gently draw your chin back.",
];

export default function Session({
  kind,
  onClose,
  onComplete,
  onPostpone,
}: {
  kind: Exclude<SessionKind, "eyes">;
  onClose: () => void;
  onComplete: (seconds: number) => void;
  onPostpone: () => void;
}) {
  const c = config[kind];
  const [elapsed, setElapsed] = useState(0);
  const [paused, setPaused] = useState(false);
  const [words, setWords] = useState("");
  const [releasedWords, setReleasedWords] = useState<string[]>([]);
  const [stepDurations, setStepDurations] = useState<number[]>(() =>
    somaticSteps.map((step) => step.seconds),
  );
  const [timeAdded, setTimeAdded] = useState<number | null>(null);
  const reduced=useReducedMotion();
  const duration =
    kind === "release"
      ? stepDurations.reduce((sum, seconds) => sum + seconds, 0)
      : c.duration;
  const done = elapsed >= duration;
  const currentStep = somaticStepAt(elapsed, stepDurations);
  useEffect(() => {
    if (!releasedWords.length) return;
    const timer = setTimeout(() => setReleasedWords([]), 1800);
    return () => clearTimeout(timer);
  }, [releasedWords]);
  useEffect(() => {
    if (paused || done) return;
    let last = Date.now();
    const timer = window.setInterval(() => {
      const now = Date.now();
      const delta = (now - last) / 1000;
      last = now;
      setElapsed((v) => Math.min(duration, v + delta));
    }, 250);
    return () => clearInterval(timer);
  }, [duration, paused, done]);
  const phase = Math.floor(elapsed / 4) % 4;
  const breathLabels = [
    "Breathe in",
    "Hold gently",
    "Breathe out",
    "Rest here",
  ];
  const sighPhase = elapsed % 12 < 4 ? 0 : elapsed % 12 < 5 ? 1 : 2;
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
          className={`session ${kind === "release" && !done ? "session--release" : ""}`}
        >
          <div className="session-top">
            <span className="eyebrow">
              <span className="status-dot" /> TENSIONDROP / {c.tag}
            </span>
            <Dialog.Close className="icon-button" aria-label="Close session">
              <X />
            </Dialog.Close>
          </div>
          <motion.div
            className="session-inner"
            initial={{ opacity: 0, y: reduced ? 0 : 15 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <span className="eyebrow">
              {done ? "A LITTLE BETTER, ONE PAUSE AT A TIME" : c.tag}
            </span>
            <Dialog.Title>
              {done ? "That moment was yours." : c.title}
            </Dialog.Title>
            <Dialog.Description>
              {done ? "Take that little bit of calm with you." : c.subtitle}
            </Dialog.Description>
            {done ? (
              <div className="session-complete">
                <Check size={58} strokeWidth={1} />
              </div>
            ) : (
              <>
                {(kind === "breathing" || kind === "sigh") && (
                  <div className="breath-stage">
                    <div className="breath-guide-ring" />
                    <motion.div
                      className={`breath-shape ${kind === "sigh" ? "sigh-shape" : ""}`}
                      animate={{
                        scale: reduced
                          ? 1
                          : kind === "breathing"
                            ? phase < 2
                              ? 1.22
                              : 0.78
                            : sighPhase < 2
                              ? sighPhase === 1
                                ? 1.3
                                : 1.12
                              : 0.75,
                      }}
                      transition={{
                        duration:
                          kind === "breathing" ? 4 : sighPhase === 1 ? 1 : 4,
                        ease: "easeInOut",
                      }}
                    />
                    <div className="breath-label">
                      <span>
                        {kind === "breathing"
                          ? breathLabels[phase]
                          : [
                              "Inhale gently",
                              "A second small inhale",
                              "Long, slow exhale",
                            ][sighPhase]}
                      </span>
                      <small>
                        {kind === "breathing"
                          ? 4 - Math.floor(elapsed % 4)
                          : "At your own pace"}
                      </small>
                    </div>
                  </div>
                )}
                {kind === "release" && (
                  <div className="guided-release">
                    <img
                      className="legacy-session-sketch release-session-sketch"
                      src="/sketches/release.webp"
                      width="180"
                      height="140"
                      alt=""
                    />
                    <ol className="release-steps" aria-label="Reset steps">
                      {somaticSteps.map((step, index) => (
                        <li
                          key={step.label}
                          className={
                            index === currentStep.index
                              ? "current"
                              : index < currentStep.index
                                ? "complete"
                                : ""
                          }
                          aria-current={
                            index === currentStep.index ? "step" : undefined
                          }
                        >
                          <span>
                            {index < currentStep.index ? (
                              <Check size={13} />
                            ) : (
                              String(index + 1).padStart(2, "0")
                            )}
                          </span>
                          <small>{step.label}</small>
                        </li>
                      ))}
                    </ol>
                    <div
                      className="release-cue"
                      aria-live="polite"
                      aria-atomic="true"
                    >
                      <motion.div
                        key={currentStep.index}
                        initial={{ opacity: 0, y: reduced ? 0 : 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: reduced ? 0 : 0.35 }}
                      >
                        <span className="eyebrow">
                          STEP {currentStep.index + 1} OF {somaticSteps.length}{" "}
                          ·{" "}
                          {somaticSteps[currentStep.index].label.toUpperCase()}
                        </span>
                        <h3>{somaticSteps[currentStep.index].title}</h3>
                        <p>{somaticSteps[currentStep.index].instruction}</p>
                        <p className="release-reminder">
                          {somaticSteps[currentStep.index].reminder}
                        </p>
                      </motion.div>
                    </div>
                    <div className="release-pacing">
                      <span>
                        {Math.ceil(currentStep.remaining)} sec for this step
                      </span>
                      <button
                        className="text-button"
                        onClick={() => {
                          setStepDurations((values) =>
                            values.map((seconds, index) =>
                              index === currentStep.index
                                ? seconds + 20
                                : seconds,
                            ),
                          );
                          setTimeAdded(currentStep.index);
                        }}
                      >
                        <Plus size={14} /> More time (+20 sec)
                      </button>
                    </div>
                    <p className="release-reassurance" role="status">
                      {timeAdded === currentStep.index
                        ? "Time added. Stay with this step a little longer."
                        : "Pause whenever you need. Stop if you feel dizzy or uncomfortable."}
                    </p>
                  </div>
                )}
                {kind === "movement" && (
                  <div className="movement-stage">
                    <div className="stretch-figure" aria-hidden="true">
                      <svg viewBox="0 0 160 200">
                        <circle cx="80" cy="30" r="14" />
                        <path d="M80 50v65M80 65L35 35M80 65l45-30M80 115l-30 65M80 115l30 65" />
                      </svg>
                    </div>
                    <p>{moves[Math.min(2, Math.floor(elapsed / 60))]}</p>
                    <div className="step-dots">
                      {moves.map((_, i) => (
                        <span
                          className={
                            Math.floor(elapsed / 60) === i ? "active" : ""
                          }
                          key={i}
                        />
                      ))}
                    </div>
                  </div>
                )}
                {kind === "vent" && (
                  <div className="vent-stage">
                    <textarea
                      autoFocus
                      value={words}
                      onChange={(e) => setWords(e.target.value)}
                      placeholder="What's on your mind? Let it all out…"
                      aria-label="Private frustration journal"
                    />
                    <AnimatePresence>
                      {releasedWords.length > 0 && (
                        <div className="released-words" aria-hidden="true">
                          {releasedWords.map((word, i) => (
                            <motion.span
                              key={i}
                              initial={{ opacity: 0.6, y: 0 }}
                              animate={{
                                opacity: 0,
                                y: reduced ? 0 : -70 - (i % 5) * 12,
                                x: reduced ? 0 : ((i % 3) - 1) * 25,
                              }}
                              transition={{
                                duration: 1.4,
                                delay: (i % 5) * 0.06,
                                ease: "easeOut",
                              }}
                            >
                              {word}{" "}
                            </motion.span>
                          ))}
                        </div>
                      )}
                    </AnimatePresence>
                    <button
                      className="text-button"
                      disabled={!words.trim()}
                      onClick={() => {
                        setReleasedWords(
                          words.trim().split(/\s+/).slice(0, 60),
                        );
                        setWords("");
                      }}
                    >
                      Let these words go <ArrowRight size={16} />
                    </button>
                  </div>
                )}
              </>
            )}
            <div className="session-controls">
              {done ? (
                <button
                  className="button primary"
                  onClick={() => {
                    setWords("");
                    onComplete(duration);
                  }}
                >
                  Back to your day <ArrowRight size={17} />
                </button>
              ) : (
                <>
                  <div className="session-timer">
                    {clock(Math.ceil(duration - elapsed))}
                  </div>
                  <button
                    className="button secondary"
                    onClick={() => setPaused((v) => !v)}
                  >
                    {paused ? <Play size={16} /> : <Pause size={16} />}
                    {paused ? "Resume" : "Pause"}
                  </button>
                  {kind === "movement" ? (
                    <button className="text-button" onClick={onPostpone}>
                      Postpone 5 minutes
                    </button>
                  ) : (
                    <button className="text-button" onClick={onClose}>
                      Finish early
                    </button>
                  )}
                </>
              )}
            </div>
            <div className="session-progress">
              <div
                style={{
                  transform: `scaleX(${Math.min(1, elapsed / duration)})`,
                }}
              />
            </div>
          </motion.div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

import {useReducedMotion} from "../hooks/useReducedMotion";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Pause, Play } from "lucide-react";
import type { MovementSequence } from "../lib/practices";

function subscribeVisibility(callback: () => void) {
  document.addEventListener("visibilitychange", callback);
  return () => document.removeEventListener("visibilitychange", callback);
}
const visibleSnapshot = () => document.visibilityState === "visible";

/** Two real illustrated poses, without turning a still image into artificial motion. */
export default function SketchSequence({
  sequence,
  name,
  paused = false,
}: {
  sequence: MovementSequence;
  name: string;
  paused?: boolean;
}) {
  const root = useRef<HTMLDivElement>(null);
  const [frame, setFrame] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [inView, setInView] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [aspect, setAspect] = useState(1);
  const [failed, setFailed] = useState(false);
  const reduced=useReducedMotion();
  const pageVisible = useSyncExternalStore(
    subscribeVisibility,
    visibleSnapshot,
    () => false,
  );
  const running =
    playing &&
    !paused &&
    !reduced &&
    inView &&
    pageVisible &&
    loaded &&
    !failed;
  useEffect(() => {
    const element = root.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      (entries) => setInView(entries.some((e) => e.isIntersecting)),
      { threshold: 0.15 },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(
      () => setFrame((f) => (f === 0 ? 1 : 0)),
      3000,
    );
    return () => clearInterval(timer);
  }, [running]);
  const showFrame = (index: number) => {
    setPlaying(false);
    setFrame(index);
  };
  return (
    <div
      className={`sketch-sequence ${running ? "is-playing" : ""} ${reduced ? "reduced-motion" : ""}`}
      ref={root}
      data-frame={frame + 1}
      data-playing={running}
    >
      <div className="sketch-sequence-visual">
        <div
          className="sketch-sequence-viewport"
          style={{ aspectRatio: aspect }}
          role="img"
          aria-label={`${name}: ${sequence.poses[frame]}`}
        >
          <img
            className="sketch-sequence-sheet"
            src={`/sketches/${sequence.sheet}.webp`}
            alt=""
            loading="lazy"
            decoding="async"
            draggable={false}
            style={{ transform: `translateX(${frame === 0 ? "0" : "-50%"})` }}
            onLoad={(e) => {
              setAspect(
                e.currentTarget.naturalWidth /
                  (2 * e.currentTarget.naturalHeight),
              );
              setLoaded(true);
            }}
            onError={() => setFailed(true)}
          />
          {failed && (
            <span className="sketch-unavailable">
              Sketch unavailable. Follow the written instructions.
            </span>
          )}
        </div>
      </div>
      <div className="sketch-sequence-caption">
        <span>{sequence.poses[frame]}</span>
        <div
          className="sketch-pose-controls"
          aria-label={`${name} sketch controls`}
          role="group"
        >
          {sequence.poses.map((pose, index) => (
            <button
              key={pose}
              className="sketch-pose-button"
              aria-label={`Show pose ${index + 1}: ${pose}`}
              title={pose}
              aria-pressed={frame === index}
              onClick={() => showFrame(index)}
            >
              {String(index + 1).padStart(2, "0")}
            </button>
          ))}
          {!reduced && (
            <button
              className="sketch-play-button"
              onClick={() => setPlaying((v) => !v)}
              disabled={paused || failed}
              aria-label={`${playing ? "Pause" : "Play"} ${name} sketch`}
              title={playing ? "Pause sketch" : "Play sketch"}
            >
              {playing ? <Pause size={12} /> : <Play size={12} />}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

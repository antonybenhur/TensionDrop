import { useEffect, useRef } from "react";
import { eyePatternPath, type EyePattern } from "../lib/eyes";

export default function EyeCanvas({
  pattern,
  paused,
  reduced,
  cycleSeconds,
  range,
  reverse = false,
}: {
  pattern: EyePattern;
  paused: boolean;
  reduced: boolean;
  cycleSeconds: number;
  range: number;
  reverse?: boolean;
}) {
  const stage = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const path = useRef<SVGPathElement>(null);
  const dot = useRef<SVGCircleElement>(null);
  const progress = useRef(0);
  const length = useRef(0);
  useEffect(() => {
    const element = stage.current;
    if (!element) return;
    const resize = () => {
      const { width, height } = element.getBoundingClientRect();
      if (!width || !height || !path.current) return;
      svg.current?.setAttribute("viewBox", `0 0 ${width} ${height}`);
      path.current.setAttribute(
        "d",
        eyePatternPath(pattern, width, height, range),
      );
      length.current = path.current.getTotalLength();
      const position = path.current.getPointAtLength(
        progress.current * length.current,
      );
      dot.current?.setAttribute("cx", String(position.x));
      dot.current?.setAttribute("cy", String(position.y));
    };
    const observer = new ResizeObserver(resize);
    observer.observe(element);
    resize();
    return () => observer.disconnect();
  }, [pattern, range]);
  useEffect(() => {
    if (paused || reduced) return;
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const delta = Math.min(now - last, 100);
      last = now;
      progress.current =
        (progress.current +
          (delta / (cycleSeconds * 1000)) * (reverse ? -1 : 1) +
          1) %
        1;
      if (path.current && length.current) {
        const position = path.current.getPointAtLength(
          progress.current * length.current,
        );
        dot.current?.setAttribute("cx", String(position.x));
        dot.current?.setAttribute("cy", String(position.y));
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [paused, reduced, cycleSeconds, reverse]);
  return (
    <div ref={stage} className="eye-stage">
      <svg ref={svg} viewBox="0 0 1000 600" aria-hidden="true">
        <path ref={path} fill="none" stroke="currentColor" strokeWidth="1" />
        <circle
          ref={dot}
          className="tracking-dot-svg"
          cx="500"
          cy="300"
          r="7"
        />
      </svg>
      <span>
        {reduced
          ? "Motion is reduced. Rest your eyes at a comfortable distance."
          : "Blink naturally. A comfortable range matters more than reaching the edges."}
      </span>
    </div>
  );
}

import { ArrowUpRight, BookOpen, CircleHelp } from "lucide-react";
import { fastingPhaseAt, fastingPhases } from "../lib/fasting";

export function FastingPhaseSummary({ elapsed }: { elapsed: number }) {
  const phase = fastingPhaseAt(elapsed);
  return (
    <div
      className={`fasting-dial-phase${phase.id === "extended-fast" ? " extended" : ""}`}
      data-testid="fast-phase-summary"
      aria-live="polite"
      aria-atomic="true"
    >
      <span className="fasting-dial-phase-range">{phase.range} · Estimate</span>
      <h3>{phase.title}</h3>
      <span className="fasting-dial-phase-subtitle">{phase.subtitle}</span>
    </div>
  );
}

export default function FastingPhases({
  elapsed,
  active,
}: {
  elapsed: number;
  active: boolean;
}) {
  const current = active ? fastingPhaseAt(elapsed) : null;
  return (
    <section className="fasting-phases" aria-labelledby="fasting-phases-title">
      <div className="planner-section-heading">
        <div>
          <span className="eyebrow">A LITTLE CONTEXT FOR YOUR CLOCK</span>
          <h2 id="fasting-phases-title">Your window, in phases.</h2>
        </div>
        <BookOpen size={22} strokeWidth={1} aria-hidden="true" />
      </div>
      <p className="fasting-phase-intro">
        {active
          ? "The highlighted window follows your elapsed time."
          : "Start a fast to highlight its elapsed-time window."}{" "}
        These approximate ranges overlap. Your last meal, activity, and
        metabolism influence the timing; the clock cannot measure your
        biological state.
      </p>
      <ol
        className="fasting-phase-timeline"
        aria-label="Approximate fasting phases"
      >
        {fastingPhases.map((phase, index) => (
          <li
            key={phase.id}
            className={current?.id === phase.id ? "is-current" : ""}
            aria-current={current?.id === phase.id ? "step" : undefined}
            data-phase={phase.id}
          >
            <div className="fasting-phase-marker" aria-hidden="true">
              <span>{String(index + 1).padStart(2, "0")}</span>
            </div>
            <div className="fasting-phase-range">
              <span>{phase.range}</span>
              {current?.id === phase.id && <small>Time estimate</small>}
            </div>
            <h3>{phase.title}</h3>
            <span className="fasting-phase-subtitle">{phase.subtitle}</span>
            <p>{phase.description}</p>
          </li>
        ))}
      </ol>
      <p className="fasting-phase-sources">
        Read the research{" "}
        <a
          href="https://pmc.ncbi.nlm.nih.gov/articles/PMC8839160/"
          target="_blank"
          rel="noopener noreferrer"
        >
          Energy metabolism <ArrowUpRight size={12} aria-hidden="true" />
        </a>
        <a
          href="https://pmc.ncbi.nlm.nih.gov/articles/PMC5783752/"
          target="_blank"
          rel="noopener noreferrer"
        >
          The metabolic switch <ArrowUpRight size={12} aria-hidden="true" />
        </a>
      </p>
      <div className="fasting-process-notes">
        <article aria-labelledby="fasting-ketosis-title">
          <div className="fasting-process-heading">
            <span className="eyebrow">FUEL ADAPTATION</span>
            <span className="fasting-process-status">Not measured</span>
          </div>
          <h3 id="fasting-ketosis-title">What about ketosis?</h3>
          <p>
            Ketosis means elevated ketones in the blood. A rise in ketone
            production and confirmed ketosis are different things. An
            elapsed-time estimate cannot confirm ketosis; that requires a ketone
            measurement.
          </p>
          <a
            href="https://pmc.ncbi.nlm.nih.gov/articles/PMC5783752/"
            target="_blank"
            rel="noopener noreferrer"
          >
            Ketones & the metabolic switch{" "}
            <ArrowUpRight size={13} aria-hidden="true" />
          </a>
        </article>
        <article
          aria-labelledby="fasting-autophagy-title"
          data-testid="fast-autophagy"
        >
          <div className="fasting-process-heading">
            <span className="eyebrow">CELLULAR RECYCLING</span>
            <span className="fasting-process-status">
              <CircleHelp size={12} aria-hidden="true" /> Timing unknown
            </span>
          </div>
          <h3 id="fasting-autophagy-title">And autophagy?</h3>
          <p>
            Autophagy is cellular recycling. Its response to fasting is still
            being studied in humans, with no established hour when it begins or
            increases. The often-quoted 24–48 hours comes from animal research.
            This timer cannot measure it.
          </p>
          <a
            href="https://my.clevelandclinic.org/health/articles/24058-autophagy"
            target="_blank"
            rel="noopener noreferrer"
          >
            Cleveland Clinic: autophagy{" "}
            <ArrowUpRight size={13} aria-hidden="true" />
          </a>
        </article>
      </div>
    </section>
  );
}

import { useMemo, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  Eye,
  Hand,
  Play,
  Plus,
  Search,
  SlidersHorizontal,
  Star,
} from "lucide-react";
import {
  eyeDurationLabel,
  eyeExercises,
  eyeGroups,
  eyePatternPath,
  eyePaces,
  eyeRoutines,
  getEyeSelection,
  getEyeExercise,
  type EyeExercise,
  type EyeGroup,
} from "../lib/eyes";

export function ExerciseThumbnail({ exercise }: { exercise: EyeExercise }) {
  const path = useMemo(
    () =>
      exercise.pattern ? eyePatternPath(exercise.pattern, 144, 86, 0.88) : "",
    [exercise.pattern],
  );
  if (exercise.sketch)
    return (
      <img
        className="exercise-sketch"
        src={`/sketches/${exercise.sketch}.webp`}
        alt=""
        loading="lazy"
        width="160"
        height="160"
      />
    );
  if (exercise.pattern)
    return (
      <svg
        className="exercise-path-preview"
        viewBox="0 0 144 86"
        fill="none"
        aria-hidden="true"
      >
        <path
          d={path}
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="72" cy="43" r="2.6" fill="currentColor" />
      </svg>
    );
  if (exercise.id === "brock")
    return (
      <svg
        className="exercise-path-preview"
        viewBox="0 0 144 86"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M12 70 130 18M12 70 60 40 130 18"
          stroke="currentColor"
          opacity=".5"
        />
        <circle cx="40" cy="58" r="5" fill="#c6d5aa" />
        <circle cx="80" cy="40" r="5" fill="#a6bc8b" />
        <circle cx="118" cy="23" r="5" fill="#d9c49c" />
      </svg>
    );
  if (exercise.id === "barrel")
    return (
      <svg
        className="exercise-path-preview"
        viewBox="0 0 144 86"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M25 65 120 25 126 51 31 78Z"
          stroke="currentColor"
          opacity=".5"
        />
        <circle cx="47" cy="63" r="4" stroke="currentColor" />
        <circle cx="77" cy="52" r="6" stroke="currentColor" />
        <circle cx="107" cy="40" r="8" stroke="currentColor" />
      </svg>
    );
  return (
    <div className="exercise-symbol" aria-hidden="true">
      {exercise.id === "distance" ? (
        <span>
          20<span>feet away</span>
        </span>
      ) : (
        <Eye size={35} strokeWidth={1} />
      )}
    </div>
  );
}

export default function EyeLibrary({
  preferredId,
  cycleSeconds,
  range,
  onPreferred,
  onCycle,
  onRange,
  onStart,
  onAdd,
}: {
  preferredId: string;
  cycleSeconds: number;
  range: number;
  onPreferred: (id: string) => void;
  onCycle: (seconds: number) => void;
  onRange: (range: number) => void;
  onStart: (id: string) => void;
  onAdd: (id: string) => void;
}) {
  const [group, setGroup] = useState<EyeGroup | "all">("all");
  const [query, setQuery] = useState("");
  const [source, setSource] = useState("all");
  const filtered = eyeExercises.filter(
    (exercise) =>
      (group === "all" || exercise.group === group) &&
      (source === "all" || exercise.source === source) &&
      `${exercise.name} ${exercise.description}`
        .toLowerCase()
        .includes(query.toLowerCase()),
  );
  const selected = getEyeSelection(preferredId);
  return (
    <div className="eye-library">
      <div className="eye-library-intro">
        <div>
          <span className="eyebrow">A CHANGE OF FOCUS</span>
          <h1>
            Your eye-care library<span className="heading-dot">.</span>
          </h1>
          <p>
            Choose a gentle pattern, an off-screen pause, or your prescribed
            practice.
          </p>
          <div className="eye-library-counts">
            <span>
              {eyeExercises.filter((e) => e.source === "Eye7").length} Eye7
              exercises
            </span>
            <span>15 additional chart practices</span>
            <span>Routines or individual exercises</span>
          </div>
        </div>
        <img
          className="eye-library-hero-sketch"
          src="/sketches/near-far.webp"
          alt="Sage pencil sketch of a person using a thumb as a near target beside a window"
          width="290"
          height="290"
        />
      </div>
      <section
        className="eye-rhythm-settings"
        aria-label="Eye reset preferences"
      >
        <div className="eye-rhythm-current">
          <span className="eyebrow">
            <Star size={11} /> YOUR PREFERRED EYE PRACTICE
          </span>
          <strong>{selected.name}</strong>
          <span>
            {eyeDurationLabel(selected.seconds)} · saved on this device
          </span>
        </div>
        <div className="eye-tuning">
          <label>
            <SlidersHorizontal size={14} /> Tracking pace
            <select
              aria-label="Tracking pace"
              value={cycleSeconds}
              onChange={(e) => onCycle(Number(e.target.value))}
            >
              {eyePaces.map((pace) => (
                <option key={pace.seconds} value={pace.seconds}>
                  {pace.label} · {pace.seconds}s / lap
                </option>
              ))}
            </select>
          </label>
          <label>
            Movement range
            <select
              aria-label="Movement range"
              value={range}
              onChange={(e) => onRange(Number(e.target.value))}
            >
              <option value={1}>Full-screen range</option>
              <option value={0.7}>Smaller range (70%)</option>
            </select>
          </label>
        </div>
        <button className="button primary" onClick={() => onStart(selected.id)}>
          <Play size={14} /> Start your reset
        </button>
      </section>
      <section
        className="eye-routines-section"
        aria-label="Eye exercise routines"
      >
        <div className="section-heading">
          <div>
            <span className="eyebrow">A FEW EXERCISES, ONE FLOW</span>
            <h2>Make it a routine.</h2>
          </div>
          <span className="eye-routines-hint">
            Automatic transitions · pause anytime
          </span>
        </div>
        <div className="eye-routine-presets">
          {eyeRoutines.map((routine) => (
            <article
              key={routine.id}
              className={`eye-routine-preset ${preferredId === routine.id ? "selected" : ""}`}
            >
              <div className="eye-routine-preset-heading">
                <span className="eyebrow">
                  {routine.exerciseIds.length} EXERCISES ·{" "}
                  {eyeDurationLabel(routine.seconds).toUpperCase()}
                </span>
                <button
                  className="icon-button eye-favourite"
                  aria-label={
                    preferredId === routine.id
                      ? `${routine.name} is your preferred routine`
                      : `Use ${routine.name} as your preferred practice`
                  }
                  aria-pressed={preferredId === routine.id}
                  onClick={() => onPreferred(routine.id)}
                >
                  {preferredId === routine.id ? (
                    <Check size={16} />
                  ) : (
                    <Star size={16} />
                  )}
                </button>
              </div>
              <h3>{routine.name}</h3>
              <p>{routine.description}</p>
              <ol aria-label={`${routine.name} sequence`}>
                {routine.exerciseIds.map((id, index) => (
                  <li key={id}>
                    <span>{String(index + 1).padStart(2, "0")}</span>
                    {getEyeExercise(id).name}
                  </li>
                ))}
              </ol>
              <button
                className="button secondary"
                aria-label={`Start ${routine.name}`}
                onClick={() => onStart(routine.id)}
              >
                Start routine <ArrowRight size={15} />
              </button>
            </article>
          ))}
        </div>
      </section>
      <div className="section-heading eye-individual-heading">
        <div>
          <span className="eyebrow">BUILD YOUR OWN MOMENT</span>
          <h2>Individual exercises</h2>
        </div>
      </div>
      <div className="eye-library-filters">
        <div
          className="eye-group-tabs"
          role="group"
          aria-label="Exercise categories"
        >
          {eyeGroups.map((tab) => (
            <button
              key={tab.id}
              aria-pressed={group === tab.id}
              className={group === tab.id ? "active" : ""}
              onClick={() => setGroup(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <div className="eye-search-row">
          <label className="eye-search">
            <Search size={16} />
            <span className="sr-only">Search eye exercises</span>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Find an exercise…"
            />
          </label>
          <label className="sr-only" htmlFor="eye-source">
            Exercise source
          </label>
          <select
            id="eye-source"
            value={source}
            onChange={(e) => setSource(e.target.value)}
          >
            <option value="all">All sources</option>
            <option value="Eye7">Eye7 article</option>
            <option value="Reference chart">Your reference charts</option>
          </select>
          <span className="eye-result-count" role="status">
            {filtered.length} exercises
          </span>
        </div>
      </div>
      <div className="eye-exercise-list">
        {filtered.map((exercise) => (
          <article
            key={exercise.id}
            className={`eye-exercise-row ${exercise.id === preferredId ? "preferred" : ""}`}
          >
            <div className="eye-exercise-preview">
              <ExerciseThumbnail exercise={exercise} />
            </div>
            <div className="eye-exercise-copy">
              <div className="eye-exercise-meta">
                <span>
                  {exercise.source === "Eye7"
                    ? `EYE7 / ${String(exercise.sourceNumber).padStart(2, "0")}`
                    : "YOUR REFERENCE CHARTS"}
                </span>
                {exercise.requiresPlan && (
                  <span className="clinician-tag">
                    <BookOpen size={10} /> Clinician guided
                  </span>
                )}
              </div>
              <h2>{exercise.name}</h2>
              <p>{exercise.description}</p>
              <span className="eye-exercise-duration">
                {eyeDurationLabel(exercise.seconds)}
                {exercise.equipment && (
                  <>
                    <span>·</span>
                    <Hand size={11} /> Real targets / equipment
                  </>
                )}
              </span>
            </div>
            <div className="eye-exercise-actions">
              {!exercise.requiresPlan && (
                <button
                  className="icon-button"
                  aria-label={`Add ${exercise.name} to master routine`}
                  title="Add to master routine"
                  onClick={() => onAdd(exercise.id)}
                >
                  <Plus size={17} />
                </button>
              )}
              {!exercise.requiresPlan && (
                <button
                  className="eye-favourite icon-button"
                  aria-label={
                    exercise.id === preferredId
                      ? `${exercise.name} is your preferred practice`
                      : `Use ${exercise.name} as your preferred practice`
                  }
                  aria-pressed={exercise.id === preferredId}
                  onClick={() => onPreferred(exercise.id)}
                >
                  {exercise.id === preferredId ? (
                    <Check size={17} />
                  ) : (
                    <Star size={16} />
                  )}
                </button>
              )}
              <button
                className="exercise-start button secondary"
                onClick={() => onStart(exercise.id)}
                aria-label={`Start ${exercise.name}`}
              >
                {exercise.requiresPlan ? "Open guide" : "Start"}
                <ArrowUpRight size={15} />
              </button>
            </div>
          </article>
        ))}
      </div>
      {!filtered.length && (
        <div className="eye-empty">
          <Eye size={28} />
          <h2>No matching exercises.</h2>
          <p>Try another name or show all categories.</p>
          <button
            className="text-button"
            onClick={() => {
              setQuery("");
              setGroup("all");
              setSource("all");
            }}
          >
            Show the whole library <ArrowRight size={15} />
          </button>
        </div>
      )}
      <footer className="eye-library-notes">
        <div>
          <BookOpen size={17} />
          <p>
            Choose a short routine or one comfortable exercise. On-screen
            patterns are visual prompts; near/far and binocular practices need
            real targets. These are not a treatment for refractive error. Stop
            if an exercise causes pain, dizziness, or double vision.
          </p>
        </div>
        <a
          href="https://www.eye7.in/eye-exercises/"
          target="_blank"
          rel="noreferrer"
        >
          Read the Eye7 source <ArrowUpRight size={13} />
        </a>
      </footer>
    </div>
  );
}

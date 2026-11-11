import { useState } from "react";
import {
  ArrowRight,
  Check,
  Clock3,
  History,
  Moon,
  Square,
  Timer,
  Trash2,
} from "lucide-react";
import { localDate } from "../lib/store";
import {
  dateTimeInput,
  durationClock,
  hoursAndMinutes,
  timeOfDay,
  type FastRecord,
  type FastState,
} from "../lib/planning";
import FastingPhases, { FastingPhaseSummary } from "./FastingPhases";
import { fastingPhaseAt, fastingTiming } from "../lib/fasting";
// This page is loaded lazily; the dev watcher waits for complete file writes.
export default function FastingPage({
  fast,
  history,
  now,
  onFast,
  onHistory,
}: {
  fast: FastState;
  history: FastRecord[];
  now: number;
  onFast: (f: FastState) => void;
  onHistory: (r: FastRecord[]) => void;
}) {
  const [started, setStarted] = useState(() =>
    dateTimeInput(fast.started ?? Date.now()),
  );
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [countdownTarget, setCountdownTarget] = useState(fast.target ?? 16);
  const stopwatch = fast.target === null;
  const { elapsed, remaining, reached, progress } = fastingTiming(fast, now);
  const phase = fast.started === null ? null : fastingPhaseAt(elapsed);
  const total = history.reduce((n, r) => n + r.hours, 0);
  const goals = history.filter(
    (r) => typeof r.target === "number" && r.hours >= r.target,
  ).length;
  const average = history.length ? total / history.length : 0;
  const week = Array.from({ length: 7 }, (_, i) => {
    const date = new Date(now);
    date.setDate(date.getDate() - 6 + i);
    return {
      date,
      hours: history
        .filter((r) => localDate(new Date(r.ended)) === localDate(date))
        .reduce((n, r) => n + r.hours, 0),
    };
  });
  const weekMax = Math.max(1, ...week.map((day) => day.hours));
  const setStart = (at: number) => {
    if (
      !Number.isFinite(at) ||
      at > Date.now() ||
      at < Date.now() - 7 * 86400000
    ) {
      setError("Choose a start time within the past seven days.");
      return;
    }
    if (
      history.some(
        (r) =>
          at < r.ended &&
          (r.started ?? r.ended - r.hours * 3600000) < Date.now(),
      )
    ) {
      setError(
        "This start time overlaps a logged fast. Choose a later start time.",
      );
      return;
    }
    onFast({ ...fast, started: at });
    setError("");
  };
  const end = () => {
    if (fast.started === null) return;
    const ended = Date.now();
    onHistory([
      ...history,
      {
        id: crypto.randomUUID(),
        started: fast.started,
        ended,
        hours: Math.max(0, (ended - fast.started) / 3600000),
        target: fast.target,
        note: note.trim(),
      },
    ]);
    onFast({ ...fast, started: null });
    setNote("");
    setStarted(dateTimeInput(ended));
  };
  return (
    <div className="fasting-page tracker-page">
      <header className="tracker-heading">
        <div>
          <span className="eyebrow">
            <Moon size={14} /> YOUR FASTING JOURNAL
          </span>
          <h1>A window, on your terms.</h1>
          <p>Know where you are. Keep a clear record of your own rhythm.</p>
        </div>
        <span className="tracker-heading-note">Your time. Your choice.</span>
      </header>
      <div className="fasting-main-grid">
        <section className="fasting-timer-panel" aria-label="Fasting timer">
          <div className="section-heading">
            <span className="eyebrow">
              {fast.started === null
                ? "READY WHEN YOU ARE"
                : reached
                  ? "YOUR TARGET IS REACHED"
                  : "YOUR CURRENT FAST"}
            </span>
            <Moon size={19} strokeWidth={1.2} />
          </div>
          <div
            className="fasting-mode-switch"
            role="group"
            aria-label="Fasting timer mode"
          >
            <button
              aria-pressed={!stopwatch}
              onClick={() => onFast({ ...fast, target: countdownTarget })}
            >
              <Timer size={15} /> Countdown
            </button>
            <button
              aria-pressed={stopwatch}
              onClick={() => {
                if (fast.target !== null) setCountdownTarget(fast.target);
                onFast({ ...fast, target: null });
              }}
            >
              <Clock3 size={15} /> Stopwatch
            </button>
          </div>
          <p className="fasting-mode-description">
            {stopwatch
              ? "No target needed. Count the time since your last meal."
              : "Choose a target and see how much time remains."}
          </p>
          <div className={`fasting-dial${phase ? " has-phase" : ""}`}>
            <svg viewBox="0 0 260 260" aria-hidden="true">
              <circle
                cx="130"
                cy="130"
                r="112"
                className="fasting-dial-track"
              />
              {progress !== null && (
                <circle
                  cx="130"
                  cy="130"
                  r="112"
                  className="fasting-dial-fill"
                  strokeDasharray={703.72}
                  strokeDashoffset={703.72 * (1 - progress)}
                />
              )}
              {stopwatch && fast.started !== null && (
                <circle
                  className="fasting-stopwatch-marker"
                  cx="242"
                  cy="130"
                  r="3"
                />
              )}
            </svg>
            <div>
              <span>
                {stopwatch
                  ? "TIME FASTED"
                  : fast.started === null
                    ? "YOUR NEXT WINDOW"
                    : reached
                      ? "TARGET REACHED"
                      : "HOURS REMAINING"}
              </span>
              <strong data-testid="fast-clock">
                {stopwatch
                  ? durationClock(Math.floor(elapsed / 1000) * 1000)
                  : fast.started === null
                    ? `${fast.target}:00:00`
                    : durationClock(remaining!)}
              </strong>
              <small>
                {stopwatch
                  ? fast.started === null
                    ? "Start whenever you are ready"
                    : "Stopwatch running · no target"
                  : fast.started === null
                    ? "Choose a target below"
                    : `${hoursAndMinutes(elapsed)} fasted`}
              </small>
              {phase && <FastingPhaseSummary elapsed={elapsed} />}
            </div>
          </div>
          {phase && <p className="fasting-dial-phase-note">{phase.summary}</p>}
          <div className="fasting-time-pair">
            <div>
              <span>Elapsed</span>
              <strong data-testid="fast-elapsed">
                {hoursAndMinutes(elapsed)}
              </strong>
            </div>
            <div>
              <span>{stopwatch ? "Target" : "Remaining"}</span>
              <strong data-testid="fast-remaining">
                {stopwatch
                  ? "No target"
                  : fast.started === null
                    ? hoursAndMinutes(fast.target! * 3600000)
                    : hoursAndMinutes(remaining!)}
              </strong>
            </div>
          </div>
          {!stopwatch && (
            <div
              className="fasting-window-options"
              role="group"
              aria-label="Fasting target"
            >
              {[12, 14, 16, 18, 20].map((h) => (
                <button
                  key={h}
                  aria-pressed={fast.target === h}
                  onClick={() => {
                    setCountdownTarget(h);
                    onFast({ ...fast, target: h });
                  }}
                >
                  {h}
                  <small>hours</small>
                </button>
              ))}
            </div>
          )}
          {fast.started !== null ? (
            <>
              <div className="fasting-start-end">
                <span>
                  Started{" "}
                  <strong>
                    {new Date(fast.started).toLocaleDateString(undefined, {
                      month: "short",
                      day: "numeric",
                    })}{" "}
                    · {timeOfDay(fast.started)}
                  </strong>
                </span>
                {fast.target !== null && (
                  <span>
                    Target end{" "}
                    <strong>
                      {new Date(
                        fast.started + fast.target * 3600000,
                      ).toLocaleDateString(undefined, {
                        month: "short",
                        day: "numeric",
                      })}{" "}
                      · {timeOfDay(fast.started + fast.target * 3600000)}
                    </strong>
                  </span>
                )}
              </div>
              {reached && (
                <p className="fasting-target-message">
                  <Check size={15} /> Your planned window is complete. End and
                  save whenever you choose.
                  {fast.target !== null && elapsed > fast.target * 3600000
                    ? ` ${hoursAndMinutes(elapsed - fast.target * 3600000)} beyond your target.`
                    : ""}
                </p>
              )}
              <label className="fasting-note-label">
                How did this window feel?
                <input
                  value={note}
                  maxLength={240}
                  placeholder="An optional note for your journal"
                  onChange={(e) => setNote(e.target.value)}
                />
              </label>
              <button
                className="button primary fasting-main-action"
                onClick={end}
              >
                <Square size={13} /> End & save fast
              </button>
              <details className="fasting-adjust">
                <summary>Adjust start time</summary>
                <label>
                  Last ate at
                  <input
                    type="datetime-local"
                    value={started}
                    max={dateTimeInput(now)}
                    onChange={(e) => setStarted(e.target.value)}
                  />
                </label>
                <button
                  className="button secondary"
                  onClick={() => setStart(new Date(started).getTime())}
                >
                  Update start
                </button>
              </details>
            </>
          ) : (
            <>
              <button
                className="button primary fasting-main-action"
                onClick={() => setStart(Date.now())}
              >
                Start now <ArrowRight size={15} />
              </button>
              <details className="fasting-adjust">
                <summary>Already started? Use your last meal time.</summary>
                <label>
                  Last ate at
                  <input
                    type="datetime-local"
                    value={started}
                    max={dateTimeInput(now)}
                    onChange={(e) => setStarted(e.target.value)}
                  />
                </label>
                <button
                  className="button secondary"
                  onClick={() => setStart(new Date(started).getTime())}
                >
                  Start from this time
                </button>
              </details>
            </>
          )}
          <p className="form-error" role="alert">
            {error}
          </p>
          {elapsed >= 24 * 3600000 && (
            <p className="fasting-safety">
              This window has passed 24 hours. Extended fasting can be risky.
              Consider ending and discuss a suitable plan with a healthcare
              professional.
            </p>
          )}
          <p className="tracker-footnote">
            You can end early. The timer tracks time; it does not assess your
            health or signal that continuing is safe.
          </p>
        </section>
        <div className="fasting-side">
          <section className="tracking-summary">
            <span className="eyebrow">THE WINDOWS YOU HAVE MADE</span>
            <h2>Your fasting rhythm.</h2>
            <div className="tracking-stat-grid">
              <div>
                <strong>{history.length}</strong>
                <span>Fasts logged</span>
              </div>
              <div>
                <strong>
                  {total.toFixed(1)}
                  <small>h</small>
                </strong>
                <span>Total time fasted</span>
              </div>
              <div>
                <strong>
                  {average.toFixed(1)}
                  <small>h</small>
                </strong>
                <span>Average window</span>
              </div>
              <div>
                <strong>{goals}</strong>
                <span>Targets reached</span>
              </div>
            </div>
            <p className="tracker-footnote">
              Every saved fast counts. Stopwatch fasts and older logs without a
              saved target are excluded from targets reached.
            </p>
          </section>
          <section className="fasting-week">
            <div className="section-heading">
              <h2>Your last seven days.</h2>
              <Clock3 size={17} />
            </div>
            <div
              className="fasting-week-bars"
              role="img"
              aria-label="Hours fasted from completed logs over the last seven days"
            >
              {week.map(({ date: d, hours }, i) => {
                return (
                  <div key={i}>
                    <span>{hours ? `${hours.toFixed(1)}h` : "—"}</span>
                    <div>
                      <i
                        style={{
                          height: `${(hours / weekMax) * 100}%`,
                        }}
                      />
                    </div>
                    <small>
                      {d.toLocaleDateString(undefined, { weekday: "narrow" })}
                    </small>
                  </div>
                );
              })}
            </div>
            <p className="tracker-footnote">
              Hours are grouped by the date each fast ended.
            </p>
          </section>
        </div>
      </div>
      <FastingPhases elapsed={elapsed} active={fast.started !== null} />
      <details className="fasting-evidence" open>
        <summary>What potential benefits does research support?</summary>
        <p>
          Repeated time-restricted eating may help some adults manage weight and
          certain blood-sugar measures. Results depend on the person and the
          overall eating pattern; the clock does not establish a benefit at a
          particular hour.{" "}
          <a
            href="https://newsinhealth.nih.gov/2019/12/fast-or-not-fast"
            target="_blank"
            rel="noopener noreferrer"
          >
            NIH: fasting research
          </a>
        </p>
        <p>
          Longer is not necessarily better. Discuss fasting with a clinician
          first, particularly with diabetes or medicines affecting blood sugar.
          Fasting is not suitable for children, during pregnancy or
          breastfeeding, or for people with a history of eating disorders.{" "}
          <a
            href="https://www.hopkinsmedicine.org/health/expert-qa/intermittent-fasting-what-is-it-and-how-does-it-work"
            target="_blank"
            rel="noopener noreferrer"
          >
            Johns Hopkins: benefits and precautions
          </a>
        </p>
      </details>
      <section className="fasting-history">
        <div className="planner-section-heading">
          <div>
            <span className="eyebrow">ONE WINDOW AT A TIME</span>
            <h2>Your fasting journal.</h2>
          </div>
          <History size={22} strokeWidth={1} />
        </div>
        {history.length ? (
          <div className="tracking-table-wrap">
            <table className="tracking-table">
              <thead>
                <tr>
                  <th>Ended</th>
                  <th>Started</th>
                  <th>Time fasted</th>
                  <th>Target</th>
                  <th>Notes</th>
                  <th>
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {history
                  .map((r, index) => ({ r, index }))
                  .sort((a, b) => b.r.ended - a.r.ended)
                  .map(({ r, index }) => (
                    <tr key={r.id ?? `${r.ended}-${index}`}>
                      <td>
                        {new Date(r.ended).toLocaleDateString()}
                        <small>{timeOfDay(r.ended)}</small>
                      </td>
                      <td>
                        {new Date(
                          r.started ?? r.ended - r.hours * 3600000,
                        ).toLocaleDateString()}
                        <small>
                          {timeOfDay(r.started ?? r.ended - r.hours * 3600000)}
                        </small>
                      </td>
                      <td>{hoursAndMinutes(r.hours * 3600000)}</td>
                      <td>
                        {r.target === null
                          ? "Stopwatch"
                          : r.target
                            ? `${r.target}h${r.hours >= r.target ? " · Reached" : ""}`
                            : "Not recorded"}
                      </td>
                      <td>{r.note || "—"}</td>
                      <td>
                        <button
                          className="icon-button"
                          aria-label={`Delete fast from ${new Date(r.ended).toLocaleDateString()}`}
                          onClick={() =>
                            onHistory(history.filter((_, i) => i !== index))
                          }
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="tracker-empty">
            <Moon size={30} strokeWidth={1} />
            <h3>Your first window will appear here.</h3>
            <p>Start and end a fast to save its actual duration and notes.</p>
          </div>
        )}
      </section>
    </div>
  );
}

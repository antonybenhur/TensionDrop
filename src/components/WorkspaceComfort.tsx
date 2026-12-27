import { useState } from "react";
import { ArrowRight, Check, RotateCcw } from "lucide-react";
import { useStored } from "../lib/store";
import { workspaceItems } from "../lib/workspace";
import type { GenericReminder } from "../lib/planning";
function WorkspaceSketch() {
  return (
    <img
      className="workspace-sketch"
      src="/sketches/workspace-woman.webp"
      alt="Pencil sketch of the same woman seated at a desk, with a monitor, supported forearms, chair, and feet resting comfortably."
      width="1024"
      height="1024"
    />
  );
}
export default function WorkspaceComfort({
  onReminder,
}: {
  onReminder: (r: GenericReminder) => void;
}) {
  const [saved, setSaved] = useStored<{
    checked: string[];
    reviewedAt: number | null;
  }>("workspace", { checked: [], reviewedAt: null });
  const [index, setIndex] = useState(0),
    [guided, setGuided] = useState(false),
    [reset, setReset] = useState(false),
    [status, setStatus] = useState("");
  const current = workspaceItems[index];
  const check = (id: string) =>
    setSaved((v) => ({
      ...v,
      checked: v.checked.includes(id)
        ? v.checked.filter((v) => v !== id)
        : [...v.checked, id],
      reviewedAt: Date.now(),
    }));
  return (
    <div className="workspace-page">
      <header className="page-intro">
        <span className="eyebrow">YOUR SPACE, YOUR COMFORT</span>
        <h1>A workspace that fits you.</h1>
        <p>
          A practical self-review, with room for different bodies, tasks, and
          ways of working.
        </p>
        <button
          className="button secondary"
          onClick={() => {
            setGuided(true);
            setIndex(0);
          }}
        >
          Take the guided walkthrough <ArrowRight size={16} />
        </button>
      </header>
      <div className="workspace-layout">
        <section className="workspace-art">
          <WorkspaceSketch />
          <span className="eyebrow">A SMALL ADJUSTMENT AT A TIME</span>
          <h2>{current.title}</h2>
          <p>{current.cue}</p>
          <p>{current.detail}</p>
          {guided && (
            <div className="workspace-guide-controls">
              <span>
                Step {index + 1} of {workspaceItems.length}
              </span>
              <button
                className="button secondary"
                onClick={() => {
                  if (index === workspaceItems.length - 1) {
                    setGuided(false);
                    setStatus(
                      "Review finished. Keep only changes that help you.",
                    );
                  } else setIndex(index + 1);
                }}
              >
                {index === workspaceItems.length - 1
                  ? "Finish review"
                  : "Next item"}{" "}
                <ArrowRight size={14} />
              </button>
              <button className="text-button" onClick={() => setGuided(false)}>
                Leave walkthrough
              </button>
            </div>
          )}
        </section>
        <section className="workspace-list">
          <div className="section-heading">
            <h2>Your comfort checklist</h2>
            <span>
              {saved.checked.length} / {workspaceItems.length} reviewed
            </span>
          </div>
          {workspaceItems.map((item, i) => (
            <div
              className={"workspace-row " + (index === i ? "selected" : "")}
              key={item.id}
            >
              <input
                type="checkbox"
                aria-label={"Reviewed " + item.title}
                checked={saved.checked.includes(item.id)}
                onChange={() => check(item.id)}
              />
              <button onClick={() => setIndex(i)} aria-pressed={index === i}>
                <strong>{item.title}</strong>
                <small>{item.cue}</small>
              </button>
              {saved.checked.includes(item.id) && <Check size={15} />}
            </div>
          ))}
          <div className="workspace-review">
            <button
              className="text-button"
              onClick={() => {
                onReminder({
                  id: crypto.randomUUID(),
                  title: "Revisit workspace comfort",
                  note: "Try one small change, only if useful.",
                  when: Date.now() + 7 * 86400000,
                  repeat: "weekly",
                  enabled: true,
                  done: false,
                });
                setStatus("Weekly self-review added to Personal reminders.");
              }}
            >
              Remind me to review in a week
            </button>
            <button className="text-button" onClick={() => setReset(true)}>
              <RotateCcw size={14} />
              Reset checklist
            </button>
            {reset && (
              <div role="group" aria-label="Confirm checklist reset">
                <p>
                  Clear the review marks? Other personal data stays as it is.
                </p>
                <button
                  className="button secondary"
                  onClick={() => {
                    setSaved({ checked: [], reviewedAt: null });
                    setReset(false);
                  }}
                >
                  Clear review marks
                </button>
                <button className="text-button" onClick={() => setReset(false)}>
                  Cancel
                </button>
              </div>
            )}
            <p role="status">{status}</p>
          </div>
        </section>
      </div>
      <footer className="wellness-source">
        Informed by{" "}
        <a
          href="https://www.osha.gov/etools/computer-workstations"
          target="_blank"
          rel="noopener noreferrer"
        >
          OSHA computer workstation guidance
        </a>
        . This is a self-review, not an assessment or a fixed posture
        prescription. No camera or body tracking is used.
      </footer>
    </div>
  );
}

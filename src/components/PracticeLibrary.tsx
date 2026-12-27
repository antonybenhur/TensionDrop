import { useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Plus,
  Search,
  Waves,
  Activity,
  Wind,
  Clock3,
} from "lucide-react";
import {
  libraries,
  practices,
  durationLabel,
  type LibraryKind,
  type Practice,
} from "../lib/practices";
import { Modal } from "./ui";
import SketchSequence from "./SketchSequence";

export default function PracticeLibrary({
  kind,
  onStart,
  onAdd,
  onBuild,
}: {
  kind: LibraryKind;
  onStart: (id: string) => void;
  onAdd: (id: string) => void;
  onBuild: () => void;
}) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [preview, setPreview] = useState<Practice | null>(null);
  const library = libraries[kind];
  const items = practices.filter((p) => p.kind === kind);
  const Icon = { somatic: Waves, movement: Activity, breathing: Wind }[kind];
  const visible = items.filter(
    (p) =>
      (filter === "All" || p.focus === filter) &&
      `${p.name} ${p.description} ${p.focus}`
        .toLowerCase()
        .includes(search.toLowerCase()),
  );
  return (
    <div className={`practice-library library-${kind}`}>
      <header className="library-hero">
        <div>
          <span className="eyebrow">
            <Icon size={14} /> THE {library.name.toUpperCase()} LIBRARY
          </span>
          <h1>{library.title}</h1>
          <p>{library.description}</p>
          <div className="library-hero-meta">
            <span>{items.length} guided practices</span>
            <span>
              {kind === "breathing"
                ? "No breath holds"
                : "Small, comfortable steps"}
            </span>
            <span>Your pace, always</span>
          </div>
        </div>
        <img
          src={`/sketches/${library.sketch}.webp`}
          alt=""
          width="360"
          height="340"
          className="library-hero-sketch"
        />
      </header>
      <div className="library-builder-invite">
        <div>
          <span className="eyebrow">PART OF SOMETHING GOOD</span>
          <p>One practice, or a whole little ritual.</p>
        </div>
        <button className="text-button" onClick={onBuild}>
          Build a master routine <ArrowRight size={16} />
        </button>
      </div>
      <div className="practice-toolbar">
        <div className="library-filters" aria-label="Filter exercises">
          {["All", ...new Set(items.map((p) => p.focus))].map((f) => (
            <button
              key={f}
              aria-pressed={filter === f}
              onClick={() => setFilter(f)}
            >
              {f}
            </button>
          ))}
        </div>
        <label className="library-search">
          <Search size={16} />
          <input
            aria-label={`Search ${library.name.toLowerCase()} exercises`}
            placeholder="Find a practice…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </label>
      </div>
      <div className="practice-grid">
        {visible.map((p, i) => (
          <article
            className={`practice-card ${p.sketch || p.sequence ? "with-sketch" : ""} ${p.sequence ? "with-sequence" : ""}`}
            key={p.id}
          >
            <div className="practice-art">
              {p.sequence ? (
                <SketchSequence sequence={p.sequence} name={p.name} />
              ) : p.sketch ? (
                <img
                  src={`/sketches/${p.sketch}.webp`}
                  loading="lazy"
                  alt=""
                  width="220"
                  height="200"
                />
              ) : (
                <div className="practice-line-art" aria-hidden="true">
                  <Icon size={64} strokeWidth={0.7} />
                  <span />
                </div>
              )}
              <span className="practice-index">
                {String(i + 1).padStart(2, "0")}
              </span>
            </div>
            <div className="practice-card-copy">
              <div className="practice-meta">
                <span>{p.focus}</span>
                <span>
                  <Clock3 size={12} />
                  {durationLabel(p.seconds)}
                </span>
              </div>
              <h2>{p.name}</h2>
              <p>{p.description}</p>
              <div className="practice-actions">
                <button
                  className="text-button"
                  onClick={() => setPreview(p)}
                  aria-label={`Preview ${p.name}`}
                >
                  <BookOpen size={14} /> Instructions
                </button>
                <button
                  className="icon-button"
                  aria-label={`Add ${p.name} to routine`}
                  title="Add to a master routine"
                  onClick={() => onAdd(p.id)}
                >
                  <Plus size={18} />
                </button>
              </div>
              <button
                className="button secondary"
                onClick={() => onStart(p.id)}
                aria-label={`Start ${p.name}`}
              >
                Begin practice <ArrowRight size={15} />
              </button>
            </div>
          </article>
        ))}
      </div>
      {!visible.length && (
        <div className="library-empty">
          <h2>A little room to look again.</h2>
          <p>No practices match that search.</p>
          <button
            className="text-button"
            onClick={() => {
              setSearch("");
              setFilter("All");
            }}
          >
            Clear filters
          </button>
        </div>
      )}
      <footer className="library-care-note">
        <Waves size={17} />
        <p>
          {kind === "breathing"
            ? "Let comfort lead. Return to normal breathing if the rhythm does not suit you."
            : "Choose what feels comfortable today. Skip any movement or cue that causes pain or discomfort."}{" "}
          {kind === "movement" &&
            "Sketches show two positions. Follow the written instructions at your own pace. "}
          These are general wellness practices.
        </p>
      </footer>
      <Modal
        open={Boolean(preview)}
        onClose={() => setPreview(null)}
        title={preview?.name ?? "Practice instructions"}
        description={preview?.setup ?? ""}
        className="practice-preview"
      >
        {preview && (
          <>
            {preview.sequence ? (
              <div className="practice-preview-sketch">
                <SketchSequence
                  sequence={preview.sequence}
                  name={preview.name}
                />
              </div>
            ) : (
              preview.sketch && (
                <img
                  className="practice-instructions-sketch"
                  src={`/sketches/${preview.sketch}.webp`}
                  alt=""
                  width="220"
                  height="180"
                />
              )
            )}
            <ol>
              {preview.instructions.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ol>
            <p className="practice-preview-note">{preview.note}</p>
            <div className="builder-footer">
              <button
                className="button secondary"
                onClick={() => {
                  onAdd(preview.id);
                  setPreview(null);
                }}
              >
                <Plus size={15} /> Add to routine
              </button>
              <button
                className="button primary"
                onClick={() => {
                  onStart(preview.id);
                  setPreview(null);
                }}
              >
                Begin practice <ArrowRight size={15} />
              </button>
            </div>
          </>
        )}
      </Modal>
    </div>
  );
}

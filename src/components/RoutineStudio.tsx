import { useState } from "react";
import {
  Activity,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Check,
  Clock3,
  Copy,
  Eye,
  Headphones,
  Music2,
  Pencil,
  Plus,
  Search,
  Sprout,
  Trash2,
  Waves,
  Wind,
} from "lucide-react";
import {
  categoryName,
  durationLabel,
  exerciseOptions,
  getOption,
  starterRoutines,
  youtubeVideoId,
  type MasterRoutine,
  type RoutineStep,
} from "../lib/practices";
import { useStored } from "../lib/store";
import { saveSong, songFromUrl, type SavedSong } from "../lib/songs";

const icons = {
  eyes: Eye,
  somatic: Waves,
  movement: Activity,
  breathing: Wind,
};
export default function RoutineStudio({
  saved,
  onSave,
  onDelete,
  onStart,
  draft,
  onDraft,
  onReminders,
}: {
  saved: MasterRoutine[];
  onSave: (r: MasterRoutine) => void;
  onDelete: (id: string) => void;
  onStart: (r: MasterRoutine) => void;
  draft: MasterRoutine | null;
  onDraft: (r: MasterRoutine | null) => void;
  onReminders: () => void;
}) {
  const [category, setCategory] = useState("all");
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [songs, setSongs] = useStored<SavedSong[]>("songLibrary", []);
  const beginEdit = (r?: MasterRoutine) => {
    setError("");
    onDraft(
      r
        ? {
            ...r,
            id: r.id.startsWith("master:") ? crypto.randomUUID() : r.id,
            name: r.id.startsWith("master:")
              ? `${r.name} · my version`
              : r.name,
            steps: r.steps.map((s) => ({ ...s, key: crypto.randomUUID() })),
          }
        : {
            id: crypto.randomUUID(),
            name: "My little reset",
            description: "A moment to come back to yourself.",
            steps: [],
            youtubeUrl: "",
            musicStart: 0,
            musicVolume: 30,
          },
    );
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const change = (patch: Partial<MasterRoutine>) => {
    if (draft) onDraft({ ...draft, ...patch });
  };
  const add = (id: string) => {
    if (draft && draft.steps.length < 20) {
      const item = getOption(id)!;
      change({
        steps: [
          ...draft.steps,
          { key: crypto.randomUUID(), exerciseId: id, seconds: item.seconds },
        ],
      });
    }
  };
  const updateStep = (key: string, patch: Partial<RoutineStep>) => {
    if (draft)
      change({
        steps: draft.steps.map((s) => (s.key === key ? { ...s, ...patch } : s)),
      });
  };
  const reorder = (index: number, offset: number) => {
    if (!draft) return;
    const updated = [...draft.steps];
    [updated[index], updated[index + offset]] = [
      updated[index + offset],
      updated[index],
    ];
    change({ steps: updated });
  };
  const save = () => {
    if (!draft) return;
    if (!draft.name.trim()) {
      setError("Give your routine a name.");
      return;
    }
    if (!draft.steps.length) {
      setError("Choose at least one exercise for your routine.");
      return;
    }
    if (draft.youtubeUrl.trim() && !youtubeVideoId(draft.youtubeUrl)) {
      setError(
        "Paste a valid YouTube video link, or leave the soundtrack empty.",
      );
      return;
    }
    if (draft.youtubeUrl.trim()) {
      try {
        setSongs(
          saveSong(songs, songFromUrl(draft.youtubeUrl, "", draft.musicVolume)),
        );
      } catch (error) {
        setError(
          error instanceof Error ? error.message : "Could not save the song.",
        );
        return;
      }
    }
    onSave({
      ...draft,
      name: draft.name.trim(),
      youtubeUrl: draft.youtubeUrl.trim(),
    });
    onDraft(null);
    setError("");
  };
  if (draft)
    return (
      <div className="routine-builder">
        <button
          className="text-button builder-back"
          onClick={() => onDraft(null)}
        >
          <ArrowLeft size={15} /> Back to master routines
        </button>
        <header className="studio-heading">
          <div>
            <span className="eyebrow">A RITUAL, MADE BY YOU</span>
            <h1>Make it your moment.</h1>
            <p>
              Pick a little from each library. Put it in an order that feels
              right.
            </p>
          </div>
          <button className="button primary" onClick={save}>
            <Check size={16} /> Save routine
          </button>
        </header>
        <div className="routine-builder-grid">
          <section className="exercise-picker" aria-label="Choose exercises">
            <div className="section-heading">
              <h2>Choose your practices</h2>
              <span>{exerciseOptions.length} to explore</span>
            </div>
            <label className="library-search">
              <Search size={16} />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search every library…"
                aria-label="Search all exercises"
              />
            </label>
            <div className="library-filters builder-filters">
              {["all", "eyes", "somatic", "movement", "breathing"].map((k) => (
                <button
                  key={k}
                  aria-pressed={category === k}
                  onClick={() => setCategory(k)}
                >
                  {k === "all" ? "All practices" : categoryName(k)}
                </button>
              ))}
            </div>
            <div className="picker-list">
              {exerciseOptions
                .filter(
                  (o) =>
                    (category === "all" || o.kind === category) &&
                    `${o.name} ${o.description}`
                      .toLowerCase()
                      .includes(search.toLowerCase()),
                )
                .map((o) => {
                  const Icon = icons[o.kind];
                  return (
                    <div className="picker-row" key={o.id}>
                      <span className={`category-mark ${o.kind}`}>
                        <Icon size={18} strokeWidth={1.4} />
                      </span>
                      <div>
                        <strong>{o.name}</strong>
                        <span>
                          {categoryName(o.kind)} · {durationLabel(o.seconds)}
                        </span>
                      </div>
                      <button
                        className="icon-button"
                        disabled={draft.steps.length >= 20}
                        aria-label={`Add ${o.name}`}
                        onClick={() => add(o.id)}
                      >
                        <Plus size={18} />
                      </button>
                    </div>
                  );
                })}
            </div>
          </section>
          <section className="routine-composer" aria-label="Your routine">
            <div className="composer-title">
              <label>
                ROUTINE NAME
                <input
                  value={draft.name}
                  maxLength={70}
                  onChange={(e) => change({ name: e.target.value })}
                  aria-label="Routine name"
                />
              </label>
              <label className="routine-description-label">
                A few words about this routine
                <input
                  value={draft.description}
                  maxLength={160}
                  onChange={(e) => change({ description: e.target.value })}
                  aria-label="Routine description"
                />
              </label>
            </div>
            <div className="composer-summary">
              <span>
                <Sprout size={15} /> {draft.steps.length} practices
              </span>
              <span>
                <Clock3 size={14} />{" "}
                {durationLabel(draft.steps.reduce((n, s) => n + s.seconds, 0))}{" "}
                + transitions
              </span>
            </div>
            {!draft.steps.length ? (
              <div className="composer-empty">
                <Sprout size={32} strokeWidth={1} />
                <h3>Every ritual starts somewhere.</h3>
                <p>Add your first practice from the libraries alongside.</p>
              </div>
            ) : (
              <ol className="composer-steps">
                {draft.steps.map((s, i) => {
                  const o = getOption(s.exerciseId)!;
                  const Icon = icons[o.kind];
                  return (
                    <li key={s.key}>
                      <div className="composer-step-main">
                        <span className="step-number">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <div>
                          <span className="step-category">
                            <Icon size={12} />
                            {categoryName(o.kind)}
                          </span>
                          <h3>{o.name}</h3>
                        </div>
                        <button
                          className="icon-button"
                          aria-label={`Remove ${o.name}, step ${i + 1}`}
                          onClick={() =>
                            change({
                              steps: draft.steps.filter((t) => t.key !== s.key),
                            })
                          }
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                      <div className="composer-step-controls">
                        <label>
                          Time{" "}
                          <select
                            value={s.seconds}
                            aria-label={`Duration for step ${i + 1}`}
                            onChange={(e) =>
                              updateStep(s.key, {
                                seconds: Number(e.target.value),
                              })
                            }
                          >
                            {[
                              ...new Set([
                                20,
                                30,
                                45,
                                60,
                                90,
                                120,
                                180,
                                300,
                                s.seconds,
                              ]),
                            ]
                              .sort((a, b) => a - b)
                              .map((t) => (
                                <option key={t} value={t}>
                                  {durationLabel(t)}
                                </option>
                              ))}
                          </select>
                        </label>
                        <div>
                          <button
                            className="icon-button"
                            aria-label={`Move step ${i + 1} up`}
                            disabled={i === 0}
                            onClick={() => reorder(i, -1)}
                          >
                            <ArrowUp size={14} />
                          </button>
                          <button
                            className="icon-button"
                            aria-label={`Move step ${i + 1} down`}
                            disabled={i === draft.steps.length - 1}
                            onClick={() => reorder(i, 1)}
                          >
                            <ArrowDown size={14} />
                          </button>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ol>
            )}
            <details
              className="routine-music"
              open={Boolean(draft.youtubeUrl) || undefined}
            >
              <summary>
                <Music2 size={17} />
                <span>
                  Your soundtrack <small>Optional · YouTube</small>
                </span>
                <Plus size={15} />
              </summary>
              <div>
                <label>
                  Choose from your song library
                  <select
                    aria-label="Saved soundtrack"
                    value={
                      songs.find(
                        (song) => song.id === youtubeVideoId(draft.youtubeUrl),
                      )?.id ?? ""
                    }
                    onChange={(e) => {
                      const song = songs.find(
                        (song) => song.id === e.target.value,
                      );
                      change(
                        song
                          ? {
                              youtubeUrl: song.url,
                              musicStart: song.start,
                              musicVolume: song.volume,
                            }
                          : { youtubeUrl: "" },
                      );
                    }}
                  >
                    <option value="">No saved song selected</option>
                    {songs.map((song) => (
                      <option key={song.id} value={song.id}>
                        {song.title}
                      </option>
                    ))}
                  </select>
                </label>
                {!songs.length && (
                  <p>
                    Load a video in Soundscapes to build your song library, or
                    paste a link below.
                  </p>
                )}
                <label>
                  YouTube video link
                  <input
                    type="url"
                    value={draft.youtubeUrl}
                    onChange={(e) => change({ youtubeUrl: e.target.value })}
                    placeholder="https://www.youtube.com/watch?v=…"
                    aria-label="Routine YouTube link"
                  />
                </label>
                <div className="music-settings">
                  <label>
                    Start at (seconds)
                    <input
                      type="number"
                      min="0"
                      max="86400"
                      value={draft.musicStart}
                      onChange={(e) =>
                        change({
                          musicStart: Math.max(
                            0,
                            Math.min(86400, Number(e.target.value) || 0),
                          ),
                        })
                      }
                    />
                  </label>
                  <label>
                    Volume · {draft.musicVolume}%
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={draft.musicVolume}
                      onChange={(e) =>
                        change({ musicVolume: Number(e.target.value) })
                      }
                    />
                  </label>
                </div>
                <p>
                  Starts automatically with your routine when permitted. The
                  visible player offers Play if autoplay is blocked. Ads and
                  video restrictions can apply.
                </p>
              </div>
            </details>
            <p className="builder-error" role="alert">
              {error}
            </p>
            <div className="builder-footer">
              <span>Saved on this device.</span>
              <button className="button primary" onClick={save}>
                Save my routine <Check size={15} />
              </button>
            </div>
          </section>
        </div>
      </div>
    );
  return (
    <div className="routine-studio">
      <header className="library-hero master-hero">
        <div>
          <span className="eyebrow">
            <Sprout size={14} /> YOUR MASTER ROUTINE LIBRARY
          </span>
          <h1>
            A whole little reset.
            <br />
            <em>Made for you.</em>
          </h1>
          <p>
            Eyes, body, movement, breath. Bring your favourite practices
            together in one seamless break.
          </p>
          <button className="button primary" onClick={() => beginEdit()}>
            <Plus size={16} /> Create a routine
          </button>
        </div>
        <div className="master-hero-art">
          <img src="/sketches/breathing.webp" alt="" width="360" height="340" />
          <span className="master-hero-caption">
            Small rituals. A softer day.
          </span>
        </div>
      </header>
      <section
        className="master-schedule-strip"
        aria-label="Routine scheduling"
      >
        <div className="schedule-title">
          <Clock3 size={22} />
          <div>
            <strong>Make a little room for your routines.</strong>
            <p>Schedule a ready-made or saved routine on the Reminders page.</p>
          </div>
        </div>
        <button className="text-button" onClick={onReminders}>
          Set up reminders <ArrowRight size={15} />
        </button>
      </section>
      <div className="studio-section-heading">
        <div>
          <span className="eyebrow">A GOOD PLACE TO BEGIN</span>
          <h2>Ready when you are.</h2>
        </div>
        <span>Use as they are. Make them your own.</span>
      </div>
      <div className="master-routine-grid">
        {starterRoutines.map((r, i) => (
          <RoutineCard
            key={r.id}
            routine={r}
            index={i}
            onStart={() => onStart(r)}
            onEdit={() => beginEdit(r)}
          />
        ))}
      </div>
      <div className="studio-section-heading">
        <div>
          <span className="eyebrow">PERSONAL LITTLE RITUALS</span>
          <h2>Your saved routines.</h2>
        </div>
        <button className="text-button" onClick={() => beginEdit()}>
          Create another <Plus size={15} />
        </button>
      </div>
      {saved.length ? (
        <div className="master-routine-grid">
          {saved.map((r, i) => (
            <RoutineCard
              key={r.id}
              routine={r}
              index={i}
              custom
              onStart={() => onStart(r)}
              onEdit={() => beginEdit(r)}
              onDelete={() => onDelete(r.id)}
            />
          ))}
        </div>
      ) : (
        <div className="saved-routine-empty">
          <Sprout size={27} strokeWidth={1} />
          <div>
            <h3>Your next good habit starts here.</h3>
            <p>
              Mix practices from all four libraries and save a routine that fits
              your day.
            </p>
          </div>
          <button className="text-button" onClick={() => beginEdit()}>
            Make your first routine <ArrowRight size={16} />
          </button>
        </div>
      )}
      <footer className="studio-footer">
        <span>
          <Headphones size={16} /> Your favourite music can come along, too.
        </span>
        <button className="text-button" onClick={onReminders}>
          Your reminders <ArrowRight size={14} />
        </button>
      </footer>
    </div>
  );
}
function RoutineCard({
  routine: r,
  index,
  custom,
  onStart,
  onEdit,
  onDelete,
}: {
  routine: MasterRoutine;
  index: number;
  custom?: boolean;
  onStart: () => void;
  onEdit: () => void;
  onDelete?: () => void;
}) {
  const kinds = [
    ...new Set(
      r.steps.map((s) => getOption(s.exerciseId)?.kind).filter(Boolean),
    ),
  ];
  return (
    <article className={`master-routine-card master-variant-${index % 3}`}>
      <div className="master-card-top">
        <span className="eyebrow">
          {custom
            ? "YOUR RITUAL"
            : `RITUAL ${String(index + 1).padStart(2, "0")}`}
        </span>
        <div>
          {r.youtubeUrl && (
            <Music2 size={14} aria-label="Includes YouTube soundtrack" />
          )}
          {onDelete && (
            <button
              className="icon-button"
              aria-label={`Delete ${r.name}`}
              onClick={onDelete}
            >
              <Trash2 size={14} />
            </button>
          )}
        </div>
      </div>
      <div
        className="master-category-trail"
        role="img"
        aria-label={kinds.map((k) => categoryName(k!)).join(", ")}
      >
        {kinds.map((k, i) => {
          const Icon = icons[k!];
          return (
            <span key={k}>
              {i > 0 && <i />}
              <Icon size={22} strokeWidth={1} />
            </span>
          );
        })}
      </div>
      <h3>{r.name}</h3>
      <p>{r.description}</p>
      <div className="master-card-meta">
        <span>{r.steps.length} practices</span>
        <span>
          {durationLabel(r.steps.reduce((n, s) => n + s.seconds, 0))} +
          transitions
        </span>
      </div>
      <div className="master-card-actions">
        <button
          className="button secondary"
          onClick={onStart}
          aria-label={`Start ${r.name}`}
        >
          Start routine <ArrowRight size={15} />
        </button>
        <button
          className="icon-button"
          onClick={onEdit}
          aria-label={`${custom ? "Edit" : "Customize"} ${r.name}`}
          title={custom ? "Edit routine" : "Customize routine"}
        >
          {custom ? <Pencil size={16} /> : <Copy size={16} />}
        </button>
      </div>
    </article>
  );
}

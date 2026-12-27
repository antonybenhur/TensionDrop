import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, m as motion } from "motion/react";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Heart,
  Pause,
  Play,
  Plus,
  Shuffle,
  Trash2,
} from "lucide-react";

type Category =
  | "Calm"
  | "Confidence"
  | "Focus"
  | "Self-kindness"
  | "Gratitude";

type Affirmation = {
  id: string;
  text: string;
  category: Category;
  custom?: boolean;
};

const CATEGORIES: readonly Category[] = [
  "Calm",
  "Confidence",
  "Focus",
  "Self-kindness",
  "Gratitude",
];

const CURATED: readonly Affirmation[] = [
  { id: "c1", category: "Calm", text: "I do not need to solve everything in this hour." },
  { id: "c2", category: "Calm", text: "My pace is allowed to be steady and human." },
  { id: "c3", category: "Calm", text: "A single quiet breath can reset the moment I am in." },
  { id: "c4", category: "Calm", text: "I can set down urgency and still get meaningful work done." },
  { id: "f1", category: "Focus", text: "One clear task at a time is more than enough." },
  { id: "f2", category: "Focus", text: "Attention is a practice, and I can always return to what matters." },
  { id: "f3", category: "Focus", text: "Progress today does not have to look perfect to count." },
  { id: "f4", category: "Focus", text: "Small, consistent steps compound into real momentum." },
  { id: "k1", category: "Confidence", text: "I have handled hard days before, and I can meet this one too." },
  { id: "k2", category: "Confidence", text: "I trust myself to learn as I go." },
  { id: "k3", category: "Confidence", text: "My work has value even while it is still taking shape." },
  { id: "k4", category: "Confidence", text: "I am allowed to take up space and speak plainly." },
  { id: "s1", category: "Self-kindness", text: "Rest is part of the work, not something I have to earn." },
  { id: "s2", category: "Self-kindness", text: "I can offer myself the same patience I give a friend." },
  { id: "s3", category: "Self-kindness", text: "A slower day does not erase my effort." },
  { id: "s4", category: "Self-kindness", text: "Doing enough for today is genuinely enough." },
  { id: "g1", category: "Gratitude", text: "There is something small and good already here right now." },
  { id: "g2", category: "Gratitude", text: "I appreciate my body for carrying me through the day." },
  { id: "g3", category: "Gratitude", text: "Quiet moments and ordinary comfort matter." },
  { id: "g4", category: "Gratitude", text: "I notice the small wins I would normally rush past." },
];

import { readStored, writeStored } from "../services/storage";
const STORAGE_KEY = "tdrop.affirmations.v1";

function loadSaved(): { custom: Affirmation[]; favorites: string[] } {
  const empty = { custom: [], favorites: [] };
  const unified = readStored<{ custom: Affirmation[]; favorites: string[] }>("affirmations", empty);
  if (unified.custom.length || unified.favorites.length || localStorage.getItem("tdrop.v1.affirmations") !== null) {
    return unified;
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return empty;
    const parsed = JSON.parse(raw);
    const migrated = {
      custom: Array.isArray(parsed.custom) ? parsed.custom : [],
      favorites: Array.isArray(parsed.favorites) ? parsed.favorites : [],
    };
    writeStored("affirmations", migrated);
    return migrated;
  } catch {
    return empty;
  }
}

export default function AffirmationsPage() {
  const [saved, setSaved] = useState(loadSaved);
  const [filter, setFilter] = useState<"All" | "Saved" | Category>("All");
  const [index, setIndex] = useState(0);
  const [autoPlay, setAutoPlay] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [draftText, setDraftText] = useState("");
  const [draftCat, setDraftCat] = useState<Category>("Calm");

  useEffect(() => {
    writeStored("affirmations", saved);
  }, [saved]);

  const allItems = useMemo(
    () => [...saved.custom, ...CURATED],
    [saved.custom],
  );
  const visible = useMemo(() => {
    if (filter === "All") return allItems;
    if (filter === "Saved") {
      return allItems.filter((a) => saved.favorites.includes(a.id));
    }
    return allItems.filter((a) => a.category === filter);
  }, [allItems, filter, saved.favorites]);

  const safeIndex = visible.length ? index % visible.length : 0;
  const active = visible[safeIndex] ?? null;

  useEffect(() => {
    if (!autoPlay || visible.length < 2) return;
    const id = window.setInterval(() => {
      setIndex((i) => (i + 1) % visible.length);
    }, 10000);
    return () => window.clearInterval(id);
  }, [autoPlay, visible.length]);

  const toggleFavorite = (id: string) => {
    setSaved((prev) => ({
      ...prev,
      favorites: prev.favorites.includes(id)
        ? prev.favorites.filter((x) => x !== id)
        : [...prev.favorites, id],
    }));
  };

  const shuffle = () => {
    if (visible.length < 2) return;
    let next = safeIndex;
    while (next === safeIndex) {
      next = Math.floor(Math.random() * visible.length);
    }
    setIndex(next);
  };

  const copyText = async (item: Affirmation) => {
    try {
      await navigator.clipboard.writeText(item.text);
      setCopiedId(item.id);
      window.setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // Clipboard unavailable in restricted contexts
    }
  };

  const addCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const text = draftText.trim();
    if (!text) return;
    const item: Affirmation = {
      id: `custom-${crypto.randomUUID()}`,
      text,
      category: draftCat,
      custom: true,
    };
    setSaved((prev) => ({
      custom: [item, ...prev.custom],
      favorites: [item.id, ...prev.favorites],
    }));
    setDraftText("");
    setFilter("All");
    setIndex(0);
  };

  const removeCustom = (id: string) => {
    setSaved((prev) => ({
      custom: prev.custom.filter((a) => a.id !== id),
      favorites: prev.favorites.filter((x) => x !== id),
    }));
    setIndex(0);
  };

  return (
    <div className="aff-page">
      <header className="td-header">
        <div>
          <h1>Positive affirmations</h1>
          <p className="td-subtitle">
            Grounded reminders to read slowly, save, or write your own.
          </p>
        </div>
        <button
          className="button secondary"
          onClick={() => setAutoPlay((v) => !v)}
          aria-pressed={autoPlay}
          disabled={visible.length < 2}
        >
          {autoPlay ? <Pause size={14} /> : <Play size={14} />}
          {autoPlay ? "Pause cycle" : "Auto-advance"}
        </button>
      </header>

      <div className="aff-filters" role="group" aria-label="Filter affirmations">
        {(["All", ...CATEGORIES, "Saved"] as const).map((cat) => (
          <button
            key={cat}
            type="button"
            aria-pressed={filter === cat}
            onClick={() => {
              setFilter(cat);
              setIndex(0);
            }}
          >
            {cat}
            {cat === "Saved" && saved.favorites.length > 0 && (
              <span className="aff-count td-nums">
                {saved.favorites.length}
              </span>
            )}
          </button>
        ))}
      </div>

      {active ? (
        <section className="aff-hero" aria-live="polite">
          <div className="aff-hero-top">
            <span className="med-focus-badge">{active.category}</span>
            <span className="aff-pos td-nums">
              {safeIndex + 1} / {visible.length}
            </span>
          </div>

          <div className="aff-quote-stage">
            <AnimatePresence mode="wait">
              <motion.blockquote
                key={active.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
              >
                {active.text}
              </motion.blockquote>
            </AnimatePresence>
          </div>

          <div className="aff-hero-actions">
            <div className="aff-nav-group">
              <button
                className="icon-button"
                aria-label="Previous affirmation"
                onClick={() =>
                  setIndex((i) => (i - 1 + visible.length) % visible.length)
                }
              >
                <ChevronLeft size={18} />
              </button>
              <button
                className="icon-button"
                aria-label="Shuffle affirmation"
                onClick={shuffle}
              >
                <Shuffle size={15} />
              </button>
              <button
                className="icon-button"
                aria-label="Next affirmation"
                onClick={() => setIndex((i) => (i + 1) % visible.length)}
              >
                <ChevronRight size={18} />
              </button>
            </div>
            <div className="aff-save-group">
              <button
                className="button secondary"
                onClick={() => void copyText(active)}
              >
                {copiedId === active.id ? (
                  <>
                    <Check size={14} /> Copied
                  </>
                ) : (
                  <>
                    <Copy size={14} /> Copy
                  </>
                )}
              </button>
              <button
                className={`button secondary aff-fav-btn${saved.favorites.includes(active.id) ? " is-saved" : ""}`}
                aria-pressed={saved.favorites.includes(active.id)}
                onClick={() => toggleFavorite(active.id)}
              >
                <Heart
                  size={14}
                  fill={
                    saved.favorites.includes(active.id) ? "currentColor" : "none"
                  }
                />
                {saved.favorites.includes(active.id) ? "Saved" : "Save"}
              </button>
            </div>
          </div>
        </section>
      ) : (
        <section className="aff-empty">
          <Heart size={28} strokeWidth={1.5} />
          <h2>No saved affirmations yet</h2>
          <p>Tap Save on any affirmation you want to keep close.</p>
          <button
            className="button secondary"
            onClick={() => setFilter("All")}
          >
            Browse all
          </button>
        </section>
      )}

      <form className="aff-composer" onSubmit={addCustom}>
        <input
          value={draftText}
          maxLength={220}
          placeholder="Write your own affirmation…"
          aria-label="Write your own affirmation"
          onChange={(e) => setDraftText(e.target.value)}
        />
        <select
          aria-label="Affirmation category"
          value={draftCat}
          onChange={(e) => setDraftCat(e.target.value as Category)}
        >
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <button className="button primary" type="submit" disabled={!draftText.trim()}>
          <Plus size={14} /> Add
        </button>
      </form>

      <div className="aff-grid" aria-label="Affirmations list">
        {visible.map((item, i) => {
          const isFav = saved.favorites.includes(item.id);
          const isActive = i === safeIndex;
          return (
            <article
              key={item.id}
              className={`aff-card${isActive ? " is-active" : ""}`}
              onClick={() => setIndex(i)}
            >
              <div className="aff-card-top">
                <span className="aff-card-cat">{item.category}</span>
                <div className="aff-card-btns">
                  <button
                    type="button"
                    className={`icon-button aff-heart${isFav ? " is-saved" : ""}`}
                    aria-label={isFav ? "Unsave affirmation" : "Save affirmation"}
                    aria-pressed={isFav}
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleFavorite(item.id);
                    }}
                  >
                    <Heart size={14} fill={isFav ? "currentColor" : "none"} />
                  </button>
                  {item.custom && (
                    <button
                      type="button"
                      className="icon-button"
                      aria-label="Delete custom affirmation"
                      onClick={(e) => {
                        e.stopPropagation();
                        removeCustom(item.id);
                      }}
                    >
                      <Trash2 size={13} />
                    </button>
                  )}
                </div>
              </div>
              <p>{item.text}</p>
            </article>
          );
        })}
      </div>
    </div>
  );
}

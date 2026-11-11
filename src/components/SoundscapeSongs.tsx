import { useState } from "react";
import { ArrowRight, Music2, Play, Trash2, X } from "lucide-react";
import { useStored } from "../lib/store";
import {
  saveSong,
  songFromUrl,
  updateSongTitle,
  type SavedSong,
} from "../lib/songs";
import RoutineSoundtrack from "./RoutineSoundtrack";

export default function SoundscapeSongs({
  activeId,
  onSelect,
  onAttach,
  enabled,
  paused,
  volume,
}: {
  activeId: string | null;
  onSelect: (id: string | null) => void;
  onAttach: (song: SavedSong) => void;
  enabled: boolean;
  paused: boolean;
  volume: number;
}) {
  const [songs, setSongs] = useStored<SavedSong[]>("songLibrary", []);
  const [url, setUrl] = useState(""),
    [name, setName] = useState(""),
    [error, setError] = useState("");
  const [revision, setRevision] = useState(0),
    [removed, setRemoved] = useState<SavedSong | null>(null);
  const active = songs.find((song) => song.id === activeId);
  const play = (song: SavedSong) => {
    onSelect(song.id);
    setRevision((v) => v + 1);
  };
  const load = (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    try {
      const incoming = songFromUrl(url, name, volume);
      const updated = saveSong(songs, incoming);
      setSongs(updated);
      play(updated.find((song) => song.id === incoming.id)!);
      setUrl("");
      setName("");
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "This video link could not be saved.",
      );
    }
  };
  return (
    <section
      className="saved-soundscapes"
      aria-label="Your YouTube song library"
    >
      <div className="youtube-panel">
        <div>
          <span className="eyebrow">YOUR OWN SOUND, READY NEXT TIME</span>
          <h2>Your sound, your space.</h2>
          <p>
            Load a YouTube video to play and save it here. Attach a saved song
            to any master routine later.
          </p>
        </div>
        <form onSubmit={load}>
          <label className="sr-only" htmlFor="youtube-url">
            YouTube video URL
          </label>
          <div className="input-row">
            <input
              id="youtube-url"
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="Paste a YouTube video link…"
              required
              disabled={!enabled}
            />
            <button className="button primary" disabled={!enabled}>
              Load video <Play size={14} />
            </button>
          </div>
          <label className="song-name-field">
            Name this song <span>(optional)</span>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={120}
              placeholder="e.g. Rain for a quiet afternoon"
              disabled={!enabled}
            />
          </label>
          {error && (
            <p className="field-error" role="alert">
              {error}
            </p>
          )}
        </form>
        {active && enabled && (
          <div className="soundscape-current">
            <div className="song-current-heading">
              <div>
                <span className="eyebrow">NOW SELECTED</span>
                <h3>{active.title}</h3>
              </div>
              <button
                className="icon-button"
                aria-label="Close soundscape player"
                onClick={() => onSelect(null)}
              >
                <X size={18} />
              </button>
            </div>
            <RoutineSoundtrack
              key={active.id + ":" + revision}
              url={active.url}
              start={active.start}
              volume={volume}
              paused={paused}
              context="soundscape"
              onVideoTitle={(title) =>
                setSongs((values) => updateSongTitle(values, active.id, title))
              }
            />
          </div>
        )}
      </div>
      <div className="song-library-heading">
        <div>
          <span className="eyebrow">A COLLECTION OF YOUR OWN</span>
          <h2>Your song library.</h2>
        </div>
        <span>
          {songs.length} saved {songs.length === 1 ? "song" : "songs"}
        </span>
      </div>
      {songs.length ? (
        <ul className="song-library-list">
          {songs.map((song) => (
            <li
              key={song.id}
              className={activeId === song.id ? "selected" : ""}
            >
              <span className="song-library-mark">
                <Music2 size={20} strokeWidth={1.5} />
              </span>
              <div className="song-library-copy">
                <label className="sr-only" htmlFor={"song-name-" + song.id}>
                  Name for {song.title}
                </label>
                <input
                  id={"song-name-" + song.id}
                  aria-label={"Name for " + song.title}
                  key={song.title}
                  defaultValue={song.title}
                  maxLength={120}
                  onBlur={(e) => {
                    const title = e.target.value.trim();
                    if (title)
                      setSongs((values) =>
                        updateSongTitle(values, song.id, title, true),
                      );
                    else e.target.value = song.title;
                  }}
                />
                <small>
                  YouTube · Saved on this device
                  {activeId === song.id ? " · Selected" : ""}
                </small>
              </div>
              <div className="song-library-actions">
                <button
                  className="button secondary"
                  disabled={!enabled}
                  aria-label={"Play " + song.title}
                  onClick={() => play(song)}
                >
                  <Play size={13} />
                  Play
                </button>
                <button
                  className="text-button"
                  aria-label={"Attach " + song.title + " to a routine"}
                  onClick={() => onAttach(song)}
                >
                  Use in a routine <ArrowRight size={14} />
                </button>
                <button
                  className="icon-button"
                  aria-label={"Remove " + song.title + " from library"}
                  onClick={() => {
                    setRemoved(song);
                    setSongs((values) =>
                      values.filter((v) => v.id !== song.id),
                    );
                    if (activeId === song.id) onSelect(null);
                  }}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <div className="song-library-empty">
          <Music2 size={27} strokeWidth={1.2} />
          <p>A favourite sound starts with one link.</p>
          <span>
            Load a video above. It will stay here for your next pause.
          </span>
        </div>
      )}
      {removed && (
        <div className="song-library-undo" role="status">
          <span>
            Removed from the library. Saved routine soundtracks stay attached.
          </span>
          <button
            className="text-button"
            onClick={() => {
              setSongs((values) => saveSong(values, removed));
              setRemoved(null);
            }}
          >
            Undo
          </button>
        </div>
      )}
      <p className="song-library-note">
        Playback starts automatically when permitted. If autoplay is blocked,
        use Play. YouTube requires Internet access and may show ads.
      </p>
    </section>
  );
}

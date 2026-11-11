import { youtubeVideoId } from "./practices";

export type SavedSong = {
  id: string;
  url: string;
  title: string;
  customTitle: boolean;
  addedAt: number;
  start: number;
  volume: number;
};
export const canonicalVideoUrl = (id: string) =>
  "https://www.youtube.com/watch?v=" + id;

export function songFromUrl(
  value: string,
  title = "",
  volume = 45,
  now = Date.now(),
): SavedSong {
  const id = youtubeVideoId(value.trim());
  if (!id) throw new Error("Paste a supported YouTube video link.");
  const url = new URL(value.trim());
  const time = url.searchParams.get("t") ?? url.searchParams.get("start") ?? "";
  const units = time.match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/);
  const seconds = /^\d+$/.test(time)
    ? Number(time)
    : units
      ? Number(units[1] ?? 0) * 3600 +
        Number(units[2] ?? 0) * 60 +
        Number(units[3] ?? 0)
      : 0;
  const name = title.trim().slice(0, 120);
  return {
    id,
    url: canonicalVideoUrl(id),
    title: name || "YouTube · " + id,
    customTitle: Boolean(name),
    addedAt: now,
    start: Math.min(86400, seconds),
    volume: Math.max(0, Math.min(100, volume)),
  };
}
export function saveSong(songs: SavedSong[], incoming: SavedSong) {
  const existing = songs.find((song) => song.id === incoming.id);
  if (existing)
    return songs.map((song) =>
      song.id === incoming.id
        ? {
            ...song,
            ...(incoming.customTitle
              ? { title: incoming.title, customTitle: true }
              : {}),
          }
        : song,
    );
  if (songs.length >= 500)
    throw new Error(
      "Your library has 500 songs. Remove one before adding another.",
    );
  return [incoming, ...songs];
}
export function updateSongTitle(
  songs: SavedSong[],
  id: string,
  title: string,
  custom = false,
) {
  const name = title.trim().slice(0, 120);
  if (!name) return songs;
  return songs.map((song) =>
    song.id === id && (custom || !song.customTitle)
      ? { ...song, title: name, customTitle: custom }
      : song,
  );
}

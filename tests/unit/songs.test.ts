import { describe, it, expect } from "vitest";
import { songFromUrl, saveSong, updateSongTitle } from "../../src/lib/songs";
import { validateStored } from "../../src/services/schema";
import { parseBackup, mergeRecords } from "../../src/services/portability";
const id = "jfKfPfyJRdk";
describe("saved YouTube song library", () => {
  it("normalizes supported links and preserves an explicit start position", () =>
    expect(
      songFromUrl("https://youtu.be/" + id + "?t=1m23s", "Quiet rain", 35, 100),
    ).toEqual({
      id,
      url: "https://www.youtube.com/watch?v=" + id,
      title: "Quiet rain",
      customTitle: true,
      addedAt: 100,
      start: 83,
      volume: 35,
    }));
  it("deduplicates alternate links without discarding a custom title", () => {
    const song = songFromUrl("https://youtu.be/" + id, "My rain", 35, 100);
    const saved = saveSong(
      [song],
      songFromUrl("https://www.youtube.com/watch?v=" + id),
    );
    expect(saved).toHaveLength(1);
    expect(saved[0]).toEqual(song);
  });
  it("rejects links from unrelated or executable origins", () => {
    for (const url of [
      "https://youtube.com.evil.test/watch?v=" + id,
      "javascript:alert(1)",
      "ftp://youtube.com/watch?v=" + id,
    ])
      expect(() => songFromUrl(url)).toThrow();
  });
  it("fills the title from player metadata without overwriting a user's name", () => {
    const song = songFromUrl("https://youtu.be/" + id);
    const named = updateSongTitle([song], id, "From YouTube");
    expect(named[0].title).toBe("From YouTube");
    expect(
      updateSongTitle(
        updateSongTitle(named, id, "My name", true),
        id,
        "Later metadata",
      )[0].title,
    ).toBe("My name");
  });
  it("validates stored records and rejects duplicate IDs", () => {
    const song = songFromUrl("https://youtu.be/" + id);
    expect(validateStored("songLibrary", [song])).toEqual([song]);
    expect(() => validateStored("songLibrary", [song, song])).toThrow();
    expect(() =>
      validateStored("songLibrary", [
        { ...song, url: "https://www.youtube.com/watch?v=M7lc1UVf-VE" },
      ]),
    ).toThrow();
  });
  it("survives versioned backup and conflict-safe merge", () => {
    const song = songFromUrl("https://youtu.be/" + id);
    const backup = parseBackup(
      JSON.stringify({
        format: "tensiondrop-backup",
        version: 1,
        createdAt: new Date().toISOString(),
        records: { songLibrary: [song] },
      }),
    );
    expect(backup.records.songLibrary).toEqual([song]);
    expect(
      mergeRecords({ songLibrary: [song] }, backup.records).songLibrary,
    ).toEqual([song]);
  });
});

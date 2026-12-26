import { describe, it, expect } from "vitest";
import { toTrack, isPlayable, getArtworkMirrors } from "./audius.js";

// A trimmed copy of a real Audius track: only the fields our adapter reads.
function makeRawTrack(overrides = {}) {
  return {
    id: "a5K2a",
    title: "Corvette Cassette Remix",
    user: { name: "Test Artist" },
    artwork: {
      "150x150": "https://node1.example/content/abc/150x150.jpg",
      "480x480": "https://node1.example/content/abc/480x480.jpg",
      mirrors: ["https://node2.example", "https://node3.example"],
    },
    duration: 200,
    bpm: 92,
    mood: "Easygoing",
    genre: "Lo-Fi",
    is_streamable: true,
    is_stream_gated: false,
    ...overrides,
  };
}

describe("toTrack", () => {
  it("maps an Audius track to the shared track shape", () => {
    expect(toTrack(makeRawTrack())).toEqual({
      id: "a5K2a",
      title: "Corvette Cassette Remix",
      artist: "Test Artist",
      artworkUrl: "https://node1.example/content/abc/480x480.jpg",
      streamUrl: "https://api.audius.co/v1/tracks/a5K2a/stream?app_name=MoodRadio",
      bpm: 92,
      mood: "Easygoing",
      genre: "Lo-Fi",
      durationSec: 200,
    });
  });

  it("survives missing artist, artwork and tags", () => {
    const track = toTrack(
      makeRawTrack({ user: undefined, artwork: undefined, bpm: null, mood: null, genre: null })
    );
    expect(track.artist).toBe("Unknown artist");
    expect(track.artworkUrl).toBe("");
    expect(track.bpm).toBeUndefined();
    expect(track.mood).toBeUndefined();
    expect(track.genre).toBeUndefined();
  });

  it("keeps artwork mirrors outside the track, available by track", () => {
    const track = toTrack(makeRawTrack());
    expect(track).not.toHaveProperty("artworkMirrors");
    expect(getArtworkMirrors(track)).toEqual(["https://node2.example", "https://node3.example"]);
  });
});

describe("isPlayable", () => {
  it("accepts a normal free track", () => {
    expect(isPlayable(makeRawTrack())).toBe(true);
  });

  it.each([
    ["not streamable", { is_streamable: false }],
    ["paid or gated", { is_stream_gated: true }],
    ["shorter than 30 s", { duration: 29 }],
    ["longer than 15 min", { duration: 901 }],
  ])("rejects a track that is %s", (_reason, overrides) => {
    expect(isPlayable(makeRawTrack(overrides))).toBe(false);
  });

  it.each([30, 900])("accepts exactly %i seconds (the limits are inclusive)", (duration) => {
    expect(isPlayable(makeRawTrack({ duration }))).toBe(true);
  });

  it("rejects an empty slot in the response", () => {
    expect(isPlayable(undefined)).toBe(false);
    expect(isPlayable(null)).toBe(false);
  });
});

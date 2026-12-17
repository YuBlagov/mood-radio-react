// Audius music source: turns the curated track IDs from moods.js into tracks
// of the shared shape { id, title, artist, artworkUrl, streamUrl, bpm?, mood? }.

const API = "https://api.audius.co/v1";
// Audius asks every app to identify itself with app_name on each request.
const APP_NAME = "MoodRadio";

// Covers live on many independent Audius nodes, and some are often down.
// Mirrors stay here, not on the track, so the shared track shape stays source-neutral.
const artworkMirrorsById = new Map();

function toTrack(t) {
  artworkMirrorsById.set(t.id, t.artwork?.mirrors ?? []);
  return {
    id: t.id,
    title: t.title,
    artist: t.user?.name ?? "Unknown artist",
    // 480px, not 150px: the cover becomes a texture on a sleeve and would look blurry.
    artworkUrl: t.artwork?.["480x480"] ?? "",
    streamUrl: `${API}/tracks/${t.id}/stream?app_name=${APP_NAME}`,
    bpm: t.bpm ?? undefined,
    mood: t.mood ?? undefined,
    genre: t.genre ?? undefined,
    durationSec: t.duration,
  };
}

async function fetchTracksForMood(mood) {
  const ids = mood.audius?.trackIds ?? [];
  if (ids.length === 0) return [];

  const params = new URLSearchParams({ app_name: APP_NAME });
  for (const id of ids) params.append("id", id);

  const res = await fetch(`${API}/tracks?${params}`);
  if (!res.ok) {
    throw new Error(`Audius tracks request failed: ${res.status}`);
  }
  const { data } = await res.json();

  const byId = new Map(
    data.filter((t) => t?.is_streamable).map((t) => [t.id, toTrack(t)])
  );
  // Audius answers in its own order and silently drops unknown IDs:
  // put tracks back in our curated order and skip the missing ones.
  return ids.map((id) => byId.get(id)).filter(Boolean);
}

// One network request per mood per page load. We store the Promise, not the
// result, so two quick clicks on the same sleeve share a single request.
const tracksByMoodId = new Map();

export function getTracksForMood(mood) {
  if (!tracksByMoodId.has(mood.id)) {
    const request = fetchTracksForMood(mood).catch((err) => {
      // Never cache a failure: the next try should hit the network again.
      tracksByMoodId.delete(mood.id);
      throw err;
    });
    tracksByMoodId.set(mood.id, request);
  }
  return tracksByMoodId.get(mood.id);
}

export function getArtworkMirrors(track) {
  return artworkMirrorsById.get(track.id) ?? [];
}
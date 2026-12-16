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

export async function getTracksForMood(mood) {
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

export function getArtworkMirrors(track) {
    return artworkMirrorsById.get(track.id) ?? [];
}
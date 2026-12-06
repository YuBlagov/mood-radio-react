const API = "https://api.audius.co/v1";
// Audius asks every app to identify itself with app_name on each request.
const APP_NAME = "MoodRadio";

const form = document.querySelector("#search-form");
const queryInput = document.querySelector("#query");
const statusEl = document.querySelector("#status");
const resultsEl = document.querySelector("#results");

const decks = {
    a: { audio: document.querySelector("#audio-a"), titleEl: document.querySelector("#title-a") },
    b: { audio: document.querySelector("#audio-b"), titleEl: document.querySelector("#title-b") },
};
// Created on the first click: browsers only let audio start after a user gesture.
let audioCtx = null;

// Routes each deck's <audio> through Web Audio: element → source → gain → speakers.
function ensureAudioGraph() {
    if (audioCtx) {
        if (audioCtx.state === "suspended") audioCtx.resume();
        return;
    }
    audioCtx = new AudioContext();
    for (const deck of Object.values(decks)) {
        // createMediaElementSource works only once per element, so the graph is built once.
        const source = audioCtx.createMediaElementSource(deck.audio);
        deck.gainNode = audioCtx.createGain();
        source.connect(deck.gainNode).connect(audioCtx.destination);
    }
    applyCrossfader();
}

// Debug only: lets you poke the decks from the DevTools console.
window.decks = decks;

function loadToDeck(deckKey, track) {
    ensureAudioGraph();
    const deck = decks[deckKey];
    deck.titleEl.textContent = `${track.title} · ${track.artist}`;
    deck.audio.src = track.streamUrl;
    deck.audio
        .play()
        .then(() => {
            // Replaces any old message, including a stale error from an earlier try.
            statusEl.textContent = `Deck ${deckKey.toUpperCase()} is playing.`;
        })
        .catch((err) => {
            // A newer src interrupted this load: expected, not a failure.
            if (err.name === "AbortError") return;
            console.error(err);
            statusEl.textContent = `Deck ${deckKey.toUpperCase()} could not start playing.`;
        });
}

// Tracks from the latest search, by id, so a button click can find its track.
const tracksById = new Map();

// Converts an Audius track into the shape every music source in the app shares:
// { id, title, artist, artworkUrl, streamUrl, bpm?, mood? }
function toTrack(t) {
    return {
        id: t.id,
        title: t.title,
        artist: t.user?.name ?? "Unknown artist",
        artworkUrl: t.artwork?.["150x150"] ?? "",
        streamUrl: `${API}/tracks/${t.id}/stream?app_name=${APP_NAME}`,
        bpm: t.bpm ?? undefined,
        mood: t.mood ?? undefined,
        // Audius serves files from many independent nodes, and some can be down.
        artworkMirrors: t.artwork?.mirrors ?? [],
    };
}

async function searchTracks(query) {
    const params = new URLSearchParams({ query, limit: "20", app_name: APP_NAME });
    const res = await fetch(`${API}/tracks/search?${params}`);
    if (!res.ok) {
        throw new Error(`Audius search failed: ${res.status}`);
    }
    const { data } = await res.json();
    return data.filter((t) => t.is_streamable).map(toTrack);
}

// If a cover's node doesn't answer, retry the same file path on the next mirror.
function tryNextMirror(img, track) {
    const next = track.artworkMirrors.shift();
    if (!next) return; // no mirrors left: the grey placeholder stays
    const { pathname } = new URL(img.src);
    img.src = next + pathname;
}

function renderResults(tracks) {
    tracksById.clear();

    const items = tracks.map((track) => {
        tracksById.set(track.id, track);

        const li = document.createElement("li");
        li.className = "result";

        const img = document.createElement("img");
        img.src = track.artworkUrl;
        img.alt = "";
        img.width = 48;
        img.height = 48;
        img.addEventListener("error", () => tryNextMirror(img, track));

        const info = document.createElement("div");
        const title = document.createElement("strong");
        title.textContent = track.title;
        const meta = document.createElement("span");
        const bpm = track.bpm ? `${Math.round(track.bpm)} BPM` : "BPM unknown";
        meta.textContent = `${track.artist} · ${bpm}${track.mood ? ` · ${track.mood}` : ""}`;
        info.append(title, meta);

        const toA = document.createElement("button");
        toA.textContent = "To deck A";
        toA.dataset.deck = "a";
        toA.dataset.id = track.id;

        const toB = document.createElement("button");
        toB.textContent = "To deck B";
        toB.dataset.deck = "b";
        toB.dataset.id = track.id;

        li.append(img, info, toA, toB);
        return li;
    });

    resultsEl.replaceChildren(...items);
}

form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const query = queryInput.value.trim();
    if (!query) return;

    statusEl.textContent = "Searching…";
    try {
        const tracks = await searchTracks(query);
        renderResults(tracks);
        statusEl.textContent = tracks.length
            ? `Found ${tracks.length} tracks`
            : "Nothing found, try another word.";
    } catch (err) {
        console.error(err);
        statusEl.textContent = "Search failed. Check the console.";
    }
});

// One listener on the whole list instead of one per button ("event delegation").
resultsEl.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-deck]");
    if (!button) return;
    const track = tracksById.get(button.dataset.id);
    if (track) loadToDeck(button.dataset.deck, track);
});
const crossfader = document.querySelector("#crossfader");
const gainsEl = document.querySelector("#gains");

// Equal-power crossfade: gainA² + gainB² = 1 at every position, so the mix never dips.
function applyCrossfader() {
    const x = crossfader.value / 100; // 0 = only A, 1 = only B
    const gainA = Math.cos((x * Math.PI) / 2);
    const gainB = Math.sin((x * Math.PI) / 2);
    gainsEl.textContent = `gainA = ${gainA.toFixed(3)}, gainB = ${gainB.toFixed(3)}`;

    if (!audioCtx) return; // no graph yet: ensureAudioGraph applies it once built
    // Short glide instead of a hard jump, so fast slider moves don't click.
    decks.a.gainNode.gain.setTargetAtTime(gainA, audioCtx.currentTime, 0.01);
    decks.b.gainNode.gain.setTargetAtTime(gainB, audioCtx.currentTime, 0.01);
}

crossfader.addEventListener("input", applyCrossfader);
applyCrossfader();
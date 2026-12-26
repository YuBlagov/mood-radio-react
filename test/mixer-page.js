// Test page for the mixer engine. Every action goes through src/audio/mixer.js,
// and the screen is drawn only from mixer state: a tiny preview of the studio UI.
import { createMixer } from "../src/audio/mixer.js";
import { getTracksForMood } from "../src/sources/audius.js";
import { MOODS } from "../src/moods.js";

const DECK_KEYS = ["a", "b"];

const mixer = createMixer();
window.mixer = mixer; // debug: lets us poke the engine from the console

const statusEl = document.querySelector("#status");
const moodsEl = document.querySelector("#moods");
const crossfader = document.querySelector("#crossfader");
const stateEl = document.querySelector("#state");

// Loading the same mood again moves on to its next track instead of repeating.
const nextIndexByMood = new Map();

function renderMoods() {
    for (const mood of MOODS) {
        const li = document.createElement("li");
        li.className = "mood";
        li.style.setProperty("--mood-color", mood.color);

        const name = document.createElement("span");
        name.textContent = mood.title;
        li.append(name);

        for (const deckKey of DECK_KEYS) {
            const label = deckKey.toUpperCase();
            const button = document.createElement("button");
            button.type = "button";
            button.textContent = label;
            button.dataset.mood = mood.id;
            button.dataset.deck = deckKey;
            button.setAttribute("aria-label", `Load ${mood.title} onto deck ${label}`);
            li.append(button);
        }
        moodsEl.append(li);
    }
}

async function loadMood(moodId, deckKey) {
    const mood = MOODS.find((m) => m.id === moodId);
    const label = deckKey.toUpperCase();
    statusEl.textContent = `Loading ${mood.title} onto deck ${label}…`;

    try {
        const tracks = await getTracksForMood(mood);
        if (tracks.length === 0) {
            statusEl.textContent = `No playable tracks for ${mood.title} right now.`;
            return;
        }
        const index = nextIndexByMood.get(mood.id) ?? 0;
        nextIndexByMood.set(mood.id, (index + 1) % tracks.length);

        await mixer.loadTrack(deckKey, tracks[index]);
        statusEl.textContent = `Deck ${label}: ${mood.title}.`;
    } catch (err) {
        console.error(err);
        statusEl.textContent = `Deck ${label} could not load ${mood.title}.`;
    }
}

function render(state) {
    for (const deckKey of DECK_KEYS) {
        const deck = state.decks[deckKey];
        document.querySelector(`#title-${deckKey}`).textContent = deck.track
            ? `${deck.track.title} — ${deck.track.artist}`
            : "Empty";

        const toggle = document.querySelector(`.toggle[data-deck="${deckKey}"]`);
        toggle.disabled = !deck.track;
        toggle.textContent = deck.playing ? "Pause" : "Play";
    }

    // Show each track as one short line, otherwise the JSON is mostly URLs.
    stateEl.textContent = JSON.stringify(
        state,
        (key, value) => (key === "track" && value ? `${value.title} (${value.id})` : value),
        2
    );
}

renderMoods();
mixer.subscribe(render);
render(mixer.getState());

moodsEl.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-mood]");
    if (button) loadMood(button.dataset.mood, button.dataset.deck);
});

for (const button of document.querySelectorAll(".toggle")) {
    button.addEventListener("click", () => {
        const deckKey = button.dataset.deck;
        if (mixer.getState().decks[deckKey].playing) {
            mixer.pause(deckKey);
            return;
        }
        mixer.play(deckKey).catch((err) => {
            console.error(err);
            statusEl.textContent = `Deck ${deckKey.toUpperCase()} could not start playing.`;
        });
    });
}

for (const slider of document.querySelectorAll(".volume")) {
    slider.addEventListener("input", () => {
        mixer.setVolume(slider.dataset.deck, slider.value / 100);
    });
}

crossfader.addEventListener("input", () => {
    mixer.setCrossfader(crossfader.value / 100);
});

// Ears hear loudness logarithmically, so real meters show decibels, not raw RMS.
// -48 dB (barely audible) maps to an empty bar, 0 dB (full scale) to a full one.
function toMeterValue(rms) {
    const db = 20 * Math.log10(Math.max(rms, 1e-6));
    return clamp((db + 48) / 48);
}

function clamp(value) {
    return Math.min(1, Math.max(0, value));
}

const meters = document.querySelectorAll(".level");

function drawLevels() {
    const levels = mixer.getLevels();
    for (const meter of meters) {
        meter.value = toMeterValue(levels[meter.dataset.deck]);
    }
    requestAnimationFrame(drawLevels);
}

requestAnimationFrame(drawLevels);
// Two-deck mixer on the Web Audio API. No React here: the 3D scene and the
// accessible panel both drive it through the functions createMixer returns.

function createDeck() {
  const audio = new Audio();
  // Without CORS mode the MediaElementSource would output pure silence.
  audio.crossOrigin = "anonymous";
  audio.preload = "auto";
  return { audio, gainNode: null, track: null };
}

export function createMixer() {
  const decks = { a: createDeck(), b: createDeck() };
  let audioCtx = null;

  // Browsers block audio until the user interacts with the page, so the graph
  // is built lazily on the first load/play, which always comes from a click or key.
  function ensureAudioGraph() {
    if (!audioCtx) {
      audioCtx = new AudioContext();
      for (const deck of Object.values(decks)) {
        const source = audioCtx.createMediaElementSource(deck.audio);
        deck.gainNode = audioCtx.createGain();
        source.connect(deck.gainNode).connect(audioCtx.destination);
      }
    }
    if (audioCtx.state === "suspended") audioCtx.resume();
  }

  function getDeck(deckKey) {
    const deck = decks[deckKey];
    if (!deck) throw new Error(`Unknown deck: ${deckKey}`);
    return deck;
  }

  function play(deckKey) {
    const deck = getDeck(deckKey);
    if (!deck.track) return Promise.resolve();
    ensureAudioGraph();
    return deck.audio.play().catch((err) => {
      // A newer track interrupted this load: expected, not a failure.
      if (err.name === "AbortError") return;
      throw err;
    });
  }

  function pause(deckKey) {
    getDeck(deckKey).audio.pause();
  }

  // Loading a record onto a deck starts it right away, like dropping the needle.
  function loadTrack(deckKey, track) {
    const deck = getDeck(deckKey);
    deck.track = track;
    deck.audio.src = track.streamUrl;
    return play(deckKey);
  }

  return { loadTrack, play, pause };
}
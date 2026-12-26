// Two-deck mixer on the Web Audio API. No React here: the 3D scene and the
// accessible panel both drive it through the functions createMixer returns.

function createDeck() {
  const audio = new Audio();
  // Without CORS mode the MediaElementSource would output pure silence.
  audio.crossOrigin = "anonymous";
  audio.preload = "auto";
  return { audio, gainNode: null, meter: null, track: null, volume: 1 };
}

function clamp01(value) {
  return Math.min(1, Math.max(0, value));
}

// Equal-power crossfade: at the centre both decks sit at ~0.707, not 0.5,
// so the mix stays equally loud while one mood fades into the other.
// A pure function with no Web Audio inside, so tests can run it in Node.
export function equalPowerGains(x, volumeA = 1, volumeB = 1) {
  const angle = (clamp01(x) * Math.PI) / 2;
  return { gainA: Math.cos(angle) * volumeA, gainB: Math.sin(angle) * volumeB };
}

// Measures how loud a signal is right now as RMS: 0 is silence, ~0.3 is loud music.
function createLevelMeter(audioCtx) {
  const analyser = audioCtx.createAnalyser();
  analyser.fftSize = 1024;
  // One buffer reused every frame, so reading levels at 60 fps creates no garbage.
  const samples = new Float32Array(analyser.fftSize);

  function read() {
    analyser.getFloatTimeDomainData(samples);
    let sum = 0;
    for (const sample of samples) sum += sample * sample;
    return Math.sqrt(sum / samples.length);
  }

  return { node: analyser, read };
}

export function createMixer() {
  const decks = { a: createDeck(), b: createDeck() };
  let audioCtx = null;
  let masterMeter = null;
  let crossfader = 0.5;
  const listeners = new Set();

  function buildSnapshot() {
    const deckState = (deck) => ({
      track: deck.track,
      playing: !deck.audio.paused,
      volume: deck.volume
    });
    return {
      decks: {
        a: deckState(decks.a),
        b: deckState(decks.b)
      },
      crossfader
    };
  }

  // React's useSyncExternalStore needs getState to return the same object until
  // something really changes, so the snapshot is rebuilt only in notify().
  let snapshot = buildSnapshot();

  function notify() {
    snapshot = buildSnapshot();
    for (const listener of listeners) listener(snapshot);
  }

  // The <audio> element is the source of truth for play/pause: its events also
  // catch a track ending or the OS media keys pausing it, not only our calls.
  for (const deck of Object.values(decks)) {
    for (const type of ["play", "pause", "ended"]) {
      deck.audio.addEventListener(type, notify);
    }
  }

  // Browsers block audio until the user interacts with the page, so the graph
  // is built lazily on the first load/play, which always comes from a click or key.
  function ensureAudioGraph() {
    if (!audioCtx) {
      audioCtx = new AudioContext();
      masterMeter = createLevelMeter(audioCtx);
      masterMeter.node.connect(audioCtx.destination);
      for (const deck of Object.values(decks)) {
        const source = audioCtx.createMediaElementSource(deck.audio);
        deck.gainNode = audioCtx.createGain();
        deck.meter = createLevelMeter(audioCtx);
        // Pre-fader meter: shows the track's own level even when it is faded out,
        // like the channel meters on a real DJ controller.
        source.connect(deck.meter.node);
        source.connect(deck.gainNode).connect(masterMeter.node);
      }
      applyGains();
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
    notify();
    return play(deckKey);
  }

  function applyGains() {
    if (!audioCtx) return;
    const { gainA, gainB } = equalPowerGains(crossfader, decks.a.volume, decks.b.volume);
    const now = audioCtx.currentTime;
    // Glide over ~30 ms instead of jumping: an instant gain change clicks.
    decks.a.gainNode.gain.setTargetAtTime(gainA, now, 0.01);
    decks.b.gainNode.gain.setTargetAtTime(gainB, now, 0.01);
  }

  // x = 0 is full deck A, x = 1 is full deck B.
  function setCrossfader(x) {
    crossfader = clamp01(x);
    applyGains();
    notify();
  }

  function setVolume(deckKey, volume) {
    getDeck(deckKey).volume = clamp01(volume);
    applyGains();
    notify();
  }

  // The scene reads this on every animation frame. It is a plain call, not part
  // of the snapshot: 60 updates a second would re-render React all the time.
  function getLevels() {
    if (!audioCtx) return { a: 0, b: 0, master: 0 };
    return { a: decks.a.meter.read(), b: decks.b.meter.read(), master: masterMeter.read() };
  }

  function getState() {
    return snapshot;
  }

  // Returns an unsubscribe function: exactly what a React effect cleanup expects.
  function subscribe(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  }

  return { loadTrack, play, pause, setCrossfader, setVolume, getLevels, getState, subscribe };
}

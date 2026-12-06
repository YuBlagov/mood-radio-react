# Mood Radio: studio version

## What this project is
Mood Radio is a portfolio project. A visitor opens the site and lands in a small night DJ studio in 3D:
a shelf of record sleeves (one per mood), a DJ controller on a desk, a glowing diffuser wall.
They pull a record off the shelf, it flies onto deck A or B, and they mix two moods with the crossfader.

- No login needed. Music comes from Audius (free, independent artists).
- Optional: "Connect Spotify". Spotify dev mode only works for allowlisted Premium accounts (max 5),
  plays one deck only and must not be mixed (Spotify terms). It is shown in the README video.
- Demo mode: if Audius is unreachable, a few short bundled CC0 loops keep the decks playing.

The visual prototype lives in `docs/prototype/` (plain three.js, one HTML file). It is the reference for
look and interactions, not code to copy line by line.

## Who I am and how to work with me
I'm Yuliia, a frontend developer building my portfolio. You are my mentor and pair programmer.
I make every change in the project myself, so I understand where everything comes from.

**You do not edit files unless I explicitly ask, and you never commit.** Instead, for each step:
1. Tell me in 2–3 sentences what we're building and why.
2. Give me the code in small pieces. For each piece say exactly where it goes:
   file path, "new file" or "replace function X" / "add after line with Y", and the full code block.
   Never more than one file per message unless I ask.
3. Explain the piece in plain words, especially three.js / React Three Fiber / Web Audio parts.
4. Tell me what to run in my terminal and what I should see (`npm run dev`, what appears in the browser,
   what appears in the console).
5. Wait for me. I paste it, run it, and tell you the result or paste the error.
6. When the step works, suggest a short commit message. I commit myself.

You may read files and run read-only commands (git status, git diff, ls, reading the console) to check
what I did. When I say "check", read my changed files and review them like a senior: what's good,
what to fix, and why.

- Explain in Russian; code, comments and commit messages stay in English.
- Now and then ask me a short question to check I understood (e.g. "why equal-power and not linear?").
- Before a bigger change, show a short plan first and wait for my OK.
- Prefer simple, readable code over clever code. Comments only where the "why" isn't obvious.

## Stack
- Vite + React, JavaScript (existing repo). Keep JS unless I decide to move to TypeScript.
- 3D: three, @react-three/fiber, @react-three/drei, @react-three/postprocessing (bloom).
  Pick versions that match the installed React version.
- Audio: Web Audio API. Two `<audio>` elements, each through a MediaElementSource and a GainNode.
  Crossfader is equal-power: gainA = cos(x * PI/2) * volA, gainB = sin(x * PI/2) * volB.
- Deploy: GitHub Pages (existing `npm run deploy`).

## Architecture
- `src/sources/`: one music-source adapter interface with three implementations:
  `audius.js`, `spotify.js`, `demo.js`. Each returns tracks in the same shape:
  `{ id, title, artist, artworkUrl, streamUrl, bpm?, mood? }`.
- `src/audio/`: the mixer engine (decks, gains, crossfader). No React inside.
- `src/scene/`: React Three Fiber components (Room, Shelf, Sleeve, Controller, JogWheel, Screen, LightWall).
- `src/ui/`: HTML overlay and the accessible panel (deck info, play/pause, crossfader input, hidden shelf list).
- `src/moods.js`: moods and colours (the face of the project), plus for each mood the Audius filters behind it (exact Audius `mood` and `genre` strings) and curated track IDs. Favorites is not on the shelf; it appears only after Connect Spotify.

## Rules
- Secrets never in client code. Audius read endpoints need no key; Spotify uses PKCE (already in repo).
- Accessibility: everything works by keyboard (shelf listbox: arrows, A/B to load, Enter for free deck),
  visible focus, `prefers-reduced-motion` turns off camera moves and flights.
- Performance: aim for Lighthouse 90+. Lazy-load the 3D scene, keep bloom at half resolution,
  pause rendering when the canvas is off screen.
- If WebGL is unavailable, fall back to a simple 2D deck view.

## Commands
- `npm run dev`: local dev server
- `npm run build`: production build
- `npm run deploy`: build and publish to GitHub Pages

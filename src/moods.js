// Single source of truth for moods and their colors.
// `audius` holds, per mood, the exact Audius `mood`/`genre` filter strings
// (fallback for finding more tracks) and the hand-picked track IDs.

// `color` is tuned for the dark 3D room (spines, wall glow), so it is bright and saturated.
// `subtitle` is printed on the cover. `bpm` is a fallback tempo for the controller
// screen when an Audius track has no BPM of its own.

// `icon` is a placeholder stand-in for a future hand-drawn illustration
// per mood (see design reference) — swap for an <img> once art is ready.
export const MOODS = [
  {
    id: "happy", title: "Happy", subtitle: "sun on your face", query: "feel good upbeat", color: "#FFC23D", bpm: 118,
    audius: {
      moods: ["Upbeat", "Excited"],
      genres: ["Pop", "Funk", "Disco", "Tropical House", "Future Bass"],
      trackIds: ["lw2ZG", "LKWVl", "oE4xJ", "Og32jq4", "63v93", "b4g1Q", "dlvy4", "OvZ54", "5Bz92", "bmvdP"],
    },
  },
  {
    id: "sad", title: "Sad", subtitle: "rain on the window", query: "sad", color: "#6F8DBB", bpm: 72,
    audius: {
      moods: ["Melancholy", "Yearning"],
      genres: ["Alternative", "Folk", "Acoustic", "Pop", "Lo-Fi"],
      trackIds: ["3owmYbq", "MKWom", "qZ9Km", "Gw1xv", "E2JZQ", "rW1ON", "W0abK", "dGZK4y2", "RGvlK", "No6dRq0"],
    },
  },
  {
    id: "chill", title: "Chill", subtitle: "a slow evening tide", query: "chill", color: "#7DB8FF", bpm: 88,
    audius: {
      moods: ["Easygoing", "Peaceful", "Cool"],
      genres: ["Lo-Fi", "Downtempo"],
      trackIds: ["a5K2a", "rk8dG", "w76Mk", "EakkR", "73Ooq", "kR2BN", "V5Yxb", "YmpoK", "gv5kv", "n00Vn"],
    },
  },
  {
    id: "energetic", title: "Energetic", subtitle: "faster than your feet", query: "workout gym motivation", color: "#FF6A2B", bpm: 128,
    audius: {
      moods: ["Energizing", "Fiery", "Aggressive"],
      genres: ["Drum & Bass", "Techno"],
      trackIds: ["oGOam", "7YZzy", "MW83NGo", "Zk09216", "8200BE9", "XV731lb", "wpEk1", "EqNW8qr", "RN8K1", "M6rrQ"],
    },
  },
  {
    id: "romantic", title: "Romantic", subtitle: "two hearts, one song", query: "romantic love", color: "#FF6F9E", bpm: 96,
    audius: {
      moods: ["Romantic", "Sensual", "Tender"],
      genres: ["R&B/Soul", "Pop"],
      trackIds: ["PkrZN", "WY76o", "64Nvm", "Xj6Zq", "R0ra3gX", "9kyWO", "0dK44", "2A1Yy", "XPPM7", "aZa81dr"],
    },
  },
  {
    id: "focus", title: "Focus", subtitle: "lock in, tune out", query: "focus instrumental", color: "#18A99C", bpm: 80,
    audius: {
      moods: ["Peaceful", "Easygoing", "Sophisticated"],
      genres: ["Ambient", "Instrumental", "Lo-Fi", "Classical"],
      trackIds: ["bdMdJ", "YoVAJ", "zzaz5", "o6WRX", "bQQp4PW", "B0aQj", "072Vk", "4bA6r", "Y5kQlO7", "n3AvJ"],
    },
  },
  {
    id: "party", title: "Party", subtitle: "lights down, volume up", query: "party dance hits", color: "#B061FF", bpm: 124,
    audius: {
      moods: ["Energizing", "Excited", "Upbeat"],
      genres: ["House", "Tech House", "Disco"],
      trackIds: ["P7N80", "oEg42", "6RN8l", "l5EzQ", "XjMBR", "J5EBz", "d9qPK", "AbP3g", "PJ6OX"],
    },
  },
  {
    id: "calm", title: "Calm", subtitle: "breathe in, breathe out", query: "calm ambient", color: "#B69CF2", bpm: 64,
    audius: {
      moods: ["Peaceful", "Tender"],
      genres: ["Ambient", "World", "Devotional", "Instrumental"],
      trackIds: ["ENXv2gR", "vj0d6", "5QMGM", "LRR1R", "Jp2lY", "z2zd7", "nZJk4", "rE6K8"],
    },
  },
  {
    id: "nostalgic", title: "Nostalgic", subtitle: "rewind the tape", query: "throwback nostalgia", color: "#FF7A6B", bpm: 100,
    audius: {
      // Retro sound is a genre thing, and Synthpop often has no mood, so no mood filter here.
      moods: [],
      genres: ["Synthwave", "Synthpop", "Vaporwave", "Funk", "Disco", "Nu Disco"],
      trackIds: ["PVwg1", "zKYMk7p", "PggxN", "6kjjb", "NRJkw", "r27Kz", "OvovV", "OgzM4", "3GbWOZk", "9Oy0O", "V0AGr", "5QW2Y"],
    },
  },
  {
    id: "latenight", title: "Late night", subtitle: "city lights, low bass", query: "late night deep house", color: "#5C6CFF", bpm: 118, icon: "moon",
    audius: {
      moods: ["Cool", "Sensual", "Brooding"],
      genres: ["Deep House", "Downtempo", "Synthpop"],
      trackIds: ["y5bmX", "0gWvxQm", "AM8OK", "V0116", "xkpZq", "PQBl2WJ", "NQ054", "nory2", "63Bbm", "3Rr4k", "Akmd3", "2zKr1"],
    },
  },
];

export function getMoodById(id) {
  return MOODS.find((m) => m.id === id);
}

// A special card that isn't a mood — it shuffles and plays the user's own
// Liked Songs (Spotify's "Your Library" saved tracks) directly.
export const FAVORITES_CARD = {
  id: "favorites",
  title: "Favorites",
  isFavorites: true,
  color: "#F5ECC6", // pale gold — echoes the star, lighter than the other moods but not stark white
};

export const CAROUSEL_ITEMS = [...MOODS, FAVORITES_CARD];

import { useEffect, useState } from "react";

// Text drawn on a canvas is baked into a texture: the browser never redraws it when
// the web font arrives (CSS text it does swap). So we draw titles only once the font is in.
const FONT_FACES = ['700 34px "Familjen Grotesk"', '500 16px "Familjen Grotesk"'];
// On a slow connection a system font is better than an empty shelf.
const MAX_WAIT_MS = 3000;

export function useFontReady() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    const fontsLoaded = Promise.all(FONT_FACES.map((face) => document.fonts.load(face)));
    const timeout = new Promise((resolve) => setTimeout(resolve, MAX_WAIT_MS));

    Promise.race([fontsLoaded, timeout])
      .catch(() => {}) // a blocked or failed font still lets us draw with the fallback
      .finally(() => {
        if (active) setReady(true);
      });

    return () => {
      active = false;
    };
  }, []);

  return ready;
}

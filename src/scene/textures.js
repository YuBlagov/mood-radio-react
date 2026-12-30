import { CanvasTexture, SRGBColorSpace } from "three";

// Seeded random: the "random" wood grain is the same on every visit.
function seededRandom(seed) {
  let state = seed;
  return () => (state = (state * 16807) % 2147483647) / 2147483647;
}

// Draws on a 2D canvas once and turns it into a texture for 3D materials.
export function canvasTexture(width, height, draw) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext("2d"), width, height);

  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  // Keeps the grain sharp when the surface is seen at a low angle, like the desk.
  texture.anisotropy = 8;
  return texture;
}

// `dark` is an "r,g,b" string so the grain lines can use it with different alpha.
export function woodTexture(base, dark, seed = 7, width = 1024, height = 256) {
  const random = seededRandom(seed);

  return canvasTexture(width, height, (g) => {
    g.fillStyle = base;
    g.fillRect(0, 0, width, height);

    // Grain: long wavy lines of different thickness and strength.
    for (let i = 0; i < 220; i++) {
      const y = random() * height;
      g.strokeStyle = `rgba(${dark}, ${0.04 + random() * 0.1})`;
      g.lineWidth = 0.5 + random() * 2.5;
      g.beginPath();
      g.moveTo(0, y);
      for (let x = 0; x <= width; x += 32) {
        g.lineTo(x, y + Math.sin(x * 0.004 + i) * 6 + Math.sin(x * 0.02 + i * 3) * 1.5);
      }
      g.stroke();
    }

    // Knots: a few soft dark ovals.
    for (let i = 0; i < 5; i++) {
      const x = random() * width;
      const y = random() * height;
      const knot = g.createRadialGradient(x, y, 0, x, y, 26);
      knot.addColorStop(0, `rgba(${dark}, 0.25)`);
      knot.addColorStop(1, `rgba(${dark}, 0)`);
      g.fillStyle = knot;
      g.beginPath();
      g.ellipse(x, y, 40, 10, 0, 0, Math.PI * 2);
      g.fill();
    }
  });
}
const TAU = Math.PI * 2;
const FONT = '"Familjen Grotesk", system-ui, sans-serif';

// The narrow side of a sleeve that faces the room: colour, title and a small hole mark.
export function spineTexture(mood) {
  return canvasTexture(64, 512, (g, w, h) => {
    g.fillStyle = mood.color;
    g.fillRect(0, 0, w, h);

    // Shade towards one edge so the flat spine reads as folded cardboard.
    const fold = g.createLinearGradient(0, 0, w, 0);
    fold.addColorStop(0.5, "rgba(0, 0, 0, 0)");
    fold.addColorStop(1, "rgba(0, 0, 0, 0.2)");
    g.fillStyle = fold;
    g.fillRect(0, 0, w, h);
    g.fillStyle = "rgba(0, 0, 0, 0.18)";
    g.fillRect(0, 0, 4, h);
    g.fillStyle = "rgba(255, 255, 255, 0.25)";
    g.fillRect(w - 5, 0, 3, h);

    // The title reads bottom to top, like on a real record spine.
    g.save();
    g.translate(w / 2 + 11, h - 34);
    g.rotate(-Math.PI / 2);
    g.fillStyle = "#fff";
    g.shadowColor = "rgba(0, 0, 0, 0.35)";
    g.shadowBlur = 3;
    g.font = `700 34px ${FONT}`;
    g.fillText(mood.title, 0, 0);
    g.restore();

    g.fillStyle = "#fff";
    g.beginPath();
    g.arc(w / 2, 34, 13, 0, TAU);
    g.fill();
    g.fillStyle = "#10131f";
    g.beginPath();
    g.arc(w / 2, 34, 4, 0, TAU);
    g.fill();
  });
}

// Placeholder front cover until the animated covers of step 2.3.
export function coverTexture(mood, size = 320) {
  return canvasTexture(size, size, (g, S) => {
    g.fillStyle = mood.color;
    g.fillRect(0, 0, S, S);

    const glow = g.createRadialGradient(S * 0.5, S * 0.42, 0, S * 0.5, S * 0.42, S * 0.75);
    glow.addColorStop(0, "rgba(255, 255, 255, 0.45)");
    glow.addColorStop(1, "rgba(0, 0, 0, 0.25)");
    g.fillStyle = glow;
    g.fillRect(0, 0, S, S);

    // A darker band at the bottom keeps white text readable even on yellow.
    const shade = g.createLinearGradient(0, S * 0.62, 0, S);
    shade.addColorStop(0, "rgba(8, 10, 24, 0)");
    shade.addColorStop(1, "rgba(8, 10, 24, 0.55)");
    g.fillStyle = shade;
    g.fillRect(0, S * 0.6, S, S * 0.4);

    g.fillStyle = "#fff";
    g.font = `700 ${S * 0.1}px ${FONT}`;
    g.fillText(mood.title, S * 0.07, S * 0.86);
    g.font = `500 ${S * 0.05}px ${FONT}`;
    g.globalAlpha = 0.9;
    g.fillText(mood.subtitle, S * 0.07, S * 0.93);
    g.globalAlpha = 1;

    // Worn edge of the printed cover.
    g.strokeStyle = "rgba(255, 255, 255, 0.25)";
    g.lineWidth = 3;
    g.strokeRect(1.5, 1.5, S - 3, S - 3);
  });
}

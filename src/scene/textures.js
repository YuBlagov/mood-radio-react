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
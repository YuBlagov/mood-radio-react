import { useMemo } from "react";
import { RoundedBox } from "@react-three/drei";
import { woodTexture } from "./textures.js";
import { MOODS } from "../moods.js";
import Sleeve from "./Sleeve.jsx";
import { useFontReady } from "./useFontReady.js";

// Sizes from docs/prototype, in metres. Sleeves stand on the plank, so they import these.
const PLANK = { width: 1.5, thickness: 0.035, depth: 0.24, y: 0.44, z: -0.33 };
export const SHELF_TOP_Y = PLANK.y + PLANK.thickness / 2;
export const SHELF_Z = PLANK.z;

const BRACKET_X = [-0.6, 0.6];

// Distance between sleeve centres: a little more than a sleeve's thickness.
const SLEEVE_SPACING = 0.046;

function sleeveX(index) {
  // Centres the row: the middle of the row lands at x = 0.
  return (index - (MOODS.length - 1) / 2) * SLEEVE_SPACING;
}

export default function Shelf() {
  const fontReady = useFontReady();
  // Lighter wood than the desk and another seed, so the two don't look like one board.
  const plankTexture = useMemo(() => woodTexture("#a88964", "50,32,18", 11), []);

  return (
    <group>
      <RoundedBox
        args={[PLANK.width, PLANK.thickness, PLANK.depth]}
        radius={0.006}
        smoothness={3}
        position={[0, PLANK.y, PLANK.z]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial map={plankTexture} roughness={0.55} />
      </RoundedBox>

      {BRACKET_X.map((x) => (
        <mesh key={x} position={[x, 0.39, -0.35]} castShadow>
          <boxGeometry args={[0.02, 0.1, 0.2]} />
          <meshStandardMaterial color="#2a3044" metalness={0.6} roughness={0.4} />
        </mesh>
      ))}

      {/* A thin LED strip under the front edge. Basic material: it glows, light doesn't change it. */}
      <mesh position={[0, 0.42, -0.22]}>
        <boxGeometry args={[1.42, 0.006, 0.01]} />
        <meshBasicMaterial color="#6f7fb8" />
      </mesh>

      {fontReady && MOODS.map((mood, index) => (
        <Sleeve key={mood.id} mood={mood} position={[sleeveX(index), SHELF_TOP_Y, SHELF_Z]} />
      ))}
    </group>
  );
}
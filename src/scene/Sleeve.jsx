import { useMemo } from "react";
import { extend } from "@react-three/fiber";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { coverTexture, spineTexture } from "./textures.js";

// three's RoundedBoxGeometry keeps the six faces of a box as separate groups,
// so every face can get its own material. drei's RoundedBox does not.
extend({ RoundedBoxGeometry });

export const SLEEVE_SIZE = 0.3;
export const SLEEVE_THICKNESS = 0.04;
const CARDBOARD = "#d6d2cb";

export default function Sleeve({ mood, position }) {
  const spine = useMemo(() => spineTexture(mood), [mood]);
  const cover = useMemo(() => coverTexture(mood), [mood]);

  return (
    // Turned -90° so the spine (+x face) looks at the camera, like records on a shelf.
    <group position={position} rotation-y={-Math.PI / 2}>
      <mesh position-y={SLEEVE_SIZE / 2} castShadow receiveShadow>
        <roundedBoxGeometry args={[SLEEVE_SIZE, SLEEVE_SIZE, SLEEVE_THICKNESS, 2, 0.002]} />
        {/* Box faces in three.js order: +x, -x, +y, -y, +z, -z. */}
        <meshStandardMaterial attach="material-0" map={spine} roughness={0.75} />
        <meshStandardMaterial attach="material-1" color={CARDBOARD} roughness={0.95} />
        <meshStandardMaterial attach="material-2" color={CARDBOARD} roughness={0.95} />
        <meshStandardMaterial attach="material-3" color={CARDBOARD} roughness={0.95} />
        <meshStandardMaterial attach="material-4" map={cover} roughness={0.6} />
        <meshStandardMaterial attach="material-5" color="#2a3044" roughness={0.8} />
      </mesh>
    </group>
  );
}

import { useMemo } from "react";
import { RoundedBox } from "@react-three/drei";
import { woodTexture } from "./textures.js";

// The back wall and the desk. Sizes and colours come from docs/prototype.
export default function Room() {
  // Drawing 220 grain lines is slow-ish, so do it once, not on every render.
  const deskTexture = useMemo(() => woodTexture("#7a5e45", "30,18,10"), []);

  return (
    <>
      <mesh position={[0, 1, -0.452]} receiveShadow>
        <planeGeometry args={[8, 4]} />
        <meshStandardMaterial color="#1e2230" roughness={0.95} />
      </mesh>

      <RoundedBox
        args={[4, 0.06, 2.2]}
        radius={0.012}
        smoothness={3}
        position={[0, -0.03, 0.65]}
        receiveShadow
      >
        <meshStandardMaterial map={deskTexture} roughness={0.6} />
      </RoundedBox>
    </>
  );
}
import { Canvas } from "@react-three/fiber";
import Room from "./Room.jsx";

// Values below come from docs/prototype so the room is lit the same way.
const ROOM_COLOR = "#1a1e29";
const LOOK_AT = [0, 0.3, -0.1];


export default function Studio() {
  return (
    <Canvas
      // The canvas is decoration for screen readers; the HTML panel will carry the content.
      aria-hidden="true"
      shadows
      dpr={[1, 2]}
      gl={{ toneMappingExposure: 1.1 }}
      camera={{ fov: 32, near: 0.05, far: 20, position: [0, 1.32, 2.5] }}
      onCreated={({ camera }) => camera.lookAt(...LOOK_AT)}
    >
      <color attach="background" args={[ROOM_COLOR]} />
      <fog attach="fog" args={[ROOM_COLOR, 3.2, 6]} />

      <hemisphereLight args={["#afc0ff", "#2a2230", 0.35]} />
      <spotLight
        position={[-0.3, 2.1, 1.9]}
        color="#ffe9d2"
        intensity={16}
        distance={6}
        angle={0.5}
        penumbra={0.7}
        decay={1.6}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.01}
      />
      <directionalLight position={[1.5, 1.2, -1]} color="#8fa6ff" intensity={0.6} />

      <Room />
    </Canvas>
  );
}
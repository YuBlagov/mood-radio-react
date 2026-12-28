import { useEffect, useState } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { Object3D, PMREMGenerator } from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import Room from "./Room.jsx";
import Shelf from "./Shelf.jsx";

// Values below come from docs/prototype so the room is lit the same way.
const ROOM_COLOR = "#1a1e29";
const LOOK_AT = [0, 0.3, -0.1];

// Soft light and reflections from a built-in virtual room: no HDR file to download.
function RoomReflections() {
  const gl = useThree((state) => state.gl);
  const scene = useThree((state) => state.scene);

  useEffect(() => {
    const pmrem = new PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const envMap = pmrem.fromScene(room, 0.04).texture;
    room.dispose();

    scene.environment = envMap;
    scene.environmentIntensity = 0.3;

    return () => {
      scene.environment = null;
      envMap.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]);

  return null;
}

function KeyLight() {
  // A spotlight aims at its `target` object. The target has to be in the scene,
  // otherwise its position never updates and the light keeps aiming at 0,0,0.
  const [target] = useState(() => new Object3D());

  return (
    <>
      <primitive object={target} position={[0, 0.12, 0.05]} />
      <spotLight
        target={target}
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
    </>
  );
}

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
      <RoomReflections />

      <hemisphereLight args={["#afc0ff", "#2a2230", 0.35]} />
      <KeyLight />
      <directionalLight position={[1.5, 1.2, -1]} color="#8fa6ff" intensity={0.6} />

      <Room />
      <Shelf />
    </Canvas>
  );
}
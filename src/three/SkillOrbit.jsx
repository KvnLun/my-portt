import { Canvas, useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";

const COLORS = ["#f89820", "#5382a1", "#6db33f", "#a78bfa", "#38bdf8", "#fb923c"];

function Crystal({ index, total }) {
  const ref = useRef();
  const angle = (index / total) * Math.PI * 2;
  const radius = 1.6;
  const color = COLORS[index % COLORS.length];

  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.elapsedTime;
    const a = angle + t * 0.25;
    ref.current.position.x = Math.cos(a) * radius;
    ref.current.position.z = Math.sin(a) * radius;
    ref.current.position.y = Math.sin(t + index) * 0.2;
    ref.current.rotation.x = t * 0.7;
    ref.current.rotation.y = t * 0.5;
  });

  return (
    <mesh ref={ref}>
      <octahedronGeometry args={[0.32, 0]} />
      <meshStandardMaterial
        color={color}
        emissive={color}
        emissiveIntensity={0.6}
        metalness={0.6}
        roughness={0.2}
      />
    </mesh>
  );
}

function Core() {
  const ref = useRef();
  useFrame((state) => {
    if (!ref.current) return;
    ref.current.rotation.y = state.clock.elapsedTime * 0.4;
    ref.current.rotation.x = state.clock.elapsedTime * 0.2;
  });
  return (
    <mesh ref={ref}>
      <icosahedronGeometry args={[0.55, 1]} />
      <meshStandardMaterial
        color="#f89820"
        emissive="#f89820"
        emissiveIntensity={0.8}
        wireframe
      />
    </mesh>
  );
}

export default function SkillOrbit() {
  return (
    <Canvas
      camera={{ position: [0, 0.6, 4], fov: 50 }}
      dpr={[1, 2]}
      style={{ background: "transparent" }}
    >
      <ambientLight intensity={0.4} />
      <pointLight position={[3, 3, 3]} intensity={1} color="#f89820" />
      <pointLight position={[-3, -2, -1]} intensity={0.6} color="#5382a1" />
      <Core />
      {Array.from({ length: 6 }).map((_, i) => (
        <Crystal key={i} index={i} total={6} />
      ))}
    </Canvas>
  );
}

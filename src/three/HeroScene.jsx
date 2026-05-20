import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Environment, MeshDistortMaterial, OrbitControls, Stars, Text } from "@react-three/drei";
import { useRef, useMemo, useState } from "react";
import * as THREE from "three";

const JAVA_ORANGE = "#f89820";
const JAVA_BLUE = "#5382a1";
const ACCENT = "#fb923c";

function CoffeeMug() {
  const groupRef = useRef();
  const steamRefs = useRef([]);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.3) * 0.2;
    }
    steamRefs.current.forEach((mesh, i) => {
      if (!mesh) return;
      const t = state.clock.elapsedTime + i * 0.7;
      mesh.position.y = 1.4 + ((t * 0.4) % 2.2);
      mesh.position.x = Math.sin(t * 1.2) * 0.18;
      mesh.position.z = Math.cos(t * 0.9) * 0.18;
      const lifeT = (mesh.position.y - 1.4) / 2.2;
      mesh.material.opacity = (1 - lifeT) * 0.45;
      const s = 0.25 + lifeT * 0.55;
      mesh.scale.set(s, s, s);
    });
  });

  return (
    <group ref={groupRef} position={[0, -0.3, 0]}>
      {/* Mug body */}
      <mesh castShadow receiveShadow position={[0, 0.4, 0]}>
        <cylinderGeometry args={[0.85, 0.7, 1.4, 64, 1, false]} />
        <meshStandardMaterial
          color="#1a1a22"
          metalness={0.7}
          roughness={0.25}
          envMapIntensity={1.2}
        />
      </mesh>

      {/* Java logo band */}
      <mesh position={[0, 0.4, 0]}>
        <cylinderGeometry args={[0.853, 0.853, 0.5, 64, 1, true]} />
        <meshStandardMaterial
          color={JAVA_ORANGE}
          emissive={JAVA_ORANGE}
          emissiveIntensity={0.4}
          metalness={0.6}
          roughness={0.4}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Coffee surface */}
      <mesh position={[0, 1.08, 0]}>
        <cylinderGeometry args={[0.82, 0.82, 0.08, 64]} />
        <meshStandardMaterial color="#3a1f0e" metalness={0.2} roughness={0.4} />
      </mesh>

      {/* Handle */}
      <mesh position={[0.95, 0.5, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.32, 0.09, 16, 48, Math.PI]} />
        <meshStandardMaterial color="#1a1a22" metalness={0.7} roughness={0.25} />
      </mesh>

      {/* Base shadow ring */}
      <mesh position={[0, -0.32, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.5, 1.1, 64]} />
        <meshBasicMaterial color="#000" transparent opacity={0.35} />
      </mesh>

      {/* Steam particles */}
      {Array.from({ length: 6 }).map((_, i) => (
        <mesh key={i} ref={(el) => (steamRefs.current[i] = el)}>
          <sphereGeometry args={[0.25, 16, 16]} />
          <meshStandardMaterial color="#dbeafe" transparent opacity={0.4} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
}

function FloatingKeyword({ text, position, color = JAVA_ORANGE, speed = 1 }) {
  const ref = useRef();
  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.elapsedTime * speed;
    ref.current.position.y = position[1] + Math.sin(t) * 0.15;
    ref.current.lookAt(state.camera.position);
  });
  return (
    <Text
      ref={ref}
      position={position}
      fontSize={0.22}
      color={color}
      anchorX="center"
      anchorY="middle"
      outlineWidth={0.005}
      outlineColor="#000"
    >
      {text}
    </Text>
  );
}

function OrbitingKeywords() {
  const groupRef = useRef();
  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = state.clock.elapsedTime * 0.15;
    }
  });

  const keywords = [
    { text: "Spring Boot", color: "#6db33f", angle: 0 },
    { text: "Java 21", color: JAVA_ORANGE, angle: Math.PI / 3 },
    { text: "REST APIs", color: "#5382a1", angle: (2 * Math.PI) / 3 },
    { text: "Microservices", color: "#a78bfa", angle: Math.PI },
    { text: "PostgreSQL", color: "#38bdf8", angle: (4 * Math.PI) / 3 },
    { text: "Docker", color: "#0ea5e9", angle: (5 * Math.PI) / 3 },
  ];

  const radius = 3.2;

  return (
    <group ref={groupRef}>
      {keywords.map((k, i) => {
        const x = Math.cos(k.angle) * radius;
        const z = Math.sin(k.angle) * radius;
        const y = Math.sin(k.angle * 2) * 0.5;
        return (
          <FloatingKeyword
            key={i}
            text={k.text}
            position={[x, y, z]}
            color={k.color}
            speed={0.8 + i * 0.1}
          />
        );
      })}
    </group>
  );
}

function CodeParticles({ count = 80 }) {
  const meshRef = useRef();
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const [particles] = useState(() =>
    Array.from({ length: count }).map(() => ({
      x: (Math.random() - 0.5) * 14,
      y: (Math.random() - 0.5) * 8,
      z: (Math.random() - 0.5) * 8,
      speed: 0.3 + Math.random() * 0.6,
      offset: Math.random() * Math.PI * 2,
      scale: 0.04 + Math.random() * 0.06,
    }))
  );

  useFrame((state) => {
    if (!meshRef.current) return;
    const t = state.clock.elapsedTime;
    particles.forEach((p, i) => {
      dummy.position.set(
        p.x + Math.sin(t * p.speed + p.offset) * 0.4,
        p.y + Math.cos(t * p.speed * 0.7 + p.offset) * 0.3,
        p.z + Math.sin(t * p.speed * 0.5) * 0.4
      );
      dummy.scale.setScalar(p.scale);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    });
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[null, null, count]}>
      <octahedronGeometry args={[1, 0]} />
      <meshStandardMaterial
        color={JAVA_ORANGE}
        emissive={JAVA_ORANGE}
        emissiveIntensity={0.7}
        transparent
        opacity={0.55}
      />
    </instancedMesh>
  );
}

function DistortedSphere() {
  const ref = useRef();
  useFrame((state) => {
    if (ref.current) {
      ref.current.rotation.x = state.clock.elapsedTime * 0.1;
      ref.current.rotation.y = state.clock.elapsedTime * 0.15;
    }
  });
  return (
    <mesh ref={ref} position={[-5, 1.5, -3]} scale={0.7}>
      <sphereGeometry args={[1, 64, 64]} />
      <MeshDistortMaterial
        color={JAVA_BLUE}
        speed={2}
        distort={0.45}
        transparent
        opacity={0.25}
        wireframe
      />
    </mesh>
  );
}

export default function HeroScene() {
  return (
    <Canvas
      camera={{ position: [0, 1.2, 6], fov: 50 }}
      dpr={[1, 2]}
      gl={{ antialias: true, alpha: true }}
      style={{ background: "transparent" }}
    >
      <fog attach="fog" args={["#0a0a12", 8, 18]} />

      <ambientLight intensity={0.35} />
      <directionalLight position={[5, 6, 4]} intensity={1.2} color="#ffd8a8" castShadow />
      <pointLight position={[-4, 3, 2]} intensity={1.0} color={JAVA_BLUE} />
      <pointLight position={[3, -2, 4]} intensity={0.6} color={ACCENT} />

      <Stars radius={50} depth={20} count={1200} factor={3} fade speed={0.5} />

      <Float speed={1.4} rotationIntensity={0.25} floatIntensity={0.5}>
        <CoffeeMug />
      </Float>

      <OrbitingKeywords />
      <CodeParticles count={70} />
      <DistortedSphere />

      <Environment preset="night" />

      <OrbitControls
        enableZoom={false}
        enablePan={false}
        maxPolarAngle={Math.PI / 1.8}
        minPolarAngle={Math.PI / 2.6}
        autoRotate
        autoRotateSpeed={0.4}
        rotateSpeed={0.5}
      />
    </Canvas>
  );
}

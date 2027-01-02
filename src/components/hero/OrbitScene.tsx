'use client';
import { useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { computeOrbitLayout, type OrbitSlot } from './orbitLayout';
import { makeCardTexture, makeGlowTexture, type OrbitCardData } from './cardTexture';

const CARD_W = 1.9;
const CARD_H = 2.38;
const CAM_Z = 9.2;

function CameraRig() {
  useFrame(({ camera, pointer }) => {
    const heroH = Math.max(window.innerHeight, 1);
    const scroll = Math.min(window.scrollY / heroH, 1);
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, pointer.x * 0.65, 0.05);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, pointer.y * 0.4, 0.05);
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, CAM_Z - scroll * 3.0, 0.08);
    camera.lookAt(0, 0, 0);
  });
  return null;
}

/** High-craft Chrome & Iridescent Glass Sculptural Core */
function ChromeSculpture({ isMobile }: { isMobile: boolean }) {
  const group = useRef<THREE.Group>(null!);
  const ringA = useRef<THREE.Mesh>(null!);
  const ringB = useRef<THREE.Mesh>(null!);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (group.current) {
      group.current.rotation.y += delta * 0.18;
      group.current.rotation.x = Math.sin(t * 0.35) * 0.2;
      group.current.position.y = Math.sin(t * 0.7) * 0.18;
    }
    if (ringA.current) {
      ringA.current.rotation.z += delta * 0.25;
      ringA.current.rotation.x += delta * 0.1;
    }
    if (ringB.current) {
      ringB.current.rotation.y -= delta * 0.22;
      ringB.current.rotation.z -= delta * 0.12;
    }
  });

  const pos: [number, number, number] = isMobile ? [0.6, 0.6, -2.6] : [3.5, 0.1, -2.2];
  const scale = isMobile ? 0.68 : 0.62;

  return (
    <group ref={group} position={pos} scale={scale}>
      {/* Liquid chrome sculptural torus knot */}
      <mesh>
        <torusKnotGeometry args={[1.05, 0.32, 240, 48, 2, 3]} />
        <meshPhysicalMaterial
          color="#d8e4ff"
          metalness={0.96}
          roughness={0.08}
          clearcoat={1}
          clearcoatRoughness={0.06}
          iridescence={1}
          iridescenceIOR={1.45}
          emissive="#1a2652"
          emissiveIntensity={0.35}
        />
      </mesh>

      {/* Wireframe geodesic halo cage */}
      <mesh ref={ringA} rotation={[Math.PI / 3, 0, 0]}>
        <torusGeometry args={[1.95, 0.012, 16, 120]} />
        <meshBasicMaterial color="#4d8dff" transparent opacity={0.48} />
      </mesh>

      <mesh ref={ringB} rotation={[-Math.PI / 4, Math.PI / 5, 0]}>
        <torusGeometry args={[2.25, 0.01, 16, 120]} />
        <meshBasicMaterial color="#ff4fd8" transparent opacity={0.38} />
      </mesh>
    </group>
  );
}

function GlowSprite({ color, position, scale }: {
  color: string;
  position: [number, number, number];
  scale: number;
}) {
  const texture = useMemo(() => makeGlowTexture(color), [color]);
  return (
    <sprite position={position} scale={[scale, scale, 1]}>
      <spriteMaterial
        map={texture}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        opacity={0.48}
      />
    </sprite>
  );
}

function OrbitCard({ card, slot, index, interactive }: {
  index: number;
  card: OrbitCardData;
  slot: OrbitSlot;
  interactive: boolean;
}) {
  const mesh = useRef<THREE.Mesh>(null!);
  const mat = useRef<THREE.MeshStandardMaterial>(null!);
  const [hovered, setHovered] = useState(false);
  const texture = useMemo(() => makeCardTexture(card), [card]);
  const targetScale = useMemo(() => new THREE.Vector3(), []);

  useFrame((state) => {
    const m = mesh.current;
    if (!m) return;
    const t = state.clock.elapsedTime;
    m.position.y = slot.position[1] + Math.sin(t * slot.driftSpeed + slot.driftPhase) * 0.25;
    m.rotation.y = slot.rotationY + Math.sin(t * slot.driftSpeed * 0.6 + slot.driftPhase) * 0.06;
    // On load the cards launch one after another from the planet's edge
    const launched = t > 0.3 + index * 0.09;
    const s = !launched ? 0.001 : hovered ? 1.1 : 1;
    m.scale.lerp(targetScale.set(s, s, 1), 0.1);
    if (mat.current) {
      mat.current.emissiveIntensity = THREE.MathUtils.lerp(
        mat.current.emissiveIntensity,
        hovered ? 1.35 : 0.85,
        0.1,
      );
    }
  });

  return (
    <mesh
      ref={mesh}
      scale={0.001}
      position={slot.position}
      rotation={[0, slot.rotationY, slot.rotationZ]}
      onPointerOver={interactive ? (e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = 'pointer';
      } : undefined}
      onPointerOut={interactive ? () => {
        setHovered(false);
        document.body.style.cursor = '';
      } : undefined}
    >
      <planeGeometry args={[CARD_W, CARD_H]} />
      <meshStandardMaterial
        ref={mat}
        map={texture}
        emissive="#ffffff"
        emissiveMap={texture}
        emissiveIntensity={0.85}
        transparent
        opacity={0.94}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

export default function OrbitScene({ cards, isMobile, active }: {
  active: boolean;
  cards: OrbitCardData[];
  isMobile: boolean;
}) {
  const shown = isMobile ? cards.slice(0, 7) : cards.slice(0, 10);
  const slots = useMemo(() => computeOrbitLayout(shown.length, isMobile), [shown.length, isMobile]);

  return (
    <Canvas
      frameloop={active ? 'always' : 'never'}
      dpr={[1, isMobile ? 1.5 : 2]}
      camera={{ position: [0, 0, CAM_Z], fov: 38 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      style={{ pointerEvents: isMobile ? 'none' : 'auto' }}
    >
      <fog attach="fog" args={['#070708', 11, 23]} />
      <ambientLight intensity={0.75} />
      <directionalLight position={[5, 6, 5]} intensity={2.2} color="#ffffff" />
      <pointLight position={[6, 4, 6]} intensity={48} color="#4d8dff" />
      <pointLight position={[-6, -3, 4]} intensity={36} color="#ff4fd8" />
      <pointLight position={[2, -5, 4]} intensity={22} color="#b8ff4d" />
      <CameraRig />
      <ChromeSculpture isMobile={isMobile} />
      <GlowSprite color="#4d8dff" position={[3.4, 1.4, -6]} scale={12} />
      <GlowSprite color="#ff4fd8" position={[-2.5, -2.0, -7]} scale={10} />
      <GlowSprite color="#b8ff4d" position={[1.2, 2.2, -8]} scale={7} />
      {shown.map((card, i) => (
        <OrbitCard key={card.id} card={card} slot={slots[i]} index={i} interactive={!isMobile} />
      ))}
    </Canvas>
  );
}

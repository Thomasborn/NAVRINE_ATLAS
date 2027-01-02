export interface OrbitSlot {
  position: [number, number, number];
  rotationY: number;
  rotationZ: number;
  driftPhase: number;
  driftSpeed: number;
}

const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));

/**
 * Deterministic ring layout. Cards circle the center (kept clear so the
 * DOM headline stays readable) and sit at staggered depths so scene fog
 * fades the far ones. No randomness: same count, same layout.
 */
export function computeOrbitLayout(count: number, narrow = false): OrbitSlot[] {
  const slots: OrbitSlot[] = [];
  for (let i = 0; i < count; i++) {
    const angle = i * GOLDEN_ANGLE;
    const ring = i % 3;
    const radius = narrow ? 1.6 + ring * 0.5 : 1.9 + ring * 0.75;
    slots.push({
      position: [
        // around the planet on the right, so the headline column stays clear
        Math.cos(angle) * radius + (narrow ? 0.4 : 4.7),
        Math.sin(angle) * (narrow ? 1.6 : 2.3) + ((i % 5) - 2) * 0.3,
        -1.5 - ((i * 7) % 11) * 0.6,
      ],
      rotationY: Math.sin(angle) * 0.35,
      rotationZ: ((i % 7) - 3) * 0.03,
      driftPhase: (i / count) * Math.PI * 2,
      driftSpeed: 0.25 + ((i * 13) % 7) * 0.05,
    });
  }
  return slots;
}

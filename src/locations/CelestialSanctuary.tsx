import React, {useMemo} from 'react';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {useCurrentFrame} from 'remotion';
import {RobloxSkybox, type SkyMode} from '../components/RobloxSkybox';
import {NoiseMaterial} from '../materials/robloxMaterials';
import {CinematicPostProcessing} from '../components/CinematicPostProcessing';
import {
  DEFAULT_CHARACTER_SCALE,
  RobloxSeedCharacter,
} from '../components/RobloxSeedCharacter';
import {createCharacterFromSeed} from '../assets/catalog';

const RBox: React.FC<{
  args: [number, number, number];
  radius?: number;
  segments?: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
  castShadow?: boolean;
  receiveShadow?: boolean;
  children?: React.ReactNode;
}> = ({
  args,
  radius = 0.1,
  segments = 4,
  position,
  rotation,
  castShadow = true,
  receiveShadow = true,
  children,
}) => {
  const geo = useMemo(() => {
    const r = Math.min(radius, args[0] * 0.28, args[1] * 0.28, args[2] * 0.28);
    return new RoundedBoxGeometry(args[0], args[1], args[2], segments, r);
  }, [args[0], args[1], args[2], radius, segments]);
  return (
    <mesh
      geometry={geo}
      position={position}
      rotation={rotation}
      castShadow={castShadow}
      receiveShadow={receiveShadow}
    >
      {children}
    </mesh>
  );
};

const BlossomTree: React.FC<{
  position: [number, number, number];
  scale?: number;
  seedOffset?: number;
}> = ({position, scale = 1, seedOffset = 0}) => {
  const frame = useCurrentFrame();
  const sway = Math.sin(frame * 0.025 + seedOffset) * 0.02;

  return (
    <group position={position} scale={scale} rotation={[0, seedOffset * 1.1, sway]}>
      {/* Gnarled pale silver-white trunk & branches */}
      <mesh position={[0, 2.2, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.38, 0.62, 4.4, 12]} />
        <NoiseMaterial kind="bark" color="#e2e8f0" repeat={[2, 3]} bumpScale={0.14} />
      </mesh>
      <mesh position={[-0.95, 3.9, 0.35]} rotation={[0.25, 0, 0.55]} castShadow>
        <cylinderGeometry args={[0.22, 0.34, 2.4, 10]} />
        <NoiseMaterial kind="bark" color="#e2e8f0" repeat={[1, 2]} bumpScale={0.12} />
      </mesh>
      <mesh position={[0.95, 4.1, -0.3]} rotation={[-0.2, 0, -0.52]} castShadow>
        <cylinderGeometry args={[0.22, 0.34, 2.4, 10]} />
        <NoiseMaterial kind="bark" color="#e2e8f0" repeat={[1, 2]} bumpScale={0.12} />
      </mesh>

      {/* Glowing celestial blossom clusters */}
      {[
        {pos: [0, 5.4, 0] as [number, number, number], r: 2.05, col: '#fbcfe8', em: '#f472b6'},
        {pos: [-1.5, 4.7, 0.5] as [number, number, number], r: 1.55, col: '#fde68a', em: '#fbbf24'},
        {pos: [1.55, 4.85, -0.45] as [number, number, number], r: 1.6, col: '#f9a8d4', em: '#ec4899'},
        {pos: [0.3, 4.9, 1.35] as [number, number, number], r: 1.4, col: '#fbcfe8', em: '#f472b6'},
        {pos: [-0.35, 5.0, -1.25] as [number, number, number], r: 1.45, col: '#fef08a', em: '#f59e0b'},
      ].map((c, idx) => (
        <mesh key={idx} position={c.pos} castShadow>
          <icosahedronGeometry args={[c.r, 2]} />
          <meshStandardMaterial
            color={c.col}
            emissive={c.em}
            emissiveIntensity={0.32}
            roughness={0.68}
            metalness={0.05}
          />
        </mesh>
      ))}

      {/* Golden planter ring at base */}
      <mesh position={[0, 0.22, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[1.45, 1.6, 0.44, 16]} />
        <NoiseMaterial kind="concrete" color="#f8fafc" repeat={[3, 1]} bumpScale={0.05} />
      </mesh>
      <mesh position={[0, 0.46, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.45, 0.08, 12, 32]} />
        <meshStandardMaterial color="#f59e0b" roughness={0.25} metalness={0.85} />
      </mesh>
    </group>
  );
};

const CrystalLanternPost: React.FC<{
  position: [number, number, number];
  phase?: number;
}> = ({position, phase = 0}) => {
  const frame = useCurrentFrame();
  const hover = Math.sin(frame * 0.05 + phase) * 0.08;
  const rotY = frame * 0.025 + phase;

  return (
    <group position={position}>
      {/* Marble pedestal */}
      <RBox args={[0.9, 0.35, 0.9]} radius={0.09} position={[0, 0.175, 0]}>
        <NoiseMaterial kind="concrete" color="#f1f5f9" repeat={[1, 1]} bumpScale={0.04} />
      </RBox>
      <mesh position={[0, 1.35, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.18, 0.24, 2.05, 12]} />
        <NoiseMaterial kind="concrete" color="#f8fafc" repeat={[1, 2]} bumpScale={0.04} />
      </mesh>
      <mesh position={[0, 2.42, 0]} castShadow>
        <cylinderGeometry args={[0.38, 0.22, 0.22, 12]} />
        <meshStandardMaterial color="#fbbf24" roughness={0.22} metalness={0.88} />
      </mesh>
      {/* Floating glowing crystal */}
      <mesh position={[0, 3.05 + hover, 0]} rotation={[0, rotY, 0]}>
        <octahedronGeometry args={[0.34, 0]} />
        <meshStandardMaterial
          color="#bae6fd"
          emissive="#38bdf8"
          emissiveIntensity={1.65}
          roughness={0.12}
          metalness={0.2}
        />
      </mesh>
      {/* Golden halo ring */}
      <mesh position={[0, 3.05 + hover, 0]} rotation={[Math.PI / 2, 0, rotY]}>
        <torusGeometry args={[0.48, 0.035, 10, 24]} />
        <meshStandardMaterial color="#f59e0b" roughness={0.22} metalness={0.88} />
      </mesh>
      <pointLight
        position={[0, 3.1, 0]}
        color="#7dd3fc"
        intensity={4.5}
        distance={10}
        decay={2}
      />
    </group>
  );
};

const FloatingSpire: React.FC<{
  position: [number, number, number];
  scale?: number;
  phase?: number;
}> = ({position, scale = 1, phase = 0}) => {
  const frame = useCurrentFrame();
  const bob = Math.sin(frame * 0.02 + phase) * 0.45;

  return (
    <group position={[position[0], position[1] + bob, position[2]]} scale={scale}>
      {/* Inverted rocky/marble base cone */}
      <mesh position={[0, -2.5, 0]} rotation={[Math.PI, 0, 0]} castShadow>
        <coneGeometry args={[2.6, 5.2, 8]} />
        <NoiseMaterial kind="concrete" color="#e2e8f0" repeat={[2, 2]} bumpScale={0.12} />
      </mesh>
      {/* Upper temple deck */}
      <mesh position={[0, 0.3, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[2.8, 2.6, 0.6, 12]} />
        <NoiseMaterial kind="concrete" color="#f8fafc" repeat={[2, 1]} bumpScale={0.06} />
      </mesh>
      {/* Gold trim ring */}
      <mesh position={[0, 0.62, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[2.75, 0.12, 10, 28]} />
        <meshStandardMaterial color="#fbbf24" roughness={0.22} metalness={0.85} />
      </mesh>
      {/* Central spire obelisk */}
      <mesh position={[0, 3.4, 0]} castShadow>
        <coneGeometry args={[0.95, 5.6, 6]} />
        <NoiseMaterial kind="concrete" color="#f8fafc" repeat={[1, 3]} bumpScale={0.05} />
      </mesh>
      {/* Glowing sky crystal */}
      <mesh position={[0, 6.8, 0]} rotation={[0, frame * 0.02 + phase, 0]}>
        <octahedronGeometry args={[0.65, 0]} />
        <meshStandardMaterial
          color="#fef08a"
          emissive="#fbbf24"
          emissiveIntensity={1.4}
          roughness={0.15}
        />
      </mesh>
    </group>
  );
};

export interface CelestialSanctuaryProps {
  /** Skybox atmosphere mode */
  skyMode?: SkyMode;
  /** Disable heavy post-processing for rapid preview renders */
  fastMode?: boolean;
  /** World-space focus point for Depth of Field */
  focusTarget?: [number, number, number];
  /** Optional flag to hide seeded background characters */
  hideBackgroundChars?: boolean;
}

/**
 * Elevated white-and-gold marble celestial plaza with concentric glowing rune rings,
 * twin luminous waterfalls cascading into a reflective pool, ancient blossom trees,
 * golden archways, crystal lanterns, distant floating spires, and seeded guardians.
 */
export const CelestialSanctuary: React.FC<CelestialSanctuaryProps> = ({
  skyMode = 'sunset',
  fastMode = false,
  focusTarget = [0, 2.2, 0],
  hideBackgroundChars = false,
}) => {
  const frame = useCurrentFrame();
  const runePulse = 1.15 + Math.sin(frame * 0.06) * 0.35;
  const waterfallShift = (frame * 0.04) % 1;

  const bgChars = useMemo(
    () => [
      {
        cfg: createCharacterFromSeed(101, {
          outfit: 'Pilot_Captain',
          face: 'calmSmile',
          skinColor: '#F5DEC9',
        }),
        pos: [-9.2, 0, -3.5] as [number, number, number],
        rotY: Math.PI * 0.35,
        pose: 'crossedArms' as const,
        archetype: 'angel' as const,
        emissiveEyes: '#fde047',
      },
      {
        cfg: createCharacterFromSeed(202, {
          outfit: 'Doctor_LabCoat',
          face: 'smug',
          skinColor: '#F2CCA8',
        }),
        pos: [9.2, 0, -3.5] as [number, number, number],
        rotY: -Math.PI * 0.35,
        pose: 'idle' as const,
        archetype: 'human' as const,
        emissiveEyes: '#38bdf8',
      },
      {
        cfg: createCharacterFromSeed(303, {
          outfit: 'Mayor_Tuxedo',
          face: 'neutral',
          skinColor: '#E6B891',
        }),
        pos: [-7.4, 0, 8.2] as [number, number, number],
        rotY: Math.PI * 0.72,
        pose: 'think' as const,
        archetype: 'angel' as const,
        emissiveEyes: '#fde047',
      },
      {
        cfg: createCharacterFromSeed(404, {
          outfit: 'Businessman_Suit',
          face: 'calmSmile',
          skinColor: '#D9A173',
        }),
        pos: [7.6, 0, 8.0] as [number, number, number],
        rotY: -Math.PI * 0.72,
        pose: 'crossedArms' as const,
        archetype: 'human' as const,
        emissiveEyes: '#7dd3fc',
      },
      {
        cfg: createCharacterFromSeed(505, {
          outfit: 'Dark_Suit_Jacket',
          face: 'yeah',
          skinColor: '#F5DEC9',
        }),
        pos: [0, 0, -9.8] as [number, number, number],
        rotY: 0,
        pose: 'idle' as const,
        archetype: 'angel' as const,
        emissiveEyes: '#fbbf24',
      },
    ],
    [],
  );

  return (
    <group>
      <RobloxSkybox mode={skyMode} driftSpeed={0.01} />

      {/* Warm golden celestial lighting + cool rim */}
      <directionalLight
        position={[18, 28, 16]}
        intensity={1.65}
        color="#fff3d6"
        castShadow
        shadow-mapSize={[2048, 2048]}
      />
      <directionalLight position={[-18, 12, -16]} intensity={0.75} color="#7dd3fc" />
      <hemisphereLight args={['#fef3c7', '#1e293b', 0.45]} />

      {/* Main elevated white marble plaza (top surface at y = 0) */}
      <mesh position={[0, -0.45, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[18.5, 19.2, 0.9, 48]} />
        <NoiseMaterial kind="concrete" color="#f8fafc" repeat={[14, 14]} bumpScale={0.05} />
      </mesh>
      {/* Lower stepped marble plinths */}
      <mesh position={[0, -1.35, 0]} receiveShadow>
        <cylinderGeometry args={[20.5, 21.4, 0.9, 48]} />
        <NoiseMaterial kind="concrete" color="#e2e8f0" repeat={[16, 16]} bumpScale={0.06} />
      </mesh>
      <mesh position={[0, -2.55, 0]} receiveShadow>
        <cylinderGeometry args={[22.8, 14.0, 1.6, 36]} />
        <NoiseMaterial kind="concrete" color="#cbd5e1" repeat={[12, 12]} bumpScale={0.08} />
      </mesh>

      {/* Outer golden plaza rim */}
      <mesh position={[0, 0.02, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[18.3, 0.16, 12, 64]} />
        <meshStandardMaterial color="#f59e0b" roughness={0.22} metalness={0.88} />
      </mesh>

      {/* Concentric glowing rune rings on plaza floor */}
      {[
        {r: 3.6, tube: 0.06, col: '#fbbf24', em: '#f59e0b'},
        {r: 6.4, tube: 0.07, col: '#7dd3fc', em: '#38bdf8'},
        {r: 9.2, tube: 0.08, col: '#fde047', em: '#f59e0b'},
      ].map((ring, idx) => (
        <group key={idx} rotation={[0, frame * (idx % 2 === 0 ? 0.004 : -0.003), 0]}>
          <mesh position={[0, 0.02, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[ring.r, ring.tube, 10, 64]} />
            <meshStandardMaterial
              color={ring.col}
              emissive={ring.em}
              emissiveIntensity={runePulse}
              roughness={0.2}
              metalness={0.6}
            />
          </mesh>
          {/* Orbiting rune nodes */}
          {Array.from({length: 8}).map((_, n) => {
            const ang = (n / 8) * Math.PI * 2;
            return (
              <mesh
                key={n}
                position={[Math.cos(ang) * ring.r, 0.03, Math.sin(ang) * ring.r]}
                rotation={[-Math.PI / 2, 0, ang]}
              >
                <ringGeometry args={[0.16, 0.28, 6]} />
                <meshStandardMaterial
                  color={ring.col}
                  emissive={ring.em}
                  emissiveIntensity={runePulse * 1.2}
                  side={THREE.DoubleSide}
                />
              </mesh>
            );
          })}
        </group>
      ))}

      {/* Reflective Pool at back of plaza */}
      <mesh position={[0, 0.03, -12.8]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[5.4, 36]} />
        <meshStandardMaterial
          color="#0ea5e9"
          emissive="#0284c7"
          emissiveIntensity={0.38}
          roughness={0.08}
          metalness={0.75}
        />
      </mesh>
      {/* Marble pool rim */}
      <mesh position={[0, 0.16, -12.8]} rotation={[Math.PI / 2, 0, 0]} receiveShadow castShadow>
        <torusGeometry args={[5.5, 0.22, 12, 48]} />
        <NoiseMaterial kind="concrete" color="#f8fafc" repeat={[6, 1]} bumpScale={0.04} />
      </mesh>

      {/* Twin Luminous Waterfalls flanking the grand archway */}
      {[-6.2, 6.2].map((wx, idx) => (
        <group key={idx} position={[wx, 0, -14.2]}>
          {/* Marble waterfall chute pillars */}
          <RBox args={[2.8, 10.5, 1.8]} radius={0.14} position={[0, 5.25, -0.6]}>
            <NoiseMaterial kind="concrete" color="#f1f5f9" repeat={[2, 5]} bumpScale={0.06} />
          </RBox>
          <RBox args={[3.2, 0.5, 2.2]} radius={0.1} position={[0, 10.6, -0.5]}>
            <meshStandardMaterial color="#f59e0b" roughness={0.25} metalness={0.85} />
          </RBox>
          {/* Cascading luminous water sheet */}
          <mesh position={[0, 5.2, 0.42]}>
            <cylinderGeometry args={[0.85, 1.05, 10.2, 16, 1, true, -Math.PI * 0.4, Math.PI * 0.8]} />
            <meshStandardMaterial
              color="#bae6fd"
              emissive="#38bdf8"
              emissiveIntensity={0.9 + Math.sin(frame * 0.12 + idx) * 0.2}
              transparent
              opacity={0.78}
              roughness={0.1}
              side={THREE.DoubleSide}
            />
          </mesh>
          {/* Animated falling foam rings */}
          {[0, 0.33, 0.66].map((offset, k) => {
            const yDrop = 10.0 - ((waterfallShift + offset) % 1) * 9.8;
            return (
              <mesh key={k} position={[0, yDrop, 0.85]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.75, 0.08, 8, 20]} />
                <meshStandardMaterial
                  color="#e0f2fe"
                  emissive="#7dd3fc"
                  emissiveIntensity={1.3}
                  transparent
                  opacity={0.75}
                />
              </mesh>
            );
          })}
          {/* Splash mist ring at pool level */}
          <mesh position={[0, 0.08, 1.1]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[1.25, 0.16, 10, 24]} />
            <meshStandardMaterial
              color="#e0f2fe"
              emissive="#38bdf8"
              emissiveIntensity={0.85}
              transparent
              opacity={0.65}
            />
          </mesh>
        </group>
      ))}

      {/* Grand Central Golden Archway */}
      <group position={[0, 0, -14.2]}>
        {[-3.2, 3.2].map((px, idx) => (
          <group key={idx} position={[px, 0, 0]}>
            <RBox args={[1.3, 0.7, 1.3]} radius={0.1} position={[0, 0.35, 0]}>
              <NoiseMaterial kind="concrete" color="#f8fafc" repeat={[1, 1]} />
            </RBox>
            <mesh position={[0, 5.2, 0]} castShadow receiveShadow>
              <cylinderGeometry args={[0.48, 0.56, 9.2, 16]} />
              <NoiseMaterial kind="concrete" color="#f8fafc" repeat={[2, 6]} bumpScale={0.04} />
            </mesh>
            <mesh position={[0, 9.9, 0]} castShadow>
              <cylinderGeometry args={[0.7, 0.52, 0.45, 16]} />
              <meshStandardMaterial color="#f59e0b" roughness={0.22} metalness={0.88} />
            </mesh>
          </group>
        ))}
        {/* Golden arch span */}
        <mesh position={[0, 10.1, 0]} rotation={[0, 0, 0]} castShadow>
          <torusGeometry args={[3.2, 0.42, 14, 36, Math.PI]} />
          <meshStandardMaterial color="#fbbf24" roughness={0.22} metalness={0.88} />
        </mesh>
        {/* Floating apex sun-sigil */}
        <mesh position={[0, 14.3, 0]} rotation={[0, frame * 0.02, 0]}>
          <octahedronGeometry args={[0.75, 0]} />
          <meshStandardMaterial
            color="#fef08a"
            emissive="#fbbf24"
            emissiveIntensity={1.6}
            roughness={0.1}
          />
        </mesh>
      </group>

      {/* Perimeter Marble Colonnade Pillars (spaced wide to keep sightlines open) */}
      {[
        [-14.5, -5.5],
        [14.5, -5.5],
        [-15.2, 2.5],
        [15.2, 2.5],
        [-13.5, 10.5],
        [13.5, 10.5],
      ].map(([cx, cz], idx) => (
        <group key={idx} position={[cx, 0, cz]}>
          <RBox args={[1.1, 0.5, 1.1]} radius={0.09} position={[0, 0.25, 0]}>
            <NoiseMaterial kind="concrete" color="#f1f5f9" repeat={[1, 1]} />
          </RBox>
          <mesh position={[0, 3.6, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.38, 0.44, 6.2, 14]} />
            <NoiseMaterial kind="concrete" color="#f8fafc" repeat={[2, 4]} bumpScale={0.04} />
          </mesh>
          <mesh position={[0, 6.85, 0]} castShadow>
            <cylinderGeometry args={[0.58, 0.4, 0.35, 14]} />
            <meshStandardMaterial color="#f59e0b" roughness={0.24} metalness={0.86} />
          </mesh>
        </group>
      ))}

      {/* Ancient Celestial Blossom Trees */}
      <BlossomTree position={[-12.5, 0, -9.2]} scale={1.08} seedOffset={0.4} />
      <BlossomTree position={[12.5, 0, -9.2]} scale={1.08} seedOffset={1.9} />
      <BlossomTree position={[-13.2, 0, 5.8]} scale={0.95} seedOffset={3.1} />
      <BlossomTree position={[13.2, 0, 5.8]} scale={0.95} seedOffset={4.5} />

      {/* Crystal Lantern Posts (foreground & midground props) */}
      <CrystalLanternPost position={[-6.2, 0, 4.5]} phase={0.2} />
      <CrystalLanternPost position={[6.2, 0, 4.5]} phase={1.7} />
      <CrystalLanternPost position={[-5.4, 0, 11.2]} phase={3.0} />
      <CrystalLanternPost position={[5.4, 0, 11.2]} phase={4.4} />
      <CrystalLanternPost position={[-4.6, 0, -6.5]} phase={2.1} />
      <CrystalLanternPost position={[4.6, 0, -6.5]} phase={5.2} />

      {/* Carved Marble Benches (midground/foreground) */}
      {[
        {pos: [-9.5, 0, 7.2] as [number, number, number], rotY: Math.PI * 0.32},
        {pos: [9.5, 0, 7.2] as [number, number, number], rotY: -Math.PI * 0.32},
      ].map((bench, idx) => (
        <group key={idx} position={bench.pos} rotation={[0, bench.rotY, 0]}>
          <RBox args={[2.8, 0.24, 0.95]} radius={0.08} position={[0, 0.58, 0]}>
            <NoiseMaterial kind="concrete" color="#f8fafc" repeat={[2, 1]} />
          </RBox>
          <RBox args={[0.36, 0.52, 0.82]} radius={0.08} position={[-1.05, 0.26, 0]}>
            <meshStandardMaterial color="#f59e0b" roughness={0.25} metalness={0.85} />
          </RBox>
          <RBox args={[0.36, 0.52, 0.82]} radius={0.08} position={[1.05, 0.26, 0]}>
            <meshStandardMaterial color="#f59e0b" roughness={0.25} metalness={0.85} />
          </RBox>
        </group>
      ))}

      {/* Distant Floating Spires in the sky */}
      <FloatingSpire position={[-28, 7.5, -26]} scale={1.35} phase={0.3} />
      <FloatingSpire position={[29, 9.0, -24]} scale={1.45} phase={1.8} />
      <FloatingSpire position={[-36, 4.5, 6]} scale={1.15} phase={3.2} />
      <FloatingSpire position={[35, 6.2, 8]} scale={1.2} phase={4.6} />
      <FloatingSpire position={[-16, 13.5, -42]} scale={1.8} phase={2.4} />
      <FloatingSpire position={[18, 12.0, -40]} scale={1.65} phase={5.1} />

      {/* Seeded Background Characters (4-6 spaced >= 3.2 units apart) */}
      {!hideBackgroundChars &&
        bgChars.map((ch, idx) => (
          <RobloxSeedCharacter
            key={idx}
            outfit={ch.cfg.outfit}
            hair={ch.cfg.hair}
            face={ch.cfg.face}
            hatPath={ch.cfg.hatPath}
            skinColor={ch.cfg.skinColor}
            position={ch.pos}
            rotation={[0, ch.rotY, 0]}
            scale={DEFAULT_CHARACTER_SCALE}
            pose={ch.pose}
            phaseOffset={idx * 1.3}
            archetype={ch.archetype ?? 'human'}
            emissiveEyes={ch.emissiveEyes}
            rimLight
            outfitTrim={{collar: true, belt: true, accentColor: '#fbbf24'}}
          />
        ))}

      <CinematicPostProcessing
        focusTarget={focusTarget}
        enabled={!fastMode}
        bloomStrength={0.42}
        bloomThreshold={0.82}
      />
    </group>
  );
};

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

const CrystalCluster: React.FC<{
  position: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  color?: string;
  emissive?: string;
  phase?: number;
}> = ({
  position,
  rotation = [0, 0, 0],
  scale = 1,
  color = '#c084fc',
  emissive = '#9333ea',
  phase = 0,
}) => {
  const frame = useCurrentFrame();
  const pulse = 1.1 + Math.sin(frame * 0.06 + phase) * 0.28;

  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh position={[0, 1.5, 0]} castShadow>
        <coneGeometry args={[0.52, 3.2, 6]} />
        <meshStandardMaterial
          color={color}
          emissive={emissive}
          emissiveIntensity={pulse}
          roughness={0.14}
          metalness={0.25}
        />
      </mesh>
      <mesh position={[-0.65, 1.05, 0.3]} rotation={[0.25, 0.2, 0.38]} castShadow>
        <coneGeometry args={[0.36, 2.2, 6]} />
        <meshStandardMaterial
          color={color}
          emissive={emissive}
          emissiveIntensity={pulse * 0.9}
          roughness={0.14}
          metalness={0.25}
        />
      </mesh>
      <mesh position={[0.62, 1.15, -0.25]} rotation={[-0.22, -0.1, -0.35]} castShadow>
        <coneGeometry args={[0.38, 2.4, 6]} />
        <meshStandardMaterial
          color={color}
          emissive={emissive}
          emissiveIntensity={pulse * 0.95}
          roughness={0.14}
          metalness={0.25}
        />
      </mesh>
      <mesh position={[0.15, 0.75, 0.55]} rotation={[0.42, 0, -0.12]}>
        <coneGeometry args={[0.26, 1.5, 5]} />
        <meshStandardMaterial
          color="#e879f9"
          emissive="#a855f7"
          emissiveIntensity={pulse}
          roughness={0.14}
        />
      </mesh>
    </group>
  );
};

const CarvedObsidianPillar: React.FC<{
  position: [number, number, number];
  phase?: number;
}> = ({position, phase = 0}) => {
  const frame = useCurrentFrame();
  const glow = 1.15 + Math.sin(frame * 0.05 + phase) * 0.25;

  return (
    <group position={position}>
      {/* Stepped obsidian plinth */}
      <RBox args={[2.2, 0.8, 2.2]} radius={0.12} position={[0, 0.4, 0]}>
        <NoiseMaterial kind="concrete" color="#1e1b2e" repeat={[2, 1]} bumpScale={0.12} />
      </RBox>
      {/* Main carved shaft */}
      <RBox args={[1.65, 11.4, 1.65]} radius={0.14} position={[0, 6.5, 0]}>
        <NoiseMaterial kind="concrete" color="#161324" repeat={[2, 6]} bumpScale={0.14} />
      </RBox>
      {/* Glowing amethyst rune collars */}
      {[2.6, 6.2, 9.8].map((ry, idx) => (
        <RBox key={idx} args={[1.78, 0.28, 1.78]} radius={0.08} position={[0, ry, 0]}>
          <meshStandardMaterial
            color="#d8b4fe"
            emissive="#9333ea"
            emissiveIntensity={glow}
            roughness={0.2}
            metalness={0.4}
          />
        </RBox>
      ))}
      {/* Pillar capital */}
      <RBox args={[2.3, 0.9, 2.3]} radius={0.12} position={[0, 12.6, 0]}>
        <NoiseMaterial kind="concrete" color="#1e1b2e" repeat={[2, 1]} bumpScale={0.12} />
      </RBox>
    </group>
  );
};

const SoulLanternPost: React.FC<{
  position: [number, number, number];
  phase?: number;
}> = ({position, phase = 0}) => {
  const frame = useCurrentFrame();
  const bob = Math.sin(frame * 0.05 + phase) * 0.06;

  return (
    <group position={position}>
      <RBox args={[0.55, 0.3, 0.55]} radius={0.08} position={[0, 0.15, 0]}>
        <NoiseMaterial kind="concrete" color="#1e1b2e" repeat={[1, 1]} />
      </RBox>
      <mesh position={[0, 1.25, 0]} castShadow>
        <cylinderGeometry args={[0.1, 0.14, 2.0, 10]} />
        <NoiseMaterial kind="metal" color="#27272a" repeat={[1, 2]} />
      </mesh>
      <mesh position={[0, 2.45 + bob, 0]} rotation={[0, frame * 0.03 + phase, 0]}>
        <octahedronGeometry args={[0.28, 0]} />
        <meshStandardMaterial
          color="#f0abfc"
          emissive="#c026d3"
          emissiveIntensity={1.7}
          roughness={0.1}
        />
      </mesh>
      <pointLight
        position={[0, 2.5, 0]}
        color="#c084fc"
        intensity={4.2}
        distance={9}
        decay={2}
      />
    </group>
  );
};

export interface CrystalAbyssProps {
  /** Skybox backdrop mode */
  skyMode?: SkyMode;
  /** Disable heavy post-processing for rapid preview renders */
  fastMode?: boolean;
  /** World-space focus point for Depth of Field */
  focusTarget?: [number, number, number];
  /** Optional flag to hide seeded background characters */
  hideBackgroundChars?: boolean;
}

/**
 * Dramatic obsidian-and-amethyst cavern & suspended stone bridge arena with
 * glowing crystal clusters, carved obsidian pillars, and monster/guardian confrontation space.
 * Registered in `ROOM_CAMERA_BOUNDS.CrystalAbyss` for wall/pillar-free interior framing.
 */
export const CrystalAbyss: React.FC<CrystalAbyssProps> = ({
  skyMode = 'night',
  fastMode = false,
  focusTarget = [0, 2.0, 0],
  hideBackgroundChars = false,
}) => {
  const frame = useCurrentFrame();
  const runeGlow = 1.1 + Math.sin(frame * 0.05) * 0.3;

  const bgChars = useMemo(
    () => [
      {
        cfg: createCharacterFromSeed(701, {
          outfit: 'Police_Dark',
          face: 'angry',
          skinColor: '#8D5524',
        }),
        pos: [-5.6, 0, -4.4] as [number, number, number],
        rotY: Math.PI * 0.25,
        pose: 'crossedArms' as const,
        archetype: 'shadow_entity' as const,
        emissiveEyes: '#e879f9',
      },
      {
        cfg: createCharacterFromSeed(702, {
          outfit: 'Security_Guard',
          face: 'smug',
          skinColor: '#C68659',
        }),
        pos: [5.6, 0, -4.4] as [number, number, number],
        rotY: -Math.PI * 0.25,
        pose: 'idle' as const,
        archetype: 'demon' as const,
        emissiveEyes: '#f43f5e',
      },
      {
        cfg: createCharacterFromSeed(703, {
          outfit: 'Dark_Suit_Jacket',
          face: 'neutral',
          skinColor: '#D9A173',
        }),
        pos: [-4.8, 0, 5.0] as [number, number, number],
        rotY: Math.PI * 0.72,
        pose: 'angry' as const,
        archetype: 'beast' as const,
        emissiveEyes: '#38bdf8',
      },
      {
        cfg: createCharacterFromSeed(704, {
          outfit: 'Mechanic_Coveralls',
          face: 'hmph',
          skinColor: '#E6B891',
        }),
        pos: [4.8, 0, 5.0] as [number, number, number],
        rotY: -Math.PI * 0.72,
        pose: 'crossedArms' as const,
        archetype: 'robot' as const,
        emissiveEyes: '#a855f7',
      },
    ],
    [],
  );

  return (
    <group>
      <RobloxSkybox mode={skyMode} driftSpeed={0.008} />

      {/* Dramatic cavern lighting: cool amethyst rim + crisp overhead key */}
      <directionalLight
        position={[10, 18, 12]}
        intensity={1.25}
        color="#e9d5ff"
        castShadow
        shadow-mapSize={[2048, 2048]}
      />
      <directionalLight position={[-12, 8, -10]} intensity={0.85} color="#38bdf8" />
      <hemisphereLight args={['#7e22ce', '#09090b', 0.55]} />
      <pointLight position={[0, 6, 0]} color="#c084fc" intensity={7} distance={24} decay={2} />

      {/* Deep Abyssal Chasm Floor below the suspended arena */}
      <mesh position={[0, -6.5, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[60, 60]} />
        <meshStandardMaterial
          color="#090514"
          emissive="#3b0764"
          emissiveIntensity={0.45}
          roughness={0.9}
        />
      </mesh>
      {/* Glowing abyssal fissure rings */}
      <mesh position={[0, -6.4, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[7.5, 8.2, 32]} />
        <meshStandardMaterial
          color="#a855f7"
          emissive="#9333ea"
          emissiveIntensity={runeGlow}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Enclosed Obsidian Cavern Walls (outer bounds x=+-15.0, z=+-15.5) */}
      <RBox args={[2.0, 22, 33]} radius={0.2} position={[-15.0, 4.5, 0]}>
        <NoiseMaterial kind="concrete" color="#110e1c" repeat={[6, 4]} bumpScale={0.22} />
      </RBox>
      <RBox args={[2.0, 22, 33]} radius={0.2} position={[15.0, 4.5, 0]}>
        <NoiseMaterial kind="concrete" color="#110e1c" repeat={[6, 4]} bumpScale={0.22} />
      </RBox>
      <RBox args={[32, 22, 2.0]} radius={0.2} position={[0, 4.5, -15.5]}>
        <NoiseMaterial kind="concrete" color="#110e1c" repeat={[6, 4]} bumpScale={0.22} />
      </RBox>
      <RBox args={[32, 22, 2.0]} radius={0.2} position={[0, 4.5, 15.5]}>
        <NoiseMaterial kind="concrete" color="#110e1c" repeat={[6, 4]} bumpScale={0.22} />
      </RBox>

      {/* Vaulted Cavern Ceiling at y = 14.0 */}
      <RBox args={[32, 1.8, 33]} radius={0.2} position={[0, 14.9, 0]}>
        <NoiseMaterial kind="concrete" color="#0d0a17" repeat={[8, 8]} bumpScale={0.2} />
      </RBox>

      {/* Hanging Ceiling Stalactites & Crystal Ribs (all >= y=11.2, clear of camera bounds) */}
      {[
        [-8, 12.6, -7],
        [8, 12.5, -7],
        [-9, 12.4, 6],
        [9, 12.6, 6],
        [0, 12.8, -9],
        [0, 12.8, 9],
      ].map(([sx, sy, sz], idx) => (
        <mesh key={idx} position={[sx, sy, sz]} rotation={[Math.PI, 0, 0]} castShadow>
          <coneGeometry args={[0.9, 2.8, 7]} />
          <NoiseMaterial kind="concrete" color="#1e1b2e" repeat={[2, 2]} bumpScale={0.14} />
        </mesh>
      ))}

      {/* Central Suspended Octagonal Obsidian Arena (top surface y = 0) */}
      <mesh position={[0, -0.5, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[7.4, 6.2, 1.0, 8]} />
        <NoiseMaterial kind="concrete" color="#1e1b2e" repeat={[6, 6]} bumpScale={0.12} />
      </mesh>
      <mesh position={[0, -1.6, 0]}>
        <coneGeometry args={[5.8, 2.2, 8]} />
        <NoiseMaterial kind="concrete" color="#110e1c" repeat={[4, 4]} bumpScale={0.15} />
      </mesh>

      {/* Glowing Amethyst Arena Rune Rings */}
      <mesh position={[0, 0.02, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[4.4, 0.07, 10, 48]} />
        <meshStandardMaterial
          color="#e879f9"
          emissive="#a855f7"
          emissiveIntensity={runeGlow}
          roughness={0.2}
        />
      </mesh>
      <mesh position={[0, 0.02, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[6.9, 0.09, 10, 8]} />
        <meshStandardMaterial
          color="#c084fc"
          emissive="#7e22ce"
          emissiveIntensity={runeGlow * 0.9}
          roughness={0.25}
        />
      </mesh>

      {/* Suspended Stone Bridges (Front z=+7..+14.5, Rear z=-7..-14.5, top y=0) */}
      {[10.75, -10.75].map((bz, idx) => (
        <group key={idx} position={[0, 0, bz]}>
          <RBox args={[5.6, 0.85, 7.6]} radius={0.1} position={[0, -0.425, 0]}>
            <NoiseMaterial kind="concrete" color="#1e1b2e" repeat={[3, 4]} bumpScale={0.14} />
          </RBox>
          {/* Low bevelled bridge curbs */}
          <RBox args={[0.45, 0.4, 7.4]} radius={0.08} position={[-2.6, 0.2, 0]}>
            <NoiseMaterial kind="concrete" color="#2e2942" repeat={[1, 4]} bumpScale={0.1} />
          </RBox>
          <RBox args={[0.45, 0.4, 7.4]} radius={0.08} position={[2.6, 0.2, 0]}>
            <NoiseMaterial kind="concrete" color="#2e2942" repeat={[1, 4]} bumpScale={0.1} />
          </RBox>
          {/* Glowing amethyst trim strip along bridge center */}
          <RBox args={[0.25, 0.04, 7.2]} radius={0.02} position={[0, 0.02, 0]}>
            <meshStandardMaterial
              color="#d8b4fe"
              emissive="#9333ea"
              emissiveIntensity={runeGlow}
            />
          </RBox>
        </group>
      ))}

      {/* 4 Massive Carved Obsidian Pillars (tucked near corners at x=+-12.5, z=+-9.0, outside camera bounds) */}
      <CarvedObsidianPillar position={[-12.5, 0, -9.0]} phase={0.2} />
      <CarvedObsidianPillar position={[12.5, 0, -9.0]} phase={1.4} />
      <CarvedObsidianPillar position={[-12.5, 0, 9.0]} phase={2.8} />
      <CarvedObsidianPillar position={[12.5, 0, 9.0]} phase={4.1} />

      {/* Glowing Crystal Clusters along cavern walls & abyss edges */}
      <CrystalCluster position={[-12.6, -1.2, -2.5]} rotation={[0, 0.4, -0.25]} scale={1.45} phase={0.3} />
      <CrystalCluster position={[12.6, -1.2, -2.5]} rotation={[0, -0.4, 0.25]} scale={1.45} phase={1.5} />
      <CrystalCluster position={[-12.6, -1.0, 3.2]} rotation={[0, 0.3, -0.2]} scale={1.3} phase={2.7} color="#38bdf8" emissive="#0284c7" />
      <CrystalCluster position={[12.6, -1.0, 3.2]} rotation={[0, -0.3, 0.2]} scale={1.3} phase={3.9} color="#38bdf8" emissive="#0284c7" />
      <CrystalCluster position={[-8.2, -2.5, -13.2]} rotation={[0.25, 0.2, 0]} scale={1.5} phase={0.9} />
      <CrystalCluster position={[8.2, -2.5, -13.2]} rotation={[0.25, -0.2, 0]} scale={1.5} phase={2.2} />
      <CrystalCluster position={[-8.5, -2.5, 13.0]} rotation={[-0.25, 0.2, 0]} scale={1.35} phase={3.1} />
      <CrystalCluster position={[8.5, -2.5, 13.0]} rotation={[-0.25, -0.2, 0]} scale={1.35} phase={4.4} />

      {/* Soul Lantern Posts along the suspended bridges (foreground & midground props) */}
      <SoulLanternPost position={[-2.6, 0.4, 8.5]} phase={0.4} />
      <SoulLanternPost position={[2.6, 0.4, 8.5]} phase={1.9} />
      <SoulLanternPost position={[-2.6, 0.4, -8.5]} phase={3.2} />
      <SoulLanternPost position={[2.6, 0.4, -8.5]} phase={4.7} />

      {/* Rear Obsidian Altar / Pedestal */}
      <group position={[0, 0, -12.6]}>
        <RBox args={[3.4, 0.65, 1.8]} radius={0.1} position={[0, 0.325, 0]}>
          <NoiseMaterial kind="concrete" color="#1e1b2e" repeat={[2, 1]} bumpScale={0.1} />
        </RBox>
        <RBox args={[1.6, 1.15, 1.1]} radius={0.1} position={[0, 1.2, 0]}>
          <NoiseMaterial kind="concrete" color="#27223b" repeat={[1, 1]} bumpScale={0.1} />
        </RBox>
        <mesh position={[0, 2.35 + Math.sin(frame * 0.04) * 0.12, 0]} rotation={[0, frame * 0.025, 0]}>
          <octahedronGeometry args={[0.52, 0]} />
          <meshStandardMaterial
            color="#f0abfc"
            emissive="#c026d3"
            emissiveIntensity={1.6}
            roughness={0.1}
          />
        </mesh>
      </group>

      {/* Seeded Background Monsters / Guardians (spaced >= 3.2 units apart) */}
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
            phaseOffset={idx * 1.4}
            archetype={ch.archetype}
            emissiveEyes={ch.emissiveEyes}
            rimLight
          />
        ))}

      <CinematicPostProcessing
        focusTarget={focusTarget}
        enabled={!fastMode}
        bloomStrength={0.48}
        bloomThreshold={0.78}
      />
    </group>
  );
};

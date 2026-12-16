import React, {useMemo} from 'react';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {useCurrentFrame} from 'remotion';
import {RobloxSkybox, type SkyMode} from '../components/RobloxSkybox';
import {NoiseMaterial} from '../materials/robloxMaterials';
import {CinematicPostProcessing} from '../components/CinematicPostProcessing';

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

export interface ShadowForestProps {
  mood?: SkyMode;
  runeColor?: string;
}

/**
 * Supernatural twilight/night forest clearing with stone archway, twisted rounded trees, and glowing runes.
 */
export const ShadowForest: React.FC<ShadowForestProps> = ({
  mood = 'night',
  runeColor = '#a855f7',
}) => {
  const frame = useCurrentFrame();
  const runeGlow = 1.4 + Math.sin(frame * 0.08) * 0.45;

  const treeSpots: Array<[number, number, number]> = [
    [-8.5, -5.5, 1.15],
    [8.5, -5.5, 1.1],
    [-9.5, 2.5, 0.95],
    [9.5, 2.5, 1.05],
    [-6.5, -10.5, 1.25],
    [6.5, -10.5, 1.2],
  ];

  return (
    <group>
      <RobloxSkybox mode={mood} />
      <fog attach="fog" args={['#0d0a1a', 14, 48]} />

      {/* Mossy Forest Clearing Ground */}
      <RBox args={[48, 0.8, 48]} radius={0.1} position={[0, -0.4, 0]}>
        <NoiseMaterial kind="grass" color="#1a2621" roughness={0.92} metalness={0.02} />
      </RBox>

      {/* Ancient Stone Circle & Ruined Archway */}
      <RBox args={[1.3, 6.2, 1.3]} radius={0.14} position={[-3.4, 3.1, -8.5]}>
        <NoiseMaterial kind="concrete" color="#334155" roughness={0.85} metalness={0.08} />
      </RBox>
      <RBox args={[1.3, 6.2, 1.3]} radius={0.14} position={[3.4, 3.1, -8.5]}>
        <NoiseMaterial kind="concrete" color="#334155" roughness={0.85} metalness={0.08} />
      </RBox>
      <RBox args={[8.6, 1.2, 1.5]} radius={0.16} position={[0, 6.3, -8.5]}>
        <NoiseMaterial kind="concrete" color="#334155" roughness={0.85} metalness={0.08} />
      </RBox>

      {/* Glowing Runic Stones */}
      {[-5.4, 5.4].map((x, idx) => (
        <group key={`stone-${idx}`} position={[x, 0, -5.2]}>
          <RBox args={[1.1, 2.6, 0.9]} radius={0.15} position={[0, 1.3, 0]}>
            <NoiseMaterial kind="concrete" color="#1e293b" roughness={0.82} metalness={0.1} />
          </RBox>
          <mesh position={[0, 1.5, 0.48]}>
            <octahedronGeometry args={[0.26, 0]} />
            <meshStandardMaterial
              color={runeColor}
              emissive={runeColor}
              emissiveIntensity={runeGlow}
              toneMapped={false}
            />
          </mesh>
        </group>
      ))}

      {/* Multi-Cluster Rounded Forest Trees */}
      {treeSpots.map(([tx, tz, sc], idx) => (
        <group key={`tree-${idx}`} position={[tx, 0, tz]} scale={sc}>
          <mesh position={[0, 2.6, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.42, 0.62, 5.2, 10]} />
            <NoiseMaterial kind="bark" color="#2c1e16" roughness={0.92} metalness={0.0} />
          </mesh>
          <mesh position={[0, 5.8, 0]} castShadow>
            <dodecahedronGeometry args={[2.1, 1]} />
            <NoiseMaterial kind="foliage" color="#132a1e" roughness={0.88} metalness={0.0} />
          </mesh>
          <mesh position={[-0.9, 5.0, 0.5]} castShadow>
            <dodecahedronGeometry args={[1.4, 1]} />
            <NoiseMaterial kind="foliage" color="#163525" roughness={0.88} metalness={0.0} />
          </mesh>
          <mesh position={[0.9, 5.1, -0.4]} castShadow>
            <dodecahedronGeometry args={[1.45, 1]} />
            <NoiseMaterial kind="foliage" color="#10251a" roughness={0.88} metalness={0.0} />
          </mesh>
        </group>
      ))}

      <CinematicPostProcessing />
    </group>
  );
};

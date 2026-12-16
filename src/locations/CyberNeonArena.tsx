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

export interface CyberNeonArenaProps {
  mood?: SkyMode;
  neonColor?: string;
}

/**
 * High-altitude cyberpunk / sci-fi neon rooftop arena with glowing pylons & skyline.
 */
export const CyberNeonArena: React.FC<CyberNeonArenaProps> = ({
  mood = 'night',
  neonColor = '#22d3ee',
}) => {
  const frame = useCurrentFrame();
  const hoverY = Math.sin(frame * 0.05) * 0.28;

  return (
    <group>
      <RobloxSkybox mode={mood} />
      <fog attach="fog" args={['#090d1f', 18, 65]} />

      {/* Main Metallic Rooftop Platform */}
      <RBox args={[24, 1.2, 24]} radius={0.14} position={[0, -0.6, 0]}>
        <NoiseMaterial kind="metal" color="#0f172a" roughness={0.42} metalness={0.62} />
      </RBox>

      {/* Neon Perimeter Trim */}
      {[-11.4, 11.4].map((x) => (
        <RBox key={`trim-x-${x}`} args={[0.25, 0.12, 22.8]} radius={0.04} position={[x, 0.05, 0]}>
          <meshStandardMaterial
            color={neonColor}
            emissive={neonColor}
            emissiveIntensity={2.2}
            toneMapped={false}
          />
        </RBox>
      ))}
      {[-11.4, 11.4].map((z) => (
        <RBox key={`trim-z-${z}`} args={[22.8, 0.12, 0.25]} radius={0.04} position={[0, 0.05, z]}>
          <meshStandardMaterial
            color="#d946ef"
            emissive="#d946ef"
            emissiveIntensity={2.0}
            toneMapped={false}
          />
        </RBox>
      ))}

      {/* Corner Energy Pylons */}
      {[
        [-8.5, -8.5],
        [8.5, -8.5],
        [-8.5, 8.5],
        [8.5, 8.5],
      ].map(([x, z], idx) => (
        <group key={`pylon-${idx}`} position={[x, 0, z]}>
          <RBox args={[1.4, 6.2, 1.4]} radius={0.12} position={[0, 3.1, 0]}>
            <meshStandardMaterial color="#1e293b" roughness={0.32} metalness={0.78} />
          </RBox>
          <mesh position={[0, 6.9 + hoverY, 0]}>
            <octahedronGeometry args={[0.65, 0]} />
            <meshStandardMaterial
              color={idx % 2 === 0 ? neonColor : '#e879f9'}
              emissive={idx % 2 === 0 ? neonColor : '#e879f9'}
              emissiveIntensity={2.6}
              toneMapped={false}
            />
          </mesh>
        </group>
      ))}

      {/* Back Holographic Archway */}
      <RBox args={[1.1, 8.2, 1.1]} radius={0.1} position={[-5.2, 4.1, -9.2]}>
        <meshStandardMaterial color="#1e293b" roughness={0.35} metalness={0.75} />
      </RBox>
      <RBox args={[1.1, 8.2, 1.1]} radius={0.1} position={[5.2, 4.1, -9.2]}>
        <meshStandardMaterial color="#1e293b" roughness={0.35} metalness={0.75} />
      </RBox>
      <RBox args={[11.6, 1.0, 1.2]} radius={0.1} position={[0, 8.2, -9.2]}>
        <meshStandardMaterial color="#1e293b" roughness={0.35} metalness={0.75} />
      </RBox>
      <mesh position={[0, 4.4, -9.2]}>
        <torusGeometry args={[2.8, 0.14, 12, 36]} />
        <meshStandardMaterial
          color={neonColor}
          emissive={neonColor}
          emissiveIntensity={2.4}
          toneMapped={false}
        />
      </mesh>

      {/* Distant Glowing City Skyline Silhouettes */}
      {[
        [-18, -24, 22, '#38bdf8'],
        [-8, -28, 28, '#e879f9'],
        [6, -26, 25, '#22d3ee'],
        [18, -23, 20, '#818cf8'],
      ].map(([x, z, h, col], idx) => (
        <group key={`sky-${idx}`} position={[x as number, 0, z as number]}>
          <RBox args={[6.5, h as number, 6.5]} radius={0.18} position={[0, (h as number) * 0.5 - 6, 0]}>
            <meshStandardMaterial color="#0f172a" roughness={0.6} metalness={0.4} />
          </RBox>
          <RBox args={[6.7, 0.28, 6.7]} radius={0.05} position={[0, (h as number) - 6.3, 0]}>
            <meshStandardMaterial
              color={col as string}
              emissive={col as string}
              emissiveIntensity={1.8}
              toneMapped={false}
            />
          </RBox>
        </group>
      ))}

      <CinematicPostProcessing />
    </group>
  );
};

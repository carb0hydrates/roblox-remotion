import React, {useMemo} from 'react';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {useCurrentFrame} from 'remotion';
import {RobloxSkybox} from '../components/RobloxSkybox';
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

export interface SCPContainmentLabProps {
  alertMode?: boolean;
  accentColor?: string;
}

/**
 * High-security SCP / Anomaly containment chamber (interior bounds x: +-10.0, z: -10.5..+11.0, ceiling y=9.6).
 */
export const SCPContainmentLab: React.FC<SCPContainmentLabProps> = ({
  alertMode = false,
  accentColor = '#ef4444',
}) => {
  const frame = useCurrentFrame();
  const pulse = alertMode
    ? 1.4 + Math.abs(Math.sin(frame * 0.18)) * 2.2
    : 1.1 + Math.sin(frame * 0.08) * 0.35;

  const beaconColor = alertMode ? accentColor : '#38bdf8';

  return (
    <group>
      <RobloxSkybox mode="night" />
      <fog attach="fog" args={['#090d14', 14, 42]} />

      <ambientLight intensity={0.28} color="#94a3b8" />
      <directionalLight
        position={[4, 11, 6]}
        intensity={1.2}
        color="#cbd5e1"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      <pointLight position={[0, 7.5, -5.8]} color={beaconColor} intensity={alertMode ? 12 : 7} distance={18} />
      <pointLight position={[-6.5, 6.5, 2.0]} color="#38bdf8" intensity={4.5} distance={14} />
      <pointLight position={[6.5, 6.5, 2.0]} color="#38bdf8" intensity={4.5} distance={14} />

      {/* Reinforced Concrete Floor */}
      <RBox args={[24, 0.6, 25]} radius={0.08} position={[0, -0.3, 0]}>
        <NoiseMaterial kind="concrete" color="#1e293b" roughness={0.78} metalness={0.25} />
      </RBox>

      {/* Hazard Floor Striping Around Center Containment Zone */}
      {[-5.6, 5.6].map((x) => (
        <RBox key={`hstrip-${x}`} args={[0.35, 0.04, 14]} radius={0.015} position={[x, 0.02, -1]}>
          <meshStandardMaterial color="#eab308" roughness={0.45} metalness={0.2} />
        </RBox>
      ))}
      <RBox args={[11.5, 0.04, 0.35]} radius={0.015} position={[0, 0.02, -6.2]}>
        <meshStandardMaterial color="#eab308" roughness={0.45} metalness={0.2} />
      </RBox>

      {/* Back, Left, Right Reinforced Blast Walls & Ceiling */}
      <RBox args={[24, 10.6, 1.0]} radius={0.12} position={[0, 5.0, -11.5]}>
        <NoiseMaterial kind="concrete" color="#111827" roughness={0.72} metalness={0.35} />
      </RBox>
      <RBox args={[1.0, 10.6, 25]} radius={0.12} position={[-11.5, 5.0, 0]}>
        <NoiseMaterial kind="concrete" color="#0f172a" roughness={0.74} metalness={0.35} />
      </RBox>
      <RBox args={[1.0, 10.6, 25]} radius={0.12} position={[11.5, 5.0, 0]}>
        <NoiseMaterial kind="concrete" color="#0f172a" roughness={0.74} metalness={0.35} />
      </RBox>
      <RBox args={[24, 0.8, 25]} radius={0.1} position={[0, 10.2, 0]}>
        <NoiseMaterial kind="concrete" color="#0b1120" roughness={0.8} metalness={0.3} />
      </RBox>

      {/* Structural Steel Ribs & Alert Beacons */}
      {[-8.5, -2.5, 3.5].map((z, idx) => (
        <group key={`rib-${idx}`}>
          <RBox args={[0.7, 9.8, 0.9]} radius={0.08} position={[-10.6, 4.9, z]}>
            <meshStandardMaterial color="#334155" roughness={0.42} metalness={0.72} />
          </RBox>
          <RBox args={[0.7, 9.8, 0.9]} radius={0.08} position={[10.6, 4.9, z]}>
            <meshStandardMaterial color="#334155" roughness={0.42} metalness={0.72} />
          </RBox>
          <mesh position={[-10.1, 7.6, z]}>
            <sphereGeometry args={[0.22, 12, 12]} />
            <meshStandardMaterial
              color={beaconColor}
              emissive={beaconColor}
              emissiveIntensity={pulse}
              toneMapped={false}
            />
          </mesh>
          <mesh position={[10.1, 7.6, z]}>
            <sphereGeometry args={[0.22, 12, 12]} />
            <meshStandardMaterial
              color={beaconColor}
              emissive={beaconColor}
              emissiveIntensity={pulse}
              toneMapped={false}
            />
          </mesh>
        </group>
      ))}

      {/* Back-Wall Heavy Containment Vault Door & Glowing Containment Tubes */}
      <RBox args={[5.4, 6.8, 0.6]} radius={0.14} position={[0, 3.4, -10.8]}>
        <meshStandardMaterial color="#334155" roughness={0.35} metalness={0.78} />
      </RBox>
      <RBox args={[0.35, 6.2, 0.7]} radius={0.06} position={[0, 3.4, -10.7]}>
        <meshStandardMaterial color="#0f172a" roughness={0.4} metalness={0.8} />
      </RBox>
      {[-6.2, 6.2].map((x, idx) => (
        <group key={`tube-${idx}`} position={[x, 0, -8.8]}>
          <mesh position={[0, 0.35, 0]} castShadow>
            <cylinderGeometry args={[1.15, 1.25, 0.7, 20]} />
            <meshStandardMaterial color="#334155" roughness={0.35} metalness={0.75} />
          </mesh>
          <mesh position={[0, 3.2, 0]}>
            <cylinderGeometry args={[0.92, 0.92, 5.2, 20]} />
            <meshStandardMaterial
              color={idx === 0 ? '#22d3ee' : beaconColor}
              emissive={idx === 0 ? '#0891b2' : beaconColor}
              emissiveIntensity={0.85}
              transparent
              opacity={0.45}
              roughness={0.12}
              metalness={0.1}
            />
          </mesh>
          <mesh position={[0, 6.0, 0]} castShadow>
            <cylinderGeometry args={[1.2, 1.15, 0.6, 20]} />
            <meshStandardMaterial color="#334155" roughness={0.35} metalness={0.75} />
          </mesh>
        </group>
      ))}

      {/* Side Security Consoles */}
      {[-8.2, 8.2].map((x, idx) => (
        <group key={`console-${idx}`} position={[x, 0, 1.2]} rotation={[0, x < 0 ? 1.57 : -1.57, 0]}>
          <RBox args={[2.6, 1.3, 1.1]} radius={0.08} position={[0, 0.65, 0]}>
            <meshStandardMaterial color="#1e293b" roughness={0.45} metalness={0.65} />
          </RBox>
          <RBox args={[2.2, 1.1, 0.14]} radius={0.04} position={[0, 1.95, -0.35]} rotation={[-0.2, 0, 0]}>
            <meshStandardMaterial
              color="#0ea5e9"
              emissive="#0284c7"
              emissiveIntensity={1.4}
              toneMapped={false}
            />
          </RBox>
        </group>
      ))}

      <CinematicPostProcessing />
    </group>
  );
};

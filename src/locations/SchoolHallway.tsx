import React, {useMemo} from 'react';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {NoiseMaterial} from '../materials/robloxMaterials';
import {RobloxSkybox} from '../components/RobloxSkybox';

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
  radius = 0.05,
  segments = 2,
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

const LockerUnit: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  color?: string;
}> = ({position, rotationY = 0, color = '#3b82f6'}) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    {/* Locker body */}
    <RBox args={[1.15, 4.3, 0.92]} radius={0.04} position={[0, 2.15, 0]}>
      <NoiseMaterial kind="metal" color={color} repeat={[1, 2]} metalness={0.35} roughness={0.42} />
    </RBox>
    {/* Door recessed panel */}
    <RBox args={[1.02, 4.05, 0.06]} radius={0.02} position={[0, 2.15, 0.46]}>
      <NoiseMaterial kind="metal" color={color} repeat={[1, 2]} metalness={0.35} roughness={0.38} />
    </RBox>
    {/* Top vent louvers */}
    {[3.75, 3.6, 3.45].map((y, idx) => (
      <mesh key={idx} position={[0, y, 0.5]}>
        <boxGeometry args={[0.58, 0.05, 0.02]} />
        <meshStandardMaterial color="#1e293b" roughness={0.5} />
      </mesh>
    ))}
    {/* Handle */}
    <RBox args={[0.08, 0.36, 0.08]} radius={0.02} position={[0.36, 2.2, 0.51]}>
      <NoiseMaterial kind="metal" color="#cbd5e1" repeat={[1, 1]} metalness={0.7} roughness={0.25} />
    </RBox>
  </group>
);

const ClassroomDoor: React.FC<{
  position: [number, number, number];
  rotationY?: number;
}> = ({position, rotationY = 0}) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    {/* Door frame */}
    <RBox args={[2.5, 4.6, 0.24]} radius={0.04} position={[0, 2.3, 0]}>
      <NoiseMaterial kind="wood" color="#475569" repeat={[1, 2]} bumpScale={0.08} />
    </RBox>
    {/* Wood door leaf */}
    <RBox args={[2.18, 4.35, 0.14]} radius={0.03} position={[0, 2.2, 0.04]}>
      <NoiseMaterial kind="wood" color="#8c5830" repeat={[1, 2]} bumpScale={0.1} />
    </RBox>
    {/* Narrow glass vision panel */}
    <mesh position={[0.45, 2.85, 0.12]}>
      <boxGeometry args={[0.42, 1.45, 0.04]} />
      <meshStandardMaterial color="#93c5fd" roughness={0.2} metalness={0.3} />
    </mesh>
    {/* Lever handle */}
    <RBox args={[0.32, 0.08, 0.12]} radius={0.02} position={[-0.78, 2.0, 0.16]}>
      <NoiseMaterial kind="metal" color="#e2e8f0" repeat={[1, 1]} metalness={0.8} roughness={0.2} />
    </RBox>
  </group>
);

const NoticeBoard: React.FC<{
  position: [number, number, number];
  rotationY?: number;
}> = ({position, rotationY = 0}) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    <RBox args={[3.2, 2.0, 0.14]} radius={0.04} position={[0, 0, 0]}>
      <NoiseMaterial kind="wood" color="#78350f" repeat={[2, 1]} bumpScale={0.08} />
    </RBox>
    <mesh position={[0, 0, 0.06]}>
      <boxGeometry args={[2.9, 1.72, 0.06]} />
      <NoiseMaterial kind="fabric" color="#b48a5a" repeat={[2, 2]} bumpScale={0.12} />
    </mesh>
    {/* Pinned flyers */}
    <mesh position={[-0.85, 0.25, 0.1]} rotation={[0, 0, 0.06]}>
      <boxGeometry args={[0.68, 0.85, 0.02]} />
      <meshStandardMaterial color="#fef08a" roughness={0.7} />
    </mesh>
    <mesh position={[0.05, -0.1, 0.1]} rotation={[0, 0, -0.05]}>
      <boxGeometry args={[0.78, 0.95, 0.02]} />
      <meshStandardMaterial color="#f8fafc" roughness={0.7} />
    </mesh>
    <mesh position={[0.92, 0.18, 0.1]} rotation={[0, 0, 0.04]}>
      <boxGeometry args={[0.64, 0.78, 0.02]} />
      <meshStandardMaterial color="#bae6fd" roughness={0.7} />
    </mesh>
  </group>
);

const HallwayBench: React.FC<{
  position: [number, number, number];
  rotationY?: number;
}> = ({position, rotationY = 0}) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    <RBox args={[0.85, 0.14, 2.6]} radius={0.04} position={[0, 0.62, 0]}>
      <NoiseMaterial kind="wood" color="#9a6338" repeat={[1, 2]} bumpScale={0.08} />
    </RBox>
    {[-1.0, 1.0].map((z, idx) => (
      <RBox key={idx} args={[0.72, 0.58, 0.14]} radius={0.03} position={[0, 0.29, z]}>
        <NoiseMaterial kind="metal" color="#334155" repeat={[1, 1]} metalness={0.6} roughness={0.4} />
      </RBox>
    ))}
  </group>
);

export interface SchoolHallwayProps {
  /** Subtle tense dimming later in the hallway */
  tense?: boolean;
}

/**
 * Detailed Roblox High School Hallway with lockers, classroom doors, noticeboards,
 * hallway benches, ceiling light panels, tiled floor, and windowed exterior depth.
 */
export const SchoolHallway: React.FC<SchoolHallwayProps> = ({tense = false}) => {
  const lightIntensity = tense ? 0.75 : 1.05;

  return (
    <group>
      <RobloxSkybox mode="day" />

      {/* Interior Ambient & Corridor Lights */}
      <ambientLight intensity={tense ? 0.45 : 0.62} color="#e2e8f0" />
      {[-18, -8, 2, 12].map((z, i) => (
        <pointLight
          key={i}
          position={[0, 6.2, z]}
          intensity={14 * lightIntensity}
          distance={22}
          color="#fffbeb"
          decay={1.4}
        />
      ))}

      {/* Main Tiled Concrete Floor (X: -5.4..5.4, Z: -26..20) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -3]} receiveShadow>
        <planeGeometry args={[10.8, 46]} />
        <NoiseMaterial kind="concrete" color="#cbd5e1" repeat={[6, 22]} bumpScale={0.08} />
      </mesh>
      {/* Decorative center floor runner stripe */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, -3]} receiveShadow>
        <planeGeometry args={[2.8, 46]} />
        <NoiseMaterial kind="concrete" color="#94a3b8" repeat={[2, 22]} bumpScale={0.06} />
      </mesh>

      {/* Ceiling */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 7.2, -3]}>
        <planeGeometry args={[11.2, 46]} />
        <NoiseMaterial kind="stucco" color="#e2e8f0" repeat={[6, 20]} bumpScale={0.06} />
      </mesh>

      {/* Ceiling Recessed Light Panels */}
      {[-20, -13, -6, 1, 8, 15].map((z, i) => (
        <group key={i} position={[0, 7.12, z]}>
          <RBox args={[3.4, 0.14, 1.5]} radius={0.03} position={[0, 0, 0]}>
            <NoiseMaterial kind="metal" color="#94a3b8" repeat={[1, 1]} />
          </RBox>
          <mesh position={[0, -0.08, 0]}>
            <boxGeometry args={[3.1, 0.04, 1.25]} />
            <meshStandardMaterial color="#ffffff" emissive="#fef9c3" emissiveIntensity={1.6} />
          </mesh>
        </group>
      ))}

      {/* Left Wall (X = -5.4) with wainscoting & lockers */}
      <mesh position={[-5.4, 3.6, -3]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[46, 7.2]} />
        <NoiseMaterial kind="stucco" color="#f1f5f9" repeat={[18, 3]} bumpScale={0.06} />
      </mesh>
      {/* Left Wall Baseboard & Lower Wainscoting */}
      <RBox args={[0.18, 1.4, 46]} radius={0.02} position={[-5.32, 0.7, -3]}>
        <NoiseMaterial kind="concrete" color="#64748b" repeat={[1, 18]} bumpScale={0.06} />
      </RBox>

      {/* Right Wall (X = +5.4) with wainscoting */}
      <mesh position={[5.4, 3.6, -3]} rotation={[0, -Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[46, 7.2]} />
        <NoiseMaterial kind="stucco" color="#f1f5f9" repeat={[18, 3]} bumpScale={0.06} />
      </mesh>
      <RBox args={[0.18, 1.4, 46]} radius={0.02} position={[5.32, 0.7, -3]}>
        <NoiseMaterial kind="concrete" color="#64748b" repeat={[1, 18]} bumpScale={0.06} />
      </RBox>

      {/* Far End Glass Double Doors looking outside to trees & skybox (Z = -26) */}
      <group position={[0, 0, -25.8]}>
        <RBox args={[10.8, 2.2, 0.4]} radius={0.04} position={[0, 6.1, 0]}>
          <NoiseMaterial kind="brick" color="#9f4337" repeat={[4, 1]} bumpScale={0.1} />
        </RBox>
        <RBox args={[3.1, 5.0, 0.4]} radius={0.04} position={[-3.85, 2.5, 0]}>
          <NoiseMaterial kind="brick" color="#9f4337" repeat={[2, 2]} bumpScale={0.1} />
        </RBox>
        <RBox args={[3.1, 5.0, 0.4]} radius={0.04} position={[3.85, 2.5, 0]}>
          <NoiseMaterial kind="brick" color="#9f4337" repeat={[2, 2]} bumpScale={0.1} />
        </RBox>
        {/* Glass doors */}
        <mesh position={[0, 2.5, 0]}>
          <boxGeometry args={[4.5, 4.9, 0.12]} />
          <meshStandardMaterial color="#bae6fd" opacity={0.45} transparent roughness={0.15} />
        </mesh>
        {/* Exterior tree visible through glass */}
        <mesh position={[-1.5, 3.2, -6.5]}>
          <sphereGeometry args={[2.2, 10, 8]} />
          <NoiseMaterial kind="foliage" color="#3b7a3e" repeat={[2, 2]} />
        </mesh>
      </group>

      {/* Left Wall Lockers (Clusters along Z) */}
      {[-15.5, -14.3, -13.1, -11.9, -4.5, -3.3, -2.1, -0.9, 5.5, 6.7, 7.9, 9.1].map((z, i) => (
        <LockerUnit
          key={`L-${i}`}
          position={[-4.9, 0, z]}
          rotationY={Math.PI / 2}
          color={i % 2 === 0 ? '#2563eb' : '#1d4ed8'}
        />
      ))}

      {/* Right Wall Lockers (Clusters along Z) */}
      {[-15.5, -14.3, -13.1, -4.5, -3.3, -2.1, -0.9, 5.5, 6.7, 7.9].map((z, i) => (
        <LockerUnit
          key={`R-${i}`}
          position={[4.9, 0, z]}
          rotationY={-Math.PI / 2}
          color={i % 2 === 0 ? '#2563eb' : '#1d4ed8'}
        />
      ))}

      {/* Classroom Doors */}
      <ClassroomDoor position={[-5.3, 0, -8.2]} rotationY={Math.PI / 2} />
      <ClassroomDoor position={[5.3, 0, -8.2]} rotationY={-Math.PI / 2} />
      <ClassroomDoor position={[5.3, 0, 2.2]} rotationY={-Math.PI / 2} />
      <ClassroomDoor position={[-5.3, 0, 12.6]} rotationY={Math.PI / 2} />

      {/* Noticeboards */}
      <NoticeBoard position={[-5.3, 3.3, 2.2]} rotationY={Math.PI / 2} />
      <NoticeBoard position={[5.3, 3.3, -10.8]} rotationY={-Math.PI / 2} />

      {/* Hallway Benches */}
      <HallwayBench position={[-4.75, 0, 2.2]} />
      <HallwayBench position={[4.75, 0, 12.0]} />

      {/* Wall Framed Posters & Clock */}
      <RBox args={[0.1, 1.8, 1.3]} radius={0.02} position={[-5.32, 3.6, -18.5]}>
        <NoiseMaterial kind="wood" color="#334155" repeat={[1, 1]} />
      </RBox>
      <mesh position={[5.28, 5.2, 2.2]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.52, 0.52, 0.12, 16]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.3} />
      </mesh>
    </group>
  );
};

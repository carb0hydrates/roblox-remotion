import React, {useMemo} from 'react';
import * as THREE from 'three';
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
  radius = 0.08,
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

function makeSchoolSignTexture(title: string, subtitle: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#1e293b';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 10;
  ctx.strokeRect(10, 10, canvas.width - 20, canvas.height - 20);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 84px "Segoe UI", Arial, sans-serif';
  ctx.fillStyle = '#f8fafc';
  ctx.fillText(title, canvas.width / 2, 102);

  ctx.font = '700 36px "Segoe UI", Arial, sans-serif';
  ctx.fillStyle = '#fbbf24';
  ctx.fillText(subtitle, canvas.width / 2, 182);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

const RoundedTree: React.FC<{
  position: [number, number, number];
  scale?: number;
}> = ({position, scale = 1}) => (
  <group position={position} scale={scale}>
    <mesh position={[0, 1.8, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[0.32, 0.48, 3.6, 10]} />
      <NoiseMaterial kind="bark" color="#6b4226" repeat={[2, 3]} bumpScale={0.14} />
    </mesh>
    <mesh position={[0, 4.4, 0]} castShadow receiveShadow>
      <sphereGeometry args={[2.0, 14, 12]} />
      <NoiseMaterial kind="foliage" color="#3b7a3e" repeat={[3, 3]} bumpScale={0.14} />
    </mesh>
    <mesh position={[-1.1, 3.9, 0.7]} castShadow receiveShadow>
      <sphereGeometry args={[1.35, 12, 10]} />
      <NoiseMaterial kind="foliage" color="#478c49" repeat={[2, 2]} bumpScale={0.12} />
    </mesh>
    <mesh position={[1.15, 4.0, -0.5]} castShadow receiveShadow>
      <sphereGeometry args={[1.4, 12, 10]} />
      <NoiseMaterial kind="foliage" color="#336b36" repeat={[2, 2]} bumpScale={0.12} />
    </mesh>
    <mesh position={[0.2, 5.5, 0.2]} castShadow receiveShadow>
      <sphereGeometry args={[1.25, 12, 10]} />
      <NoiseMaterial kind="foliage" color="#4f9951" repeat={[2, 2]} bumpScale={0.12} />
    </mesh>
  </group>
);

const ParkedCar: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  color: string;
}> = ({position, rotationY = 0, color}) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    <RBox args={[2.3, 0.85, 4.6]} radius={0.18} position={[0, 0.72, 0]}>
      <NoiseMaterial kind="metal" color={color} repeat={[2, 2]} metalness={0.35} roughness={0.35} />
    </RBox>
    <RBox args={[1.95, 0.72, 2.3]} radius={0.16} position={[0, 1.38, -0.15]}>
      <NoiseMaterial kind="metal" color={color} repeat={[2, 2]} metalness={0.35} roughness={0.35} />
    </RBox>
    {/* Windshield & rear glass */}
    <RBox args={[1.8, 0.52, 2.38]} radius={0.08} position={[0, 1.38, -0.15]}>
      <meshStandardMaterial color="#1e293b" roughness={0.15} metalness={0.5} />
    </RBox>
    {/* Wheels */}
    {[
      [-1.12, 0.36, 1.35],
      [1.12, 0.36, 1.35],
      [-1.12, 0.36, -1.35],
      [1.12, 0.36, -1.35],
    ].map((wp, i) => (
      <mesh key={i} position={wp as [number, number, number]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.36, 0.36, 0.28, 14]} />
        <NoiseMaterial kind="asphalt" color="#111827" repeat={[1, 1]} roughness={0.85} />
      </mesh>
    ))}
  </group>
);

const CampusBench: React.FC<{
  position: [number, number, number];
  rotationY?: number;
}> = ({position, rotationY = 0}) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    <RBox args={[2.4, 0.14, 0.78]} radius={0.04} position={[0, 0.56, 0]}>
      <NoiseMaterial kind="wood" color="#9a6338" repeat={[2, 1]} bumpScale={0.1} />
    </RBox>
    <RBox args={[2.4, 0.52, 0.12]} radius={0.04} position={[0, 0.96, -0.34]} rotation={[-0.12, 0, 0]}>
      <NoiseMaterial kind="wood" color="#8c5830" repeat={[2, 1]} bumpScale={0.1} />
    </RBox>
    {[-0.95, 0.95].map((x, idx) => (
      <RBox key={idx} args={[0.14, 0.54, 0.7]} radius={0.03} position={[x, 0.27, 0]}>
        <NoiseMaterial kind="metal" color="#334155" repeat={[1, 1]} metalness={0.6} roughness={0.4} />
      </RBox>
    ))}
  </group>
);

const CampusLamp: React.FC<{position: [number, number, number]}> = ({position}) => (
  <group position={position}>
    <mesh position={[0, 0.22, 0]} castShadow>
      <cylinderGeometry args={[0.24, 0.32, 0.44, 10]} />
      <NoiseMaterial kind="metal" color="#1e293b" repeat={[1, 1]} metalness={0.6} roughness={0.4} />
    </mesh>
    <mesh position={[0, 2.6, 0]} castShadow>
      <cylinderGeometry args={[0.1, 0.14, 4.6, 10]} />
      <NoiseMaterial kind="metal" color="#1e293b" repeat={[1, 3]} metalness={0.6} roughness={0.4} />
    </mesh>
    <mesh position={[0, 5.1, 0]}>
      <sphereGeometry args={[0.36, 12, 10]} />
      <meshStandardMaterial color="#fef9c3" emissive="#fde047" emissiveIntensity={1.2} roughness={0.2} />
    </mesh>
  </group>
);

const SchoolWindow: React.FC<{position: [number, number, number]}> = ({position}) => (
  <group position={position}>
    {/* Outer frame */}
    <RBox args={[2.2, 2.5, 0.22]} radius={0.04} position={[0, 0, 0]}>
      <NoiseMaterial kind="concrete" color="#e2e8f0" repeat={[1, 1]} bumpScale={0.06} />
    </RBox>
    {/* Dark glass */}
    <mesh position={[0, 0, 0.06]}>
      <boxGeometry args={[1.85, 2.15, 0.14]} />
      <meshStandardMaterial color="#1e3a5f" roughness={0.18} metalness={0.45} />
    </mesh>
    {/* Mullion crossbars */}
    <mesh position={[0, 0, 0.14]}>
      <boxGeometry args={[0.08, 2.15, 0.04]} />
      <NoiseMaterial kind="concrete" color="#f8fafc" repeat={[1, 1]} />
    </mesh>
    <mesh position={[0, 0.1, 0.14]}>
      <boxGeometry args={[1.85, 0.08, 0.04]} />
      <NoiseMaterial kind="concrete" color="#f8fafc" repeat={[1, 1]} />
    </mesh>
    {/* Stone sill */}
    <RBox args={[2.45, 0.2, 0.36]} radius={0.04} position={[0, -1.32, 0.08]}>
      <NoiseMaterial kind="concrete" color="#cbd5e1" repeat={[1, 1]} bumpScale={0.08} />
    </RBox>
  </group>
);

export interface SchoolExteriorProps {
  /** Optional subtle overcast/tense tint later in story */
  mood?: 'day' | 'sunset';
}

/**
 * Detailed Roblox High School Exterior ("OAKWOOD HIGH") with main entrance,
 * multi-pane windows, parking lot with parked cars, landscaping, trees, benches, and background buildings.
 */
export const SchoolExterior: React.FC<SchoolExteriorProps> = ({mood = 'day'}) => {
  const mainSignTex = useMemo(
    () => makeSchoolSignTexture('OAKWOOD HIGH', 'ESTABLISHED 1998'),
    [],
  );

  return (
    <group>
      <RobloxSkybox mode={mood} />

      {/* Ground base lawn */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
        <planeGeometry args={[140, 140]} />
        <NoiseMaterial kind="grass" color="#4d8a46" repeat={[28, 28]} bumpScale={0.12} />
      </mesh>

      {/* Asphalt road & parking lot in front */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 18]} receiveShadow>
        <planeGeometry args={[90, 20]} />
        <NoiseMaterial kind="asphalt" color="#334155" repeat={[18, 4]} bumpScale={0.14} />
      </mesh>

      {/* Concrete curb along parking edge */}
      <RBox args={[86, 0.24, 0.5]} radius={0.05} position={[0, 0.12, 8.1]}>
        <NoiseMaterial kind="concrete" color="#cbd5e1" repeat={[20, 1]} bumpScale={0.08} />
      </RBox>

      {/* Parking stall lines */}
      {[-18, -14.2, -10.4, 10.4, 14.2, 18].map((x, i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.035, 11.4]}>
          <planeGeometry args={[0.18, 5.2]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.7} />
        </mesh>
      ))}

      {/* Parked cars */}
      <ParkedCar position={[-16.1, 0.02, 11.4]} color="#2563eb" />
      <ParkedCar position={[-12.3, 0.02, 11.4]} color="#dc2626" />
      <ParkedCar position={[12.3, 0.02, 11.4]} color="#e2e8f0" rotationY={Math.PI} />
      <ParkedCar position={[16.1, 0.02, 11.4]} color="#475569" />

      {/* Central Concrete Sidewalk & Walkway to Entrance */}
      <RBox args={[86, 0.18, 3.6]} radius={0.04} position={[0, 0.09, 6.2]}>
        <NoiseMaterial kind="concrete" color="#d1d5db" repeat={[20, 1]} bumpScale={0.08} />
      </RBox>
      <RBox args={[7.4, 0.18, 12.5]} radius={0.04} position={[0, 0.09, -1.6]}>
        <NoiseMaterial kind="concrete" color="#e2e8f0" repeat={[2, 4]} bumpScale={0.08} />
      </RBox>

      {/* === MAIN SCHOOL BUILDING === */}
      <group position={[0, 0, -14.5]}>
        {/* Concrete foundation plinth */}
        <RBox args={[36.4, 0.7, 15.2]} radius={0.06} position={[0, 0.35, 0]}>
          <NoiseMaterial kind="concrete" color="#94a3b8" repeat={[10, 4]} bumpScale={0.1} />
        </RBox>

        {/* Main 2-story brick body */}
        <RBox args={[35.4, 10.6, 14.4]} radius={0.08} position={[0, 5.9, 0]}>
          <NoiseMaterial kind="brick" color="#9f4337" repeat={[10, 4]} bumpScale={0.14} />
        </RBox>

        {/* Horizontal stone cornice & belt course */}
        <RBox args={[36.0, 0.45, 14.8]} radius={0.05} position={[0, 6.0, 0]}>
          <NoiseMaterial kind="concrete" color="#e2e8f0" repeat={[12, 1]} bumpScale={0.08} />
        </RBox>
        <RBox args={[36.4, 0.65, 15.2]} radius={0.06} position={[0, 11.25, 0]}>
          <NoiseMaterial kind="concrete" color="#f1f5f9" repeat={[12, 1]} bumpScale={0.08} />
        </RBox>

        {/* Pitched roof */}
        <mesh position={[0, 13.6, 0]} rotation={[0, Math.PI / 4, 0]} castShadow receiveShadow>
          <coneGeometry args={[23.5, 4.4, 4]} />
          <NoiseMaterial kind="roof" color="#334155" repeat={[8, 8]} bumpScale={0.14} />
        </mesh>

        {/* Central Clocktower / Cupola */}
        <RBox args={[5.4, 3.6, 5.4]} radius={0.08} position={[0, 13.2, 2.2]}>
          <NoiseMaterial kind="stucco" color="#f1f5f9" repeat={[2, 2]} bumpScale={0.08} />
        </RBox>
        <mesh position={[0, 16.4, 2.2]} rotation={[0, Math.PI / 4, 0]} castShadow>
          <coneGeometry args={[4.2, 3.0, 4]} />
          <NoiseMaterial kind="roof" color="#1e293b" repeat={[3, 3]} bumpScale={0.12} />
        </mesh>
        {/* Clock face */}
        <mesh position={[0, 13.4, 4.95]}>
          <cylinderGeometry args={[1.15, 1.15, 0.16, 20]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.3} />
        </mesh>

        {/* Central Entrance Portico (open front with roof canopy & columns) */}
        <RBox args={[8.8, 0.95, 2.6]} radius={0.08} position={[0, 6.25, 8.2]}>
          <NoiseMaterial kind="stucco" color="#e2e8f0" repeat={[3, 1]} bumpScale={0.08} />
        </RBox>
        {/* Portico columns */}
        {[-3.4, 3.4].map((x, i) => (
          <mesh key={i} position={[x, 3.3, 9.0]} castShadow>
            <cylinderGeometry args={[0.38, 0.44, 5.8, 14]} />
            <NoiseMaterial kind="concrete" color="#f8fafc" repeat={[1, 3]} bumpScale={0.06} />
          </mesh>
        ))}

        {/* Entrance steps */}
        <RBox args={[8.4, 0.35, 2.2]} radius={0.04} position={[0, 0.18, 9.0]}>
          <NoiseMaterial kind="concrete" color="#cbd5e1" repeat={[3, 1]} bumpScale={0.08} />
        </RBox>
        <RBox args={[7.8, 0.35, 1.4]} radius={0.04} position={[0, 0.52, 8.4]}>
          <NoiseMaterial kind="concrete" color="#e2e8f0" repeat={[3, 1]} bumpScale={0.08} />
        </RBox>

        {/* Double Glass Entrance Doors (flush on front wall z=7.25) */}
        <RBox args={[4.4, 4.5, 0.32]} radius={0.04} position={[0, 2.95, 7.28]}>
          <NoiseMaterial kind="metal" color="#1e293b" repeat={[1, 2]} metalness={0.5} roughness={0.35} />
        </RBox>
        {[-1.0, 1.0].map((x, i) => (
          <mesh key={i} position={[x, 2.9, 7.42]}>
            <boxGeometry args={[1.7, 3.95, 0.16]} />
            <meshStandardMaterial color="#38bdf8" roughness={0.15} metalness={0.4} opacity={0.85} transparent />
          </mesh>
        ))}

        {/* School Sign Banner above Portico */}
        <RBox args={[8.4, 2.1, 0.32]} radius={0.05} position={[0, 8.4, 7.38]}>
          <NoiseMaterial kind="concrete" color="#1e293b" repeat={[2, 1]} />
        </RBox>
        <mesh position={[0, 8.4, 7.56]}>
          <planeGeometry args={[8.0, 1.85]} />
          <meshStandardMaterial map={mainSignTex} roughness={0.4} />
        </mesh>

        {/* Left & Right Wing Windows (2 floors) */}
        {[-13.5, -9.2, 9.2, 13.5].map((x) => (
          <React.Fragment key={x}>
            <SchoolWindow position={[x, 3.4, 7.26]} />
            <SchoolWindow position={[x, 8.6, 7.26]} />
          </React.Fragment>
        ))}
      </group>

      {/* Monument School Sign by the Front Walkway */}
      <group position={[-5.6, 0, 3.4]} rotation={[0, 0.25, 0]}>
        <RBox args={[4.2, 1.9, 0.7]} radius={0.06} position={[0, 0.95, 0]}>
          <NoiseMaterial kind="brick" color="#8c3b30" repeat={[2, 1]} bumpScale={0.12} />
        </RBox>
        <mesh position={[0, 1.05, 0.37]}>
          <planeGeometry args={[3.7, 1.0]} />
          <meshStandardMaterial map={mainSignTex} roughness={0.4} />
        </mesh>
      </group>

      {/* Shrubs along building front */}
      {[-12.5, -7.8, 7.8, 12.5].map((x, i) => (
        <mesh key={i} position={[x, 0.65, -5.8]} castShadow receiveShadow>
          <sphereGeometry args={[1.05, 10, 8]} />
          <NoiseMaterial kind="foliage" color="#3b7a3e" repeat={[2, 2]} bumpScale={0.14} />
        </mesh>
      ))}

      {/* Benches & Lamp Posts along front walkway */}
      <CampusBench position={[-5.2, 0.16, 0.5]} rotationY={Math.PI / 2} />
      <CampusBench position={[5.2, 0.16, 0.5]} rotationY={-Math.PI / 2} />
      <CampusLamp position={[-6.5, 0.16, 4.2]} />
      <CampusLamp position={[6.5, 0.16, 4.2]} />
      <CampusLamp position={[-14.5, 0.16, 4.8]} />
      <CampusLamp position={[14.5, 0.16, 4.8]} />

      {/* Campus Trees */}
      <RoundedTree position={[-19, 0, -2]} scale={1.15} />
      <RoundedTree position={[19, 0, -3]} scale={1.1} />
      <RoundedTree position={[-24, 0, -14]} scale={1.25} />
      <RoundedTree position={[24, 0, -15]} scale={1.2} />
      <RoundedTree position={[-12, 0, -28]} scale={1.3} />
      <RoundedTree position={[14, 0, -29]} scale={1.25} />

      {/* Background neighboring buildings for depth */}
      <RBox args={[14, 12, 12]} radius={0.1} position={[-34, 6, -24]}>
        <NoiseMaterial kind="stucco" color="#cbd5e1" repeat={[4, 3]} bumpScale={0.1} />
      </RBox>
      <RBox args={[16, 10, 12]} radius={0.1} position={[35, 5, -22]}>
        <NoiseMaterial kind="brick" color="#7f5539" repeat={[4, 3]} bumpScale={0.12} />
      </RBox>
    </group>
  );
};

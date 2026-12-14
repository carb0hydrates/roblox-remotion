import React, {useMemo} from 'react';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {RobloxSkybox} from '../components/RobloxSkybox';
import {NoiseMaterial} from '../materials/robloxMaterials';

const RoundedMesh: React.FC<{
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
  castShadow = false,
  receiveShadow = false,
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

function makeForSaleTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#f1ece1';
  ctx.fillRect(0, 0, 512, 320);

  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 18;
  ctx.strokeRect(12, 12, 488, 296);

  ctx.fillStyle = '#991b1b';
  ctx.fillRect(28, 28, 456, 118);

  ctx.fillStyle = '#fef2f2';
  ctx.font = '900 84px "Segoe UI", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('SOLD', 256, 88);

  ctx.fillStyle = '#1e293b';
  ctx.font = '800 44px "Segoe UI", Arial, sans-serif';
  ctx.fillText('ESTATE LOT #13', 256, 200);

  ctx.fillStyle = '#475569';
  ctx.font = '700 32px "Segoe UI", Arial, sans-serif';
  ctx.fillText('AS-IS / FINAL SALE', 256, 260);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

const LushTree: React.FC<{
  position: [number, number, number];
  scale?: number;
  foliageColor?: string;
}> = ({position, scale = 1, foliageColor = '#28452a'}) => (
  <group position={position} scale={scale}>
    {/* Trunk */}
    <mesh position={[0, 2.2, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[0.38, 0.54, 4.4, 10]} />
      <NoiseMaterial kind="bark" color="#4a3728" repeat={[2, 4]} bumpScale={0.14} />
    </mesh>
    {/* Multi-cluster rounded canopy */}
    <mesh position={[0, 5.2, 0]} castShadow receiveShadow>
      <dodecahedronGeometry args={[2.1, 1]} />
      <NoiseMaterial kind="foliage" color={foliageColor} repeat={[3, 3]} bumpScale={0.12} />
    </mesh>
    <mesh position={[-1.2, 4.4, 0.6]} castShadow receiveShadow>
      <dodecahedronGeometry args={[1.45, 1]} />
      <NoiseMaterial kind="foliage" color={foliageColor} repeat={[2, 2]} bumpScale={0.12} />
    </mesh>
    <mesh position={[1.1, 4.6, -0.5]} castShadow receiveShadow>
      <dodecahedronGeometry args={[1.55, 1]} />
      <NoiseMaterial kind="foliage" color={foliageColor} repeat={[2, 2]} bumpScale={0.12} />
    </mesh>
    <mesh position={[0.2, 6.4, 0.2]} castShadow receiveShadow>
      <dodecahedronGeometry args={[1.35, 1]} />
      <NoiseMaterial kind="foliage" color={foliageColor} repeat={[2, 2]} bumpScale={0.12} />
    </mesh>
  </group>
);

const StreetLamp: React.FC<{position: [number, number, number]}> = ({position}) => (
  <group position={position}>
    <mesh position={[0, 0.25, 0]} castShadow>
      <cylinderGeometry args={[0.24, 0.3, 0.5, 10]} />
      <NoiseMaterial kind="metal" color="#1e293b" metalness={0.6} roughness={0.4} />
    </mesh>
    <mesh position={[0, 2.9, 0]} castShadow>
      <cylinderGeometry args={[0.1, 0.14, 5.0, 10]} />
      <NoiseMaterial kind="metal" color="#1e293b" metalness={0.6} roughness={0.4} />
    </mesh>
    <RoundedMesh args={[0.62, 0.72, 0.62]} radius={0.08} position={[0, 5.65, 0]}>
      <meshStandardMaterial
        color="#fef3c7"
        emissive="#fbbf24"
        emissiveIntensity={1.6}
        roughness={0.25}
      />
    </RoundedMesh>
    <mesh position={[0, 6.18, 0]}>
      <coneGeometry args={[0.58, 0.42, 4]} />
      <NoiseMaterial kind="metal" color="#0f172a" metalness={0.6} roughness={0.4} />
    </mesh>
    <pointLight position={[0, 5.4, 0]} color="#ffcf75" intensity={12} distance={18} decay={1.6} />
  </group>
);

const SuburbanCar: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  color: string;
}> = ({position, rotationY = 0, color}) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    <RoundedMesh args={[2.1, 0.72, 4.4]} radius={0.18} position={[0, 0.68, 0]} castShadow receiveShadow>
      <NoiseMaterial kind="metal" color={color} metalness={0.35} roughness={0.35} />
    </RoundedMesh>
    <RoundedMesh args={[1.82, 0.68, 2.2]} radius={0.16} position={[0, 1.32, -0.15]} castShadow>
      <NoiseMaterial kind="metal" color={color} metalness={0.35} roughness={0.35} />
    </RoundedMesh>
    <RoundedMesh args={[1.66, 0.48, 2.26]} radius={0.08} position={[0, 1.32, -0.15]}>
      <meshStandardMaterial color="#1e293b" roughness={0.15} metalness={0.5} />
    </RoundedMesh>
    {[
      [-1.05, 0.36, 1.35],
      [1.05, 0.36, 1.35],
      [-1.05, 0.36, -1.35],
      [1.05, 0.36, -1.35],
    ].map(([wx, wy, wz], idx) => (
      <mesh key={idx} position={[wx, wy, wz]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.36, 0.36, 0.28, 14]} />
        <NoiseMaterial kind="asphalt" color="#111827" roughness={0.85} />
      </mesh>
    ))}
  </group>
);

const SuburbanHouse: React.FC<{
  position: [number, number, number];
  rotationY: number;
  wallColor: string;
  roofColor: string;
  litWindows?: boolean;
}> = ({position, rotationY, wallColor, roofColor, litWindows = true}) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    {/* Foundation */}
    <RoundedMesh args={[8.4, 0.5, 7.4]} radius={0.06} position={[0, 0.25, 0]} receiveShadow>
      <NoiseMaterial kind="concrete" color="#64748b" repeat={[4, 2]} />
    </RoundedMesh>
    {/* Body */}
    <RoundedMesh args={[8.0, 4.4, 7.0]} radius={0.1} position={[0, 2.7, 0]} castShadow receiveShadow>
      <NoiseMaterial kind="stucco" color={wallColor} repeat={[4, 3]} bumpScale={0.08} />
    </RoundedMesh>
    {/* Pitched Roof */}
    <group position={[0, 4.9, 0]}>
      <mesh position={[-2.1, 1.15, 0]} rotation={[0, 0, 0.54]} castShadow receiveShadow>
        <boxGeometry args={[4.9, 0.32, 7.6]} />
        <NoiseMaterial kind="roof" color={roofColor} repeat={[4, 4]} bumpScale={0.12} />
      </mesh>
      <mesh position={[2.1, 1.15, 0]} rotation={[0, 0, -0.54]} castShadow receiveShadow>
        <boxGeometry args={[4.9, 0.32, 7.6]} />
        <NoiseMaterial kind="roof" color={roofColor} repeat={[4, 4]} bumpScale={0.12} />
      </mesh>
      <mesh position={[0, 1.05, 0]} rotation={[0, Math.PI / 4, 0]}>
        <cylinderGeometry args={[0, 4.2, 2.1, 4]} />
        <NoiseMaterial kind="stucco" color={wallColor} repeat={[2, 2]} />
      </mesh>
    </group>
    {/* Front Porch */}
    <RoundedMesh args={[3.4, 0.35, 1.6]} radius={0.06} position={[0, 0.55, 4.1]} receiveShadow>
      <NoiseMaterial kind="wood" color="#785a40" repeat={[3, 2]} />
    </RoundedMesh>
    {/* Door */}
    <RoundedMesh args={[1.4, 2.8, 0.2]} radius={0.04} position={[0, 1.9, 3.52]}>
      <NoiseMaterial kind="wood" color="#4a3222" repeat={[1, 2]} />
    </RoundedMesh>
    {/* Front Windows */}
    {[-2.3, 2.3].map((wx, idx) => (
      <group key={idx} position={[wx, 2.6, 3.52]}>
        <RoundedMesh args={[1.5, 1.4, 0.16]} radius={0.04}>
          <NoiseMaterial kind="wood" color="#e2e8f0" />
        </RoundedMesh>
        <mesh position={[0, 0, 0.04]}>
          <boxGeometry args={[1.22, 1.12, 0.1]} />
          <meshStandardMaterial
            color={litWindows ? '#fde68a' : '#1e293b'}
            emissive={litWindows ? '#f59e0b' : '#000000'}
            emissiveIntensity={litWindows ? 0.65 : 0}
            roughness={0.2}
          />
        </mesh>
      </group>
    ))}
  </group>
);

const MansionWindow: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  width?: number;
  height?: number;
  lit?: boolean;
  dim?: boolean;
}> = ({position, rotationY = 0, width = 1.55, height = 2.5, lit = false, dim = false}) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    {/* Outer stone/wood frame */}
    <RoundedMesh args={[width + 0.36, height + 0.36, 0.22]} radius={0.05} castShadow>
      <NoiseMaterial kind="concrete" color="#475569" repeat={[1, 2]} />
    </RoundedMesh>
    {/* Sill */}
    <RoundedMesh args={[width + 0.56, 0.22, 0.4]} radius={0.04} position={[0, -height / 2 - 0.18, 0.1]}>
      <NoiseMaterial kind="concrete" color="#64748b" />
    </RoundedMesh>
    {/* Shutters */}
    <RoundedMesh args={[0.42, height + 0.1, 0.14]} radius={0.03} position={[-width / 2 - 0.42, 0, 0.06]}>
      <NoiseMaterial kind="wood" color="#1e293b" />
    </RoundedMesh>
    <RoundedMesh args={[0.42, height + 0.1, 0.14]} radius={0.03} position={[width / 2 + 0.42, 0, 0.06]}>
      <NoiseMaterial kind="wood" color="#1e293b" />
    </RoundedMesh>
    {/* Glass Pane */}
    <mesh position={[0, 0, 0.07]}>
      <boxGeometry args={[width, height, 0.1]} />
      <meshStandardMaterial
        color={lit ? '#fcd34d' : '#111827'}
        emissive={lit ? '#d97706' : '#0b1324'}
        emissiveIntensity={lit ? (dim ? 0.45 : 0.85) : 0.15}
        roughness={0.18}
        metalness={0.25}
      />
    </mesh>
    {/* Mullion crossbars */}
    <mesh position={[0, 0, 0.13]}>
      <boxGeometry args={[0.08, height, 0.05]} />
      <NoiseMaterial kind="wood" color="#334155" />
    </mesh>
    <mesh position={[0, 0.15, 0.13]}>
      <boxGeometry args={[width, 0.08, 0.05]} />
      <NoiseMaterial kind="wood" color="#334155" />
    </mesh>
  </group>
);

export interface MansionNeighborhoodProps {
  /** Whether the wrought-iron gate is swung open */
  gateOpen?: boolean;
  /** Whether the mansion porch light and select windows are softly lit */
  mansionLightsOn?: boolean;
}

/**
 * Reusable 3D Suburban Roblox Neighborhood + Abandoned Mansion Exterior.
 * Designed for environment-first 9:16 storytelling with cool night atmosphere
 * contrasted against warm interior window & porch light pools.
 */
export const MansionNeighborhood: React.FC<MansionNeighborhoodProps> = ({
  gateOpen = true,
  mansionLightsOn = true,
}) => {
  const soldTex = useMemo(() => makeForSaleTexture(), []);

  return (
    <group>
      <RobloxSkybox mode="night" driftSpeed={0.008} />

      {/* Ground Base Lawn */}
      <mesh position={[0, -0.05, -10]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[150, 150]} />
        <NoiseMaterial kind="grass" color="#263d29" repeat={[38, 38]} bumpScale={0.12} />
      </mesh>

      {/* Main Suburban Asphalt Street */}
      <mesh position={[0, 0.02, 12]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[8.4, 44]} />
        <NoiseMaterial kind="asphalt" color="#1f242d" repeat={[3, 16]} bumpScale={0.1} />
      </mesh>
      {/* Cul-de-sac Turnaround */}
      <mesh position={[0, 0.025, -10]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[8.2, 32]} />
        <NoiseMaterial kind="asphalt" color="#1f242d" repeat={[5, 5]} bumpScale={0.1} />
      </mesh>

      {/* Road Center Dashes */}
      {[-2, 4, 10, 16, 22, 28].map((zPos) => (
        <mesh key={zPos} position={[0, 0.035, zPos]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.22, 2.4]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.6} />
        </mesh>
      ))}

      {/* Sidewalks & Concrete Curbs */}
      {[-5.2, 5.2].map((xSide) => (
        <group key={xSide}>
          <RoundedMesh args={[2.0, 0.16, 44]} radius={0.03} position={[xSide, 0.08, 12]} receiveShadow>
            <NoiseMaterial kind="concrete" color="#7c8594" repeat={[2, 24]} bumpScale={0.08} />
          </RoundedMesh>
        </group>
      ))}

      {/* Street Lamps along the avenue */}
      <StreetLamp position={[-5.4, 0, 18]} />
      <StreetLamp position={[5.4, 0, 12]} />
      <StreetLamp position={[-5.4, 0, 4]} />
      <StreetLamp position={[5.4, 0, -4]} />

      {/* Suburban Neighboring Houses */}
      <SuburbanHouse position={[-14.5, 0, 18]} rotationY={Math.PI / 2} wallColor="#d6cfc2" roofColor="#475569" litWindows />
      <SuburbanHouse position={[14.5, 0, 16]} rotationY={-Math.PI / 2} wallColor="#c7d2fe" roofColor="#334155" litWindows />
      <SuburbanHouse position={[-14.5, 0, 3]} rotationY={Math.PI / 2} wallColor="#e2d5c1" roofColor="#57433a" litWindows={false} />
      <SuburbanHouse position={[14.5, 0, 1]} rotationY={-Math.PI / 2} wallColor="#cbd5e1" roofColor="#3f3f46" litWindows />

      {/* Parked Cars along street / driveways */}
      <SuburbanCar position={[-3.1, 0, 14]} rotationY={0} color="#3b82f6" />
      <SuburbanCar position={[9.2, 0, 8.5]} rotationY={Math.PI / 2} color="#ef4444" />

      {/* Neighborhood Trees */}
      <LushTree position={[-8.8, 0, 11]} scale={0.95} foliageColor="#2a472e" />
      <LushTree position={[8.6, 0, 10]} scale={1.0} foliageColor="#26422b" />
      <LushTree position={[-9.2, 0, -4]} scale={1.05} foliageColor="#233b27" />
      <LushTree position={[9.2, 0, -5]} scale={0.9} foliageColor="#254029" />

      {/* ==================== MANSION GROUNDS & BOUNDARY ==================== */}
      {/* Slightly elevated mansion lot */}
      <RoundedMesh args={[38, 0.2, 28]} radius={0.06} position={[0, 0.08, -31]} receiveShadow>
        <NoiseMaterial kind="grass" color="#1f3322" repeat={[14, 12]} bumpScale={0.14} />
      </RoundedMesh>

      {/* Cobblestone Front Pathway from Gate to Porch */}
      <RoundedMesh args={[3.4, 0.14, 9.2]} radius={0.04} position={[0, 0.16, -20.5]} receiveShadow>
        <NoiseMaterial kind="concrete" color="#6b7280" repeat={[2, 6]} bumpScale={0.12} />
      </RoundedMesh>

      {/* Curved Driveway on right side */}
      <RoundedMesh args={[4.4, 0.12, 11.5]} radius={0.05} position={[8.8, 0.15, -21.5]} receiveShadow>
        <NoiseMaterial kind="asphalt" color="#2d333d" repeat={[2, 6]} bumpScale={0.1} />
      </RoundedMesh>

      {/* Boundary Stone & Wrought-Iron Fence (z = -17.2) */}
      {[-17, -12.5, -8, -3.2, 3.2, 8, 12.5, 17].map((px) => (
        <group key={px} position={[px, 0, -17.2]}>
          <RoundedMesh args={[0.75, 2.4, 0.75]} radius={0.05} position={[0, 1.2, 0]} castShadow>
            <NoiseMaterial kind="brick" color="#525866" repeat={[1, 3]} bumpScale={0.1} />
          </RoundedMesh>
          <RoundedMesh args={[0.92, 0.24, 0.92]} radius={0.04} position={[0, 2.5, 0]}>
            <NoiseMaterial kind="concrete" color="#71717a" />
          </RoundedMesh>
        </group>
      ))}
      {/* Fence rails between pillars */}
      {[-14.75, -10.25, -5.6, 5.6, 10.25, 14.75].map((fx) => (
        <group key={fx} position={[fx, 0, -17.2]}>
          <RoundedMesh args={[4.0, 0.45, 0.4]} radius={0.04} position={[0, 0.3, 0]}>
            <NoiseMaterial kind="concrete" color="#4b5563" />
          </RoundedMesh>
          <mesh position={[0, 1.85, 0]}>
            <boxGeometry args={[4.0, 0.08, 0.08]} />
            <NoiseMaterial kind="metal" color="#111827" metalness={0.7} roughness={0.35} />
          </mesh>
          <mesh position={[0, 0.75, 0]}>
            <boxGeometry args={[4.0, 0.08, 0.08]} />
            <NoiseMaterial kind="metal" color="#111827" metalness={0.7} roughness={0.35} />
          </mesh>
          {[-1.5, -0.9, -0.3, 0.3, 0.9, 1.5].map((bx) => (
            <mesh key={bx} position={[bx, 1.3, 0]} castShadow>
              <cylinderGeometry args={[0.045, 0.045, 1.45, 6]} />
              <NoiseMaterial kind="metal" color="#111827" metalness={0.7} roughness={0.35} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Iron Gate Wings */}
      <group position={[-3.0, 0, -17.2]} rotation={[0, gateOpen ? -1.05 : 0, 0]}>
        <mesh position={[1.45, 0.45, 0]}>
          <boxGeometry args={[2.8, 0.14, 0.1]} />
          <NoiseMaterial kind="metal" color="#0f172a" metalness={0.75} roughness={0.35} />
        </mesh>
        <mesh position={[1.45, 2.45, 0]}>
          <boxGeometry args={[2.9, 0.14, 0.12]} />
          <NoiseMaterial kind="metal" color="#1e293b" metalness={0.7} />
        </mesh>
        {[0.3, 0.85, 1.4, 1.95, 2.5].map((gx) => (
          <mesh key={gx} position={[gx, 1.45, 0]} castShadow>
            <cylinderGeometry args={[0.05, 0.05, 2.0, 6]} />
            <NoiseMaterial kind="metal" color="#0f172a" metalness={0.75} roughness={0.35} />
          </mesh>
        ))}
      </group>
      <group position={[3.0, 0, -17.2]} rotation={[0, gateOpen ? 1.15 : 0, 0]}>
        <mesh position={[-1.45, 0.45, 0]}>
          <boxGeometry args={[2.8, 0.14, 0.1]} />
          <NoiseMaterial kind="metal" color="#0f172a" metalness={0.75} roughness={0.35} />
        </mesh>
        <mesh position={[-1.45, 2.45, 0]}>
          <boxGeometry args={[2.9, 0.14, 0.12]} />
          <NoiseMaterial kind="metal" color="#1e293b" metalness={0.7} />
        </mesh>
        {[-0.3, -0.85, -1.4, -1.95, -2.5].map((gx) => (
          <mesh key={gx} position={[gx, 1.45, 0]} castShadow>
            <cylinderGeometry args={[0.05, 0.05, 2.0, 6]} />
            <NoiseMaterial kind="metal" color="#0f172a" metalness={0.75} roughness={0.35} />
          </mesh>
        ))}
      </group>

      {/* Gate Post Lamps */}
      {[-3.2, 3.2].map((gx) => (
        <group key={gx} position={[gx, 2.7, -17.2]}>
          <RoundedMesh args={[0.42, 0.52, 0.42]} radius={0.06}>
            <meshStandardMaterial
              color="#fef3c7"
              emissive="#f59e0b"
              emissiveIntensity={mansionLightsOn ? 1.5 : 0.1}
            />
          </RoundedMesh>
          {mansionLightsOn && (
            <pointLight position={[0, 0.2, 0]} color="#fbbf24" intensity={6} distance={10} decay={1.8} />
          )}
        </group>
      ))}

      {/* Physical "SOLD" Estate Sign in Front Yard */}
      <group position={[-4.6, 0, -19.4]} rotation={[0, 0.35, 0]}>
        <mesh position={[0, 1.25, 0]} castShadow>
          <boxGeometry args={[0.16, 2.5, 0.16]} />
          <NoiseMaterial kind="wood" color="#3f2e21" />
        </mesh>
        <mesh position={[0, 2.1, 0.08]} castShadow>
          <boxGeometry args={[1.6, 1.0, 0.1]} />
          <meshStandardMaterial map={soldTex} roughness={0.65} />
        </mesh>
      </group>

      {/* Overgrown Mansion Garden Bushes & Tall Gnarled Trees */}
      <LushTree position={[-12.2, 0, -22.5]} scale={1.35} foliageColor="#1c3320" />
      <LushTree position={[13.2, 0, -23.0]} scale={1.28} foliageColor="#1e3622" />
      <LushTree position={[-15.5, 0, -34.0]} scale={1.5} foliageColor="#192e1d" />
      <LushTree position={[15.8, 0, -35.0]} scale={1.45} foliageColor="#192e1d" />

      {[
        [-4.2, 0.55, -23.4, 1.1],
        [4.2, 0.55, -23.4, 1.0],
        [-7.5, 0.65, -22.2, 1.3],
        [6.0, 0.6, -21.8, 1.15],
        [-10.5, 0.7, -25.0, 1.4],
      ].map(([bx, by, bz, bs], idx) => (
        <mesh key={idx} position={[bx, by, bz]} scale={bs} castShadow receiveShadow>
          <dodecahedronGeometry args={[0.85, 1]} />
          <NoiseMaterial kind="foliage" color="#1e3a23" repeat={[2, 2]} bumpScale={0.14} />
        </mesh>
      ))}

      {/* ==================== THE ABANDONED MANSION ==================== */}
      <group position={[0, 0.18, -31.5]}>
        {/* Raised Stone Foundation */}
        <RoundedMesh args={[25.6, 0.85, 13.0]} radius={0.08} position={[0, 0.42, 0]} receiveShadow>
          <NoiseMaterial kind="brick" color="#4b5260" repeat={[10, 2]} bumpScale={0.12} />
        </RoundedMesh>

        {/* Main Central 2-Story Block */}
        <RoundedMesh args={[12.4, 9.6, 12.2]} radius={0.12} position={[0, 5.65, 0]} castShadow receiveShadow>
          <NoiseMaterial kind="stucco" color="#a8a49c" repeat={[6, 5]} bumpScale={0.1} />
        </RoundedMesh>

        {/* Corner Quoins / Pilasters */}
        {[-6.05, 6.05].map((qx) => (
          <RoundedMesh key={qx} args={[0.55, 9.8, 0.55]} radius={0.05} position={[qx, 5.65, 6.0]} castShadow>
            <NoiseMaterial kind="concrete" color="#6b7280" repeat={[1, 6]} />
          </RoundedMesh>
        ))}

        {/* Horizontal Cornice Band */}
        <RoundedMesh args={[13.0, 0.38, 12.7]} radius={0.05} position={[0, 10.45, 0]} castShadow>
          <NoiseMaterial kind="concrete" color="#64748b" repeat={[6, 1]} />
        </RoundedMesh>

        {/* Main Pitched Gabled Roof */}
        <group position={[0, 10.65, 0]}>
          <mesh position={[-3.3, 2.0, 0]} rotation={[0, 0, 0.55]} castShadow receiveShadow>
            <boxGeometry args={[7.8, 0.38, 13.4]} />
            <NoiseMaterial kind="roof" color="#262b34" repeat={[6, 6]} bumpScale={0.14} />
          </mesh>
          <mesh position={[3.3, 2.0, 0]} rotation={[0, 0, -0.55]} castShadow receiveShadow>
            <boxGeometry args={[7.8, 0.38, 13.4]} />
            <NoiseMaterial kind="roof" color="#262b34" repeat={[6, 6]} bumpScale={0.14} />
          </mesh>
          {/* Gable triangle fill */}
          <mesh position={[0, 1.85, 0]} rotation={[0, Math.PI / 4, 0]}>
            <cylinderGeometry args={[0, 7.2, 3.7, 4]} />
            <NoiseMaterial kind="stucco" color="#9a968e" repeat={[4, 3]} />
          </mesh>
          {/* Roof Dormer Windows */}
          {[-2.8, 2.8].map((dx) => (
            <group key={dx} position={[dx, 1.6, 4.4]}>
              <RoundedMesh args={[1.6, 1.6, 2.0]} radius={0.05}>
                <NoiseMaterial kind="stucco" color="#9ca3af" />
              </RoundedMesh>
              <mesh position={[0, 0, 1.02]}>
                <boxGeometry args={[1.05, 1.1, 0.08]} />
                <meshStandardMaterial color="#0f172a" roughness={0.2} />
              </mesh>
            </group>
          ))}
        </group>

        {/* Tall Brick Chimney */}
        <RoundedMesh args={[1.5, 5.5, 1.5]} radius={0.06} position={[-4.5, 13.2, -3.5]} castShadow>
          <NoiseMaterial kind="brick" color="#5c3a31" repeat={[2, 5]} bumpScale={0.12} />
        </RoundedMesh>

        {/* Left & Right Mansion Wings */}
        {[-9.5, 9.5].map((wx) => (
          <group key={wx} position={[wx, 0, -0.4]}>
            <RoundedMesh args={[6.8, 7.6, 10.6]} radius={0.1} position={[0, 4.65, 0]} castShadow receiveShadow>
              <NoiseMaterial kind="stucco" color="#9e9b93" repeat={[4, 4]} bumpScale={0.1} />
            </RoundedMesh>
            <RoundedMesh args={[7.3, 0.32, 11.1]} radius={0.04} position={[0, 8.45, 0]}>
              <NoiseMaterial kind="concrete" color="#64748b" />
            </RoundedMesh>
            {/* Wing Pitched Roof */}
            <group position={[0, 8.6, 0]}>
              <mesh position={[0, 1.4, -2.8]} rotation={[-0.48, 0, 0]} castShadow>
                <boxGeometry args={[7.4, 0.34, 6.4]} />
                <NoiseMaterial kind="roof" color="#262b34" repeat={[4, 4]} bumpScale={0.14} />
              </mesh>
              <mesh position={[0, 1.4, 2.8]} rotation={[0.48, 0, 0]} castShadow>
                <boxGeometry args={[7.4, 0.34, 6.4]} />
                <NoiseMaterial kind="roof" color="#262b34" repeat={[4, 4]} bumpScale={0.14} />
              </mesh>
            </group>
            {/* Wing Windows (Ground & Second Floor) */}
            <MansionWindow position={[0, 2.8, 5.36]} lit={wx > 0 && mansionLightsOn} dim />
            <MansionWindow position={[0, 6.3, 5.36]} lit={wx < 0 && mansionLightsOn} dim />
          </group>
        ))}

        {/* Grand Front Porch & Columns */}
        <group position={[0, 0, 7.4]}>
          {/* Porch Deck */}
          <RoundedMesh args={[9.2, 0.85, 3.2]} radius={0.06} position={[0, 0.42, 0]} receiveShadow>
            <NoiseMaterial kind="concrete" color="#64748b" repeat={[5, 2]} />
          </RoundedMesh>
          {/* Front Steps */}
          <RoundedMesh args={[4.4, 0.32, 1.1]} radius={0.04} position={[0, 0.16, 1.9]} receiveShadow>
            <NoiseMaterial kind="concrete" color="#71717a" />
          </RoundedMesh>
          <RoundedMesh args={[4.4, 0.32, 0.6]} radius={0.04} position={[0, 0.48, 1.65]} receiveShadow>
            <NoiseMaterial kind="concrete" color="#71717a" />
          </RoundedMesh>

          {/* 4 Classical Porch Columns */}
          {[-3.9, -1.9, 1.9, 3.9].map((cx) => (
            <mesh key={cx} position={[cx, 3.15, 1.15]} castShadow>
              <cylinderGeometry args={[0.24, 0.28, 4.6, 12]} />
              <NoiseMaterial kind="concrete" color="#cbd5e1" repeat={[1, 4]} />
            </mesh>
          ))}

          {/* Porch Roof & Pediment */}
          <RoundedMesh args={[9.6, 0.45, 3.6]} radius={0.06} position={[0, 5.55, 0]} castShadow>
            <NoiseMaterial kind="concrete" color="#94a3b8" repeat={[4, 2]} />
          </RoundedMesh>
          <mesh position={[0, 6.25, 0.2]} rotation={[0, Math.PI / 4, 0]} castShadow>
            <cylinderGeometry args={[0, 5.2, 1.25, 4]} />
            <NoiseMaterial kind="roof" color="#262b34" repeat={[3, 3]} />
          </mesh>

          {/* Warm Hanging Porch Lantern */}
          <mesh position={[0, 5.05, 0.6]}>
            <cylinderGeometry args={[0.04, 0.04, 0.55, 6]} />
            <NoiseMaterial kind="metal" color="#111827" />
          </mesh>
          <RoundedMesh args={[0.48, 0.62, 0.48]} radius={0.06} position={[0, 4.6, 0.6]}>
            <meshStandardMaterial
              color="#fef3c7"
              emissive="#f59e0b"
              emissiveIntensity={mansionLightsOn ? 2.1 : 0.05}
            />
          </RoundedMesh>
          {mansionLightsOn && (
            <pointLight position={[0, 4.3, 1.0]} color="#ffb84d" intensity={16} distance={16} decay={1.6} />
          )}
        </group>

        {/* Grand Double Front Doors */}
        <group position={[0, 2.55, 6.12]}>
          <RoundedMesh args={[3.1, 3.8, 0.24]} radius={0.05}>
            <NoiseMaterial kind="wood" color="#2d1e15" repeat={[2, 3]} />
          </RoundedMesh>
          <RoundedMesh args={[1.25, 3.4, 0.12]} radius={0.04} position={[-0.68, -0.05, 0.1]}>
            <NoiseMaterial kind="wood" color="#3f281c" repeat={[1, 2]} />
          </RoundedMesh>
          <RoundedMesh args={[1.25, 3.4, 0.12]} radius={0.04} position={[0.68, -0.05, 0.1]}>
            <NoiseMaterial kind="wood" color="#3f281c" repeat={[1, 2]} />
          </RoundedMesh>
          {/* Brass Handles */}
          <mesh position={[-0.18, -0.1, 0.2]}>
            <sphereGeometry args={[0.09, 10, 10]} />
            <NoiseMaterial kind="metal" color="#d97706" metalness={0.85} roughness={0.25} />
          </mesh>
          <mesh position={[0.18, -0.1, 0.2]}>
            <sphereGeometry args={[0.09, 10, 10]} />
            <NoiseMaterial kind="metal" color="#d97706" metalness={0.85} roughness={0.25} />
          </mesh>
        </group>

        {/* Central Block Windows */}
        <MansionWindow position={[-3.8, 3.0, 6.12]} lit={false} />
        <MansionWindow position={[3.8, 3.0, 6.12]} lit={false} />
        <MansionWindow position={[-3.8, 7.6, 6.12]} lit={mansionLightsOn} dim />
        <MansionWindow position={[0, 7.8, 6.12]} width={2.1} height={2.8} lit={false} />
        <MansionWindow position={[3.8, 7.6, 6.12]} lit={false} />
      </group>
    </group>
  );
};

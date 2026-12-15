import React, {useMemo} from 'react';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {FAST_PROP_SEGMENTS} from '../config/renderMode';
import {useCurrentFrame} from 'remotion';
import {RobloxSkybox, type SkyMode} from '../components/RobloxSkybox';
import {NoiseMaterial} from '../materials/robloxMaterials';

export type TownMood = 'day' | 'night' | 'warning' | 'alert' | 'golden';

function makeBillboardTexture(
  title: string,
  subtitle: string,
  alertMode: boolean,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 384;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = alertMode ? '#7f1111' : '#10182b';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = alertMode ? '#ff3b3b' : '#ffd43b';
  ctx.lineWidth = 18;
  ctx.strokeRect(14, 14, canvas.width - 28, canvas.height - 28);

  ctx.beginPath();
  ctx.arc(145, 192, 84, 0, Math.PI * 2);
  ctx.fillStyle = alertMode ? '#ff5252' : '#ffd43b';
  ctx.fill();
  ctx.lineWidth = 10;
  ctx.strokeStyle = '#111111';
  ctx.stroke();

  ctx.fillStyle = '#111111';
  ctx.beginPath();
  ctx.arc(118, 170, 12, 0, Math.PI * 2);
  ctx.arc(172, 170, 12, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  if (alertMode) {
    ctx.arc(145, 240, 36, Math.PI * 1.15, Math.PI * 1.85);
  } else {
    ctx.arc(145, 196, 44, Math.PI * 0.12, Math.PI * 0.88);
  }
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = alertMode ? '#ffdf6b' : '#ffd43b';
  ctx.font = '900 72px "Segoe UI", Arial, sans-serif';
  ctx.fillText(title, 260, 155);

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 60px "Segoe UI", Arial, sans-serif';
  ctx.fillText(subtitle, 260, 245);

  ctx.fillStyle = alertMode ? '#ff8a8a' : '#74c0fc';
  ctx.font = '700 34px "Segoe UI", Arial, sans-serif';
  ctx.fillText(
    alertMode ? 'VIOLATION DETECTED — ARREST IMMEDIATELY' : 'ENFORCED BY THE SMILE POLICE',
    260,
    315,
  );

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function makeClockTexture(clockText?: string, isNight = false): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = isNight ? '#fef3c7' : '#fff9e6';
  ctx.beginPath();
  ctx.arc(128, 128, 120, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 12;
  ctx.strokeStyle = '#2b2d42';
  ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(128 + Math.cos(a) * 90, 128 + Math.sin(a) * 90);
    ctx.lineTo(128 + Math.cos(a) * 106, 128 + Math.sin(a) * 106);
    ctx.lineWidth = 6;
    ctx.stroke();
  }
  ctx.lineCap = 'round';
  ctx.lineWidth = 10;
  ctx.strokeStyle = '#1e293b';
  ctx.beginPath();
  ctx.moveTo(128, 128);
  ctx.lineTo(180, 146);
  ctx.stroke();
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(128, 128);
  ctx.lineTo(110, 194);
  ctx.stroke();
  if (clockText) {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(42, 92, 172, 72);
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 4;
    ctx.strokeRect(42, 92, 172, 72);
    ctx.fillStyle = '#ff3b3b';
    ctx.font = '900 50px "Consolas", "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(clockText, 128, 130);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeSignTexture(label: string, bg: string, fg: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 128);
  ctx.strokeStyle = fg;
  ctx.lineWidth = 10;
  ctx.strokeRect(8, 8, 496, 112);
  ctx.fillStyle = fg;
  ctx.font = '900 62px "Segoe UI", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 256, 66);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Reusable rounded-box mesh helper for polished Roblox architectural & prop edges */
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
  radius = 0.1,
  segments = FAST_PROP_SEGMENTS,
  position,
  rotation,
  castShadow = false,
  receiveShadow = false,
  children,
}) => {
  const geo = useMemo(() => {
    const r = Math.min(radius, args[0] * 0.4, args[1] * 0.4, args[2] * 0.4);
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

/** Fuller, organic multi-cluster rounded bush with optional flowers */
const RoundedBush: React.FC<{
  position: [number, number, number];
  scale?: number;
  withFlowers?: boolean;
}> = ({position, scale = 1, withFlowers = false}) => (
  <group position={position} scale={scale}>
    <mesh position={[0, 0.48, 0]} castShadow receiveShadow>
      <dodecahedronGeometry args={[0.72, 1]} />
      <NoiseMaterial kind="foliage" color="#3b8c42" repeat={[1, 1]} bumpScale={0.1} roughness={0.86} />
    </mesh>
    <mesh position={[0.45, 0.38, 0.16]} castShadow receiveShadow>
      <dodecahedronGeometry args={[0.52, 1]} />
      <NoiseMaterial kind="foliage" color="#48a34f" repeat={[1, 1]} bumpScale={0.1} roughness={0.84} />
    </mesh>
    <mesh position={[-0.42, 0.36, -0.12]} castShadow receiveShadow>
      <dodecahedronGeometry args={[0.48, 1]} />
      <NoiseMaterial kind="foliage" color="#2f7a36" repeat={[1, 1]} bumpScale={0.1} roughness={0.86} />
    </mesh>
    {withFlowers && (
      <>
        <mesh position={[-0.28, 0.88, 0.26]}>
          <sphereGeometry args={[0.1, 8, 8]} />
          <meshStandardMaterial color="#ffd43b" roughness={0.55} />
        </mesh>
        <mesh position={[0.24, 0.92, -0.08]}>
          <sphereGeometry args={[0.1, 8, 8]} />
          <meshStandardMaterial color="#ff6b6b" roughness={0.55} />
        </mesh>
        <mesh position={[0.52, 0.68, 0.32]}>
          <sphereGeometry args={[0.09, 8, 8]} />
          <meshStandardMaterial color="#f472b6" roughness={0.55} />
        </mesh>
      </>
    )}
  </group>
);

/** Fuller multi-cluster rounded tree scaled properly (~9-11 units tall) relative to characters */
const LushTree: React.FC<{position: [number, number, number]; scale?: number}> = ({
  position,
  scale = 1,
}) => (
  <group position={position} scale={scale}>
    {/* Root flare */}
    <mesh position={[0, 0.3, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[0.48, 0.72, 0.6, 10]} />
      <NoiseMaterial kind="bark" color="#6b4a35" repeat={[2, 1]} bumpScale={0.12} roughness={0.9} />
    </mesh>
    {/* Main tapered trunk */}
    <mesh position={[0, 2.5, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[0.32, 0.48, 4.4, 10]} />
      <NoiseMaterial kind="bark" color="#73503a" repeat={[1, 3]} bumpScale={0.12} roughness={0.9} />
    </mesh>
    {/* Branch stubs */}
    <mesh position={[0.55, 3.9, 0.15]} rotation={[0, 0, -0.55]} castShadow>
      <cylinderGeometry args={[0.14, 0.22, 1.4, 8]} />
      <NoiseMaterial kind="bark" color="#6b4a35" roughness={0.9} />
    </mesh>
    <mesh position={[-0.5, 4.1, -0.18]} rotation={[0, 0, 0.52]} castShadow>
      <cylinderGeometry args={[0.14, 0.2, 1.3, 8]} />
      <NoiseMaterial kind="bark" color="#6b4a35" roughness={0.9} />
    </mesh>
    {/* Layered rounded canopy clusters */}
    <mesh position={[0, 5.7, 0]} castShadow receiveShadow>
      <dodecahedronGeometry args={[2.15, 1]} />
      <NoiseMaterial kind="foliage" color="#35873b" repeat={[2, 2]} bumpScale={0.12} roughness={0.84} />
    </mesh>
    <mesh position={[1.35, 5.2, 0.45]} castShadow receiveShadow>
      <dodecahedronGeometry args={[1.45, 1]} />
      <NoiseMaterial kind="foliage" color="#43a047" repeat={[2, 2]} bumpScale={0.12} roughness={0.84} />
    </mesh>
    <mesh position={[-1.3, 5.3, -0.35]} castShadow receiveShadow>
      <dodecahedronGeometry args={[1.5, 1]} />
      <NoiseMaterial kind="foliage" color="#2e7d32" repeat={[2, 2]} bumpScale={0.12} roughness={0.86} />
    </mesh>
    <mesh position={[0.15, 7.2, 0.2]} castShadow receiveShadow>
      <dodecahedronGeometry args={[1.55, 1]} />
      <NoiseMaterial kind="foliage" color="#4caf50" repeat={[2, 2]} bumpScale={0.1} roughness={0.82} />
    </mesh>
    <mesh position={[-0.4, 6.2, 1.15]} castShadow receiveShadow>
      <dodecahedronGeometry args={[1.25, 1]} />
      <NoiseMaterial kind="foliage" color="#52b757" repeat={[1, 1]} bumpScale={0.1} roughness={0.82} />
    </mesh>
  </group>
);

const Mailbox: React.FC<{position: [number, number, number]; rotY?: number}> = ({
  position,
  rotY = 0,
}) => (
  <group position={position} rotation={[0, rotY, 0]}>
    <RoundedMesh args={[0.16, 1.25, 0.16]} radius={0.08} position={[0, 0.62, 0]} castShadow>
      <NoiseMaterial kind="wood" color="#5c3a21" roughness={0.84} />
    </RoundedMesh>
    <RoundedMesh args={[0.38, 0.3, 0.56]} radius={0.1} position={[0, 1.32, 0]} castShadow>
      <NoiseMaterial kind="metal" color="#1e3a8a" metalness={0.45} roughness={0.4} />
    </RoundedMesh>
    <RoundedMesh args={[0.04, 0.24, 0.08]} radius={0.08} position={[0.21, 1.38, 0.1]}>
      <meshStandardMaterial color="#ef4444" roughness={0.45} />
    </RoundedMesh>
  </group>
);

const ParkBench: React.FC<{position: [number, number, number]; rotY?: number}> = ({
  position,
  rotY = 0,
}) => (
  <group position={position} rotation={[0, rotY, 0]}>
    {/* Slatted wood seat */}
    {[-0.22, 0.02, 0.26].map((sz, idx) => (
      <RoundedMesh
        key={idx}
        args={[2.5, 0.09, 0.2]}
        radius={0.025}
        position={[0, 0.62, sz]}
        castShadow
        receiveShadow
      >
        <NoiseMaterial kind="wood" color="#8b5a2b" repeat={[2, 1]} bumpScale={0.06} roughness={0.78} />
      </RoundedMesh>
    ))}
    {/* Slatted backrest */}
    {[0.96, 1.24].map((by, idx) => (
      <RoundedMesh
        key={idx}
        args={[2.5, 0.2, 0.09]}
        radius={0.025}
        position={[0, by, -0.34]}
        rotation={[-0.14, 0, 0]}
        castShadow
      >
        <NoiseMaterial kind="wood" color="#8b5a2b" repeat={[2, 1]} bumpScale={0.06} roughness={0.78} />
      </RoundedMesh>
    ))}
    {/* Cast iron legs & armrests */}
    {[-1.05, 1.05].map((lx) => (
      <group key={lx}>
        <RoundedMesh args={[0.14, 0.62, 0.72]} radius={0.03} position={[lx, 0.31, 0]} castShadow>
          <NoiseMaterial kind="metal" color="#1f2937" metalness={0.6} roughness={0.38} />
        </RoundedMesh>
        <RoundedMesh args={[0.12, 0.1, 0.65]} radius={0.03} position={[lx, 0.85, 0]} castShadow>
          <NoiseMaterial kind="metal" color="#1f2937" metalness={0.6} roughness={0.38} />
        </RoundedMesh>
      </group>
    ))}
  </group>
);

const FireHydrant: React.FC<{position: [number, number, number]}> = ({position}) => (
  <group position={position}>
    <mesh position={[0, 0.08, 0]} castShadow>
      <cylinderGeometry args={[0.26, 0.3, 0.16, 12]} />
      <NoiseMaterial kind="metal" color="#b91c1c" metalness={0.38} roughness={0.4} />
    </mesh>
    <mesh position={[0, 0.56, 0]} castShadow>
      <cylinderGeometry args={[0.21, 0.24, 0.86, 12]} />
      <NoiseMaterial kind="metal" color="#dc2626" metalness={0.38} roughness={0.38} />
    </mesh>
    <mesh position={[0, 1.04, 0]} castShadow>
      <sphereGeometry args={[0.22, 12, 10]} />
      <NoiseMaterial kind="metal" color="#dc2626" metalness={0.38} roughness={0.38} />
    </mesh>
    <RoundedMesh args={[0.6, 0.16, 0.16]} radius={0.04} position={[0, 0.72, 0]} castShadow>
      <NoiseMaterial kind="metal" color="#e5e7eb" metalness={0.6} roughness={0.32} />
    </RoundedMesh>
  </group>
);

const TrashCan: React.FC<{position: [number, number, number]}> = ({position}) => (
  <group position={position}>
    <mesh position={[0, 0.55, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[0.34, 0.3, 1.1, 12]} />
      <NoiseMaterial kind="metal" color="#334155" metalness={0.5} roughness={0.45} />
    </mesh>
    <mesh position={[0, 1.14, 0]} castShadow>
      <cylinderGeometry args={[0.36, 0.36, 0.12, 12]} />
      <NoiseMaterial kind="metal" color="#1e293b" metalness={0.55} roughness={0.38} />
    </mesh>
  </group>
);

const ParkedCar: React.FC<{
  position: [number, number, number];
  rotY?: number;
  color?: string;
  isNight?: boolean;
}> = ({position, rotY = 0, color = '#2563eb', isNight = false}) => (
  <group position={position} rotation={[0, rotY, 0]}>
    {/* Lower chassis with rounded edges */}
    <RoundedMesh args={[4.8, 0.82, 2.2]} radius={0.18} segments={3} position={[0, 0.72, 0]} castShadow receiveShadow>
      <NoiseMaterial kind="metal" color={color} metalness={0.45} roughness={0.32} />
    </RoundedMesh>
    {/* Cabin */}
    <RoundedMesh args={[2.55, 0.72, 1.92]} radius={0.2} segments={3} position={[-0.2, 1.42, 0]} castShadow>
      <NoiseMaterial kind="metal" color={color} metalness={0.45} roughness={0.32} />
    </RoundedMesh>
    {/* Glass */}
    <RoundedMesh args={[2.62, 0.5, 1.72]} radius={0.12} position={[-0.2, 1.44, 0]}>
      <meshStandardMaterial color="#1e293b" metalness={0.5} roughness={0.15} />
    </RoundedMesh>
    {/* Front & Rear Bumpers */}
    <RoundedMesh args={[0.18, 0.24, 2.24]} radius={0.05} position={[2.4, 0.45, 0]} castShadow>
      <NoiseMaterial kind="metal" color="#1f2937" metalness={0.4} roughness={0.45} />
    </RoundedMesh>
    <RoundedMesh args={[0.18, 0.24, 2.24]} radius={0.05} position={[-2.4, 0.45, 0]} castShadow>
      <NoiseMaterial kind="metal" color="#1f2937" metalness={0.4} roughness={0.45} />
    </RoundedMesh>
    {/* Wheels + Hubcaps */}
    {[
      [-1.45, 0.38, 1.08],
      [1.45, 0.38, 1.08],
      [-1.45, 0.38, -1.08],
      [1.45, 0.38, -1.08],
    ].map((wp, i) => (
      <group key={i} position={wp as [number, number, number]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.38, 0.38, 0.26, 16]} />
          <NoiseMaterial kind="asphalt" color="#111827" roughness={0.85} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.2, 0.2, 0.28, 12]} />
          <NoiseMaterial kind="metal" color="#cbd5e1" metalness={0.75} roughness={0.25} />
        </mesh>
      </group>
    ))}
    {/* Headlights & Taillights */}
    {[-0.72, 0.72].map((lz, i) => (
      <React.Fragment key={i}>
        <RoundedMesh args={[0.08, 0.2, 0.36]} radius={0.03} position={[2.41, 0.74, lz]}>
          <meshStandardMaterial
            color="#fef08a"
            emissive="#fde047"
            emissiveIntensity={isNight ? 2.2 : 0.35}
          />
        </RoundedMesh>
        <RoundedMesh args={[0.08, 0.2, 0.36]} radius={0.03} position={[-2.41, 0.74, lz]}>
          <meshStandardMaterial color="#ef4444" emissive="#dc2626" emissiveIntensity={isNight ? 2.0 : 0.25} />
        </RoundedMesh>
      </React.Fragment>
    ))}
  </group>
);

const StreetLamp: React.FC<{
  position: [number, number, number];
  rotY?: number;
  isNight?: boolean;
}> = ({position, rotY = 0, isNight = false}) => (
  <group position={position} rotation={[0, rotY, 0]}>
    {/* Flanged base */}
    <mesh position={[0, 0.35, 0]} castShadow>
      <cylinderGeometry args={[0.22, 0.34, 0.7, 10]} />
      <NoiseMaterial kind="metal" color="#1e2430" metalness={0.6} roughness={0.4} />
    </mesh>
    {/* Tall pole */}
    <mesh position={[0, 4.3, 0]} castShadow>
      <cylinderGeometry args={[0.11, 0.16, 8.2, 10]} />
      <NoiseMaterial kind="metal" color="#262c38" repeat={[1, 5]} metalness={0.6} roughness={0.42} />
    </mesh>
    {/* Angled arm */}
    <RoundedMesh args={[1.6, 0.14, 0.14]} radius={0.04} position={[0.75, 8.25, 0]} castShadow>
      <NoiseMaterial kind="metal" color="#262c38" metalness={0.6} roughness={0.42} />
    </RoundedMesh>
    {/* Lantern hood + glowing bulb */}
    <RoundedMesh args={[0.62, 0.16, 0.48]} radius={0.04} position={[1.45, 8.12, 0]} castShadow>
      <NoiseMaterial kind="metal" color="#1e2430" metalness={0.65} roughness={0.35} />
    </RoundedMesh>
    <RoundedMesh args={[0.46, 0.36, 0.36]} radius={0.08} position={[1.45, 7.88, 0]}>
      <meshStandardMaterial
        color="#fff6d6"
        emissive="#ffd56b"
        emissiveIntensity={isNight ? 2.6 : 0.45}
        roughness={0.2}
      />
    </RoundedMesh>
    {isNight && (
      <pointLight position={[1.45, 7.2, 0]} color="#ffda85" intensity={18} distance={18} decay={1.6} />
    )}
  </group>
);

/**
 * Detailed Roblox House with foundation plinth, corner pilasters, pitched roof + eaves,
 * recessed multi-pane windows with shutters/sills, framed front porch + steps, and yard.
 */
const RobloxHouse: React.FC<{
  position: [number, number, number];
  rotY?: number;
  wallColor: string;
  roofColor: string;
  wallKind?: 'brick' | 'wood' | 'stucco';
  width?: number;
  height?: number;
  depth?: number;
  signLabel?: string;
  signBg?: string;
  signFg?: string;
  isNight?: boolean;
  doorOpen?: boolean;
}> = ({
  position,
  rotY = 0,
  wallColor,
  roofColor,
  wallKind = 'brick',
  width = 9.2,
  height = 7.0,
  depth = 7.6,
  signLabel,
  signBg = '#1e293b',
  signFg = '#ffffff',
  isNight = false,
  doorOpen = false,
}) => {
  const signTex = useMemo(
    () => (signLabel ? makeSignTexture(signLabel, signBg, signFg) : null),
    [signLabel, signBg, signFg],
  );
  const roofPitchHeight = 2.6;
  const roofSlopeLen = Math.hypot(depth / 2 + 0.7, roofPitchHeight);
  const roofAngle = Math.atan2(roofPitchHeight, depth / 2 + 0.7);

  return (
    <group position={position} rotation={[0, rotY, 0]}>
      {/* Foundation Plinth */}
      <RoundedMesh args={[width + 0.4, 0.6, depth + 0.4]} radius={0.06} position={[0, 0.3, 0]} receiveShadow>
        <NoiseMaterial kind="concrete" color="#94a3b8" repeat={[4, 1]} bumpScale={0.06} roughness={0.88} />
      </RoundedMesh>

      {/* Main Walls */}
      <RoundedMesh
        args={[width, height, depth]}
        radius={0.1}
        position={[0, height / 2 + 0.3, 0]}
        castShadow
        receiveShadow
      >
        <NoiseMaterial kind={wallKind} color={wallColor} repeat={[3, 2]} bumpScale={0.08} roughness={0.84} />
      </RoundedMesh>

      {/* Corner Trim Pilasters */}
      {[
        [-width / 2 + 0.14, depth / 2 - 0.14],
        [width / 2 - 0.14, depth / 2 - 0.14],
        [-width / 2 + 0.14, -depth / 2 + 0.14],
        [width / 2 - 0.14, -depth / 2 + 0.14],
      ].map(([cx, cz], idx) => (
        <RoundedMesh
          key={idx}
          args={[0.36, height + 0.1, 0.36]}
          radius={0.05}
          position={[cx, height / 2 + 0.3, cz]}
          castShadow
        >
          <NoiseMaterial kind="wood" color="#f1f5f9" roughness={0.7} />
        </RoundedMesh>
      ))}

      {/* Fascia / Eaves Trim */}
      <RoundedMesh args={[width + 1.0, 0.32, depth + 1.0]} radius={0.05} position={[0, height + 0.32, 0]} castShadow>
        <NoiseMaterial kind="wood" color="#f8fafc" roughness={0.72} />
      </RoundedMesh>

      {/* Pitched Gabled Roof (Front & Back Slopes + Ridge Beam) */}
      <RoundedMesh
        args={[width + 1.1, 0.32, roofSlopeLen]}
        radius={0.06}
        position={[0, height + 0.32 + roofPitchHeight / 2, (depth / 2 + 0.5) / 2]}
        rotation={[roofAngle, 0, 0]}
        castShadow
        receiveShadow
      >
        <NoiseMaterial kind="roof" color={roofColor} repeat={[4, 2]} bumpScale={0.1} roughness={0.76} />
      </RoundedMesh>
      <RoundedMesh
        args={[width + 1.1, 0.32, roofSlopeLen]}
        radius={0.06}
        position={[0, height + 0.32 + roofPitchHeight / 2, -(depth / 2 + 0.5) / 2]}
        rotation={[-roofAngle, 0, 0]}
        castShadow
        receiveShadow
      >
        <NoiseMaterial kind="roof" color={roofColor} repeat={[4, 2]} bumpScale={0.1} roughness={0.76} />
      </RoundedMesh>
      {/* Gable End Walls */}
      <mesh position={[0, height + 0.32 + roofPitchHeight * 0.42, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <cylinderGeometry args={[0.1, depth * 0.65, roofPitchHeight * 0.85, 4]} />
        <NoiseMaterial kind={wallKind} color={wallColor} repeat={[2, 1]} roughness={0.84} />
      </mesh>
      <RoundedMesh
        args={[width + 1.2, 0.28, 0.32]}
        radius={0.06}
        position={[0, height + 0.32 + roofPitchHeight, 0]}
        castShadow
      >
        <NoiseMaterial kind="roof" color={roofColor} roughness={0.74} />
      </RoundedMesh>

      {/* Chimney with Brick Cap */}
      <group position={[width * 0.3, height + 1.8, -depth * 0.2]}>
        <RoundedMesh args={[1.05, 2.2, 1.05]} radius={0.05} castShadow>
          <NoiseMaterial kind="brick" color="#7c3a2d" repeat={[1, 2]} bumpScale={0.08} roughness={0.86} />
        </RoundedMesh>
        <RoundedMesh args={[1.25, 0.22, 1.25]} radius={0.04} position={[0, 1.15, 0]} castShadow>
          <NoiseMaterial kind="concrete" color="#cbd5e1" roughness={0.8} />
        </RoundedMesh>
      </group>

      {/* Framed Front Door (width=1.8, height=4.1 — scaled for 0.68 characters) */}
      <group position={[0, 2.45, depth / 2 + 0.06]}>
        {/* Outer Door Trim */}
        <RoundedMesh args={[2.15, 4.35, 0.14]} radius={0.04} position={[0, 0, -0.02]}>
          <NoiseMaterial kind="wood" color="#f8fafc" roughness={0.7} />
        </RoundedMesh>
        {doorOpen ? (
          <group>
            <RoundedMesh args={[1.8, 4.05, 0.08]} radius={0.08} position={[0, 0, 0.01]}>
              <meshStandardMaterial color="#05070d" roughness={1} />
            </RoundedMesh>
            <group position={[-0.9, 0, 0.05]} rotation={[0, -0.62, 0]}>
              <RoundedMesh args={[1.8, 4.05, 0.14]} radius={0.08} position={[0.9, 0, 0]} castShadow>
                <NoiseMaterial kind="wood" color="#6e4628" repeat={[1, 2]} bumpScale={0.08} roughness={0.78} />
              </RoundedMesh>
            </group>
          </group>
        ) : (
          <group>
            <RoundedMesh args={[1.8, 4.05, 0.14]} radius={0.03} position={[0, 0, 0.04]} castShadow>
              <NoiseMaterial kind="wood" color="#6e4628" repeat={[1, 2]} bumpScale={0.08} roughness={0.78} />
            </RoundedMesh>
            <mesh position={[0.68, -0.1, 0.14]}>
              <sphereGeometry args={[0.1, 10, 10]} />
              <NoiseMaterial kind="metal" color="#eab308" metalness={0.8} roughness={0.25} />
            </mesh>
          </group>
        )}
      </group>

      {/* Recessed Multi-Pane Windows with Sills & Shutters */}
      {[-width * 0.3, width * 0.3].map((wx, idx) => (
        <group key={idx} position={[wx, height * 0.56 + 0.2, depth / 2 + 0.06]}>
          {/* Outer frame */}
          <RoundedMesh args={[1.75, 1.85, 0.14]} radius={0.04}>
            <NoiseMaterial kind="wood" color="#f8fafc" roughness={0.65} />
          </RoundedMesh>
          {/* Window sill */}
          <RoundedMesh args={[2.0, 0.18, 0.32]} radius={0.04} position={[0, -0.96, 0.08]} castShadow>
            <NoiseMaterial kind="concrete" color="#e2e8f0" roughness={0.75} />
          </RoundedMesh>
          {/* Glass pane */}
          <RoundedMesh args={[1.45, 1.55, 0.06]} radius={0.08} position={[0, 0, 0.05]}>
            <meshStandardMaterial
              color={isNight ? '#ffe082' : '#74c0fc'}
              emissive={isNight ? '#ffca28' : '#38bdf8'}
              emissiveIntensity={isNight ? 2.0 : 0.2}
              roughness={0.18}
              metalness={0.2}
            />
          </RoundedMesh>
          {/* Mullions */}
          <RoundedMesh args={[0.08, 1.55, 0.04]} radius={0.08} position={[0, 0, 0.09]}>
            <NoiseMaterial kind="wood" color="#f8fafc" roughness={0.65} />
          </RoundedMesh>
          <RoundedMesh args={[1.45, 0.08, 0.04]} radius={0.08} position={[0, 0, 0.09]}>
            <NoiseMaterial kind="wood" color="#f8fafc" roughness={0.65} />
          </RoundedMesh>
          {/* Side Shutters */}
          {[-1.08, 1.08].map((sx, sIdx) => (
            <RoundedMesh key={sIdx} args={[0.38, 1.8, 0.1]} radius={0.03} position={[sx, 0, 0.02]} castShadow>
              <NoiseMaterial kind="wood" color={roofColor} roughness={0.78} />
            </RoundedMesh>
          ))}
        </group>
      ))}

      {signTex && (
        <mesh position={[0, height - 0.25, depth / 2 + 0.22]}>
          <planeGeometry args={[width * 0.72, 1.25]} />
          <meshBasicMaterial map={signTex} />
        </mesh>
      )}

      {/* Front Porch Steps, Columns & Pitched Canopy */}
      <RoundedMesh args={[3.4, 0.36, 1.6]} radius={0.05} position={[0, 0.18, depth / 2 + 0.8]} receiveShadow castShadow>
        <NoiseMaterial kind="concrete" color="#cbd5e1" repeat={[2, 1]} bumpScale={0.06} roughness={0.85} />
      </RoundedMesh>
      {[-1.4, 1.4].map((px, i) => (
        <mesh key={i} position={[px, 2.45, depth / 2 + 1.35]} castShadow>
          <cylinderGeometry args={[0.12, 0.14, 4.2, 10]} />
          <NoiseMaterial kind="wood" color="#f8fafc" roughness={0.7} />
        </mesh>
      ))}
      <RoundedMesh
        args={[3.6, 0.24, 1.8]}
        radius={0.06}
        position={[0, 4.65, depth / 2 + 0.85]}
        rotation={[0.18, 0, 0]}
        castShadow
      >
        <NoiseMaterial kind="roof" color={roofColor} repeat={[2, 1]} bumpScale={0.08} roughness={0.76} />
      </RoundedMesh>
      {/* Porch Lantern */}
      <mesh position={[1.25, 3.85, depth / 2 + 0.24]}>
        <sphereGeometry args={[0.14, 10, 10]} />
        <meshStandardMaterial
          color="#fffbeb"
          emissive="#fbbf24"
          emissiveIntensity={isNight ? 2.2 : 0.2}
        />
      </mesh>
      {isNight && (
        <pointLight position={[0, 3.6, depth / 2 + 1.2]} color="#fcd34d" intensity={6.5} distance={9} />
      )}

      {/* Connecting Walkway to Sidewalk */}
      <RoundedMesh args={[2.0, 0.08, 3.8]} radius={0.03} position={[0, 0.04, depth / 2 + 3.4]} receiveShadow>
        <NoiseMaterial kind="concrete" color="#cbd5e1" repeat={[1, 3]} bumpScale={0.06} roughness={0.86} />
      </RoundedMesh>

      {/* Front Yard Picket Fence & Bushes */}
      {[-width * 0.44, -width * 0.26, width * 0.26, width * 0.44].map((fx, i) => (
        <RoundedMesh key={i} args={[0.18, 1.05, 0.18]} radius={0.04} position={[fx, 0.52, depth / 2 + 2.4]} castShadow>
          <NoiseMaterial kind="wood" color="#f8fafc" roughness={0.74} />
        </RoundedMesh>
      ))}
      <RoundedMesh args={[width * 0.28, 0.14, 0.1]} radius={0.03} position={[-width * 0.35, 0.62, depth / 2 + 2.4]} castShadow>
        <NoiseMaterial kind="wood" color="#f8fafc" roughness={0.74} />
      </RoundedMesh>
      <RoundedMesh args={[width * 0.28, 0.14, 0.1]} radius={0.03} position={[width * 0.35, 0.62, depth / 2 + 2.4]} castShadow>
        <NoiseMaterial kind="wood" color="#f8fafc" roughness={0.74} />
      </RoundedMesh>
      <RoundedBush position={[-width * 0.34, 0, depth / 2 + 1.05]} scale={0.9} withFlowers />
      <RoundedBush position={[width * 0.34, 0, depth / 2 + 1.05]} scale={0.9} withFlowers />
      <Mailbox position={[width * 0.38, 0, depth / 2 + 4.1]} />
    </group>
  );
};

export interface RobloxTownProps {
  mood?: TownMood;
  billboardTitle?: string;
  billboardSubtitle?: string;
  showLawBillboard?: boolean;
  hideSigns?: boolean;
  streetLampFlicker?: boolean;
  blackoutHouses?: number;
  openSouthHouseDoor?: boolean;
  townClockText?: string;
}

export const RobloxTown: React.FC<RobloxTownProps> = ({
  mood = 'day',
  billboardTitle = 'LAW #1: SMILE!',
  billboardSubtitle = 'NEVER STOP SMILING',
  showLawBillboard = true,
  hideSigns = false,
  streetLampFlicker = false,
  blackoutHouses = 0,
  openSouthHouseDoor = false,
  townClockText,
}) => {
  const frame = useCurrentFrame();
  const isNight = mood === 'night' || mood === 'alert';
  const nightLit = isNight && blackoutHouses < 6;
  const lampFlickerOff = streetLampFlicker && Math.sin(frame * 2.3) * Math.cos(frame * 3.9) > 0.1;
  const lampsOn = nightLit && !lampFlickerOff;
  const alertFlash = mood === 'alert' && Math.floor(frame / 4) % 2 === 0;

  const skyMode: SkyMode =
    mood === 'night'
      ? 'night'
      : mood === 'alert'
        ? 'alert'
        : mood === 'golden'
          ? 'sunset'
          : 'day';

  const billboardDay = useMemo(
    () => makeBillboardTexture(billboardTitle, billboardSubtitle, false),
    [billboardTitle, billboardSubtitle],
  );
  const billboardAlert = useMemo(
    () => makeBillboardTexture('FROWN ALERT!', 'SMILE POLICE DEPLOYED', true),
    [],
  );
  const clockTex = useMemo(
    () => makeClockTexture(townClockText, isNight && blackoutHouses < 6),
    [townClockText, isNight, blackoutHouses],
  );
  const hospitalSign = useMemo(() => makeSignTexture('TOWN HOSPITAL', '#ffffff', '#e03131'), []);
  const policeSign = useMemo(() => makeSignTexture('SMILE POLICE', '#183153', '#ffd43b'), []);

  return (
    <group>
      {/* 360° Painted Cloud Skybox + ACES Filmic Atmospheric Lighting */}
      <RobloxSkybox mode={skyMode} />

      {/* Textured Roblox Grass Baseplate */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]} receiveShadow>
        <planeGeometry args={[160, 160]} />
        <NoiseMaterial kind="grass" color="#5aa84d" repeat={[32, 32]} bumpScale={0.09} roughness={0.92} />
      </mesh>

      {/* Asphalt Main Street + Road Markings */}
      <RoundedMesh args={[100, 0.08, 7.8]} radius={0.08} position={[0, -0.01, 0]} receiveShadow>
        <NoiseMaterial kind="asphalt" color="#363c48" repeat={[24, 2]} bumpScale={0.09} roughness={0.9} />
      </RoundedMesh>
      {/* White edge lines */}
      {[-3.4, 3.4].map((ez) => (
        <RoundedMesh key={ez} args={[100, 0.015, 0.14]} radius={0.08} position={[0, 0.035, ez]}>
          <meshStandardMaterial color="#e2e8f0" roughness={0.75} />
        </RoundedMesh>
      ))}
      {/* Yellow center dashes */}
      {[-36, -30, -24, -18, -12, -6, 6, 12, 18, 24, 30, 36].map((rx) => (
        <RoundedMesh key={rx} args={[3.2, 0.02, 0.24]} radius={0.08} position={[rx, 0.04, 0]}>
          <meshStandardMaterial color="#fbbf24" roughness={0.7} />
        </RoundedMesh>
      ))}
      {/* Crosswalks */}
      {[-2.4, -1.2, 0, 1.2, 2.4].map((cz) => (
        <RoundedMesh key={cz} args={[3.6, 0.02, 0.55]} radius={0.08} position={[0, 0.04, cz]}>
          <meshStandardMaterial color="#f1f5f9" roughness={0.78} />
        </RoundedMesh>
      ))}

      {/* Concrete Tiled Sidewalks + Rounded Street Curbs + Storm Drains */}
      <RoundedMesh args={[100, 0.24, 5.0]} radius={0.09} position={[0, 0.08, -6.3]} receiveShadow>
        <NoiseMaterial kind="concrete" color="#d4dbe5" repeat={[26, 2]} bumpScale={0.07} roughness={0.86} />
      </RoundedMesh>
      <RoundedMesh args={[100, 0.24, 5.0]} radius={0.09} position={[0, 0.08, 6.3]} receiveShadow>
        <NoiseMaterial kind="concrete" color="#d4dbe5" repeat={[26, 2]} bumpScale={0.07} roughness={0.86} />
      </RoundedMesh>
      <RoundedMesh args={[100, 0.28, 0.28]} radius={0.1} position={[0, 0.12, -3.88]} receiveShadow>
        <NoiseMaterial kind="concrete" color="#b8c2d1" repeat={[32, 1]} bumpScale={0.06} roughness={0.84} />
      </RoundedMesh>
      <RoundedMesh args={[100, 0.28, 0.28]} radius={0.1} position={[0, 0.12, 3.88]} receiveShadow>
        <NoiseMaterial kind="concrete" color="#b8c2d1" repeat={[32, 1]} bumpScale={0.06} roughness={0.84} />
      </RoundedMesh>
      {[-14, 14].map((dx) => (
        <RoundedMesh key={dx} args={[1.1, 0.02, 0.45]} radius={0.08} position={[dx, 0.036, -3.55]}>
          <NoiseMaterial kind="metal" color="#334155" metalness={0.65} roughness={0.4} />
        </RoundedMesh>
      ))}

      {/* ==================== GRAND CITY HALL (Substantial Scale) ==================== */}
      <group position={[0, 0, -16]}>
        <RoundedMesh args={[17.5, 0.65, 4.0]} radius={0.08} position={[0, 0.32, 5.4]} receiveShadow castShadow>
          <NoiseMaterial kind="concrete" color="#dce2ec" repeat={[5, 2]} bumpScale={0.07} roughness={0.84} />
        </RoundedMesh>
        <RoundedMesh args={[15.5, 0.55, 2.6]} radius={0.08} position={[0, 0.8, 4.4]} receiveShadow castShadow>
          <NoiseMaterial kind="concrete" color="#e5ebf3" repeat={[4, 1]} bumpScale={0.06} roughness={0.84} />
        </RoundedMesh>
        <RoundedMesh args={[17.5, 11.2, 8.6]} radius={0.14} position={[0, 5.9, 0]} castShadow receiveShadow>
          <NoiseMaterial kind="stucco" color="#f3ead8" repeat={[4, 2]} bumpScale={0.07} roughness={0.8} />
        </RoundedMesh>
        {/* Fluted Columns */}
        {[-5.8, -2.4, 2.4, 5.8].map((cx) => (
          <group key={cx} position={[cx, 5.6, 4.6]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.48, 0.56, 9.4, 14]} />
              <NoiseMaterial kind="stucco" color="#ffffff" repeat={[1, 4]} bumpScale={0.05} roughness={0.65} />
            </mesh>
            <RoundedMesh args={[1.35, 0.42, 1.35]} radius={0.06} position={[0, -4.7, 0]}>
              <NoiseMaterial kind="concrete" color="#e2e8f0" roughness={0.8} />
            </RoundedMesh>
            <RoundedMesh args={[1.35, 0.42, 1.35]} radius={0.06} position={[0, 4.7, 0]}>
              <NoiseMaterial kind="concrete" color="#e2e8f0" roughness={0.8} />
            </RoundedMesh>
          </group>
        ))}
        {/* City Hall Side Windows */}
        {[-6.6, -4.0, 4.0, 6.6].map((wx, i) => (
          <group key={i} position={[wx, 4.5, 4.32]}>
            <RoundedMesh args={[1.5, 2.5, 0.14]} radius={0.08}>
              <NoiseMaterial kind="wood" color="#f8fafc" roughness={0.65} />
            </RoundedMesh>
            <RoundedMesh args={[1.2, 2.15, 0.06]} radius={0.08} position={[0, 0, 0.05]}>
              <meshStandardMaterial
                color={nightLit ? '#fde68a' : '#7dd3fc'}
                emissive={nightLit ? '#fbbf24' : '#38bdf8'}
                emissiveIntensity={nightLit ? 1.3 : 0.18}
                roughness={0.2}
              />
            </RoundedMesh>
          </group>
        ))}
        {/* Roof Cornice + Clock Tower */}
        <RoundedMesh args={[18.8, 1.0, 10.2]} radius={0.1} position={[0, 11.8, 0.4]} castShadow>
          <NoiseMaterial kind="roof" color="#3c4a6b" repeat={[5, 3]} bumpScale={0.09} roughness={0.7} />
        </RoundedMesh>
        <RoundedMesh args={[5.2, 5.4, 5.2]} radius={0.12} position={[0, 14.8, 0]} castShadow>
          <NoiseMaterial kind="stucco" color="#efe5d1" repeat={[2, 2]} bumpScale={0.07} roughness={0.8} />
        </RoundedMesh>
        <mesh position={[0, 14.9, 2.64]}>
          <planeGeometry args={[2.9, 2.9]} />
          <meshBasicMaterial map={clockTex} />
        </mesh>
        {isNight && blackoutHouses < 6 && (
          <pointLight position={[0, 14.9, 4.0]} color="#fde68a" intensity={8} distance={14} />
        )}
        <mesh position={[0, 18.6, 0]} castShadow>
          <coneGeometry args={[3.4, 3.2, 4]} />
          <NoiseMaterial kind="metal" color="#d9a441" repeat={[2, 1]} metalness={0.48} roughness={0.36} />
        </mesh>
        {/* Grand Double Doors with Trim & Brass Handles */}
        <group position={[0, 3.4, 4.35]}>
          <RoundedMesh args={[3.7, 5.0, 0.16]} radius={0.08} position={[0, 0, -0.04]}>
            <NoiseMaterial kind="wood" color="#f8fafc" roughness={0.68} />
          </RoundedMesh>
          <RoundedMesh args={[3.4, 4.7, 0.22]} radius={0.08}>
            <NoiseMaterial kind="wood" color="#4a2f1d" repeat={[1, 2]} bumpScale={0.07} roughness={0.76} />
          </RoundedMesh>
          <RoundedMesh args={[0.08, 4.6, 0.04]} radius={0.08} position={[0, 0, 0.12]}>
            <NoiseMaterial kind="wood" color="#2e1c10" roughness={0.78} />
          </RoundedMesh>
          {[-0.25, 0.25].map((hx, i) => (
            <RoundedMesh key={i} args={[0.08, 0.55, 0.1]} radius={0.03} position={[hx, -0.2, 0.15]}>
              <NoiseMaterial kind="metal" color="#eab308" metalness={0.82} roughness={0.22} />
            </RoundedMesh>
          ))}
        </group>
        {showLawBillboard && !hideSigns && (
          <group position={[0, 8.8, 5.15]}>
            <RoundedMesh args={[12.2, 4.5, 0.36]} radius={0.08} castShadow>
              <NoiseMaterial kind="metal" color="#1f2430" metalness={0.5} roughness={0.42} />
            </RoundedMesh>
            <mesh position={[0, 0, 0.2]}>
              <planeGeometry args={[11.6, 4.2]} />
              <meshBasicMaterial map={alertFlash ? billboardAlert : billboardDay} />
            </mesh>
          </group>
        )}
      </group>

      {/* ==================== TOWN HOSPITAL ==================== */}
      <group position={[-17.5, 0, -14.5]}>
        <RoundedMesh args={[11.6, 10.2, 8.2]} radius={0.14} position={[0, 5.1, 0]} castShadow receiveShadow>
          <NoiseMaterial kind="stucco" color="#f5f8fc" repeat={[3, 2]} bumpScale={0.06} roughness={0.78} />
        </RoundedMesh>
        <RoundedMesh args={[12.4, 0.7, 9.0]} radius={0.08} position={[0, 10.5, 0]} castShadow>
          <NoiseMaterial kind="roof" color="#3b82f6" repeat={[3, 2]} bumpScale={0.08} roughness={0.7} />
        </RoundedMesh>
        {/* Hospital Windows */}
        {[-3.6, 3.6].map((wx) =>
          [3.6, 7.2].map((wy) => (
            <RoundedMesh key={`${wx}_${wy}`} args={[1.6, 1.8, 0.08]} radius={0.08} position={[wx, wy, 4.12]}>
              <meshStandardMaterial
                color={nightLit ? '#dbeafe' : '#7dd3fc'}
                emissive={nightLit ? '#93c5fd' : '#38bdf8'}
                emissiveIntensity={nightLit ? 1.1 : 0.16}
                roughness={0.2}
              />
            </RoundedMesh>
          )),
        )}
        <RoundedMesh args={[2.5, 0.75, 0.2]} radius={0.08} position={[0, 7.6, 4.2]}>
          <meshStandardMaterial color={nightLit ? '#e03131' : '#3b1515'} emissive="#e03131" emissiveIntensity={nightLit ? 1.0 : 0} />
        </RoundedMesh>
        <RoundedMesh args={[0.75, 2.5, 0.2]} radius={0.08} position={[0, 7.6, 4.2]}>
          <meshStandardMaterial color={nightLit ? '#e03131' : '#3b1515'} emissive="#e03131" emissiveIntensity={nightLit ? 1.0 : 0} />
        </RoundedMesh>
        {!hideSigns && (
          <mesh position={[0, 4.9, 4.16]}>
            <planeGeometry args={[6.8, 1.4]} />
            <meshBasicMaterial map={hospitalSign} />
          </mesh>
        )}
        <RoundedMesh args={[3.2, 4.0, 0.18]} radius={0.06} position={[0, 2.0, 4.12]}>
          <meshStandardMaterial
            color={nightLit ? '#bfe3ff' : '#1e293b'}
            emissive="#74c0fc"
            emissiveIntensity={nightLit ? 0.9 : 0}
            roughness={0.18}
          />
        </RoundedMesh>
      </group>

      {/* ==================== SMILE POLICE HQ ==================== */}
      <group position={[17.5, 0, -14.5]}>
        <RoundedMesh args={[11.6, 9.8, 8.2]} radius={0.14} position={[0, 4.9, 0]} castShadow receiveShadow>
          <NoiseMaterial kind="brick" color="#304e7d" repeat={[3, 2]} bumpScale={0.09} roughness={0.8} />
        </RoundedMesh>
        <RoundedMesh args={[12.4, 0.7, 9.0]} radius={0.08} position={[0, 10.1, 0]} castShadow>
          <NoiseMaterial kind="roof" color="#182b49" repeat={[3, 2]} bumpScale={0.08} roughness={0.7} />
        </RoundedMesh>
        {[-3.6, 3.6].map((wx) =>
          [3.6, 7.0].map((wy) => (
            <RoundedMesh key={`${wx}_${wy}`} args={[1.6, 1.8, 0.08]} radius={0.08} position={[wx, wy, 4.12]}>
              <meshStandardMaterial
                color={nightLit ? '#fef08a' : '#475569'}
                emissive={nightLit ? '#fbbf24' : '#000000'}
                emissiveIntensity={nightLit ? 1.0 : 0}
                roughness={0.22}
              />
            </RoundedMesh>
          )),
        )}
        <mesh position={[-2.0, 10.75, 2.8]}>
          <cylinderGeometry args={[0.52, 0.58, 0.75, 12]} />
          <meshStandardMaterial
            color="#ff3333"
            emissive="#ff2222"
            emissiveIntensity={alertFlash ? 2.8 : isNight ? 1.0 : 0.4}
          />
        </mesh>
        <mesh position={[2.0, 10.75, 2.8]}>
          <cylinderGeometry args={[0.52, 0.58, 0.75, 12]} />
          <meshStandardMaterial
            color="#3388ff"
            emissive="#2266ff"
            emissiveIntensity={!alertFlash && mood === 'alert' ? 2.8 : isNight ? 1.0 : 0.4}
          />
        </mesh>
        {!hideSigns && (
          <mesh position={[0, 6.4, 4.16]}>
            <planeGeometry args={[6.8, 1.45]} />
            <meshBasicMaterial map={policeSign} />
          </mesh>
        )}
        <RoundedMesh args={[2.8, 4.0, 0.18]} radius={0.06} position={[0, 2.0, 4.12]}>
          <NoiseMaterial kind="metal" color="#1e293b" metalness={0.5} roughness={0.38} />
        </RoundedMesh>
      </group>

      {/* ==================== SOUTH SIDE HOUSES & SCHOOL ==================== */}
      <RobloxHouse
        position={[-18.0, 0, 15.0]}
        rotY={Math.PI}
        wallColor="#f4a261"
        roofColor="#b5442e"
        wallKind="brick"
        signLabel={hideSigns ? undefined : 'SCHOOL'}
        signBg="#ffd43b"
        signFg="#1e293b"
        isNight={isNight && blackoutHouses < 1}
      />
      <RobloxHouse
        position={[-6.0, 0, 15.0]}
        rotY={Math.PI}
        wallColor="#e76f51"
        roofColor="#4a3728"
        wallKind="wood"
        isNight={isNight && blackoutHouses < 2}
        doorOpen={openSouthHouseDoor}
      />
      <RobloxHouse
        position={[6.0, 0, 15.0]}
        rotY={Math.PI}
        wallColor="#81b29a"
        roofColor="#2f5241"
        wallKind="brick"
        isNight={isNight && blackoutHouses < 3}
      />
      <RobloxHouse
        position={[18.0, 0, 15.0]}
        rotY={Math.PI}
        wallColor="#f2cc8f"
        roofColor="#8d493a"
        wallKind="stucco"
        signLabel={hideSigns ? undefined : 'BAKERY'}
        signBg="#ff85a2"
        signFg="#ffffff"
        isNight={isNight && blackoutHouses < 4}
      />

      {/* ==================== LUSH ROUNDED TREES & STREET LAMPS ==================== */}
      <LushTree position={[-10.2, 0, -8.2]} scale={1.08} />
      <LushTree position={[10.2, 0, -8.2]} scale={1.08} />
      <LushTree position={[-25.5, 0, -8.0]} scale={1.25} />
      <LushTree position={[25.5, 0, -8.0]} scale={1.2} />
      <LushTree position={[-12.2, 0, 9.2]} scale={1.02} />
      <LushTree position={[12.2, 0, 9.2]} scale={1.02} />

      <StreetLamp position={[-6.8, 0, -8.4]} rotY={-Math.PI / 2} isNight={lampsOn && blackoutHouses < 5} />
      <StreetLamp position={[6.8, 0, -8.4]} rotY={-Math.PI / 2} isNight={lampsOn && blackoutHouses < 6} />
      <StreetLamp position={[-20.5, 0, -8.4]} rotY={-Math.PI / 2} isNight={lampsOn && blackoutHouses < 5} />
      <StreetLamp position={[20.5, 0, -8.4]} rotY={-Math.PI / 2} isNight={lampsOn && blackoutHouses < 6} />
      <StreetLamp position={[-7.5, 0, 8.4]} rotY={Math.PI / 2} isNight={lampsOn && blackoutHouses < 5} />
      <StreetLamp position={[7.5, 0, 8.4]} rotY={Math.PI / 2} isNight={lampsOn && blackoutHouses < 6} />

      {/* ==================== SIDEWALK FURNITURE & FOLIAGE ==================== */}
      <ParkBench position={[-13.0, 0.18, -7.6]} rotY={0} />
      <ParkBench position={[13.0, 0.18, -7.6]} rotY={0} />
      <FireHydrant position={[-7.6, 0.18, -4.3]} />
      <FireHydrant position={[14.0, 0.18, 4.3]} />
      <TrashCan position={[-10.6, 0.18, -4.5]} />
      <TrashCan position={[10.6, 0.18, -4.5]} />
      <RoundedBush position={[-7.0, 0.18, -8.2]} scale={1.05} withFlowers />
      <RoundedBush position={[7.0, 0.18, -8.2]} scale={1.05} withFlowers />
      <RoundedBush position={[-22.5, 0.18, -7.8]} scale={1.15} withFlowers />
      <RoundedBush position={[22.5, 0.18, -7.8]} scale={1.15} withFlowers />

      {/* ==================== PARKED STREET VEHICLES ==================== */}
      <ParkedCar position={[-24.0, 0, 2.35]} rotY={0} color="#2563eb" isNight={isNight && blackoutHouses < 6} />
      <ParkedCar position={[23.0, 0, -2.35]} rotY={Math.PI} color="#dc2626" isNight={isNight && blackoutHouses < 6} />

      {/* ==================== NEIGHBORHOOD FENCES & PLANTERS ==================== */}
      {[-12.0, 0.0, 12.0].map((fx, i) => (
        <RoundedMesh key={i} args={[0.26, 1.25, 7.2]} radius={0.04} position={[fx, 0.62, 15.0]} castShadow receiveShadow>
          <NoiseMaterial kind="wood" color="#8b5a2b" repeat={[1, 3]} bumpScale={0.07} roughness={0.84} />
        </RoundedMesh>
      ))}
      {[-6.8, 6.8].map((px, i) => (
        <group key={i} position={[px, 0.3, -10.2]}>
          <RoundedMesh args={[2.5, 0.6, 1.5]} radius={0.06} castShadow receiveShadow>
            <NoiseMaterial kind="concrete" color="#cbd5e1" repeat={[2, 1]} bumpScale={0.06} roughness={0.86} />
          </RoundedMesh>
          <RoundedBush position={[0, 0.3, 0]} scale={0.85} withFlowers />
        </group>
      ))}

      {/* ==================== BACKGROUND SKYLINE & DISTANT TREES FOR DEPTH ==================== */}
      {[
        {x: -34, z: -30, w: 11, h: 18, d: 9, c: '#64748b'},
        {x: -16, z: -34, w: 12, h: 22, d: 9, c: '#475569'},
        {x: 15, z: -34, w: 12, h: 21, d: 9, c: '#526075'},
        {x: 34, z: -30, w: 11, h: 17, d: 9, c: '#64748b'},
        {x: -33, z: 28, w: 10, h: 14, d: 8, c: '#576574'},
        {x: 33, z: 28, w: 10, h: 15, d: 8, c: '#576574'},
      ].map((b, i) => (
        <group key={i} position={[b.x, 0, b.z]}>
          <RoundedMesh args={[b.w, b.h, b.d]} radius={0.14} position={[0, b.h / 2, 0]} receiveShadow>
            <NoiseMaterial kind="concrete" color={b.c} repeat={[3, 4]} bumpScale={0.06} roughness={0.88} />
          </RoundedMesh>
          <RoundedMesh args={[b.w + 0.6, 0.8, b.d + 0.6]} radius={0.08} position={[0, b.h + 0.4, 0]}>
            <NoiseMaterial kind="roof" color="#334155" roughness={0.8} />
          </RoundedMesh>
          {isNight && blackoutHouses < 6 && (
            <>
              <RoundedMesh args={[1.4, 1.6, 0.05]} radius={0.08} position={[-b.w * 0.22, b.h * 0.65, b.d / 2 + 0.05]}>
                <meshStandardMaterial color="#fde68a" emissive="#fbbf24" emissiveIntensity={1.0} />
              </RoundedMesh>
              <RoundedMesh args={[1.4, 1.6, 0.05]} radius={0.08} position={[b.w * 0.22, b.h * 0.42, b.d / 2 + 0.05]}>
                <meshStandardMaterial color="#fde68a" emissive="#fbbf24" emissiveIntensity={0.85} />
              </RoundedMesh>
            </>
          )}
        </group>
      ))}
      <LushTree position={[-30.5, 0, -15]} scale={1.35} />
      <LushTree position={[30.5, 0, -15]} scale={1.3} />
      <LushTree position={[-28.0, 0, 12]} scale={1.25} />
      <LushTree position={[28.5, 0, 12]} scale={1.25} />
      <LushTree position={[-22.5, 0, 24]} scale={1.4} />
      <LushTree position={[22.5, 0, 24]} scale={1.35} />
    </group>
  );
};

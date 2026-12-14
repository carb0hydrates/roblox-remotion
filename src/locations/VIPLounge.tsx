import React, {useMemo} from 'react';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {useCurrentFrame} from 'remotion';
import {NoiseMaterial} from '../materials/robloxMaterials';

export type VIPLoungeScreenMode = 'private_event' | 'busted';
export type VIPScannerStatus = 'ready' | 'scanning' | 'busted';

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

function makeVIPScreenTexture(mode: VIPLoungeScreenMode): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  if (mode === 'private_event') {
    ctx.fillStyle = '#0d071c';
    ctx.fillRect(0, 0, 1024, 512);

    // Top accent bar
    ctx.fillStyle = '#581c87';
    ctx.fillRect(0, 0, 1024, 92);
    ctx.fillStyle = '#e879f9';
    ctx.fillRect(0, 88, 1024, 8);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#f5d0fe';
    ctx.font = '900 34px "Segoe UI", Arial, sans-serif';
    ctx.fillText('APEX VIP LOUNGE  |  PRIVATE SUITE', 36, 56);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#22d3ee';
    ctx.font = '800 28px "Segoe UI", Arial, sans-serif';
    ctx.fillText('LOCKED ACCESS', 988, 56);

    // Center host card
    ctx.fillStyle = '#1e1038';
    ctx.fillRect(54, 132, 916, 210);
    ctx.strokeStyle = '#c084fc';
    ctx.lineWidth = 5;
    ctx.strokeRect(54, 132, 916, 210);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#fde047';
    ctx.font = '900 54px "Segoe UI", Arial, sans-serif';
    ctx.fillText('TONIGHT: TRENT_V VIP PARTY', 512, 212);

    ctx.fillStyle = '#a5f3fc';
    ctx.font = '800 34px "Segoe UI", Arial, sans-serif';
    ctx.fillText('WRISTBAND OR BLACK CARD REQUIRED', 512, 286);

    // Footer status strip
    ctx.fillStyle = '#311042';
    ctx.fillRect(54, 376, 916, 84);
    ctx.fillStyle = '#f0abfc';
    ctx.font = '800 30px "Segoe UI", Arial, sans-serif';
    ctx.fillText('SECURITY CHECKPOINT ACTIVE  •  ROOM 01', 512, 428);
  } else {
    ctx.fillStyle = '#1f050a';
    ctx.fillRect(0, 0, 1024, 512);

    ctx.fillStyle = '#991b1b';
    ctx.fillRect(0, 0, 1024, 92);
    ctx.fillStyle = '#22d3ee';
    ctx.fillRect(0, 88, 1024, 8);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#fef08a';
    ctx.font = '900 34px "Segoe UI", Arial, sans-serif';
    ctx.fillText('SECURITY SCANNER  |  LIVE AUDIT', 36, 56);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#fecaca';
    ctx.font = '900 28px "Segoe UI", Arial, sans-serif';
    ctx.fillText('ALERT  •  FRAUD', 988, 56);

    const rows = [
      {
        bg: '#450a0a',
        border: '#ef4444',
        tag: 'FAKE PASS',
        text: 'TRENT_V WRISTBAND: COUNTERFEIT PRINT',
        color: '#fecaca',
      },
      {
        bg: '#421208',
        border: '#f97316',
        tag: 'DECLINED',
        text: 'BLACK CARD CHARGE FAILED ($0.00)',
        color: '#fed7aa',
      },
      {
        bg: '#082f49',
        border: '#22d3ee',
        tag: 'OWNER',
        text: 'TRUE VENUE OWNER: NOAH_K (ALL ACCESS)',
        color: '#a5f3fc',
      },
    ];

    rows.forEach((row, idx) => {
      const y = 122 + idx * 114;
      ctx.fillStyle = row.bg;
      ctx.fillRect(48, y, 928, 92);
      ctx.strokeStyle = row.border;
      ctx.lineWidth = 4;
      ctx.strokeRect(48, y, 928, 92);

      ctx.fillStyle = row.border;
      ctx.fillRect(66, y + 18, 174, 56);
      ctx.textAlign = 'center';
      ctx.fillStyle = '#090d16';
      ctx.font = '900 24px "Segoe UI", Arial, sans-serif';
      ctx.fillText(row.tag, 153, y + 54);

      ctx.textAlign = 'left';
      ctx.fillStyle = row.color;
      ctx.font = '800 28px "Segoe UI", Arial, sans-serif';
      ctx.fillText(row.text, 260, y + 56);
    });
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function makePosterTexture(title: string, subtitle: string, accent: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 384;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 256, 384);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 10;
  ctx.strokeRect(12, 12, 232, 360);
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.arc(128, 138, 56, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f8fafc';
  ctx.textAlign = 'center';
  ctx.font = '900 30px "Segoe UI", Arial, sans-serif';
  ctx.fillText(title, 128, 258);
  ctx.fillStyle = accent;
  ctx.font = '700 20px "Segoe UI", Arial, sans-serif';
  ctx.fillText(subtitle, 128, 304);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

const StanchionPost: React.FC<{position: [number, number, number]}> = ({position}) => (
  <group position={position}>
    <mesh position={[0, 0.06, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[0.32, 0.36, 0.12, 14]} />
      <NoiseMaterial kind="metal" color="#d4af37" metalness={0.8} roughness={0.25} />
    </mesh>
    <mesh position={[0, 1.05, 0]} castShadow>
      <cylinderGeometry args={[0.07, 0.08, 1.9, 10]} />
      <NoiseMaterial kind="metal" color="#eab308" metalness={0.85} roughness={0.22} />
    </mesh>
    <mesh position={[0, 2.06, 0]} castShadow>
      <sphereGeometry args={[0.13, 12, 10]} />
      <NoiseMaterial kind="metal" color="#facc15" metalness={0.85} roughness={0.2} />
    </mesh>
  </group>
);

const VelvetRope: React.FC<{
  from: [number, number, number];
  to: [number, number, number];
}> = ({from, to}) => {
  const dx = to[0] - from[0];
  const dz = to[2] - from[2];
  const len = Math.hypot(dx, dz);
  const yaw = Math.atan2(dx, dz);
  const mx = (from[0] + to[0]) * 0.5;
  const mz = (from[2] + to[2]) * 0.5;
  return (
    <mesh position={[mx, 1.72, mz]} rotation={[Math.PI / 2, 0, -yaw]} castShadow>
      <cylinderGeometry args={[0.055, 0.055, len, 10]} />
      <NoiseMaterial kind="fabric" color="#b91c1c" repeat={[3, 1]} roughness={0.8} />
    </mesh>
  );
};

const ArcadeCabinet: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  accent?: string;
}> = ({position, rotationY = 0, accent = '#22d3ee'}) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    <RBox args={[1.55, 3.3, 1.45]} radius={0.08} position={[0, 1.65, 0]}>
      <NoiseMaterial kind="metal" color="#1e1b4b" metalness={0.4} roughness={0.35} />
    </RBox>
    <RBox args={[1.55, 0.48, 1.6]} radius={0.06} position={[0, 3.25, 0.08]}>
      <NoiseMaterial kind="metal" color="#312e81" metalness={0.4} roughness={0.35} />
    </RBox>
    {/* Neon marquee */}
    <mesh position={[0, 3.25, 0.9]}>
      <boxGeometry args={[1.25, 0.34, 0.04]} />
      <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={1.6} />
    </mesh>
    {/* Glowing CRT screen */}
    <mesh position={[0, 2.25, 0.74]} rotation={[-0.18, 0, 0]}>
      <boxGeometry args={[1.15, 0.88, 0.06]} />
      <meshStandardMaterial color="#0f172a" emissive={accent} emissiveIntensity={0.95} roughness={0.2} />
    </mesh>
    {/* Control deck */}
    <RBox args={[1.45, 0.16, 0.55]} radius={0.04} position={[0, 1.56, 0.82]}>
      <NoiseMaterial kind="metal" color="#334155" metalness={0.5} roughness={0.35} />
    </RBox>
    <mesh position={[-0.35, 1.75, 0.85]}>
      <cylinderGeometry args={[0.03, 0.03, 0.24, 8]} />
      <NoiseMaterial kind="metal" color="#e2e8f0" metalness={0.7} />
    </mesh>
    <mesh position={[-0.35, 1.88, 0.85]}>
      <sphereGeometry args={[0.075, 10, 8]} />
      <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={0.5} />
    </mesh>
  </group>
);

const BarStool: React.FC<{position: [number, number, number]}> = ({position}) => (
  <group position={position}>
    <mesh position={[0, 0.06, 0]} castShadow>
      <cylinderGeometry args={[0.38, 0.42, 0.1, 14]} />
      <NoiseMaterial kind="metal" color="#475569" metalness={0.75} roughness={0.25} />
    </mesh>
    <mesh position={[0, 0.68, 0]} castShadow>
      <cylinderGeometry args={[0.08, 0.09, 1.2, 10]} />
      <NoiseMaterial kind="metal" color="#94a3b8" metalness={0.8} roughness={0.22} />
    </mesh>
    <mesh position={[0, 1.32, 0]} castShadow>
      <cylinderGeometry args={[0.42, 0.4, 0.18, 16]} />
      <NoiseMaterial kind="fabric" color="#7c2d12" roughness={0.65} />
    </mesh>
  </group>
);

/**
 * Grounded 3D VIP Security Scanner Kiosk placed on the lounge floor (y = 0).
 */
export const VIPScannerPodium: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  status?: VIPScannerStatus;
}> = ({position, rotationY = 0, status = 'ready'}) => {
  const frame = useCurrentFrame();
  const blink = Math.floor(frame / 5) % 2 === 0;
  const glowColor =
    status === 'busted'
      ? blink
        ? '#ef4444'
        : '#f97316'
      : status === 'scanning'
        ? '#22d3ee'
        : '#a855f7';

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <RBox args={[1.25, 0.16, 1.05]} radius={0.04} position={[0, 0.08, 0]}>
        <NoiseMaterial kind="metal" color="#1e293b" metalness={0.65} roughness={0.35} />
      </RBox>
      <RBox args={[0.88, 2.05, 0.68]} radius={0.05} position={[0, 1.1, 0]}>
        <NoiseMaterial kind="metal" color="#0f172a" metalness={0.7} roughness={0.3} />
      </RBox>
      {/* Top angled scanner pad */}
      <RBox
        args={[1.05, 0.14, 0.85]}
        radius={0.04}
        position={[0, 2.15, 0.05]}
        rotation={[0.22, 0, 0]}
      >
        <NoiseMaterial kind="metal" color="#334155" metalness={0.6} roughness={0.3} />
      </RBox>
      <mesh position={[0, 2.23, 0.06]} rotation={[0.22, 0, 0]}>
        <boxGeometry args={[0.82, 0.04, 0.62]} />
        <meshStandardMaterial
          color={glowColor}
          emissive={glowColor}
          emissiveIntensity={2.0}
          roughness={0.18}
        />
      </mesh>
      {/* Front status LED strip */}
      <mesh position={[0, 1.35, 0.35]}>
        <boxGeometry args={[0.56, 0.14, 0.04]} />
        <meshStandardMaterial
          color={glowColor}
          emissive={glowColor}
          emissiveIntensity={2.2}
        />
      </mesh>
      <pointLight position={[0, 2.5, 0.4]} color={glowColor} intensity={5.5} distance={7} />
    </group>
  );
};

export interface VIPLoungeProps {
  screenMode?: VIPLoungeScreenMode;
  alertLights?: boolean;
  doorLocked?: boolean;
  scannerStatus?: VIPScannerStatus;
}

/**
 * Reusable Neon VIP Arcade & Party Lounge (`src/locations/VIPLounge.tsx`).
 * Interior room X: -10..+10, Z: -10.5..+10.5, Ceiling Y: 8.2.
 */
export const VIPLounge: React.FC<VIPLoungeProps> = ({
  screenMode = 'private_event',
  alertLights = false,
  doorLocked = true,
  scannerStatus = 'ready',
}) => {
  const frame = useCurrentFrame();
  const flash = alertLights && Math.floor(frame / 4) % 2 === 0;

  const privateTex = useMemo(() => makeVIPScreenTexture('private_event'), []);
  const bustedTex = useMemo(() => makeVIPScreenTexture('busted'), []);
  const screenTex = screenMode === 'private_event' ? privateTex : bustedTex;

  const poster1 = useMemo(() => makePosterTexture('VIP ONLY', 'NIGHT CLUB', '#e879f9'), []);
  const poster2 = useMemo(() => makePosterTexture('ARCADE', 'HIGH SCORE', '#22d3ee'), []);

  return (
    <group>
      <color attach="background" args={['#090714']} />
      <fog attach="fog" args={['#0c091a', 20, 48]} />

      {/* Balanced Warm/Cool Neon Lighting */}
      <ambientLight intensity={alertLights ? 0.56 : 0.76} color="#e2e8f0" />
      <hemisphereLight args={['#f3e8ff', '#272042', 0.68]} />
      <pointLight
        position={[0, 6.8, -1.2]}
        color={alertLights ? '#fca5a5' : '#fde68a'}
        intensity={alertLights ? 20 : 30}
        distance={28}
        decay={1.2}
      />
      <pointLight
        position={[0, 6.8, 4.8]}
        color="#c084fc"
        intensity={20}
        distance={24}
        decay={1.25}
      />
      <pointLight position={[5.5, 5.8, -2.5]} color="#f0abfc" intensity={14} distance={16} />
      <pointLight position={[12.5, 5.8, -3.0]} color="#38bdf8" intensity={20} distance={18} />

      {alertLights && (
        <>
          <pointLight
            position={[-5.5, 6.4, -2.5]}
            color="#ff2222"
            intensity={flash ? 38 : 6}
            distance={22}
          />
          <pointLight
            position={[5.5, 6.4, -2.5]}
            color="#2288ff"
            intensity={!flash ? 38 : 6}
            distance={22}
          />
        </>
      )}

      {/* Main Dark Slate Floor (X: -10..+10, Z: -10.5..+10.5) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[20.4, 21.4]} />
        <NoiseMaterial kind="concrete" color="#1e2436" repeat={[10, 10]} bumpScale={0.07} roughness={0.42} />
      </mesh>
      {/* Plush Burgundy VIP Carpet Runner with Gold Trim */}
      <RBox args={[7.4, 0.04, 15.8]} radius={0.02} position={[0, 0.02, -0.8]} castShadow={false}>
        <NoiseMaterial kind="fabric" color="#7f1d1d" repeat={[4, 8]} bumpScale={0.1} roughness={0.88} />
      </RBox>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-3.76, 0.03, -0.8]}>
        <planeGeometry args={[0.14, 15.8]} />
        <meshStandardMaterial color="#facc15" metalness={0.7} roughness={0.3} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[3.76, 0.03, -0.8]}>
        <planeGeometry args={[0.14, 15.8]} />
        <meshStandardMaterial color="#facc15" metalness={0.7} roughness={0.3} />
      </mesh>

      {/* Ceiling (Y = 8.2) & Neon Ceiling Light Strips */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 8.2, 0]}>
        <planeGeometry args={[20.6, 21.6]} />
        <NoiseMaterial kind="stucco" color="#111827" repeat={[8, 8]} bumpScale={0.06} />
      </mesh>
      {[-6.5, 0, 6.5].map((z, i) => (
        <mesh key={i} position={[0, 8.08, z]}>
          <boxGeometry args={[12.5, 0.12, 0.35]} />
          <meshStandardMaterial
            color="#ffffff"
            emissive={alertLights ? (flash ? '#ef4444' : '#3b82f6') : i % 2 === 0 ? '#e879f9' : '#22d3ee'}
            emissiveIntensity={1.7}
          />
        </mesh>
      ))}

      {/* Back Wall (Z = -10.5) + Baseboard */}
      <mesh position={[0, 4.1, -10.5]} receiveShadow>
        <planeGeometry args={[20.4, 8.2]} />
        <NoiseMaterial kind="stucco" color="#2b2542" repeat={[8, 3]} bumpScale={0.08} />
      </mesh>
      <RBox args={[20.2, 0.38, 0.18]} radius={0.02} position={[0, 0.19, -10.42]}>
        <NoiseMaterial kind="wood" color="#0f172a" repeat={[8, 1]} />
      </RBox>

      {/* Front Wall (Z = +10.5) */}
      <mesh position={[0, 4.1, 10.5]} rotation={[0, Math.PI, 0]} receiveShadow>
        <planeGeometry args={[20.4, 8.2]} />
        <NoiseMaterial kind="stucco" color="#2b2542" repeat={[8, 3]} bumpScale={0.08} />
      </mesh>

      {/* Left Wall (X = -10.0) + Neon Posters */}
      <mesh position={[-10.0, 4.1, 0]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[21.4, 8.2]} />
        <NoiseMaterial kind="stucco" color="#28223d" repeat={[8, 3]} bumpScale={0.08} />
      </mesh>
      <RBox args={[0.18, 0.38, 21.2]} radius={0.02} position={[-9.92, 0.19, 0]}>
        <NoiseMaterial kind="wood" color="#0f172a" repeat={[1, 8]} />
      </RBox>
      <group position={[-9.88, 4.5, -4.0]} rotation={[0, Math.PI / 2, 0]}>
        <RBox args={[2.1, 3.0, 0.12]} radius={0.03}>
          <NoiseMaterial kind="metal" color="#334155" metalness={0.6} />
        </RBox>
        <mesh position={[0, 0, 0.07]}>
          <planeGeometry args={[1.85, 2.75]} />
          <meshStandardMaterial map={poster1} emissive="#ffffff" emissiveMap={poster1} emissiveIntensity={0.45} />
        </mesh>
      </group>
      <group position={[-9.88, 4.5, 2.2]} rotation={[0, Math.PI / 2, 0]}>
        <RBox args={[2.1, 3.0, 0.12]} radius={0.03}>
          <NoiseMaterial kind="metal" color="#334155" metalness={0.6} />
        </RBox>
        <mesh position={[0, 0, 0.07]}>
          <planeGeometry args={[1.85, 2.75]} />
          <meshStandardMaterial map={poster2} emissive="#ffffff" emissiveMap={poster2} emissiveIntensity={0.45} />
        </mesh>
      </group>

      {/* Right Wall (X = +10.0) with Wide Open VIP Doorway at Z: -5.2 .. -0.8 */}
      <mesh position={[10.0, 4.1, -7.85]} rotation={[0, -Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[5.3, 8.2]} />
        <NoiseMaterial kind="stucco" color="#28223d" repeat={[3, 3]} />
      </mesh>
      <mesh position={[10.0, 4.1, 4.85]} rotation={[0, -Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[11.3, 8.2]} />
        <NoiseMaterial kind="stucco" color="#28223d" repeat={[5, 3]} />
      </mesh>
      <RBox args={[0.35, 3.0, 4.6]} radius={0.03} position={[10.0, 6.7, -3.0]}>
        <NoiseMaterial kind="stucco" color="#28223d" repeat={[2, 1]} />
      </RBox>
      {/* Neon Wall Trim Strip on Right Wall */}
      <mesh position={[9.86, 5.65, -7.85]}>
        <boxGeometry args={[0.08, 0.14, 4.8]} />
        <meshStandardMaterial color="#e879f9" emissive="#e879f9" emissiveIntensity={1.6} />
      </mesh>
      <mesh position={[9.86, 5.65, 4.85]}>
        <boxGeometry args={[0.08, 0.14, 10.6]} />
        <meshStandardMaterial color="#22d3ee" emissive="#22d3ee" emissiveIntensity={1.6} />
      </mesh>
      {/* Metallic Door Frame & Neon Arch Trim */}
      <RBox args={[0.4, 5.2, 0.3]} radius={0.04} position={[10.0, 2.6, -5.2]}>
        <NoiseMaterial kind="metal" color="#475569" metalness={0.6} />
      </RBox>
      <RBox args={[0.4, 5.2, 0.3]} radius={0.04} position={[10.0, 2.6, -0.8]}>
        <NoiseMaterial kind="metal" color="#475569" metalness={0.6} />
      </RBox>
      <RBox args={[0.4, 0.32, 4.7]} radius={0.04} position={[10.0, 5.2, -3.0]}>
        <NoiseMaterial kind="metal" color="#475569" metalness={0.6} />
      </RBox>
      {/* Glowing Door Lock Panel */}
      <group position={[9.8, 2.65, -5.55]}>
        <RBox args={[0.12, 0.65, 0.42]} radius={0.03}>
          <NoiseMaterial kind="metal" color="#0f172a" metalness={0.7} />
        </RBox>
        <mesh position={[-0.07, 0, 0]} rotation={[0, -Math.PI / 2, 0]}>
          <planeGeometry args={[0.3, 0.48]} />
          <meshStandardMaterial
            color={doorLocked ? '#ef4444' : '#22c55e'}
            emissive={doorLocked ? '#ef4444' : '#22c55e'}
            emissiveIntensity={1.8}
          />
        </mesh>
      </group>

      {/* Party Lobby Alcove beyond the VIP Doorway (X: 10..16.5, Z: -7..+1) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[13.2, 0, -3.0]}>
        <planeGeometry args={[6.8, 8.6]} />
        <NoiseMaterial kind="concrete" color="#334155" repeat={[4, 4]} />
      </mesh>
      <mesh position={[16.4, 4.1, -3.0]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[8.6, 8.2]} />
        <NoiseMaterial kind="brick" color="#3b1d3d" repeat={[4, 3]} />
      </mesh>

      {/* Giant Illuminated VIP Wall Screen on Back Wall (Z = -10.22) */}
      <group position={[0, 4.65, -10.22]}>
        <RBox args={[9.2, 4.0, 0.18]} radius={0.05}>
          <NoiseMaterial kind="metal" color="#0f172a" metalness={0.7} roughness={0.28} />
        </RBox>
        <mesh position={[0, 0, 0.1]}>
          <planeGeometry args={[8.75, 3.65]} />
          <meshStandardMaterial
            map={screenTex}
            emissive="#ffffff"
            emissiveMap={screenTex}
            emissiveIntensity={screenMode === 'busted' ? 1.0 : 0.9}
            roughness={0.85}
            metalness={0.0}
          />
        </mesh>
        <pointLight
          position={[0, 0, 1.5]}
          color={screenMode === 'busted' ? '#ef4444' : '#d946ef'}
          intensity={screenMode === 'busted' ? 10 : 7}
          distance={12}
        />
      </group>

      {/* VIP Security Scanner Podium */}
      <VIPScannerPodium position={[3.0, 0, -8.3]} rotationY={-0.25} status={scannerStatus} />

      {/* Velvet Rope Stanchions Framing Entrance Corridor */}
      <StanchionPost position={[7.4, 0, -0.5]} />
      <StanchionPost position={[9.2, 0, -0.5]} />
      <VelvetRope from={[7.4, 0, -0.5]} to={[9.2, 0, -0.5]} />
      <StanchionPost position={[7.4, 0, -5.6]} />
      <StanchionPost position={[9.2, 0, -5.6]} />
      <VelvetRope from={[7.4, 0, -5.6]} to={[9.2, 0, -5.6]} />

      {/* Left-Side Curved Leather VIP Booth Sofa & Low Glow Coffee Table */}
      <group position={[-7.6, 0, -3.4]} rotation={[0, Math.PI / 2, 0]}>
        <RBox args={[4.4, 0.85, 1.55]} radius={0.14} position={[0, 0.42, 0]}>
          <NoiseMaterial kind="fabric" color="#312e81" repeat={[3, 1]} roughness={0.62} />
        </RBox>
        <RBox args={[4.4, 1.25, 0.45]} radius={0.12} position={[0, 1.15, -0.55]}>
          <NoiseMaterial kind="fabric" color="#1e1b4b" repeat={[3, 1]} roughness={0.65} />
        </RBox>
        <RBox args={[0.45, 1.1, 1.55]} radius={0.1} position={[-2.1, 0.7, 0]}>
          <NoiseMaterial kind="fabric" color="#1e1b4b" />
        </RBox>
        <RBox args={[0.45, 1.1, 1.55]} radius={0.1} position={[2.1, 0.7, 0]}>
          <NoiseMaterial kind="fabric" color="#1e1b4b" />
        </RBox>
      </group>
      {/* Low Neon VIP Coffee Table */}
      <group position={[-5.4, 0, -3.4]}>
        <RBox args={[1.35, 0.14, 2.7]} radius={0.04} position={[0, 0.82, 0]}>
          <NoiseMaterial kind="metal" color="#0f172a" metalness={0.65} roughness={0.22} />
        </RBox>
        <mesh position={[0, 0.73, 0]}>
          <boxGeometry args={[1.25, 0.05, 2.6]} />
          <meshStandardMaterial color="#e879f9" emissive="#e879f9" emissiveIntensity={1.4} />
        </mesh>
        {[-0.45, 0.45].map((lx) =>
          [-1.05, 1.05].map((lz) => (
            <mesh key={`${lx}-${lz}`} position={[lx, 0.4, lz]} castShadow>
              <cylinderGeometry args={[0.06, 0.06, 0.78, 8]} />
              <NoiseMaterial kind="metal" color="#94a3b8" metalness={0.8} />
            </mesh>
          )),
        )}
      </group>

      {/* Retro Neon Arcade Cabinets on Left Wall */}
      <ArcadeCabinet position={[-8.3, 0, -8.0]} rotationY={0.45} accent="#22d3ee" />
      <ArcadeCabinet position={[-8.4, 0, 1.8]} rotationY={Math.PI / 2 - 0.15} accent="#e879f9" />

      {/* VIP Drink Bar Counter & Stools on Front-Right */}
      <group position={[8.2, 0, 4.4]} rotation={[0, -Math.PI / 2, 0]}>
        <RBox args={[4.4, 1.85, 1.35]} radius={0.06} position={[0, 0.92, 0]}>
          <NoiseMaterial kind="wood" color="#3b1d2e" repeat={[3, 1]} bumpScale={0.08} />
        </RBox>
        <RBox args={[4.6, 0.16, 1.55]} radius={0.04} position={[0, 1.9, 0]}>
          <NoiseMaterial kind="concrete" color="#1e293b" repeat={[3, 1]} roughness={0.28} />
        </RBox>
        <mesh position={[0, 1.78, 0.71]}>
          <boxGeometry args={[4.3, 0.08, 0.04]} />
          <meshStandardMaterial color="#22d3ee" emissive="#22d3ee" emissiveIntensity={1.6} />
        </mesh>
      </group>
      <BarStool position={[6.5, 0, 3.2]} />
      <BarStool position={[6.5, 0, 5.4]} />

      {/* Potted Neon Corner Plants */}
      {[-8.6, 8.6].map((px) => (
        <group key={px} position={[px, 0, -9.2]}>
          <mesh position={[0, 0.6, 0]} castShadow>
            <cylinderGeometry args={[0.56, 0.42, 1.2, 14]} />
            <NoiseMaterial kind="metal" color="#334155" metalness={0.6} />
          </mesh>
          <mesh position={[0, 1.48, 0]} castShadow>
            <sphereGeometry args={[0.78, 12, 10]} />
            <NoiseMaterial kind="foliage" color="#15803d" repeat={[2, 2]} bumpScale={0.12} />
          </mesh>
          <mesh position={[0.28, 1.82, 0.15]} castShadow>
            <sphereGeometry args={[0.48, 10, 8]} />
            <NoiseMaterial kind="foliage" color="#22c55e" repeat={[2, 2]} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

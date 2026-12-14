import React, {useMemo} from 'react';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {useCurrentFrame} from 'remotion';
import {NoiseMaterial} from '../materials/robloxMaterials';

export type SmartboardMode = 'leaked_dm' | 'bryce_exposed';

function makeSmartboardTexture(mode: SmartboardMode): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  if (mode === 'leaked_dm') {
    // Sleek dark-mode chat screenshot projected onto class smartboard
    ctx.fillStyle = '#0b1120';
    ctx.fillRect(0, 0, 1024, 512);

    // Top bar
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, 0, 1024, 86);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(0, 82, 1024, 6);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#fbbf24';
    ctx.font = '900 32px "Segoe UI", Arial, sans-serif';
    ctx.fillText('SCREEN CAST  |  ROOM 204', 36, 54);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#f87171';
    ctx.font = '800 28px "Segoe UI", Arial, sans-serif';
    ctx.fillText('12:18 AM  •  LEAKED DM', 988, 54);

    // Sender card
    ctx.fillStyle = '#172554';
    ctx.fillRect(48, 120, 928, 92);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 4;
    ctx.strokeRect(48, 120, 928, 92);

    // Avatar circle
    ctx.fillStyle = '#22c55e';
    ctx.beginPath();
    ctx.arc(106, 166, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.font = '900 28px "Segoe UI", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Z', 106, 176);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 34px "Segoe UI", Arial, sans-serif';
    ctx.fillText('@ZACK_MVP', 154, 162);
    ctx.fillStyle = '#93c5fd';
    ctx.font = '700 22px "Segoe UI", Arial, sans-serif';
    ctx.fillText('VARSITY ESPORTS CAPTAIN  •  DIRECT MESSAGE', 154, 194);

    // Spicy PG-13 message bubble
    ctx.fillStyle = '#2563eb';
    ctx.fillRect(68, 240, 888, 152);
    ctx.strokeStyle = '#60a5fa';
    ctx.lineWidth = 4;
    ctx.strokeRect(68, 240, 888, 152);

    ctx.fillStyle = '#ffffff';
    ctx.font = '800 40px "Segoe UI", Arial, sans-serif';
    ctx.fillText('"Sneak out at midnight... nobody', 102, 304);
    ctx.fillText('is home right now."', 102, 358);

    // Footer warning
    ctx.fillStyle = '#7f1d1d';
    ctx.fillRect(48, 418, 928, 62);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fecaca';
    ctx.font = '900 28px "Segoe UI", Arial, sans-serif';
    ctx.fillText('CROPPED SCREENSHOT  •  DEVICE: UNKNOWN', 512, 458);
  } else {
    // Climax: Bryce's live phone screen exposed!
    ctx.fillStyle = '#180912';
    ctx.fillRect(0, 0, 1024, 512);

    // Alert header
    ctx.fillStyle = '#991b1b';
    ctx.fillRect(0, 0, 1024, 88);
    ctx.fillStyle = '#22d3ee';
    ctx.fillRect(0, 84, 1024, 6);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#fef08a';
    ctx.font = '900 30px "Segoe UI", Arial, sans-serif';
    ctx.fillText('LIVE MIRROR  |  BRYCE_PHONE', 36, 54);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#67e8f9';
    ctx.font = '800 24px "Segoe UI", Arial, sans-serif';
    ctx.fillText('REC  •  UNEDITED', 988, 54);

    const rows = [
      {
        bg: '#450a0a',
        border: '#ef4444',
        tag: 'FILE 1',
        text: 'FAKE_ZACK_DM.PNG  (EDITED 10M AGO)',
        color: '#fecaca',
      },
      {
        bg: '#172554',
        border: '#38bdf8',
        tag: 'RECEIPT',
        text: 'PAID $250 FOR FAKE RANK BOOST',
        color: '#bae6fd',
      },
      {
        bg: '#3b0764',
        border: '#c084fc',
        tag: 'DRAFT',
        text: 'MEME: "MS. VANCE = CLUELESS NPC"',
        color: '#f3e8ff',
      },
    ];

    rows.forEach((row, idx) => {
      const y = 114 + idx * 116;
      ctx.fillStyle = row.bg;
      ctx.fillRect(44, y, 936, 94);
      ctx.strokeStyle = row.border;
      ctx.lineWidth = 4;
      ctx.strokeRect(44, y, 936, 94);

      ctx.fillStyle = row.border;
      ctx.fillRect(62, y + 20, 134, 54);
      ctx.textAlign = 'center';
      ctx.fillStyle = '#090d16';
      ctx.font = '900 24px "Segoe UI", Arial, sans-serif';
      ctx.fillText(row.tag, 129, y + 55);

      ctx.textAlign = 'left';
      ctx.fillStyle = row.color;
      ctx.font = '800 28px "Segoe UI", Arial, sans-serif';
      ctx.fillText(row.text, 218, y + 57);
    });

    ctx.textAlign = 'center';
    ctx.fillStyle = '#22d3ee';
    ctx.font = '800 24px "Segoe UI", Arial, sans-serif';
    ctx.fillText('ADMIN OVERRIDE: ZACK_MVP  •  AUTO-SAVED TO CLOUD', 512, 488);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Illuminated 3D Classroom Smartboard Display mounted onto the front whiteboard.
 */
export const ClassroomSmartboardOverlay: React.FC<{
  mode: SmartboardMode;
  position?: [number, number, number];
}> = ({mode, position = [0, 3.8, -10.66]}) => {
  const frame = useCurrentFrame();
  const leakedTex = useMemo(() => makeSmartboardTexture('leaked_dm'), []);
  const exposedTex = useMemo(() => makeSmartboardTexture('bryce_exposed'), []);
  const tex = mode === 'leaked_dm' ? leakedTex : exposedTex;

  const bezelGeo = useMemo(() => new RoundedBoxGeometry(8.5, 3.55, 0.14, 2, 0.04), []);
  const pulse =
    mode === 'bryce_exposed'
      ? 0.9 + Math.sin(frame * 0.45) * 0.18
      : 0.85;

  return (
    <group position={position}>
      <mesh geometry={bezelGeo} castShadow>
        <NoiseMaterial kind="metal" color="#0f172a" metalness={0.7} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0, 0.08]}>
        <planeGeometry args={[8.1, 3.25]} />
        <meshStandardMaterial
          map={tex}
          emissive="#ffffff"
          emissiveMap={tex}
          emissiveIntensity={pulse}
          roughness={0.22}
        />
      </mesh>
      <pointLight
        position={[0, 0, 1.4]}
        color={mode === 'bryce_exposed' ? '#38bdf8' : '#60a5fa'}
        intensity={mode === 'bryce_exposed' ? 9.5 : 5.5}
        distance={10}
      />
    </group>
  );
};

export type DeviceScreenKind = 'editing' | 'mirroring' | 'chat';

function makeDeviceScreenTexture(kind: DeviceScreenKind): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 384;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = kind === 'editing' ? '#2a0a12' : kind === 'mirroring' ? '#082f49' : '#0f172a';
  ctx.fillRect(0, 0, 256, 384);

  ctx.fillStyle = kind === 'editing' ? '#ef4444' : kind === 'mirroring' ? '#22d3ee' : '#3b82f6';
  ctx.fillRect(0, 0, 256, 56);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#090d16';
  ctx.font = '900 22px "Segoe UI", Arial, sans-serif';
  ctx.fillText(
    kind === 'editing' ? 'EDIT DM' : kind === 'mirroring' ? 'BT SYNC' : 'CLASS CHAT',
    128,
    36,
  );

  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(24, 84, 208, 72);
  ctx.fillStyle = kind === 'mirroring' ? '#06b6d4' : '#334155';
  ctx.fillRect(24, 176, 208, 72);
  ctx.fillStyle = kind === 'editing' ? '#991b1b' : '#1e293b';
  ctx.fillRect(24, 268, 208, 72);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Grounded/handheld 3D Phone or Gaming Tablet prop.
 */
export const TabletDeviceProp: React.FC<{
  position: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  kind?: DeviceScreenKind;
}> = ({position, rotation = [0, 0, 0], scale = 1, kind = 'mirroring'}) => {
  const tex = useMemo(() => makeDeviceScreenTexture(kind), [kind]);
  const bodyGeo = useMemo(() => new RoundedBoxGeometry(0.56, 0.84, 0.06, 2, 0.03), []);

  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh geometry={bodyGeo} castShadow>
        <NoiseMaterial kind="metal" color="#111827" metalness={0.75} roughness={0.28} />
      </mesh>
      <mesh position={[0, 0, 0.034]}>
        <planeGeometry args={[0.48, 0.74]} />
        <meshStandardMaterial
          map={tex}
          emissive="#ffffff"
          emissiveMap={tex}
          emissiveIntensity={1.05}
          roughness={0.18}
        />
      </mesh>
    </group>
  );
};

/**
 * Grounded 3D School Backpack placed flush on floor (y = 0).
 */
export const BackpackProp: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  color?: string;
}> = ({position, rotationY = 0, color = '#2563eb'}) => {
  const mainGeo = useMemo(() => new RoundedBoxGeometry(0.76, 0.96, 0.44, 2, 0.1), []);
  const pocketGeo = useMemo(() => new RoundedBoxGeometry(0.6, 0.46, 0.16, 2, 0.06), []);

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh geometry={mainGeo} position={[0, 0.48, 0]} castShadow receiveShadow>
        <NoiseMaterial kind="fabric" color={color} repeat={[1, 1]} roughness={0.72} />
      </mesh>
      <mesh geometry={pocketGeo} position={[0, 0.34, 0.25]} castShadow>
        <NoiseMaterial kind="fabric" color="#1e293b" repeat={[1, 1]} roughness={0.75} />
      </mesh>
      <mesh position={[0, 1.0, -0.05]} castShadow>
        <boxGeometry args={[0.26, 0.12, 0.08]} />
        <NoiseMaterial kind="fabric" color="#0f172a" roughness={0.8} />
      </mesh>
    </group>
  );
};

/**
 * Grounded 3D Soda Can prop for student desks (bottom at y = 0).
 */
export const SodaCanProp: React.FC<{
  position: [number, number, number];
  color?: string;
}> = ({position, color = '#ef4444'}) => (
  <group position={position}>
    <mesh position={[0, 0.18, 0]} castShadow>
      <cylinderGeometry args={[0.11, 0.11, 0.36, 12]} />
      <NoiseMaterial kind="metal" color={color} metalness={0.65} roughness={0.25} />
    </mesh>
    <mesh position={[0, 0.37, 0]}>
      <cylinderGeometry args={[0.095, 0.11, 0.03, 12]} />
      <NoiseMaterial kind="metal" color="#e2e8f0" metalness={0.8} roughness={0.2} />
    </mesh>
  </group>
);

/**
 * Grounded AV / Bluetooth Router Cart placed flush on classroom floor (y = 0).
 */
export const AudioVisualCartProp: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  activeAlert?: boolean;
}> = ({position, rotationY = 0, activeAlert = false}) => {
  const frame = useCurrentFrame();
  const blink = Math.floor(frame / 6) % 2 === 0;
  const bodyGeo = useMemo(() => new RoundedBoxGeometry(1.7, 1.85, 1.15, 2, 0.05), []);
  const routerGeo = useMemo(() => new RoundedBoxGeometry(0.95, 0.22, 0.65, 2, 0.03), []);

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh geometry={bodyGeo} position={[0, 0.925, 0]} castShadow receiveShadow>
        <NoiseMaterial kind="metal" color="#334155" metalness={0.45} roughness={0.42} />
      </mesh>
      <mesh geometry={routerGeo} position={[0, 1.96, 0]} castShadow>
        <NoiseMaterial kind="metal" color="#0f172a" metalness={0.65} roughness={0.3} />
      </mesh>
      {/* Twin antennas */}
      {[-0.32, 0.32].map((ax, i) => (
        <mesh key={i} position={[ax, 2.25, -0.18]} castShadow>
          <cylinderGeometry args={[0.025, 0.03, 0.48, 8]} />
          <NoiseMaterial kind="metal" color="#1e293b" metalness={0.7} />
        </mesh>
      ))}
      {/* Glowing LED bar */}
      <mesh position={[0, 1.98, 0.33]}>
        <boxGeometry args={[0.58, 0.07, 0.03]} />
        <meshStandardMaterial
          color={activeAlert ? (blink ? '#22d3ee' : '#ef4444') : '#38bdf8'}
          emissive={activeAlert ? (blink ? '#22d3ee' : '#ef4444') : '#38bdf8'}
          emissiveIntensity={2.0}
        />
      </mesh>
    </group>
  );
};

/**
 * Grounded Potted Classroom Plant (bottom at y = 0).
 */
export const PottedPlantProp: React.FC<{
  position: [number, number, number];
}> = ({position}) => (
  <group position={position}>
    <mesh position={[0, 0.55, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[0.52, 0.38, 1.1, 14]} />
      <NoiseMaterial kind="concrete" color="#b45309" repeat={[2, 1]} bumpScale={0.08} />
    </mesh>
    <mesh position={[0, 1.35, 0]} castShadow>
      <sphereGeometry args={[0.72, 12, 10]} />
      <NoiseMaterial kind="foliage" color="#15803d" repeat={[2, 2]} bumpScale={0.12} />
    </mesh>
    <mesh position={[0.35, 1.65, 0.2]} castShadow>
      <sphereGeometry args={[0.48, 10, 8]} />
      <NoiseMaterial kind="foliage" color="#22c55e" repeat={[2, 2]} bumpScale={0.1} />
    </mesh>
    <mesh position={[-0.32, 1.58, -0.18]} castShadow>
      <sphereGeometry args={[0.45, 10, 8]} />
      <NoiseMaterial kind="foliage" color="#166534" repeat={[2, 2]} bumpScale={0.1} />
    </mesh>
  </group>
);

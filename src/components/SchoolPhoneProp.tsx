import React, {useMemo} from 'react';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {useCurrentFrame} from 'remotion';
import {NoiseMaterial} from '../materials/robloxMaterials';

export type PhoneScreenMode =
  | 'entrance'
  | 'entrance_date_focus'
  | 'entrance_figure'
  | 'classroom_overhead';

function makePhonePhotoTexture(mode: PhoneScreenMode): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 960;
  const ctx = canvas.getContext('2d')!;

  // Dark phone UI background
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 512, 960);

  // Top status/date header bar
  const highlightDate = mode === 'entrance_date_focus';
  ctx.fillStyle = highlightDate ? '#450a0a' : '#1e293b';
  ctx.fillRect(0, 0, 512, 138);

  ctx.textAlign = 'center';
  ctx.fillStyle = highlightDate ? '#fca5a5' : '#94a3b8';
  ctx.font = '700 26px "Segoe UI", Arial, sans-serif';
  ctx.fillText('IMG_0419.JPG', 256, 46);

  ctx.fillStyle = highlightDate ? '#ff3b3b' : '#f8fafc';
  ctx.font = highlightDate
    ? '900 38px "Segoe UI", Arial, sans-serif'
    : '700 32px "Segoe UI", Arial, sans-serif';
  ctx.fillText(
    mode === 'classroom_overhead' ? 'JUST NOW • 08:22 AM' : 'TOMORROW • 08:15 AM',
    256,
    102,
  );

  // Photo viewport
  const vx = 24;
  const vy = 160;
  const vw = 464;
  const vh = 680;

  ctx.save();
  ctx.beginPath();
  ctx.rect(vx, vy, vw, vh);
  ctx.clip();

  if (mode === 'classroom_overhead') {
    // Elevated classroom view
    ctx.fillStyle = '#7c5c3e';
    ctx.fillRect(vx, vy, vw, vh);

    // Desks grid
    ctx.fillStyle = '#a16207';
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 3; c++) {
        const dx = vx + 55 + c * 135;
        const dy = vy + 180 + r * 170;
        ctx.fillRect(dx, dy, 84, 52);
        // Student head looking toward Ethan (bottom-right)
        ctx.fillStyle = '#f5dec9';
        ctx.beginPath();
        ctx.arc(dx + 42, dy + 72, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(dx + 28, dy + 62, 28, 12);
        ctx.fillStyle = '#a16207';
      }
    }

    // Ethan standing alone near front-center looking up
    ctx.fillStyle = '#64748b';
    ctx.fillRect(vx + 205, vy + 520, 54, 62);
    ctx.fillStyle = '#f5dec9';
    ctx.beginPath();
    ctx.arc(vx + 232, vy + 505, 22, 0, Math.PI * 2);
    ctx.fill();

    // Subtle security REC border
    ctx.strokeStyle = 'rgba(239, 68, 68, 0.75)';
    ctx.lineWidth = 4;
    ctx.strokeRect(vx + 12, vy + 12, vw - 24, vh - 24);
  } else {
    // School exterior photo
    // Sky
    const skyGrad = ctx.createLinearGradient(0, vy, 0, vy + 320);
    skyGrad.addColorStop(0, '#60a5fa');
    skyGrad.addColorStop(1, '#bae6fd');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(vx, vy, vw, 340);

    // School brick building backdrop
    ctx.fillStyle = '#9f4337';
    ctx.fillRect(vx + 20, vy + 120, vw - 40, 320);
    // White portico & doors
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(vx + 145, vy + 170, 174, 250);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(vx + 175, vy + 240, 114, 160);

    // Walkway ground
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(vx, vy + 420, vw, 260);

    const zoom = mode === 'entrance_figure' ? 1.28 : 1.0;
    ctx.save();
    ctx.translate(vx + vw / 2, vy + 430);
    ctx.scale(zoom, zoom);

    // Dark-clad mysterious figure standing behind Ethan (subtle in normal, clear in entrance_figure)
    ctx.globalAlpha = mode === 'entrance_figure' ? 0.96 : 0.48;
    // Dark torso & legs
    ctx.fillStyle = '#090d16';
    ctx.fillRect(-10, -145, 58, 120);
    // Indistinct shadowed head
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(19, -172, 25, 0, Math.PI * 2);
    ctx.fill();
    // Red highlight ring in figure zoom
    if (mode === 'entrance_figure') {
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(19, -120, 74, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Ethan in foreground (grey hoodie, brown floof hair)
    ctx.globalAlpha = 1.0;
    ctx.fillStyle = '#334155';
    ctx.fillRect(-46, -15, 56, 70); // legs
    ctx.fillStyle = '#64748b';
    ctx.fillRect(-52, -105, 68, 92); // grey hoodie torso
    ctx.fillStyle = '#f5dec9';
    ctx.beginPath();
    ctx.arc(-18, -135, 28, 0, Math.PI * 2); // head
    ctx.fill();
    ctx.fillStyle = '#5c3a21';
    ctx.beginPath();
    ctx.arc(-18, -148, 28, Math.PI, 0); // brown hair
    ctx.fill();
    ctx.restore();
  }

  ctx.restore();

  // Bottom photo action bar
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(0, 860, 512, 100);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 24px "Segoe UI", Arial, sans-serif';
  ctx.fillText('SHARED WITH OAKWOOD HIGH', 256, 916);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export interface SchoolPhonePropProps {
  position: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  mode?: PhoneScreenMode;
  vibrating?: boolean;
}

/**
 * Grounded 3D smartphone prop displaying the mystery school photograph.
 */
export const SchoolPhoneProp: React.FC<SchoolPhonePropProps> = ({
  position,
  rotation = [0, 0, 0],
  scale = 1,
  mode = 'entrance',
  vibrating = false,
}) => {
  const frame = useCurrentFrame();
  const bodyGeo = useMemo(() => new RoundedBoxGeometry(0.46, 0.86, 0.055, 2, 0.03), []);
  const tex = useMemo(() => makePhonePhotoTexture(mode), [mode]);

  const vibX = vibrating ? Math.sin(frame * 2.8) * 0.02 : 0;
  const vibY = vibrating ? Math.cos(frame * 3.3) * 0.015 : 0;

  return (
    <group
      position={[position[0] + vibX, position[1] + vibY, position[2]]}
      rotation={rotation}
      scale={scale}
    >
      <mesh geometry={bodyGeo} castShadow>
        <NoiseMaterial kind="metal" color="#111827" metalness={0.75} roughness={0.28} />
      </mesh>
      <mesh position={[0, 0, 0.03]}>
        <planeGeometry args={[0.41, 0.78]} />
        <meshStandardMaterial
          map={tex}
          emissive="#ffffff"
          emissiveMap={tex}
          emissiveIntensity={0.95}
          roughness={0.2}
        />
      </mesh>
    </group>
  );
};

import React, {useMemo} from 'react';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {useCurrentFrame} from 'remotion';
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
  radius = 0.06,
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

function makeBakerySignTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#3b2313';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 14;
  ctx.strokeRect(12, 12, canvas.width - 24, canvas.height - 24);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 66px "Georgia", serif';
  ctx.fillStyle = '#fef3c7';
  ctx.fillText("TONY'S BAKERY", canvas.width / 2, 92);

  ctx.font = '700 34px "Segoe UI", Arial, sans-serif';
  ctx.fillStyle = '#fbbf24';
  ctx.fillText('HOT MIDNIGHT GLAZED BUNS', canvas.width / 2, 174);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Grounded/held 3D tray of freshly baked, thick-glazed golden cinnamon buns.
 * Features metallic tray rim, 6 swirled buns, glossy white glaze, and rising steam.
 */
export const CinnamonBunTrayProp: React.FC<{
  position: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  steaming?: boolean;
}> = ({position, rotation = [0, 0, 0], scale = 1, steaming = true}) => {
  const frame = useCurrentFrame();
  const bunOffsets: Array<[number, number]> = [
    [-0.42, -0.22],
    [0.0, -0.22],
    [0.42, -0.22],
    [-0.42, 0.22],
    [0.0, 0.22],
    [0.42, 0.22],
  ];

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Steel Baking Sheet Base & Raised Rim */}
      <RBox args={[1.42, 0.08, 0.96]} radius={0.03} position={[0, 0.04, 0]}>
        <NoiseMaterial kind="metal" color="#cbd5e1" metalness={0.75} roughness={0.28} />
      </RBox>
      <RBox args={[1.48, 0.1, 0.07]} radius={0.02} position={[0, 0.07, -0.46]}>
        <NoiseMaterial kind="metal" color="#94a3b8" metalness={0.75} roughness={0.3} />
      </RBox>
      <RBox args={[1.48, 0.1, 0.07]} radius={0.02} position={[0, 0.07, 0.46]}>
        <NoiseMaterial kind="metal" color="#94a3b8" metalness={0.75} roughness={0.3} />
      </RBox>
      <RBox args={[0.07, 0.1, 0.96]} radius={0.02} position={[-0.71, 0.07, 0]}>
        <NoiseMaterial kind="metal" color="#94a3b8" metalness={0.75} roughness={0.3} />
      </RBox>
      <RBox args={[0.07, 0.1, 0.96]} radius={0.02} position={[0.71, 0.07, 0]}>
        <NoiseMaterial kind="metal" color="#94a3b8" metalness={0.75} roughness={0.3} />
      </RBox>

      {/* 6 Golden Cinnamon Buns + Thick Cream Glaze */}
      {bunOffsets.map(([bx, bz], i) => (
        <group key={i} position={[bx, 0.19, bz]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.17, 0.19, 0.22, 14]} />
            <NoiseMaterial kind="stucco" color="#c67c32" repeat={[1, 1]} bumpScale={0.06} roughness={0.62} />
          </mesh>
          {/* Cinnamon swirl ring */}
          <mesh position={[0, 0.11, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.09, 0.032, 8, 16]} />
            <NoiseMaterial kind="stucco" color="#6b3410" roughness={0.65} />
          </mesh>
          {/* Glossy thick glaze cap */}
          <mesh position={[0, 0.125, 0]}>
            <cylinderGeometry args={[0.145, 0.16, 0.04, 14]} />
            <meshStandardMaterial color="#fffbeb" roughness={0.18} metalness={0.05} />
          </mesh>
        </group>
      ))}

      {/* Subtle warm golden glow from fresh buns */}
      <pointLight position={[0, 0.55, 0]} color="#ffcf70" intensity={3.2} distance={4.0} />

      {/* Gentle rising steam puffs */}
      {steaming &&
        [0, 1, 2].map((s) => {
          const cycle = ((frame * 0.035 + s * 0.33) % 1);
          const sy = 0.42 + cycle * 0.85;
          const sx = (s - 1) * 0.32 + Math.sin(frame * 0.1 + s) * 0.06;
          const sc = 0.09 + cycle * 0.1;
          const op = (1 - cycle) * 0.38;
          return (
            <mesh key={s} position={[sx, sy, 0]}>
              <sphereGeometry args={[sc, 8, 8]} />
              <meshStandardMaterial color="#ffffff" transparent opacity={op} roughness={1} />
            </mesh>
          );
        })}
    </group>
  );
};

export interface BakeryInteriorProps {
  /** Whether the back door is swung open showing the night sky outside */
  backDoorOpen?: boolean;
  /** Whether the extra tray on the prep table is shown */
  showTableTray?: boolean;
}

/**
 * Reusable Warm Artisan Bakery Kitchen (`src/locations/BakeryInterior.tsx`).
 * Features a glowing brick oven, butcher-block prep island, flour sacks,
 * hanging copper pendant lamps, and an open back door revealing the night sky.
 */
export const BakeryInterior: React.FC<BakeryInteriorProps> = ({
  backDoorOpen = true,
  showTableTray = true,
}) => {
  const signTex = useMemo(() => makeBakerySignTexture(), []);

  return (
    <group>
      {/* Night skybox visible through the back door & window */}
      <RobloxSkybox mode="night" driftSpeed={0.008} />
      <fog attach="fog" args={['#1d140e', 20, 56]} />

      {/* Warm golden bakery ambient + cool moonlight contrast from back door */}
      <ambientLight intensity={0.7} color="#ffe8c2" />
      <hemisphereLight args={['#ffd9a0', '#3d2817', 0.65]} />
      <pointLight position={[0, 7.6, -2.5]} color="#ffdfb3" intensity={36} distance={24} castShadow />
      <pointLight position={[4.5, 4.2, -5.5]} color="#ff922b" intensity={18} distance={14} />
      <directionalLight position={[-5, 6, -14]} intensity={0.85} color="#7aa2f7" castShadow />

      {/* Warm Terracotta/Hardwood Floor + Kitchen Floor Mat */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 2]} receiveShadow>
        <planeGeometry args={[36, 36]} />
        <NoiseMaterial kind="wood" color="#7c4e2b" repeat={[12, 12]} bumpScale={0.08} roughness={0.72} />
      </mesh>
      <RBox args={[5.4, 0.05, 3.2]} radius={0.02} position={[0.6, 0.025, -4.4]}>
        <NoiseMaterial kind="fabric" color="#475569" repeat={[4, 2]} bumpScale={0.06} roughness={0.92} />
      </RBox>

      {/* Left & Right Stucco Walls */}
      <mesh position={[-8.5, 4.8, 3]} receiveShadow>
        <boxGeometry args={[0.8, 9.6, 30]} />
        <NoiseMaterial kind="stucco" color="#f2e5d0" repeat={[9, 3]} bumpScale={0.08} roughness={0.85} />
      </mesh>
      <mesh position={[8.5, 4.8, 3]} receiveShadow>
        <boxGeometry args={[0.8, 9.6, 30]} />
        <NoiseMaterial kind="stucco" color="#f2e5d0" repeat={[9, 3]} bumpScale={0.08} roughness={0.85} />
      </mesh>

      {/* Ceiling + Exposed Timber Beams */}
      <mesh position={[0, 9.6, 3]}>
        <boxGeometry args={[18, 0.6, 30]} />
        <NoiseMaterial kind="wood" color="#3b2313" repeat={[6, 9]} bumpScale={0.08} roughness={0.82} />
      </mesh>
      {[-6.5, -2.0, 2.5].map((bz) => (
        <RBox key={bz} args={[17.2, 0.5, 0.55]} radius={0.05} position={[0, 9.15, bz]}>
          <NoiseMaterial kind="wood" color="#4a2e1b" repeat={[4, 1]} bumpScale={0.08} roughness={0.8} />
        </RBox>
      ))}

      {/* Back Brick Wall Split Around Back Door (x = -4.8) & Window (x = +1.8) */}
      {/* Left edge pier */}
      <mesh position={[-7.4, 4.8, -9.0]} receiveShadow>
        <boxGeometry args={[2.2, 9.6, 0.7]} />
        <NoiseMaterial kind="brick" color="#8c3b2b" repeat={[1, 3]} bumpScale={0.12} roughness={0.85} />
      </mesh>
      {/* Header above back door */}
      <mesh position={[-4.8, 7.6, -9.0]} receiveShadow>
        <boxGeometry args={[3.2, 4.0, 0.7]} />
        <NoiseMaterial kind="brick" color="#8c3b2b" repeat={[2, 2]} bumpScale={0.12} roughness={0.85} />
      </mesh>
      {/* Center-right wall behind prep table & oven */}
      <mesh position={[2.6, 4.8, -9.0]} receiveShadow>
        <boxGeometry args={[11.8, 9.6, 0.7]} />
        <NoiseMaterial kind="brick" color="#8c3b2b" repeat={[5, 3]} bumpScale={0.12} roughness={0.85} />
      </mesh>

      {/* Wall Baseboards */}
      <mesh position={[-8.06, 0.22, 0]}>
        <boxGeometry args={[0.08, 0.44, 19.8]} />
        <NoiseMaterial kind="wood" color="#3b2313" roughness={0.8} />
      </mesh>
      <mesh position={[8.06, 0.22, 0]}>
        <boxGeometry args={[0.08, 0.44, 19.8]} />
        <NoiseMaterial kind="wood" color="#3b2313" roughness={0.8} />
      </mesh>
      <mesh position={[2.6, 0.22, -8.62]}>
        <boxGeometry args={[11.8, 0.44, 0.08]} />
        <NoiseMaterial kind="wood" color="#3b2313" roughness={0.8} />
      </mesh>

      {/* Back Door Frame + Swinging Wooden Door */}
      <RBox args={[0.22, 5.7, 0.82]} radius={0.04} position={[-6.25, 2.85, -9.0]}>
        <NoiseMaterial kind="wood" color="#f8fafc" roughness={0.65} />
      </RBox>
      <RBox args={[0.22, 5.7, 0.82]} radius={0.04} position={[-3.35, 2.85, -9.0]}>
        <NoiseMaterial kind="wood" color="#f8fafc" roughness={0.65} />
      </RBox>
      <RBox args={[3.15, 0.24, 0.82]} radius={0.04} position={[-4.8, 5.65, -9.0]}>
        <NoiseMaterial kind="wood" color="#f8fafc" roughness={0.65} />
      </RBox>
      <group position={[-6.15, 0, -8.95]} rotation={[0, backDoorOpen ? 1.15 : 0, 0]}>
        <RBox args={[2.7, 5.5, 0.18]} radius={0.04} position={[1.35, 2.75, 0]}>
          <NoiseMaterial kind="wood" color="#5c3a21" repeat={[1, 2]} bumpScale={0.09} roughness={0.76} />
        </RBox>
        <mesh position={[2.4, 2.7, 0.14]}>
          <sphereGeometry args={[0.13, 10, 10]} />
          <NoiseMaterial kind="metal" color="#eab308" metalness={0.8} roughness={0.25} />
        </mesh>
      </group>

      {/* Framed Bakery Sign on Back Wall */}
      <group position={[0.4, 6.6, -8.62]}>
        <RBox args={[4.8, 1.7, 0.14]} radius={0.04}>
          <NoiseMaterial kind="wood" color="#2e1c10" roughness={0.75} />
        </RBox>
        <mesh position={[0, 0, 0.08]}>
          <planeGeometry args={[4.45, 1.45]} />
          <meshBasicMaterial map={signTex} />
        </mesh>
      </group>

      {/* Glowing Brick & Steel Bakery Oven (back right: x=5.2, z=-7.4) */}
      <group position={[5.2, 0, -7.4]}>
        {/* Brick Oven Base */}
        <RBox args={[3.4, 2.2, 2.4]} radius={0.08} position={[0, 1.1, 0]}>
          <NoiseMaterial kind="brick" color="#7c2d12" repeat={[2, 1]} bumpScale={0.12} roughness={0.86} />
        </RBox>
        {/* Oven Chamber */}
        <RBox args={[3.1, 2.4, 2.2]} radius={0.1} position={[0, 3.3, -0.05]}>
          <NoiseMaterial kind="metal" color="#334155" metalness={0.65} roughness={0.35} />
        </RBox>
        {/* Glowing Orange Oven Door Window */}
        <RBox args={[2.2, 1.35, 0.12]} radius={0.05} position={[0, 3.35, 1.06]}>
          <meshStandardMaterial color="#ff922b" emissive="#ff6b00" emissiveIntensity={2.2} roughness={0.2} />
        </RBox>
        {/* Oven Handle */}
        <RBox args={[1.6, 0.1, 0.14]} radius={0.03} position={[0, 2.55, 1.15]}>
          <NoiseMaterial kind="metal" color="#e2e8f0" metalness={0.85} roughness={0.2} />
        </RBox>
        {/* Exhaust Chimney Pipe */}
        <mesh position={[0, 6.8, -0.2]} castShadow>
          <cylinderGeometry args={[0.48, 0.55, 4.8, 14]} />
          <NoiseMaterial kind="metal" color="#475569" metalness={0.7} roughness={0.35} />
        </mesh>
      </group>

      {/* Wooden Baker's Prep Island (x=0.6, z=-6.7) */}
      <group position={[0.6, 0, -6.7]}>
        {/* Butcher Block Top */}
        <RBox args={[3.8, 0.28, 1.85]} radius={0.06} position={[0, 1.85, 0]}>
          <NoiseMaterial kind="wood" color="#d4a373" repeat={[3, 2]} bumpScale={0.06} roughness={0.68} />
        </RBox>
        {/* Under-frame & Legs */}
        <RBox args={[3.5, 0.35, 1.55]} radius={0.04} position={[0, 1.54, 0]}>
          <NoiseMaterial kind="wood" color="#5c3a21" roughness={0.78} />
        </RBox>
        {[
          [-1.65, 0.78, -0.72],
          [1.65, 0.78, -0.72],
          [-1.65, 0.78, 0.72],
          [1.65, 0.78, 0.72],
        ].map((leg, i) => (
          <RBox key={i} args={[0.22, 1.56, 0.22]} radius={0.04} position={leg as [number, number, number]}>
            <NoiseMaterial kind="wood" color="#4a2e1b" roughness={0.8} />
          </RBox>
        ))}

        {/* Flour Sack resting on floor beside island */}
        <RBox args={[0.95, 1.05, 0.75]} radius={0.18} position={[-2.45, 0.52, 0.2]}>
          <NoiseMaterial kind="fabric" color="#f5eedc" repeat={[2, 2]} bumpScale={0.08} roughness={0.9} />
        </RBox>

        {/* Grounded Rolling Pin & Mixing Bowl on table (y=1.99) */}
        <mesh position={[-1.15, 2.08, 0.35]} rotation={[0, 0.4, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.08, 0.08, 0.9, 10]} />
          <NoiseMaterial kind="wood" color="#8c5a32" roughness={0.65} />
        </mesh>
        <mesh position={[-1.05, 2.2, -0.35]} castShadow>
          <cylinderGeometry args={[0.38, 0.24, 0.4, 14]} />
          <NoiseMaterial kind="metal" color="#e2e8f0" metalness={0.65} roughness={0.28} />
        </mesh>

        {/* Fresh Cinnamon Bun Tray resting flush on prep table (y=1.99) */}
        {showTableTray && (
          <CinnamonBunTrayProp position={[0.65, 1.99, 0.05]} rotation={[0, -0.1, 0]} steaming />
        )}
      </group>

      {/* Hanging Copper Pendant Lamps */}
      {[-2.4, 2.6].map((lx) => (
        <group key={lx} position={[lx, 7.8, -5.2]}>
          <mesh position={[0, 0.9, 0]}>
            <cylinderGeometry args={[0.05, 0.05, 1.8, 8]} />
            <NoiseMaterial kind="metal" color="#1e293b" metalness={0.6} roughness={0.4} />
          </mesh>
          <mesh>
            <cylinderGeometry args={[0.25, 0.76, 0.58, 14]} />
            <NoiseMaterial kind="metal" color="#d97706" metalness={0.55} roughness={0.38} />
          </mesh>
          <mesh position={[0, -0.24, 0]}>
            <sphereGeometry args={[0.24, 10, 10]} />
            <meshStandardMaterial color="#fff9db" emissive="#ffd86b" emissiveIntensity={2.2} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

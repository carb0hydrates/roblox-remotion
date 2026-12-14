import React, {useMemo} from 'react';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {useCurrentFrame} from 'remotion';
import {NoiseMaterial} from '../materials/robloxMaterials';
import {RobloxSkybox} from '../components/RobloxSkybox';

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
  segments = 4,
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

export interface DanielBedroomProps {
  /** Digital clock display string, e.g. '3:32', '3:33', or '12:04' */
  clockTime?: string;
  /** Whether the smartphone screen on the desk is lit up */
  phoneLit?: boolean;
  /** Whether the smartphone is vibrating on the desk */
  phoneVibrating?: boolean;
  /** Hide the phone on the desk (e.g. when Daniel picks it up) */
  hideDeskPhone?: boolean;
  /** Whether the distant town lights outside the window are still on */
  windowTownLightsOn?: boolean;
  /** Flicker the warm interior room light */
  flickerLights?: boolean;
  /** Dim the room heavily for suspenseful reveal */
  dimRoom?: boolean;
  /** Show a subtle dark silhouette in the doorway */
  doorOpen?: boolean;
}

function makeDigitalClockTexture(timeStr: string, is333: boolean): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#090b10';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = is333 ? '#7f1d1d' : '#1e293b';
  ctx.lineWidth = 10;
  ctx.strokeRect(8, 8, canvas.width - 16, canvas.height - 16);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 138px "Consolas", "Courier New", monospace';
  ctx.shadowColor = is333 ? '#ff2a2a' : '#ff4d4d';
  ctx.shadowBlur = 24;
  ctx.fillStyle = is333 ? '#ff3b3b' : '#ff6b6b';
  ctx.fillText(timeStr, 232, 134);

  ctx.shadowBlur = 0;
  ctx.font = '700 36px "Segoe UI", Arial, sans-serif';
  ctx.fillStyle = is333 ? '#fca5a5' : '#94a3b8';
  ctx.fillText('AM', 442, 168);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/** Grounded 3D smartphone prop (no floating UI) */
export const PhoneProp: React.FC<{
  position: [number, number, number];
  rotation?: [number, number, number];
  lit?: boolean;
  vibrating?: boolean;
}> = ({position, rotation = [0, 0, 0], lit = false, vibrating = false}) => {
  const frame = useCurrentFrame();
  const vibX = vibrating ? Math.sin(frame * 2.7) * 0.035 : 0;
  const vibZ = vibrating ? Math.cos(frame * 3.1) * 0.025 : 0;

  return (
    <group position={[position[0] + vibX, position[1], position[2] + vibZ]} rotation={rotation}>
      <RoundedMesh args={[0.36, 0.05, 0.72]} radius={0.08} castShadow>
        <NoiseMaterial kind="metal" color="#111827" metalness={0.7} roughness={0.3} />
      </RoundedMesh>
      <RoundedMesh args={[0.31, 0.01, 0.64]} radius={0.08} position={[0, 0.028, 0]}>
        <meshStandardMaterial
          color={lit ? '#dbeafe' : '#0f172a'}
          emissive={lit ? '#60a5fa' : '#000000'}
          emissiveIntensity={lit ? 2.4 : 0}
          roughness={0.18}
        />
      </RoundedMesh>
      {lit && <pointLight position={[0, 0.35, 0]} color="#93c5fd" intensity={7} distance={4.5} />}
    </group>
  );
};

/**
 * Daniel's Bedroom (`src/locations/DanielBedroom.tsx`).
 * Features a bed, window overlooking the night town, bedroom door,
 * digital clock (3:32 / 3:33), desk + phone, and clear space behind Daniel for the final reveal.
 */
export const DanielBedroom: React.FC<DanielBedroomProps> = ({
  clockTime = '3:32',
  phoneLit = false,
  phoneVibrating = false,
  hideDeskPhone = false,
  windowTownLightsOn = true,
  flickerLights = false,
  dimRoom = false,
  doorOpen = false,
}) => {
  const frame = useCurrentFrame();
  const is333 = clockTime === '3:33';

  const clockTex = useMemo(
    () => makeDigitalClockTexture(clockTime, is333),
    [clockTime, is333],
  );

  // Subtle deterministic flicker for Beat 14
  const flickerPattern = Math.sin(frame * 2.1) * Math.cos(frame * 3.7);
  const flickerDim = flickerLights ? (flickerPattern > 0.15 ? 0.18 : 1.0) : 1.0;
  const warmScale = (dimRoom ? 0.25 : 1.0) * flickerDim;

  return (
    <group>
      {/* Night skybox visible through the bedroom window */}
      <RobloxSkybox mode="night" driftSpeed={0.008} />
      <fog attach="fog" args={['#090d1a', 18, 52]} />

      {/* Dark blue moonlight + warm interior bedroom lighting */}
      <ambientLight intensity={0.45 * warmScale + 0.16} color="#9bb8ff" />
      <hemisphereLight args={['#4e73b8', '#1f1712', 0.48]} />
      <pointLight
        position={[0, 7.6, -2.5]}
        color="#ffd699"
        intensity={26 * warmScale}
        distance={22}
        castShadow
      />
      {/* Moonlight streaming from window at back-left */}
      <directionalLight position={[-4, 7, -14]} intensity={dimRoom ? 1.35 : 0.95} color="#6b93e6" castShadow />
      {/* Subtle cool fill on the Double reveal spot when room is dimmed */}
      {dimRoom && (
        <>
          <pointLight position={[1.8, 4.4, -3.2]} color="#bfdbfe" intensity={9} distance={11} />
          <pointLight position={[-2.2, 4.2, 1.5]} color="#93c5fd" intensity={6} distance={9} />
        </>
      )}

      {/* Hardwood Floor + Woven Fabric Rug */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[20, 20]} />
        <NoiseMaterial kind="wood" color="#5c3c24" repeat={[7, 7]} bumpScale={0.07} roughness={0.74} />
      </mesh>
      <RoundedMesh args={[7.2, 0.06, 6.0]} radius={0.025} position={[0.2, 0.03, -2.0]} receiveShadow>
        <NoiseMaterial kind="fabric" color="#334155" repeat={[6, 6]} bumpScale={0.06} roughness={0.92} />
      </RoundedMesh>
      <RoundedMesh args={[6.4, 0.065, 5.2]} radius={0.02} position={[0.2, 0.032, -2.0]} receiveShadow>
        <NoiseMaterial kind="fabric" color="#475569" repeat={[5, 5]} bumpScale={0.05} roughness={0.92} />
      </RoundedMesh>

      {/* Left Wall */}
      <RoundedMesh args={[0.8, 9.2, 18]} radius={0.1} position={[-7.5, 4.6, 0]} receiveShadow>
        <NoiseMaterial kind="stucco" color="#3b4254" repeat={[5, 3]} bumpScale={0.08} roughness={0.86} />
      </RoundedMesh>

      {/* Right Wall */}
      <RoundedMesh args={[0.8, 9.2, 18]} radius={0.1} position={[7.5, 4.6, 0]} receiveShadow>
        <NoiseMaterial kind="stucco" color="#3b4254" repeat={[5, 3]} bumpScale={0.08} roughness={0.86} />
      </RoundedMesh>

      {/* Ceiling */}
      <RoundedMesh args={[16, 0.6, 18]} radius={0.1} position={[0, 9.2, 0]}>
        <NoiseMaterial kind="wood" color="#2b2119" repeat={[5, 5]} bumpScale={0.08} roughness={0.84} />
      </RoundedMesh>

      {/* Back Wall split around Window (left x=-2.8) and Door (right x=+4.2) */}
      {/* Bottom under window */}
      <RoundedMesh args={[9.4, 3.0, 0.7]} radius={0.1} position={[-2.8, 1.5, -8.5]} receiveShadow>
        <NoiseMaterial kind="stucco" color="#434c5e" repeat={[4, 1]} bumpScale={0.08} roughness={0.86} />
      </RoundedMesh>
      {/* Top over window */}
      <RoundedMesh args={[9.4, 2.8, 0.7]} radius={0.1} position={[-2.8, 7.8, -8.5]} receiveShadow>
        <NoiseMaterial kind="stucco" color="#434c5e" repeat={[4, 1]} bumpScale={0.08} roughness={0.86} />
      </RoundedMesh>
      {/* Left pier of window */}
      <RoundedMesh args={[2.2, 3.6, 0.7]} radius={0.1} position={[-6.4, 4.7, -8.5]} receiveShadow>
        <NoiseMaterial kind="stucco" color="#434c5e" repeat={[1, 2]} bumpScale={0.08} roughness={0.86} />
      </RoundedMesh>
      {/* Center pier between window and door */}
      <RoundedMesh args={[3.2, 9.2, 0.7]} radius={0.1} position={[1.2, 4.7, -8.5]} receiveShadow>
        <NoiseMaterial kind="stucco" color="#434c5e" repeat={[2, 3]} bumpScale={0.08} roughness={0.86} />
      </RoundedMesh>
      {/* Right pier next to door */}
      <RoundedMesh args={[2.0, 9.2, 0.7]} radius={0.1} position={[6.5, 4.7, -8.5]} receiveShadow>
        <NoiseMaterial kind="stucco" color="#434c5e" repeat={[1, 3]} bumpScale={0.08} roughness={0.86} />
      </RoundedMesh>
      {/* Header above door */}
      <RoundedMesh args={[2.8, 3.8, 0.7]} radius={0.1} position={[4.1, 7.3, -8.5]} receiveShadow>
        <NoiseMaterial kind="stucco" color="#434c5e" repeat={[2, 2]} bumpScale={0.08} roughness={0.86} />
      </RoundedMesh>

      {/* Window Frame, Curtains & Mullions overlooking the Town */}
      <group position={[-2.8, 4.7, -8.45]}>
        <RoundedMesh args={[5.0, 0.18, 0.85]} radius={0.08} position={[0, 1.72, 0]}>
          <NoiseMaterial kind="wood" color="#cbd5e1" roughness={0.6} />
        </RoundedMesh>
        <RoundedMesh args={[5.2, 0.22, 1.05]} radius={0.08} position={[0, -1.72, 0.08]}>
          <NoiseMaterial kind="wood" color="#cbd5e1" roughness={0.6} />
        </RoundedMesh>
        <RoundedMesh args={[0.14, 3.4, 0.2]} radius={0.08} position={[0, 0, 0]}>
          <NoiseMaterial kind="wood" color="#cbd5e1" roughness={0.6} />
        </RoundedMesh>
        <RoundedMesh args={[4.8, 0.12, 0.2]} radius={0.08} position={[0, 0.1, 0]}>
          <NoiseMaterial kind="wood" color="#cbd5e1" roughness={0.6} />
        </RoundedMesh>
        {/* Curtain Rod & Finials */}
        <mesh position={[0, 2.05, 0.52]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.05, 0.05, 5.8, 10]} />
          <NoiseMaterial kind="metal" color="#334155" metalness={0.65} roughness={0.35} />
        </mesh>
        {/* Left & Right Draped Curtains */}
        <RoundedMesh args={[0.92, 3.9, 0.24]} radius={0.08} position={[-2.35, 0.08, 0.52]} castShadow>
          <NoiseMaterial kind="fabric" color="#1e293b" repeat={[2, 4]} bumpScale={0.07} roughness={0.9} />
        </RoundedMesh>
        <RoundedMesh args={[0.92, 3.9, 0.24]} radius={0.08} position={[2.35, 0.08, 0.52]} castShadow>
          <NoiseMaterial kind="fabric" color="#1e293b" repeat={[2, 4]} bumpScale={0.07} roughness={0.9} />
        </RoundedMesh>
        {/* Finials on curtain rod */}
        {[-2.95, 2.95].map((fx, i) => (
          <mesh key={i} position={[fx, 2.05, 0.52]}>
            <sphereGeometry args={[0.1, 10, 10]} />
            <NoiseMaterial kind="metal" color="#475569" metalness={0.7} roughness={0.3} />
          </mesh>
        ))}
      </group>

      {/* Wall Baseboards */}
      <RoundedMesh args={[0.08, 0.44, 17.8]} radius={0.08} position={[-7.08, 0.22, 0]}>
        <NoiseMaterial kind="wood" color="#3b2313" roughness={0.8} />
      </RoundedMesh>
      <RoundedMesh args={[0.08, 0.44, 17.8]} radius={0.08} position={[7.08, 0.22, 0]}>
        <NoiseMaterial kind="wood" color="#3b2313" roughness={0.8} />
      </RoundedMesh>
      <RoundedMesh args={[9.8, 0.44, 0.08]} radius={0.08} position={[-2.4, 0.22, -8.12]}>
        <NoiseMaterial kind="wood" color="#3b2313" roughness={0.8} />
      </RoundedMesh>

      {/* Right-Wall Bookshelf & Framed Wall Poster */}
      <group position={[6.25, 0, -3.2]}>
        <RoundedMesh args={[1.4, 4.2, 3.4]} radius={0.1} position={[0, 2.1, 0]} castShadow receiveShadow>
          <NoiseMaterial kind="wood" color="#5c3a21" repeat={[2, 3]} bumpScale={0.09} roughness={0.8} />
        </RoundedMesh>
        {[1.1, 2.2, 3.3].map((sy, idx) => (
          <RoundedMesh key={idx} args={[1.25, 0.14, 3.1]} radius={0.08} position={[-0.12, sy, 0]} castShadow>
            <NoiseMaterial kind="wood" color="#4a2e1b" roughness={0.82} />
          </RoundedMesh>
        ))}
        {/* Blocky Books */}
        <RoundedMesh args={[0.55, 0.58, 0.22]} radius={0.08} position={[-0.3, 2.55, -0.7]} castShadow>
          <NoiseMaterial kind="stucco" color="#dc2626" roughness={0.75} />
        </RoundedMesh>
        <RoundedMesh args={[0.52, 0.52, 0.22]} radius={0.08} position={[-0.3, 2.52, -0.45]} castShadow>
          <NoiseMaterial kind="stucco" color="#2563eb" roughness={0.75} />
        </RoundedMesh>
        <RoundedMesh args={[0.55, 0.64, 0.22]} radius={0.08} position={[-0.3, 2.58, -0.2]} castShadow>
          <NoiseMaterial kind="stucco" color="#eab308" roughness={0.75} />
        </RoundedMesh>
      </group>
      {/* Framed Wall Art above/beside Bookshelf */}
      <group position={[7.05, 5.1, -3.2]} rotation={[0, -Math.PI / 2, 0]}>
        <RoundedMesh args={[2.2, 1.6, 0.12]} radius={0.08} castShadow>
          <NoiseMaterial kind="wood" color="#1e293b" roughness={0.65} />
        </RoundedMesh>
        <RoundedMesh args={[1.88, 1.28, 0.04]} radius={0.08} position={[0, 0, 0.07]}>
          <NoiseMaterial kind="stucco" color="#3b82f6" roughness={0.8} />
        </RoundedMesh>
        <RoundedMesh args={[0.6, 0.6, 0.04]} radius={0.08} position={[0, 0.1, 0.1]}>
          <NoiseMaterial kind="stucco" color="#facc15" roughness={0.75} />
        </RoundedMesh>
      </group>

      {/* Bedside Nightstand + Lamp, Book & Mug */}
      <group position={[-5.95, 0, 1.35]}>
        <RoundedMesh args={[1.6, 1.8, 1.6]} radius={0.07} position={[0, 0.9, 0]} castShadow receiveShadow>
          <NoiseMaterial kind="wood" color="#4a2e1b" repeat={[2, 2]} bumpScale={0.07} roughness={0.78} />
        </RoundedMesh>
        {/* Drawer fronts */}
        {[1.32, 0.62].map((dy, i) => (
          <group key={i}>
            <RoundedMesh args={[0.06, 0.52, 1.32]} radius={0.02} position={[0.81, dy, 0]}>
              <NoiseMaterial kind="wood" color="#5c3a21" roughness={0.76} />
            </RoundedMesh>
            <RoundedMesh args={[0.08, 0.1, 0.4]} radius={0.03} position={[0.85, dy, 0]}>
              <NoiseMaterial kind="metal" color="#cbd5e1" metalness={0.75} roughness={0.28} />
            </RoundedMesh>
          </group>
        ))}
        {/* Small Nightstand Lamp */}
        <group position={[-0.25, 1.8, 0.28]}>
          <mesh position={[0, 0.22, 0]} castShadow>
            <cylinderGeometry args={[0.14, 0.2, 0.44, 12]} />
            <NoiseMaterial kind="metal" color="#334155" metalness={0.6} roughness={0.35} />
          </mesh>
          <mesh position={[0, 0.58, 0]}>
            <cylinderGeometry args={[0.22, 0.34, 0.42, 14]} />
            <meshStandardMaterial
              color="#fef3c7"
              emissive="#fbbf24"
              emissiveIntensity={2.0 * warmScale}
              roughness={0.6}
            />
          </mesh>
          <pointLight position={[0, 0.55, 0.1]} color="#fde68a" intensity={6 * warmScale} distance={6.5} />
        </group>
        {/* Book + Mug resting flush on nightstand top (y=1.8) */}
        <RoundedMesh args={[0.72, 0.14, 0.54]} radius={0.025} position={[0.18, 1.87, -0.32]} rotation={[0, 0.18, 0]} castShadow>
          <NoiseMaterial kind="fabric" color="#1d4ed8" roughness={0.78} />
        </RoundedMesh>
        <mesh position={[0.32, 1.94, 0.25]} castShadow>
          <cylinderGeometry args={[0.16, 0.14, 0.28, 12]} />
          <NoiseMaterial kind="stucco" color="#f8fafc" roughness={0.45} />
        </mesh>
      </group>

      {/* Framed Poster on Back Wall Pier between Window and Door */}
      <group position={[1.2, 5.2, -8.12]}>
        <RoundedMesh args={[1.65, 2.1, 0.08]} radius={0.08} castShadow>
          <NoiseMaterial kind="wood" color="#1e293b" roughness={0.7} />
        </RoundedMesh>
        <RoundedMesh args={[1.4, 1.85, 0.03]} radius={0.08} position={[0, 0, 0.05]}>
          <NoiseMaterial kind="stucco" color="#0f172a" roughness={0.85} />
        </RoundedMesh>
        <RoundedMesh args={[0.75, 0.75, 0.02]} radius={0.08} position={[0, 0.2, 0.07]}>
          <NoiseMaterial kind="stucco" color="#ef4444" roughness={0.75} />
        </RoundedMesh>
      </group>

      {/* Distant Town Rooftops & Lights visible outside the window (z = -18..-22) */}
      <group position={[-3.0, 0, -19.5]}>
        {[-5.5, -1.2, 3.2].map((hx, i) => (
          <group key={i} position={[hx, 0, -i * 1.4]}>
            <RoundedMesh args={[3.6, 4.4, 3.2]} radius={0.1} position={[0, 2.2, 0]}>
              <NoiseMaterial kind="brick" color="#262e3d" repeat={[2, 2]} roughness={0.9} />
            </RoundedMesh>
            <RoundedMesh args={[4.0, 0.7, 3.6]} radius={0.1} position={[0, 4.7, 0]}>
              <NoiseMaterial kind="roof" color="#1a202c" repeat={[2, 2]} roughness={0.85} />
            </RoundedMesh>
            <RoundedMesh args={[0.85, 0.85, 0.1]} radius={0.08} position={[-0.7, 2.8, 1.65]}>
              <meshStandardMaterial
                color={windowTownLightsOn ? '#ffe082' : '#0f172a'}
                emissive={windowTownLightsOn ? '#ffca28' : '#000000'}
                emissiveIntensity={windowTownLightsOn ? 2.0 : 0}
              />
            </RoundedMesh>
            <RoundedMesh args={[0.85, 0.85, 0.1]} radius={0.08} position={[0.7, 2.8, 1.65]}>
              <meshStandardMaterial
                color={windowTownLightsOn ? '#ffe082' : '#0f172a'}
                emissive={windowTownLightsOn ? '#ffca28' : '#000000'}
                emissiveIntensity={windowTownLightsOn ? 2.0 : 0}
              />
            </RoundedMesh>
          </group>
        ))}
      </group>

      {/* Bedroom Door (x = 4.1, z = -8.4) */}
      <group position={[2.8, 0, -8.45]} rotation={[0, doorOpen ? -0.45 : 0, 0]}>
        <RoundedMesh args={[2.55, 5.4, 0.2]} radius={0.08} position={[1.3, 2.7, 0]} castShadow>
          <NoiseMaterial kind="wood" color="#5c3a21" repeat={[1, 2]} bumpScale={0.1} roughness={0.78} />
        </RoundedMesh>
        <mesh position={[2.25, 2.6, 0.16]}>
          <sphereGeometry args={[0.14, 12, 12]} />
          <NoiseMaterial kind="metal" color="#eab308" metalness={0.8} roughness={0.25} />
        </mesh>
      </group>
      {/* Dark hallway void behind door */}
      <RoundedMesh args={[4.2, 6.2, 0.4]} radius={0.1} position={[4.1, 2.7, -10.4]}>
        <meshStandardMaterial color="#020308" roughness={1} />
      </RoundedMesh>

      {/* Bed (left side, x = -5.0, z = -2.2) */}
      <group position={[-5.0, 0, -2.2]}>
        {/* Frame */}
        <RoundedMesh args={[3.65, 0.72, 5.45]} radius={0.08} position={[0, 0.45, 0]} castShadow receiveShadow>
          <NoiseMaterial kind="wood" color="#4a2e1b" repeat={[2, 3]} bumpScale={0.07} roughness={0.8} />
        </RoundedMesh>
        {/* Headboard */}
        <RoundedMesh args={[3.78, 1.9, 0.32]} radius={0.08} position={[0, 1.5, -2.55]} castShadow>
          <NoiseMaterial kind="wood" color="#3b2313" repeat={[2, 1]} bumpScale={0.07} roughness={0.78} />
        </RoundedMesh>
        {/* Mattress */}
        <RoundedMesh args={[3.34, 0.56, 5.04]} radius={0.14} segments={3} position={[0, 1.02, 0]} castShadow receiveShadow>
          <NoiseMaterial kind="fabric" color="#e2e8f0" repeat={[2, 3]} bumpScale={0.04} roughness={0.9} />
        </RoundedMesh>
        {/* Blanket */}
        <RoundedMesh args={[3.44, 0.46, 3.45]} radius={0.14} segments={3} position={[0, 1.15, 0.7]} castShadow>
          <NoiseMaterial kind="fabric" color="#1e3a5f" repeat={[3, 3]} bumpScale={0.07} roughness={0.88} />
        </RoundedMesh>
        {/* Pillows */}
        <RoundedMesh args={[1.28, 0.38, 0.96]} radius={0.14} segments={3} position={[-0.75, 1.4, -1.8]} castShadow>
          <NoiseMaterial kind="fabric" color="#f8fafc" repeat={[2, 2]} bumpScale={0.05} roughness={0.86} />
        </RoundedMesh>
        <RoundedMesh args={[1.28, 0.38, 0.96]} radius={0.14} segments={3} position={[0.75, 1.4, -1.8]} castShadow>
          <NoiseMaterial kind="fabric" color="#e2e8f0" repeat={[2, 2]} bumpScale={0.05} roughness={0.86} />
        </RoundedMesh>
      </group>

      {/* Wooden Desk (center-left under window, x = -2.4, z = -6.7) */}
      <group position={[-2.4, 0, -6.7]}>
        <RoundedMesh args={[4.5, 0.24, 1.95]} radius={0.06} position={[0, 1.85, 0]} castShadow receiveShadow>
          <NoiseMaterial kind="wood" color="#6e4628" repeat={[3, 1]} bumpScale={0.08} roughness={0.76} />
        </RoundedMesh>
        {[
          [-1.95, 0.9, -0.75],
          [1.95, 0.9, -0.75],
          [-1.95, 0.9, 0.75],
          [1.95, 0.9, 0.75],
        ].map((leg, idx) => (
          <RoundedMesh key={idx} args={[0.2, 1.8, 0.2]} radius={0.04} position={leg as [number, number, number]} castShadow>
            <NoiseMaterial kind="wood" color="#4a2e1b" roughness={0.82} />
          </RoundedMesh>
        ))}

        {/* Desk Chair */}
        <group position={[0.2, 0, 1.65]}>
          <RoundedMesh args={[1.38, 0.2, 1.38]} radius={0.08} position={[0, 1.05, 0]} castShadow>
            <NoiseMaterial kind="fabric" color="#1e293b" roughness={0.85} />
          </RoundedMesh>
          <RoundedMesh args={[1.32, 1.6, 0.2]} radius={0.08} position={[0, 1.9, 0.58]} castShadow>
            <NoiseMaterial kind="fabric" color="#1e293b" roughness={0.85} />
          </RoundedMesh>
          <mesh position={[0, 0.5, 0]}>
            <cylinderGeometry args={[0.14, 0.14, 1.0, 10]} />
            <NoiseMaterial kind="metal" color="#475569" metalness={0.7} roughness={0.35} />
          </mesh>
        </group>

        {/* Warm Desk Lamp */}
        <group position={[-1.55, 1.96, -0.35]}>
          <mesh position={[0, 0.08, 0]}>
            <cylinderGeometry args={[0.28, 0.34, 0.14, 12]} />
            <NoiseMaterial kind="metal" color="#334155" metalness={0.6} roughness={0.4} />
          </mesh>
          <mesh position={[0, 0.55, 0]} rotation={[0, 0, -0.25]}>
            <cylinderGeometry args={[0.05, 0.06, 0.95, 8]} />
            <NoiseMaterial kind="metal" color="#475569" metalness={0.6} roughness={0.4} />
          </mesh>
          <mesh position={[0.22, 0.96, 0]} rotation={[0, 0, -0.5]}>
            <cylinderGeometry args={[0.18, 0.42, 0.4, 12]} />
            <NoiseMaterial kind="metal" color="#d97706" metalness={0.5} roughness={0.4} />
          </mesh>
          <mesh position={[0.24, 0.82, 0]}>
            <sphereGeometry args={[0.14, 10, 10]} />
            <meshStandardMaterial
              color="#fffbeb"
              emissive="#fbbf24"
              emissiveIntensity={2.2 * warmScale}
            />
          </mesh>
          <pointLight
            position={[0.25, 0.72, 0.15]}
            color="#ffcc80"
            intensity={12 * warmScale}
            distance={9}
          />
        </group>

        {/* Physical Digital Alarm Clock (3:32 -> 3:33) */}
        <group position={[1.15, 2.33, -0.3]} rotation={[0, -0.22, 0]}>
          {/* Rubber feet */}
          {[-0.52, 0.52].map((fx, i) => (
            <RoundedMesh key={i} args={[0.16, 0.04, 0.36]} radius={0.08} position={[fx, -0.35, 0]}>
              <meshStandardMaterial color="#090d16" roughness={0.9} />
            </RoundedMesh>
          ))}
          {/* Main housing */}
          <RoundedMesh args={[1.48, 0.68, 0.48]} radius={0.1} castShadow receiveShadow>
            <NoiseMaterial kind="metal" color="#111827" metalness={0.45} roughness={0.42} />
          </RoundedMesh>
          {/* Recessed dark glass bezel */}
          <RoundedMesh args={[1.36, 0.58, 0.03]} radius={0.08} position={[0, 0, 0.235]}>
            <meshStandardMaterial color="#05070c" metalness={0.2} roughness={0.18} />
          </RoundedMesh>
          {/* Top snooze bar & control buttons */}
          <RoundedMesh args={[0.72, 0.05, 0.2]} radius={0.08} position={[0, 0.36, 0]} castShadow>
            <NoiseMaterial kind="metal" color="#334155" metalness={0.55} roughness={0.35} />
          </RoundedMesh>
          <RoundedMesh args={[0.12, 0.04, 0.12]} radius={0.08} position={[-0.52, 0.35, 0.05]}>
            <meshStandardMaterial color="#ef4444" roughness={0.4} />
          </RoundedMesh>
          <RoundedMesh args={[0.12, 0.04, 0.12]} radius={0.08} position={[0.52, 0.35, 0.05]}>
            <meshStandardMaterial color="#94a3b8" roughness={0.4} />
          </RoundedMesh>
          {/* LED Display */}
          <mesh position={[0, 0, 0.255]}>
            <planeGeometry args={[1.26, 0.5]} />
            <meshBasicMaterial map={clockTex} />
          </mesh>
          <pointLight
            position={[0, 0.05, 0.6]}
            color={is333 ? '#ff3333' : '#ff6b6b'}
            intensity={is333 ? 6 : 2.5}
            distance={3.5}
          />
        </group>

        {/* Closed Laptop + Notebook on left-center of desk (flush at y=1.96) */}
        <group position={[-0.85, 1.96, -0.15]} rotation={[0, 0.12, 0]}>
          <RoundedMesh args={[1.15, 0.08, 0.82]} radius={0.08} position={[0, 0.04, 0]} castShadow>
            <NoiseMaterial kind="metal" color="#334155" metalness={0.55} roughness={0.35} />
          </RoundedMesh>
          <RoundedMesh args={[1.12, 0.03, 0.8]} radius={0.08} position={[0, 0.09, 0]} castShadow>
            <NoiseMaterial kind="metal" color="#475569" metalness={0.6} roughness={0.3} />
          </RoundedMesh>
        </group>

        {/* Smartphone on Desk */}
        {!hideDeskPhone && (
          <PhoneProp
            position={[-0.15, 1.99, 0.2]}
            rotation={[0, 0.18, 0]}
            lit={phoneLit}
            vibrating={phoneVibrating}
          />
        )}
      </group>
    </group>
  );
};

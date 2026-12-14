import React, {useMemo} from 'react';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {useCurrentFrame} from 'remotion';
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
  radius = 0.06,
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

function makeNoteTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 384;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#f5eedc';
  ctx.fillRect(0, 0, 512, 384);

  // Subtle fold crease
  ctx.strokeStyle = 'rgba(120, 100, 75, 0.25)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 192);
  ctx.lineTo(512, 192);
  ctx.stroke();

  ctx.fillStyle = '#18181b';
  ctx.font = '900 42px "Georgia", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText("YOU SHOULDN'T", 256, 115);
  ctx.fillText('HAVE BOUGHT', 256, 190);
  ctx.fillStyle = '#7f1d1d';
  ctx.fillText('THIS HOUSE.', 256, 268);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function makePaintingTexture(variant: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 320;
  const ctx = canvas.getContext('2d')!;

  const palettes = [
    ['#1e293b', '#475569', '#94a3b8'],
    ['#2d1b1b', '#5c2d2d', '#b45309'],
    ['#1b2e26', '#365345', '#cbd5e1'],
  ];
  const [bg, mid, hi] = palettes[variant % palettes.length];
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 256, 320);

  ctx.fillStyle = mid;
  ctx.beginPath();
  ctx.arc(128, 130, 54, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = hi;
  ctx.beginPath();
  ctx.arc(128, 120, 28, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(88, 162, 80, 95);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

const FramedPainting: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  variant?: number;
  tiltZ?: number;
}> = ({position, rotationY = 0, variant = 0, tiltZ = 0}) => {
  const tex = useMemo(() => makePaintingTexture(variant), [variant]);
  return (
    <group position={position} rotation={[0, rotationY, tiltZ]}>
      <RoundedMesh args={[1.9, 2.4, 0.14]} radius={0.03} castShadow>
        <NoiseMaterial kind="wood" color="#5c4028" />
      </RoundedMesh>
      <mesh position={[0, 0, 0.08]}>
        <planeGeometry args={[1.55, 2.05]} />
        <meshStandardMaterial map={tex} roughness={0.7} />
      </mesh>
    </group>
  );
};

const SheetCoveredSofa: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  width?: number;
}> = ({position, rotationY = 0, width = 3.2}) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    {/* Wooden legs */}
    {[-width / 2 + 0.25, width / 2 - 0.25].map((lx) =>
      [-0.55, 0.55].map((lz) => (
        <mesh key={`${lx}-${lz}`} position={[lx, 0.18, lz]} castShadow>
          <cylinderGeometry args={[0.09, 0.07, 0.36, 8]} />
          <NoiseMaterial kind="wood" color="#3f281c" />
        </mesh>
      )),
    )}
    {/* Draped fabric sheet */}
    <RoundedMesh args={[width, 1.05, 1.55]} radius={0.28} position={[0, 0.85, 0]} castShadow receiveShadow>
      <NoiseMaterial kind="fabric" color="#e6e1d6" repeat={[3, 2]} bumpScale={0.1} />
    </RoundedMesh>
    <RoundedMesh args={[width - 0.15, 0.95, 0.6]} radius={0.22} position={[0, 1.48, -0.45]} castShadow>
      <NoiseMaterial kind="fabric" color="#ded8cc" repeat={[3, 2]} bumpScale={0.1} />
    </RoundedMesh>
  </group>
);

const SteamingCoffeeCup: React.FC<{position: [number, number, number]}> = ({position}) => {
  const frame = useCurrentFrame();
  return (
    <group position={position}>
      {/* Saucer */}
      <mesh position={[0, 0.025, 0]} castShadow>
        <cylinderGeometry args={[0.28, 0.2, 0.05, 16]} />
        <NoiseMaterial kind="concrete" color="#f8fafc" roughness={0.25} />
      </mesh>
      {/* Mug body */}
      <mesh position={[0, 0.19, 0]} castShadow>
        <cylinderGeometry args={[0.16, 0.14, 0.3, 16]} />
        <NoiseMaterial kind="concrete" color="#f1f5f9" roughness={0.22} />
      </mesh>
      {/* Handle */}
      <mesh position={[0.17, 0.19, 0]} rotation={[0, 0, Math.PI / 2]}>
        <torusGeometry args={[0.08, 0.024, 8, 14, Math.PI]} />
        <NoiseMaterial kind="concrete" color="#f1f5f9" roughness={0.22} />
      </mesh>
      {/* Hot Coffee liquid */}
      <mesh position={[0, 0.335, 0]}>
        <cylinderGeometry args={[0.142, 0.142, 0.02, 16]} />
        <meshStandardMaterial color="#2b160c" roughness={0.15} />
      </mesh>
      {/* Subtle rising steam wisps */}
      {[0, 1, 2].map((i) => {
        const phase = ((frame * 0.03 + i * 0.33) % 1);
        const yOff = 0.42 + phase * 0.55;
        const xOff = Math.sin(frame * 0.12 + i * 2.1) * 0.05;
        const scale = 0.045 + phase * 0.04;
        return (
          <mesh key={i} position={[xOff, yOff, 0]} scale={scale * 0.7}>
            <sphereGeometry args={[1, 8, 8]} />
            <meshBasicMaterial
              color="#f8fafc"
              transparent
              opacity={(1 - phase) * 0.24}
              depthWrite={false}
            />
          </mesh>
        );
      })}
    </group>
  );
};

export interface MansionInteriorProps {
  /** Whether the mansion interior lights (chandelier, sconces, kitchen pendant) are switched on */
  lightsOn?: boolean;
  /** Progress (0 = open, 1 = shut) for the far hallway door */
  hallDoorCloseProgress?: number;
  /** Show a subtle dark figure shadow retreating at the far hallway door */
  showHallShadow?: boolean;
  /** Show the folded paper note on the kitchen dining table */
  showNoteOnTable?: boolean;
}

/**
 * Reusable 3D Mansion Interior:
 * - Grand Entrance Hall with two-story staircase, chandelier, sheet-covered furniture, paintings
 * - West Hallway with runner rug, wainscoting, sconces, and animated closing door
 * - Kitchen & Dining Room with cabinets, island/table, steaming coffee cup, and folded note
 */
export const MansionInterior: React.FC<MansionInteriorProps> = ({
  lightsOn = true,
  hallDoorCloseProgress = 0,
  showHallShadow = false,
  showNoteOnTable = true,
}) => {
  const noteTex = useMemo(() => makeNoteTexture(), []);
  const doorAngle = (1 - Math.max(0, Math.min(1, hallDoorCloseProgress))) * -1.05;

  return (
    <group>
      <color attach="background" args={[lightsOn ? '#0c1222' : '#03050a']} />
      <fog attach="fog" args={[lightsOn ? '#0f172a' : '#03050a', 20, 56]} />

      {/* Subtle ambient + cool moonlight contrast */}
      <ambientLight intensity={lightsOn ? 0.48 : 0.08} color="#cbd5e1" />
      <hemisphereLight
        args={[lightsOn ? '#fde68a' : '#334155', '#1e293b', lightsOn ? 0.48 : 0.12]}
      />
      {/* Cool blue moonlight streaming from upper/side windows */}
      <directionalLight
        position={[-16, 14, 10]}
        intensity={lightsOn ? 0.65 : 0.38}
        color="#7dd3fc"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-28}
        shadow-camera-right={28}
        shadow-camera-top={20}
        shadow-camera-bottom={-20}
      />

      {/* ==================== GRAND ENTRANCE HALL ==================== */}
      {/* Hardwood Floor */}
      <mesh position={[0, 0, -1]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[21, 22]} />
        <NoiseMaterial kind="wood" color="#4a3121" repeat={[10, 10]} bumpScale={0.08} />
      </mesh>
      {/* Ceiling */}
      <mesh position={[0, 9.4, -1]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[21, 22]} />
        <NoiseMaterial kind="stucco" color="#2b2d36" repeat={[6, 6]} />
      </mesh>

      {/* Ornate Area Rug */}
      <RoundedMesh args={[6.8, 0.04, 5.4]} radius={0.02} position={[0, 0.02, 2.8]} receiveShadow>
        <NoiseMaterial kind="fabric" color="#6b2121" repeat={[4, 3]} bumpScale={0.08} />
      </RoundedMesh>

      {/* Back Wall (z = -12) */}
      <mesh position={[0, 4.7, -12]} receiveShadow>
        <boxGeometry args={[21, 9.4, 0.5]} />
        <NoiseMaterial kind="stucco" color="#3d3c42" repeat={[8, 4]} bumpScale={0.08} />
      </mesh>
      {/* Baseboard on Back Wall */}
      <mesh position={[0, 0.25, -11.7]}>
        <boxGeometry args={[20.8, 0.5, 0.14]} />
        <NoiseMaterial kind="wood" color="#291d16" />
      </mesh>

      {/* Left Wall (x = -10) with Archway into West Hallway (z = -5 .. -1) */}
      <mesh position={[-10, 4.7, -8.5]} receiveShadow>
        <boxGeometry args={[0.5, 9.4, 7.0]} />
        <NoiseMaterial kind="stucco" color="#3f3e44" repeat={[4, 4]} />
      </mesh>
      <mesh position={[-10, 4.7, 4.5]} receiveShadow>
        <boxGeometry args={[0.5, 9.4, 11.0]} />
        <NoiseMaterial kind="stucco" color="#3f3e44" repeat={[5, 4]} />
      </mesh>
      <mesh position={[-10, 7.2, -3.0]} receiveShadow>
        <boxGeometry args={[0.5, 4.4, 4.2]} />
        <NoiseMaterial kind="stucco" color="#3f3e44" repeat={[2, 2]} />
      </mesh>

      {/* Right Wall (x = +10) with Wide Archway into Kitchen (z = -5 .. +1) */}
      <mesh position={[10, 4.7, -8.5]} receiveShadow>
        <boxGeometry args={[0.5, 9.4, 7.0]} />
        <NoiseMaterial kind="stucco" color="#3f3e44" repeat={[4, 4]} />
      </mesh>
      <mesh position={[10, 4.7, 5.5]} receiveShadow>
        <boxGeometry args={[0.5, 9.4, 9.0]} />
        <NoiseMaterial kind="stucco" color="#3f3e44" repeat={[5, 4]} />
      </mesh>
      <mesh position={[10, 7.2, -2.0]} receiveShadow>
        <boxGeometry args={[0.5, 4.4, 6.2]} />
        <NoiseMaterial kind="stucco" color="#3f3e44" repeat={[3, 2]} />
      </mesh>

      {/* Tall Moonlight Window on Left Wall */}
      <group position={[-9.7, 4.8, 4.2]} rotation={[0, Math.PI / 2, 0]}>
        <mesh>
          <boxGeometry args={[2.6, 4.4, 0.14]} />
          <meshStandardMaterial color="#0f172a" emissive="#1d4ed8" emissiveIntensity={0.45} />
        </mesh>
        {/* Curtains */}
        <RoundedMesh args={[0.65, 4.7, 0.28]} radius={0.1} position={[-1.45, 0, 0.1]}>
          <NoiseMaterial kind="fabric" color="#3b1d24" repeat={[1, 3]} />
        </RoundedMesh>
        <RoundedMesh args={[0.65, 4.7, 0.28]} radius={0.1} position={[1.45, 0, 0.1]}>
          <NoiseMaterial kind="fabric" color="#3b1d24" repeat={[1, 3]} />
        </RoundedMesh>
      </group>

      {/* Old Framed Paintings */}
      <FramedPainting position={[-5.6, 4.2, -11.7]} variant={0} tiltZ={0.04} />
      <FramedPainting position={[5.6, 4.2, -11.7]} variant={1} tiltZ={-0.03} />
      <FramedPainting position={[-9.7, 3.6, 0.5]} rotationY={Math.PI / 2} variant={2} tiltZ={0.05} />
      <FramedPainting position={[9.7, 3.6, 3.2]} rotationY={-Math.PI / 2} variant={0} />

      {/* Sheet-Covered Furniture */}
      <SheetCoveredSofa position={[-6.4, 0, 2.4]} rotationY={0.55} width={3.4} />
      <SheetCoveredSofa position={[6.4, 0, 3.8]} rotationY={-0.65} width={2.1} />

      {/* ==================== GRAND STAIRCASE & UPPER LANDING ==================== */}
      <group>
        {/* 12 Steps rising from z=-1.5, y=0 to z=-8.5, y=4.5 */}
        {Array.from({length: 12}).map((_, idx) => {
          const stepH = 0.375;
          const stepD = 0.58;
          const y = (idx + 0.5) * stepH;
          const z = -1.6 - idx * stepD;
          return (
            <group key={idx}>
              <RoundedMesh
                args={[6.2, stepH, stepD + 0.04]}
                radius={0.03}
                position={[0, y, z]}
                castShadow
                receiveShadow
              >
                <NoiseMaterial kind="wood" color="#3d271b" repeat={[3, 1]} />
              </RoundedMesh>
              {/* Center red carpet runner */}
              <mesh position={[0, y + stepH / 2 + 0.015, z]}>
                <boxGeometry args={[2.6, 0.03, stepD + 0.02]} />
                <NoiseMaterial kind="fabric" color="#5c1a1a" repeat={[2, 1]} />
              </mesh>
            </group>
          );
        })}

        {/* Staircase Side Railings & Newel Posts */}
        {[-3.0, 3.0].map((rx) => (
          <group key={rx}>
            {/* Bottom Newel Post */}
            <RoundedMesh args={[0.32, 1.4, 0.32]} radius={0.05} position={[rx, 0.7, -1.4]} castShadow>
              <NoiseMaterial kind="wood" color="#2e1c12" />
            </RoundedMesh>
            {/* Sloped Handrail */}
            <mesh position={[rx, 3.2, -5.0]} rotation={[0.57, 0, 0]} castShadow>
              <boxGeometry args={[0.2, 0.16, 8.2]} />
              <NoiseMaterial kind="wood" color="#2e1c12" />
            </mesh>
          </group>
        ))}

        {/* Upper Landing / Balcony Floor (y = 4.5, z = -8.5 .. -12) */}
        <RoundedMesh args={[19.8, 0.36, 3.6]} radius={0.04} position={[0, 4.32, -10.2]} receiveShadow castShadow>
          <NoiseMaterial kind="wood" color="#3d271b" repeat={[10, 2]} />
        </RoundedMesh>

        {/* Upper Balcony Railings (left & right of staircase opening) */}
        {[-6.4, 6.4].map((bx) => (
          <group key={bx} position={[bx, 4.5, -8.55]}>
            <mesh position={[0, 0.95, 0]} castShadow>
              <boxGeometry args={[6.6, 0.14, 0.18]} />
              <NoiseMaterial kind="wood" color="#2e1c12" />
            </mesh>
            {[-2.8, -1.9, -1.0, 0, 1.0, 1.9, 2.8].map((px) => (
              <mesh key={px} position={[px, 0.48, 0]}>
                <cylinderGeometry args={[0.05, 0.05, 0.92, 6]} />
                <NoiseMaterial kind="wood" color="#3f281c" />
              </mesh>
            ))}
          </group>
        ))}

        {/* Dark Upper Doorway Recess behind the Mysterious Figure */}
        <RoundedMesh args={[2.8, 4.2, 0.3]} radius={0.04} position={[0, 6.6, -11.72]}>
          <NoiseMaterial kind="wood" color="#111015" />
        </RoundedMesh>
        <mesh position={[0, 6.5, -11.55]}>
          <planeGeometry args={[2.2, 3.8]} />
          <meshStandardMaterial color="#030407" roughness={0.95} />
        </mesh>
      </group>

      {/* ==================== ORNATE CHANDELIER ==================== */}
      <group position={[0, 7.6, 0.6]}>
        <mesh position={[0, 1.0, 0]}>
          <cylinderGeometry args={[0.06, 0.06, 2.0, 8]} />
          <NoiseMaterial kind="metal" color="#92702a" metalness={0.8} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0, 0]}>
          <cylinderGeometry args={[0.9, 0.45, 0.35, 12]} />
          <NoiseMaterial kind="metal" color="#b48a34" metalness={0.8} roughness={0.3} />
        </mesh>
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const a = (i / 6) * Math.PI * 2;
          return (
            <mesh key={i} position={[Math.cos(a) * 1.15, 0.18, Math.sin(a) * 1.15]}>
              <sphereGeometry args={[0.14, 10, 10]} />
              <meshStandardMaterial
                color={lightsOn ? '#fef3c7' : '#334155'}
                emissive={lightsOn ? '#fbbf24' : '#000000'}
                emissiveIntensity={lightsOn ? 2.4 : 0}
              />
            </mesh>
          );
        })}
        {lightsOn && (
          <>
            <pointLight position={[0, -0.4, 0]} color="#ffd584" intensity={56} distance={34} decay={1.25} />
            <pointLight position={[-6.5, 4.2, 2.5]} color="#ffcf75" intensity={18} distance={18} decay={1.5} />
            <pointLight position={[6.5, 4.2, 2.5]} color="#ffcf75" intensity={18} distance={18} decay={1.5} />
          </>
        )}
      </group>

      {/* ==================== WEST HALLWAY (x: -10 .. -24, z: -6 .. +1) ==================== */}
      <group>
        {/* Floor & Ceiling */}
        <mesh position={[-17, 0, -2.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[14.5, 7.2]} />
          <NoiseMaterial kind="wood" color="#422b1d" repeat={[8, 4]} />
        </mesh>
        <mesh position={[-17, 6.2, -2.5]} rotation={[Math.PI / 2, 0, 0]}>
          <planeGeometry args={[14.5, 7.2]} />
          <NoiseMaterial kind="stucco" color="#262830" repeat={[5, 3]} />
        </mesh>
        {/* Runner Rug */}
        <mesh position={[-17, 0.02, -2.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[13.2, 2.2]} />
          <NoiseMaterial kind="fabric" color="#5c1a1a" repeat={[8, 1]} />
        </mesh>
        {/* Side Walls */}
        <mesh position={[-17, 3.1, -6.0]} receiveShadow>
          <boxGeometry args={[14.5, 6.2, 0.4]} />
          <NoiseMaterial kind="stucco" color="#3a3940" repeat={[6, 3]} />
        </mesh>
        <mesh position={[-17, 3.1, 1.0]} receiveShadow>
          <boxGeometry args={[14.5, 6.2, 0.4]} />
          <NoiseMaterial kind="stucco" color="#3a3940" repeat={[6, 3]} />
        </mesh>
        {/* End Wall with Door Frame */}
        <mesh position={[-24, 3.1, -4.8]}>
          <boxGeometry args={[0.5, 6.2, 2.4]} />
          <NoiseMaterial kind="stucco" color="#323138" />
        </mesh>
        <mesh position={[-24, 3.1, -0.2]}>
          <boxGeometry args={[0.5, 6.2, 2.4]} />
          <NoiseMaterial kind="stucco" color="#323138" />
        </mesh>
        <mesh position={[-24, 5.1, -2.5]}>
          <boxGeometry args={[0.5, 2.2, 2.4]} />
          <NoiseMaterial kind="stucco" color="#323138" />
        </mesh>
        {/* Dark Room Beyond Door */}
        <mesh position={[-25.5, 3.1, -2.5]}>
          <boxGeometry args={[2.5, 6.2, 6.5]} />
          <meshStandardMaterial color="#05060a" />
        </mesh>

        {/* Animated Hinged Hallway Door */}
        <group position={[-23.75, 0, -3.55]} rotation={[0, doorAngle, 0]}>
          <RoundedMesh args={[0.16, 4.0, 2.1]} radius={0.03} position={[0, 2.0, 1.05]} castShadow>
            <NoiseMaterial kind="wood" color="#2e1b12" repeat={[1, 2]} />
          </RoundedMesh>
          <mesh position={[0.12, 1.9, 1.85]}>
            <sphereGeometry args={[0.08, 8, 8]} />
            <NoiseMaterial kind="metal" color="#d97706" metalness={0.8} />
          </mesh>
        </group>

        {/* Optional Shadow Silhouette Retreating Behind Door */}
        {showHallShadow && (
          <group position={[-24.4, 0.1, -2.6]}>
            <mesh position={[0, 1.6, 0]}>
              <capsuleGeometry args={[0.42, 1.8, 6, 8]} />
              <meshStandardMaterial color="#050508" roughness={0.95} />
            </mesh>
          </group>
        )}

        {/* Hallway Sconce */}
        <mesh position={[-15.5, 3.6, -5.7]}>
          <sphereGeometry args={[0.18, 10, 10]} />
          <meshStandardMaterial
            color={lightsOn ? '#fde68a' : '#334155'}
            emissive={lightsOn ? '#f59e0b' : '#000000'}
            emissiveIntensity={lightsOn ? 1.8 : 0}
          />
        </mesh>
        {lightsOn && (
          <pointLight position={[-15.5, 3.5, -4.8]} color="#ffbe5c" intensity={10} distance={14} decay={1.6} />
        )}
      </group>

      {/* ==================== KITCHEN & DINING ROOM (x: +10 .. +25, z: -7 .. +6) ==================== */}
      <group>
        {/* Floor & Ceiling */}
        <mesh position={[17.5, 0, -0.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[15.5, 13.5]} />
          <NoiseMaterial kind="concrete" color="#524d46" repeat={[8, 8]} bumpScale={0.06} />
        </mesh>
        <mesh position={[17.5, 6.8, -0.5]} rotation={[Math.PI / 2, 0, 0]}>
          <planeGeometry args={[15.5, 13.5]} />
          <NoiseMaterial kind="stucco" color="#2d3038" repeat={[6, 6]} />
        </mesh>
        {/* Back Wall (z = -7.0) */}
        <mesh position={[17.5, 3.4, -7.0]} receiveShadow>
          <boxGeometry args={[15.5, 6.8, 0.45]} />
          <NoiseMaterial kind="stucco" color="#47464d" repeat={[6, 3]} />
        </mesh>
        {/* Right Wall (x = +25.0) */}
        <mesh position={[25.0, 3.4, -0.5]} receiveShadow>
          <boxGeometry args={[0.45, 6.8, 13.5]} />
          <NoiseMaterial kind="stucco" color="#47464d" repeat={[6, 3]} />
        </mesh>

        {/* Kitchen Cabinets & Counters along Back Wall */}
        <RoundedMesh args={[9.2, 1.55, 1.4]} radius={0.05} position={[16.2, 0.78, -6.0]} castShadow receiveShadow>
          <NoiseMaterial kind="wood" color="#3d2b1f" repeat={[5, 1]} />
        </RoundedMesh>
        {/* Stone Countertop */}
        <RoundedMesh args={[9.4, 0.14, 1.52]} radius={0.03} position={[16.2, 1.62, -6.0]} receiveShadow>
          <NoiseMaterial kind="concrete" color="#cbd5e1" repeat={[6, 1]} />
        </RoundedMesh>
        {/* Upper Cabinets */}
        <RoundedMesh args={[3.4, 1.5, 0.85]} radius={0.05} position={[13.4, 4.2, -6.3]} castShadow>
          <NoiseMaterial kind="wood" color="#3d2b1f" repeat={[2, 1]} />
        </RoundedMesh>
        <RoundedMesh args={[3.4, 1.5, 0.85]} radius={0.05} position={[19.2, 4.2, -6.3]} castShadow>
          <NoiseMaterial kind="wood" color="#3d2b1f" repeat={[2, 1]} />
        </RoundedMesh>
        {/* Vintage Refrigerator */}
        <RoundedMesh args={[1.65, 3.8, 1.55]} radius={0.14} position={[22.4, 1.9, -5.9]} castShadow>
          <NoiseMaterial kind="metal" color="#94a3b8" metalness={0.35} roughness={0.35} />
        </RoundedMesh>

        {/* Wooden Dining Table */}
        <group position={[16.8, 0, 0.2]}>
          <RoundedMesh args={[3.8, 0.16, 2.2]} radius={0.05} position={[0, 1.42, 0]} castShadow receiveShadow>
            <NoiseMaterial kind="wood" color="#4f3322" repeat={[3, 2]} />
          </RoundedMesh>
          {[-1.55, 1.55].map((tx) =>
            [-0.82, 0.82].map((tz) => (
              <mesh key={`${tx}-${tz}`} position={[tx, 0.68, tz]} castShadow>
                <cylinderGeometry args={[0.09, 0.07, 1.36, 8]} />
                <NoiseMaterial kind="wood" color="#3b2518" />
              </mesh>
            )),
          )}
          {/* Dining Chairs */}
          {[
            [0, 0, -1.45, 0],
            [0, 0, 1.45, Math.PI],
            [-2.25, 0, 0, Math.PI / 2],
            [2.25, 0, 0, -Math.PI / 2],
          ].map(([cx, cy, cz, ry], idx) => (
            <group key={idx} position={[cx, cy, cz]} rotation={[0, ry, 0]}>
              <RoundedMesh args={[0.92, 0.12, 0.92]} radius={0.04} position={[0, 0.85, 0]} castShadow>
                <NoiseMaterial kind="wood" color="#4a3020" />
              </RoundedMesh>
              <RoundedMesh args={[0.92, 1.05, 0.12]} radius={0.04} position={[0, 1.42, -0.4]} castShadow>
                <NoiseMaterial kind="wood" color="#4a3020" />
              </RoundedMesh>
              {[-0.36, 0.36].map((lx) =>
                [-0.36, 0.36].map((lz) => (
                  <mesh key={`${lx}-${lz}`} position={[lx, 0.42, lz]}>
                    <cylinderGeometry args={[0.045, 0.04, 0.84, 6]} />
                    <NoiseMaterial kind="wood" color="#3b2518" />
                  </mesh>
                )),
              )}
            </group>
          ))}
        </group>

        {/* Physical 3D Steaming Coffee Cup on Table */}
        <SteamingCoffeeCup position={[16.3, 1.5, 0.15]} />

        {/* Physical 3D Folded Paper Note on Table */}
        {showNoteOnTable && (
          <group position={[17.35, 1.515, 0.45]} rotation={[0, -0.22, 0]}>
            <RoundedMesh args={[0.78, 0.025, 0.58]} radius={0.008} castShadow>
              <meshStandardMaterial color="#f5eedc" roughness={0.85} />
            </RoundedMesh>
            <mesh position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[0.74, 0.54]} />
              <meshStandardMaterial map={noteTex} roughness={0.85} />
            </mesh>
          </group>
        )}

        {/* Warm Hanging Pendant Lamp over Dining Table */}
        <group position={[16.8, 4.9, 0.2]}>
          <mesh position={[0, 0.95, 0]}>
            <cylinderGeometry args={[0.03, 0.03, 1.9, 6]} />
            <NoiseMaterial kind="metal" color="#1e293b" />
          </mesh>
          <mesh position={[0, 0, 0]}>
            <coneGeometry args={[0.68, 0.48, 16]} />
            <NoiseMaterial kind="metal" color="#334155" />
          </mesh>
          <mesh position={[0, -0.1, 0]}>
            <sphereGeometry args={[0.16, 10, 10]} />
            <meshStandardMaterial
              color={lightsOn ? '#fef3c7' : '#334155'}
              emissive={lightsOn ? '#fbbf24' : '#000000'}
              emissiveIntensity={lightsOn ? 2.4 : 0}
            />
          </mesh>
          {lightsOn && (
            <pointLight position={[0, -0.35, 0]} color="#ffcf75" intensity={22} distance={18} decay={1.5} />
          )}
        </group>
      </group>
    </group>
  );
};

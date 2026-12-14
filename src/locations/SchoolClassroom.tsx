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

function makeWhiteboardTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = '#1e293b';
  ctx.font = '700 42px "Segoe UI", Arial, sans-serif';
  ctx.fillText('PERIOD 1 - HISTORY', 64, 92);

  ctx.strokeStyle = '#3b82f6';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(64, 118);
  ctx.lineTo(540, 118);
  ctx.stroke();

  ctx.fillStyle = '#334155';
  ctx.font = '500 30px "Segoe UI", Arial, sans-serif';
  ctx.fillText('1. Reading Assignment: Ch. 4', 72, 185);
  ctx.fillText('2. Group Discussion', 72, 240);
  ctx.fillText('3. Quiz on Friday', 72, 295);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

const StudentDesk: React.FC<{
  position: [number, number, number];
  withBooks?: boolean;
}> = ({position, withBooks = true}) => (
  <group position={position}>
    {/* Desk top */}
    <RBox args={[2.2, 0.14, 1.45]} radius={0.04} position={[0, 1.72, 0]}>
      <NoiseMaterial kind="wood" color="#c28e5c" repeat={[2, 1]} bumpScale={0.08} />
    </RBox>
    {/* Desk legs */}
    {[
      [-0.92, 0.85, -0.58],
      [0.92, 0.85, -0.58],
      [-0.92, 0.85, 0.58],
      [0.92, 0.85, 0.58],
    ].map((lp, i) => (
      <mesh key={i} position={lp as [number, number, number]} castShadow>
        <cylinderGeometry args={[0.06, 0.06, 1.7, 8]} />
        <NoiseMaterial kind="metal" color="#475569" repeat={[1, 2]} metalness={0.6} roughness={0.4} />
      </mesh>
    ))}
    {/* Chair behind desk (+Z side) */}
    <group position={[0, 0, 1.05]}>
      <RBox args={[1.25, 0.12, 1.15]} radius={0.04} position={[0, 1.02, 0]}>
        <NoiseMaterial kind="wood" color="#2563eb" repeat={[1, 1]} roughness={0.45} />
      </RBox>
      <RBox args={[1.25, 1.1, 0.12]} radius={0.04} position={[0, 1.62, 0.52]}>
        <NoiseMaterial kind="wood" color="#2563eb" repeat={[1, 1]} roughness={0.45} />
      </RBox>
      {[
        [-0.5, 0.5, -0.45],
        [0.5, 0.5, -0.45],
        [-0.5, 0.5, 0.45],
        [0.5, 0.5, 0.45],
      ].map((cp, i) => (
        <mesh key={i} position={cp as [number, number, number]} castShadow>
          <cylinderGeometry args={[0.05, 0.05, 1.0, 8]} />
          <NoiseMaterial kind="metal" color="#334155" repeat={[1, 1]} metalness={0.6} />
        </mesh>
      ))}
    </group>
    {/* Notebook & pencil on desk */}
    {withBooks && (
      <RBox args={[0.75, 0.08, 0.95]} radius={0.02} position={[-0.3, 1.83, 0.05]} rotation={[0, 0.12, 0]}>
        <NoiseMaterial kind="fabric" color="#ef4444" repeat={[1, 1]} roughness={0.6} />
      </RBox>
    )}
  </group>
);

const ClassroomBookshelf: React.FC<{
  position: [number, number, number];
  rotationY?: number;
}> = ({position, rotationY = 0}) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    <RBox args={[3.2, 4.4, 0.9]} radius={0.04} position={[0, 2.2, 0]}>
      <NoiseMaterial kind="wood" color="#7c4a26" repeat={[2, 3]} bumpScale={0.1} />
    </RBox>
    {[1.1, 2.2, 3.3].map((y, idx) => (
      <group key={idx} position={[0, y, 0.25]}>
        <RBox args={[0.35, 0.65, 0.5]} radius={0.02} position={[-0.95, 0.34, 0.1]}>
          <NoiseMaterial kind="fabric" color="#dc2626" repeat={[1, 1]} />
        </RBox>
        <RBox args={[0.3, 0.6, 0.5]} radius={0.02} position={[-0.55, 0.32, 0.1]}>
          <NoiseMaterial kind="fabric" color="#2563eb" repeat={[1, 1]} />
        </RBox>
        <RBox args={[0.38, 0.7, 0.5]} radius={0.02} position={[-0.12, 0.36, 0.1]}>
          <NoiseMaterial kind="fabric" color="#16a34a" repeat={[1, 1]} />
        </RBox>
        <RBox args={[0.32, 0.58, 0.5]} radius={0.02} position={[0.45, 0.31, 0.1]}>
          <NoiseMaterial kind="fabric" color="#eab308" repeat={[1, 1]} />
        </RBox>
      </group>
    ))}
  </group>
);

export interface SchoolClassroomProps {
  /** Subtle suspenseful dimming during doorway reveal */
  dimmed?: boolean;
}

/**
 * Detailed Roblox High School Classroom with whiteboard, teacher's desk,
 * 6 student desks in rows, windows with curtains, bookshelves, ceiling lights,
 * and an open doorway into the lit corridor for the Scene 6 reveal.
 */
export const SchoolClassroom: React.FC<SchoolClassroomProps> = ({dimmed = false}) => {
  const boardTex = useMemo(() => makeWhiteboardTexture(), []);

  return (
    <group>
      <RobloxSkybox mode="day" />

      {/* Classroom Lighting */}
      <ambientLight intensity={dimmed ? 0.38 : 0.6} color="#e2e8f0" />
      <pointLight
        position={[0, 6.2, -3]}
        intensity={dimmed ? 12 : 20}
        distance={26}
        color="#fffbeb"
        decay={1.3}
      />
      <pointLight
        position={[0, 6.2, 5]}
        intensity={dimmed ? 10 : 18}
        distance={26}
        color="#fffbeb"
        decay={1.3}
      />
      {/* Warm hallway spill light outside the doorway */}
      <pointLight position={[11.8, 5.5, 4.2]} intensity={14} distance={14} color="#fef3c7" />

      {/* Floor (X: -9.5..9.5, Z: -11..11) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[19, 22]} />
        <NoiseMaterial kind="wood" color="#b6895b" repeat={[8, 9]} bumpScale={0.08} />
      </mesh>

      {/* Ceiling */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 7.2, 0]}>
        <planeGeometry args={[19.4, 22.4]} />
        <NoiseMaterial kind="stucco" color="#e2e8f0" repeat={[8, 8]} bumpScale={0.06} />
      </mesh>

      {/* Ceiling Light Panels */}
      {[-4.2, 4.2].map((x) =>
        [-5, 3].map((z) => (
          <group key={`${x}-${z}`} position={[x, 7.12, z]}>
            <RBox args={[3.2, 0.14, 1.4]} radius={0.03} position={[0, 0, 0]}>
              <NoiseMaterial kind="metal" color="#94a3b8" repeat={[1, 1]} />
            </RBox>
            <mesh position={[0, -0.08, 0]}>
              <boxGeometry args={[2.9, 0.04, 1.15]} />
              <meshStandardMaterial
                color="#ffffff"
                emissive="#fef9c3"
                emissiveIntensity={dimmed ? 0.9 : 1.5}
              />
            </mesh>
          </group>
        )),
      )}

      {/* Front Wall (Z = -11) */}
      <mesh position={[0, 3.6, -11]} receiveShadow>
        <planeGeometry args={[19, 7.2]} />
        <NoiseMaterial kind="stucco" color="#f1f5f9" repeat={[8, 3]} bumpScale={0.06} />
      </mesh>
      <RBox args={[19, 0.35, 0.16]} radius={0.02} position={[0, 0.18, -10.92]}>
        <NoiseMaterial kind="wood" color="#64748b" repeat={[8, 1]} />
      </RBox>

      {/* Back Wall (Z = +11) */}
      <mesh position={[0, 3.6, 11]} rotation={[0, Math.PI, 0]} receiveShadow>
        <planeGeometry args={[19, 7.2]} />
        <NoiseMaterial kind="stucco" color="#e2e8f0" repeat={[8, 3]} bumpScale={0.06} />
      </mesh>

      {/* Left Wall (X = -9.5) with Windows & Curtains */}
      <mesh position={[-9.5, 3.6, 0]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[22, 7.2]} />
        <NoiseMaterial kind="stucco" color="#f1f5f9" repeat={[9, 3]} bumpScale={0.06} />
      </mesh>
      {[-4.5, 2.5].map((z, idx) => (
        <group key={idx} position={[-9.4, 3.8, z]} rotation={[0, Math.PI / 2, 0]}>
          <RBox args={[4.2, 3.2, 0.18]} radius={0.04} position={[0, 0, 0]}>
            <NoiseMaterial kind="wood" color="#cbd5e1" repeat={[2, 2]} />
          </RBox>
          <mesh position={[0, 0, 0.06]}>
            <boxGeometry args={[3.7, 2.7, 0.08]} />
            <meshStandardMaterial color="#bae6fd" emissive="#e0f2fe" emissiveIntensity={0.45} roughness={0.2} />
          </mesh>
          {/* Curtains on left & right of window */}
          <RBox args={[0.75, 3.4, 0.22]} radius={0.06} position={[-2.15, 0, 0.14]}>
            <NoiseMaterial kind="fabric" color="#334155" repeat={[1, 2]} />
          </RBox>
          <RBox args={[0.75, 3.4, 0.22]} radius={0.06} position={[2.15, 0, 0.14]}>
            <NoiseMaterial kind="fabric" color="#334155" repeat={[1, 2]} />
          </RBox>
        </group>
      ))}

      {/* Right Wall (X = +9.5) with Open Classroom Doorway at Z = +4.2 */}
      {/* Wall segment Z: -11..+2.2 */}
      <mesh position={[9.5, 3.6, -4.4]} rotation={[0, -Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[13.2, 7.2]} />
        <NoiseMaterial kind="stucco" color="#f1f5f9" repeat={[6, 3]} bumpScale={0.06} />
      </mesh>
      {/* Wall segment Z: +6.2..+11 */}
      <mesh position={[9.5, 3.6, 8.6]} rotation={[0, -Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[4.8, 7.2]} />
        <NoiseMaterial kind="stucco" color="#f1f5f9" repeat={[3, 3]} bumpScale={0.06} />
      </mesh>
      {/* Header above doorway (Z: +2.2..+6.2, Y: 4.8..7.2) */}
      <RBox args={[0.3, 2.4, 4.0]} radius={0.02} position={[9.5, 6.0, 4.2]}>
        <NoiseMaterial kind="stucco" color="#f1f5f9" repeat={[2, 1]} />
      </RBox>
      {/* Door Frame */}
      <RBox args={[0.36, 4.8, 0.28]} radius={0.04} position={[9.5, 2.4, 2.2]}>
        <NoiseMaterial kind="wood" color="#475569" repeat={[1, 2]} />
      </RBox>
      <RBox args={[0.36, 4.8, 0.28]} radius={0.04} position={[9.5, 2.4, 6.2]}>
        <NoiseMaterial kind="wood" color="#475569" repeat={[1, 2]} />
      </RBox>
      <RBox args={[0.36, 0.28, 4.2]} radius={0.04} position={[9.5, 4.8, 4.2]}>
        <NoiseMaterial kind="wood" color="#475569" repeat={[1, 2]} />
      </RBox>
      {/* Hallway alcove behind open doorway so doorway has real depth */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[12.5, 0, 4.2]}>
        <planeGeometry args={[6, 8]} />
        <NoiseMaterial kind="concrete" color="#cbd5e1" repeat={[3, 4]} />
      </mesh>
      <mesh position={[15.2, 3.6, 4.2]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[8, 7.2]} />
        <NoiseMaterial kind="stucco" color="#cbd5e1" repeat={[3, 3]} />
      </mesh>

      {/* Large Framed Whiteboard on Front Wall */}
      <group position={[0, 3.8, -10.85]}>
        <RBox args={[8.8, 3.8, 0.18]} radius={0.04} position={[0, 0, 0]}>
          <NoiseMaterial kind="metal" color="#64748b" repeat={[4, 2]} metalness={0.5} />
        </RBox>
        <mesh position={[0, 0, 0.1]}>
          <planeGeometry args={[8.3, 3.35]} />
          <meshStandardMaterial map={boardTex} roughness={0.35} />
        </mesh>
        {/* Marker tray */}
        <RBox args={[3.2, 0.12, 0.24]} radius={0.02} position={[0, -1.78, 0.16]}>
          <NoiseMaterial kind="metal" color="#94a3b8" repeat={[2, 1]} />
        </RBox>
      </group>

      {/* Teacher's Desk (Front Left) */}
      <group position={[-5.4, 0, -7.8]} rotation={[0, 0.18, 0]}>
        <RBox args={[3.6, 1.75, 1.8]} radius={0.06} position={[0, 0.88, 0]}>
          <NoiseMaterial kind="wood" color="#78350f" repeat={[2, 2]} bumpScale={0.1} />
        </RBox>
        {/* Laptop */}
        <RBox args={[0.95, 0.06, 0.7]} radius={0.02} position={[-0.4, 1.78, 0.1]}>
          <NoiseMaterial kind="metal" color="#334155" repeat={[1, 1]} metalness={0.6} />
        </RBox>
        <RBox args={[0.95, 0.65, 0.05]} radius={0.02} position={[-0.4, 2.08, -0.22]} rotation={[-0.2, 0, 0]}>
          <NoiseMaterial kind="metal" color="#1e293b" repeat={[1, 1]} metalness={0.6} />
        </RBox>
        {/* Stacked books */}
        <RBox args={[0.75, 0.22, 0.9]} radius={0.02} position={[0.9, 1.86, 0]}>
          <NoiseMaterial kind="fabric" color="#2563eb" repeat={[1, 1]} />
        </RBox>
      </group>

      {/* Student Desks (2 rows x 3 columns, spaced >= 3.8 units apart) */}
      <StudentDesk position={[-5.2, 0, -2.5]} />
      <StudentDesk position={[0, 0, -2.5]} />
      <StudentDesk position={[5.2, 0, -2.5]} />
      <StudentDesk position={[-5.2, 0, 2.8]} />
      <StudentDesk position={[0, 0, 2.8]} />
      <StudentDesk position={[5.2, 0, 2.8]} />

      {/* Wall Bookshelves & Clock on Right Wall */}
      <ClassroomBookshelf position={[8.9, 0, -5.8]} rotationY={-Math.PI / 2} />
      <ClassroomBookshelf position={[8.9, 0, -2.0]} rotationY={-Math.PI / 2} />
      <mesh position={[9.42, 5.4, -3.9]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.55, 0.55, 0.12, 16]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.3} />
      </mesh>
    </group>
  );
};

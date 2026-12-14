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

function makeBasementSignTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  // Brushed dark steel backing with yellow industrial hazard border
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = '#eab308';
  ctx.lineWidth = 14;
  ctx.strokeRect(14, 14, canvas.width - 28, canvas.height - 28);

  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 4;
  ctx.strokeRect(30, 30, canvas.width - 60, canvas.height - 60);

  // Corner rivet dots
  const rivets: [number, number][] = [
    [48, 48],
    [canvas.width - 48, 48],
    [48, canvas.height - 48],
    [canvas.width - 48, canvas.height - 48],
  ];
  ctx.fillStyle = '#94a3b8';
  for (const [rx, ry] of rivets) {
    ctx.beginPath();
    ctx.arc(rx, ry, 8, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = '#f8fafc';
  ctx.font = '800 92px "Segoe UI", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('BASEMENT', canvas.width / 2, canvas.height / 2 - 14);

  ctx.fillStyle = '#facc15';
  ctx.font = '700 28px "Segoe UI", Arial, sans-serif';
  ctx.fillText('BOILER & UTILITY ACCESS', canvas.width / 2, canvas.height / 2 + 54);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function makePressureGaugeTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.arc(128, 128, 114, 0, Math.PI * 2);
  ctx.stroke();

  // Red danger zone arc
  ctx.strokeStyle = '#dc2626';
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.arc(128, 128, 86, -0.4, 0.75);
  ctx.stroke();

  // Tick marks
  for (let i = 0; i <= 10; i++) {
    const a = Math.PI * 0.75 + (i / 10) * Math.PI * 1.5;
    const x1 = 128 + Math.cos(a) * 76;
    const y1 = 128 + Math.sin(a) * 76;
    const x2 = 128 + Math.cos(a) * 96;
    const y2 = 128 + Math.sin(a) * 96;
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = i % 2 === 0 ? 5 : 3;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

  ctx.fillStyle = '#334155';
  ctx.font = '700 24px "Segoe UI", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('PSI', 128, 178);

  // Needle
  ctx.strokeStyle = '#dc2626';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(128, 128);
  ctx.lineTo(185, 76);
  ctx.stroke();

  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.arc(128, 128, 12, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

const WoodenCrate: React.FC<{
  position: [number, number, number];
  size?: [number, number, number];
  rotationY?: number;
  color?: string;
}> = ({position, size = [1.4, 1.2, 1.4], rotationY = 0, color = '#9a683b'}) => {
  const [w, h, d] = size;
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <RBox args={[w, h, d]} radius={0.04} position={[0, h / 2, 0]}>
        <NoiseMaterial kind="wood" color={color} repeat={[2, 2]} bumpScale={0.12} roughness={0.82} />
      </RBox>
      {/* Corner battens & diagonal brace */}
      <RBox args={[w + 0.06, 0.14, d + 0.06]} radius={0.02} position={[0, h - 0.08, 0]}>
        <NoiseMaterial kind="wood" color="#784e2a" repeat={[2, 1]} bumpScale={0.1} roughness={0.85} />
      </RBox>
      <RBox args={[w + 0.06, 0.14, d + 0.06]} radius={0.02} position={[0, 0.08, 0]}>
        <NoiseMaterial kind="wood" color="#784e2a" repeat={[2, 1]} bumpScale={0.1} roughness={0.85} />
      </RBox>
      <RBox
        args={[Math.hypot(w, h) * 0.78, 0.11, 0.06]}
        radius={0.02}
        position={[0, h / 2, d / 2 + 0.02]}
        rotation={[0, 0, Math.atan2(h, w) * 0.85]}
      >
        <NoiseMaterial kind="wood" color="#6b4423" repeat={[2, 1]} bumpScale={0.08} />
      </RBox>
    </group>
  );
};

const MetalStorageRack: React.FC<{
  position: [number, number, number];
  rotationY?: number;
}> = ({position, rotationY = 0}) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    {/* 4 corner steel posts */}
    {[
      [-1.35, 2.0, -0.55],
      [1.35, 2.0, -0.55],
      [-1.35, 2.0, 0.55],
      [1.35, 2.0, 0.55],
    ].map((p, i) => (
      <RBox key={i} args={[0.1, 4.0, 0.1]} radius={0.02} position={p as [number, number, number]}>
        <NoiseMaterial kind="metal" color="#475569" repeat={[1, 3]} metalness={0.65} roughness={0.42} />
      </RBox>
    ))}
    {/* 3 shelf decks */}
    {[0.45, 1.85, 3.25].map((y, idx) => (
      <RBox key={idx} args={[2.8, 0.09, 1.2]} radius={0.02} position={[0, y, 0]}>
        <NoiseMaterial kind="metal" color="#64748b" repeat={[2, 1]} metalness={0.55} roughness={0.48} />
      </RBox>
    ))}
    {/* Storage boxes & supply bins on shelves */}
    <RBox args={[0.95, 0.72, 0.85]} radius={0.03} position={[-0.72, 0.86, 0]} rotation={[0, 0.06, 0]}>
      <NoiseMaterial kind="wood" color="#b08968" repeat={[1, 1]} bumpScale={0.08} roughness={0.85} />
    </RBox>
    <RBox args={[0.88, 0.64, 0.82]} radius={0.04} position={[0.62, 0.82, 0.02]} rotation={[0, -0.08, 0]}>
      <NoiseMaterial kind="fabric" color="#1e40af" repeat={[1, 1]} roughness={0.55} />
    </RBox>
    <RBox args={[0.8, 0.58, 0.76]} radius={0.03} position={[-0.65, 2.19, -0.02]}>
      <NoiseMaterial kind="wood" color="#a47551" repeat={[1, 1]} roughness={0.85} />
    </RBox>
    <RBox args={[0.64, 0.45, 0.62]} radius={0.03} position={[0.55, 2.12, 0.04]}>
      <NoiseMaterial kind="metal" color="#b91c1c" repeat={[1, 1]} metalness={0.45} roughness={0.4} />
    </RBox>
    <RBox args={[1.05, 0.62, 0.82]} radius={0.03} position={[0.15, 3.61, 0]}>
      <NoiseMaterial kind="wood" color="#9c724d" repeat={[1, 1]} roughness={0.85} />
    </RBox>
  </group>
);

const FloorDrainGrate: React.FC<{
  position: [number, number, number];
}> = ({position}) => (
  <group position={position}>
    {/* Concrete drain rim */}
    <RBox args={[1.28, 0.03, 1.28]} radius={0.01} position={[0, 0.015, 0]} castShadow={false}>
      <NoiseMaterial kind="concrete" color="#475569" repeat={[1, 1]} roughness={0.85} />
    </RBox>
    {/* Dark sump recess */}
    <mesh position={[0, 0.028, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[1.02, 1.02]} />
      <meshStandardMaterial color="#0f172a" roughness={0.9} />
    </mesh>
    {/* Cast iron grate bars */}
    {[-0.38, -0.19, 0, 0.19, 0.38].map((offset, idx) => (
      <RBox key={idx} args={[0.98, 0.024, 0.07]} radius={0.008} position={[0, 0.032, offset]} castShadow={false}>
        <NoiseMaterial kind="metal" color="#334155" repeat={[1, 1]} metalness={0.75} roughness={0.45} />
      </RBox>
    ))}
  </group>
);

const WallSconce: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  lightOffset?: [number, number, number];
  intensity?: number;
}> = ({position, rotationY = 0, lightOffset = [0, 0, 0.55], intensity = 9}) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    <RBox args={[0.42, 0.54, 0.14]} radius={0.03} position={[0, 0, 0]}>
      <NoiseMaterial kind="metal" color="#334155" repeat={[1, 1]} metalness={0.7} roughness={0.4} />
    </RBox>
    <mesh position={[0, 0.04, 0.14]}>
      <cylinderGeometry args={[0.14, 0.16, 0.28, 12]} />
      <meshStandardMaterial
        color="#fef3c7"
        emissive="#f59e0b"
        emissiveIntensity={1.6}
        roughness={0.3}
      />
    </mesh>
    {/* Protective wire cage rim */}
    <mesh position={[0, 0.18, 0.14]}>
      <cylinderGeometry args={[0.17, 0.17, 0.04, 12]} />
      <NoiseMaterial kind="metal" color="#1e293b" repeat={[1, 1]} metalness={0.7} />
    </mesh>
    <pointLight
      position={lightOffset}
      color="#fbbf24"
      intensity={intensity}
      distance={14}
      decay={1.5}
    />
  </group>
);

const IndustrialBoilerUnit: React.FC<{
  gaugeTex: THREE.CanvasTexture;
}> = ({gaugeTex}) => (
  <group position={[-8.0, 0, -8.8]}>
    {/* Concrete plinth */}
    <RBox args={[3.4, 0.34, 3.0]} radius={0.04} position={[0, 0.17, 0]}>
      <NoiseMaterial kind="concrete" color="#475569" repeat={[2, 2]} bumpScale={0.1} />
    </RBox>

    {/* Four stout steel legs */}
    {[
      [-0.95, 0.65, -0.8],
      [0.95, 0.65, -0.8],
      [-0.95, 0.65, 0.8],
      [0.95, 0.65, 0.8],
    ].map((lp, idx) => (
      <mesh key={idx} position={lp as [number, number, number]} castShadow>
        <cylinderGeometry args={[0.14, 0.18, 0.66, 12]} />
        <NoiseMaterial kind="metal" color="#1e293b" repeat={[1, 1]} metalness={0.7} roughness={0.4} />
      </mesh>
    ))}

    {/* Main cylindrical boiler tank */}
    <mesh position={[0, 2.75, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[1.32, 1.32, 3.6, 24]} />
      <NoiseMaterial kind="metal" color="#3b4859" repeat={[3, 2]} metalness={0.62} roughness={0.44} bumpScale={0.08} />
    </mesh>
    {/* Domed top & bottom caps */}
    <mesh position={[0, 4.55, 0]} castShadow>
      <sphereGeometry args={[1.32, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
      <NoiseMaterial kind="metal" color="#334155" repeat={[2, 1]} metalness={0.65} roughness={0.42} />
    </mesh>
    {/* Bolted steel bands + caution stripe */}
    {[1.35, 3.95].map((y, idx) => (
      <mesh key={idx} position={[0, y, 0]} castShadow>
        <cylinderGeometry args={[1.37, 1.37, 0.18, 24]} />
        <NoiseMaterial kind="metal" color="#64748b" repeat={[3, 1]} metalness={0.75} roughness={0.35} />
      </mesh>
    ))}
    <mesh position={[0, 3.5, 0]}>
      <cylinderGeometry args={[1.35, 1.35, 0.22, 24]} />
      <NoiseMaterial kind="metal" color="#eab308" repeat={[4, 1]} metalness={0.35} roughness={0.45} />
    </mesh>

    {/* Front furnace inspection hatch */}
    <group position={[0.72, 1.95, 1.15]} rotation={[0, 0.55, 0]}>
      <RBox args={[0.92, 0.96, 0.2]} radius={0.04} position={[0, 0, 0]}>
        <NoiseMaterial kind="metal" color="#1e293b" repeat={[1, 1]} metalness={0.75} roughness={0.4} />
      </RBox>
      {/* Subtle warm ember slit */}
      <mesh position={[0, 0.14, 0.11]}>
        <boxGeometry args={[0.42, 0.1, 0.03]} />
        <meshStandardMaterial color="#fb923c" emissive="#ea580c" emissiveIntensity={1.5} />
      </mesh>
    </group>

    {/* Pressure gauge & red shutoff handwheels */}
    <group position={[1.18, 3.05, 0.72]} rotation={[0, 0.9, 0]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.28, 0.28, 0.1, 16]} />
        <NoiseMaterial kind="metal" color="#94a3b8" repeat={[1, 1]} metalness={0.75} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0, 0.06]}>
        <circleGeometry args={[0.23, 20]} />
        <meshStandardMaterial map={gaugeTex} roughness={0.35} />
      </mesh>
    </group>

    {/* Red valve wheel on pipe branch */}
    <group position={[1.48, 2.25, 0.2]}>
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.07, 0.07, 0.5, 10]} />
        <NoiseMaterial kind="metal" color="#64748b" repeat={[1, 1]} metalness={0.7} />
      </mesh>
      <mesh position={[0.25, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
        <torusGeometry args={[0.26, 0.045, 10, 18]} />
        <NoiseMaterial kind="metal" color="#dc2626" repeat={[1, 1]} metalness={0.45} roughness={0.4} />
      </mesh>
    </group>

    {/* Exhaust stack rising cleanly into ceiling manifold (y >= 7.5) */}
    <mesh position={[0, 6.45, 0]} castShadow>
      <cylinderGeometry args={[0.36, 0.4, 3.9, 14]} />
      <NoiseMaterial kind="metal" color="#475569" repeat={[1, 3]} metalness={0.68} roughness={0.4} />
    </mesh>

    {/* Vertical & horizontal wall manifold pipes */}
    {[-1.55, -1.95].map((px, idx) => (
      <group key={idx} position={[px, 4.1, -1.2]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.13, 0.13, 8.2, 12]} />
          <NoiseMaterial kind="metal" color={idx === 0 ? '#92400e' : '#475569'} repeat={[1, 4]} metalness={0.65} roughness={0.42} />
        </mesh>
        {/* Valve wheel on manifold */}
        <mesh position={[0.22, -1.2, 0.25]} rotation={[0, Math.PI / 4, 0]}>
          <torusGeometry args={[0.2, 0.035, 8, 16]} />
          <NoiseMaterial kind="metal" color="#dc2626" repeat={[1, 1]} metalness={0.45} />
        </mesh>
      </group>
    ))}
  </group>
);

export interface SchoolBasementProps {
  uvFloodlights?: boolean;
  doorOpen?: boolean;
}

/**
 * Reusable 3D School Basement interior location.
 * Floor: X -10.5..10.5, Z -11.5..11.5 (y=0); Ceiling y=8.4 with steel beams y=7.95 & conduits >= 7.5.
 * Center stage X -5.8..5.8, Z -6.8..6.8 stays open for character blocking & camera sightlines.
 */
export const SchoolBasement: React.FC<SchoolBasementProps> = ({
  uvFloodlights = false,
  doorOpen = false,
}) => {
  const signTex = useMemo(() => makeBasementSignTexture(), []);
  const gaugeTex = useMemo(() => makePressureGaugeTexture(), []);

  // Door swings outward into stairwell alcove (+1.35 rad) when open so room interior stays clear
  const doorAngle = doorOpen ? 1.35 : 0;

  return (
    <group>
      <RobloxSkybox mode="night" />

      {/* Moody cool basement fill + warm corner bounce, boosted with crisp violet-white UV when active */}
      <ambientLight
        intensity={uvFloodlights ? 0.85 : 0.42}
        color={uvFloodlights ? '#ddd6fe' : '#94a3b8'}
      />
      <hemisphereLight
        args={[
          uvFloodlights ? '#e9d5ff' : '#64748b',
          uvFloodlights ? '#3b0764' : '#1e293b',
          uvFloodlights ? 0.95 : 0.5,
        ]}
      />

      {/* Overhead dim cool-slate utility fill lights */}
      <pointLight
        position={[-3.5, 7.2, -3.5]}
        intensity={uvFloodlights ? 16 : 9}
        distance={24}
        color={uvFloodlights ? '#c4b5fd' : '#cbd5e1'}
        decay={1.3}
      />
      <pointLight
        position={[3.5, 7.2, 4.0]}
        intensity={uvFloodlights ? 16 : 9}
        distance={24}
        color={uvFloodlights ? '#c4b5fd' : '#cbd5e1'}
        decay={1.3}
      />

      {/* Strong violet-white UV floodlight illumination so characters & faces stay bright and crisp */}
      {uvFloodlights && (
        <>
          <pointLight position={[0, 6.5, 0]} intensity={26} distance={28} color="#f5f3ff" decay={1.15} />
          <pointLight position={[-4.5, 5.2, 3.0]} intensity={18} distance={22} color="#a855f7" decay={1.25} />
          <pointLight position={[4.5, 5.2, -3.0]} intensity={18} distance={22} color="#a855f7" decay={1.25} />
          <pointLight position={[0, 3.8, 5.8]} intensity={14} distance={20} color="#ede9fe" decay={1.3} />
        </>
      )}

      {/* Concrete Slab Floor (X: -10.5..10.5, Z: -11.5..11.5) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[21, 23]} />
        <NoiseMaterial kind="concrete" color="#475569" repeat={[10, 11]} bumpScale={0.1} roughness={0.86} />
      </mesh>
      {/* Subtle center concrete work pad (flush at y=0.008) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.008, 0]} receiveShadow>
        <planeGeometry args={[12.4, 14.4]} />
        <NoiseMaterial kind="concrete" color="#526073" repeat={[6, 7]} bumpScale={0.07} roughness={0.84} />
      </mesh>

      {/* Ceiling Slab (y = 8.4) */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 8.4, 0]}>
        <planeGeometry args={[21.4, 23.4]} />
        <NoiseMaterial kind="concrete" color="#334155" repeat={[10, 11]} bumpScale={0.08} roughness={0.9} />
      </mesh>

      {/* Exposed Steel I-Beams at y=7.95 (bottom >= 7.72, well above cameras y <= 7.0) */}
      {[-9.0, -3.0, 3.0, 9.0].map((z, idx) => (
        <group key={`beam-x-${idx}`} position={[0, 7.95, z]}>
          <RBox args={[21.0, 0.44, 0.36]} radius={0.02} position={[0, 0, 0]}>
            <NoiseMaterial kind="metal" color="#1e293b" repeat={[8, 1]} metalness={0.72} roughness={0.44} />
          </RBox>
          <RBox args={[21.0, 0.08, 0.56]} radius={0.015} position={[0, -0.2, 0]}>
            <NoiseMaterial kind="metal" color="#334155" repeat={[8, 1]} metalness={0.75} roughness={0.4} />
          </RBox>
        </group>
      ))}
      {/* Longitudinal ceiling girders & high overhead conduits (y >= 7.55) */}
      {[-7.2, 7.2].map((x, idx) => (
        <RBox key={`girder-z-${idx}`} args={[0.34, 0.38, 23.0]} radius={0.02} position={[x, 8.05, 0]}>
          <NoiseMaterial kind="metal" color="#1e293b" repeat={[1, 9]} metalness={0.72} roughness={0.44} />
        </RBox>
      ))}
      {/* Overhead steel conduit pipes along ceiling (y = 7.62..7.82 >= 7.5) */}
      {[-9.4, -8.9, 8.9, 9.4].map((x, idx) => (
        <mesh key={`conduit-z-${idx}`} position={[x, 7.64, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.09, 0.09, 22.8, 10]} />
          <NoiseMaterial kind="metal" color="#64748b" repeat={[1, 10]} metalness={0.7} roughness={0.38} />
        </mesh>
      ))}
      {/* Cross pipe from boiler manifold across back ceiling (y = 7.66) */}
      <mesh position={[-1.0, 7.66, -10.4]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.14, 0.14, 18.8, 12]} />
        <NoiseMaterial kind="metal" color="#475569" repeat={[1, 8]} metalness={0.68} roughness={0.42} />
      </mesh>

      {/* Hanging Caged Utility Ceiling Lamps (kept at y >= 7.52) */}
      {[-4.2, 4.2].map((x) =>
        [-5.2, 4.2].map((z) => (
          <group key={`lamp-${x}-${z}`} position={[x, 7.72, z]}>
            <RBox args={[2.2, 0.14, 0.56]} radius={0.03} position={[0, 0.12, 0]}>
              <NoiseMaterial kind="metal" color="#334155" repeat={[2, 1]} metalness={0.65} />
            </RBox>
            <mesh position={[0, -0.04, 0]}>
              <boxGeometry args={[1.95, 0.07, 0.32]} />
              <meshStandardMaterial
                color={uvFloodlights ? '#f5f3ff' : '#e2e8f0'}
                emissive={uvFloodlights ? '#a855f7' : '#cbd5e1'}
                emissiveIntensity={uvFloodlights ? 1.8 : 0.95}
              />
            </mesh>
          </group>
        )),
      )}

      {/* Left Wall (X = -10.5): concrete lower wainscoting + brick upper */}
      <mesh position={[-10.5, 4.2, 0]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[23, 8.4]} />
        <NoiseMaterial kind="brick" color="#5c4946" repeat={[9, 4]} bumpScale={0.12} roughness={0.85} />
      </mesh>
      <RBox args={[0.22, 2.5, 23]} radius={0.02} position={[-10.4, 1.25, 0]}>
        <NoiseMaterial kind="concrete" color="#475569" repeat={[1, 10]} bumpScale={0.08} />
      </RBox>
      <RBox args={[0.28, 0.24, 23]} radius={0.02} position={[-10.38, 0.12, 0]}>
        <NoiseMaterial kind="concrete" color="#334155" repeat={[1, 10]} />
      </RBox>

      {/* Right Wall (X = +10.5) */}
      <mesh position={[10.5, 4.2, 0]} rotation={[0, -Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[23, 8.4]} />
        <NoiseMaterial kind="brick" color="#5c4946" repeat={[9, 4]} bumpScale={0.12} roughness={0.85} />
      </mesh>
      <RBox args={[0.22, 2.5, 23]} radius={0.02} position={[10.4, 1.25, 0]}>
        <NoiseMaterial kind="concrete" color="#475569" repeat={[1, 10]} bumpScale={0.08} />
      </RBox>
      <RBox args={[0.28, 0.24, 23]} radius={0.02} position={[10.38, 0.12, 0]}>
        <NoiseMaterial kind="concrete" color="#334155" repeat={[1, 10]} />
      </RBox>

      {/* Front / South Wall (Z = +11.5) */}
      <mesh position={[0, 4.2, 11.5]} rotation={[0, Math.PI, 0]} receiveShadow>
        <planeGeometry args={[21, 8.4]} />
        <NoiseMaterial kind="brick" color="#5c4946" repeat={[8, 4]} bumpScale={0.12} roughness={0.85} />
      </mesh>
      <RBox args={[21, 2.5, 0.22]} radius={0.02} position={[0, 1.25, 11.4]}>
        <NoiseMaterial kind="concrete" color="#475569" repeat={[9, 1]} bumpScale={0.08} />
      </RBox>

      {/* Back / North Wall (Z = -11.5) with doorway cutout at X = 6.5 (width 2.8: X 5.1..7.9, height 4.7) */}
      {/* Left segment: X -10.5..+5.1 (width 15.6, center -2.7) */}
      <mesh position={[-2.7, 4.2, -11.5]} receiveShadow>
        <planeGeometry args={[15.6, 8.4]} />
        <NoiseMaterial kind="brick" color="#5c4946" repeat={[6, 4]} bumpScale={0.12} roughness={0.85} />
      </mesh>
      <RBox args={[15.6, 2.5, 0.22]} radius={0.02} position={[-2.7, 1.25, -11.4]}>
        <NoiseMaterial kind="concrete" color="#475569" repeat={[7, 1]} bumpScale={0.08} />
      </RBox>
      {/* Right segment: X +7.9..+10.5 (width 2.6, center +9.2) */}
      <mesh position={[9.2, 4.2, -11.5]} receiveShadow>
        <planeGeometry args={[2.6, 8.4]} />
        <NoiseMaterial kind="brick" color="#5c4946" repeat={[1.5, 4]} bumpScale={0.12} roughness={0.85} />
      </mesh>
      <RBox args={[2.6, 2.5, 0.22]} radius={0.02} position={[9.2, 1.25, -11.4]}>
        <NoiseMaterial kind="concrete" color="#475569" repeat={[1.5, 1]} bumpScale={0.08} />
      </RBox>
      {/* Header above doorway: X 5.1..7.9 (width 2.8, center 6.5), Y 4.7..8.4 (height 3.7, center 6.55) */}
      <mesh position={[6.5, 6.55, -11.5]} receiveShadow>
        <planeGeometry args={[2.8, 3.7]} />
        <NoiseMaterial kind="brick" color="#5c4946" repeat={[1.5, 2]} bumpScale={0.12} roughness={0.85} />
      </mesh>

      {/* Structural Concrete Wall Pilasters */}
      {[-6.5, 0.5, 10.2].map((z, idx) => (
        <React.Fragment key={`pilaster-lr-${idx}`}>
          <RBox args={[0.36, 8.4, 0.55]} radius={0.03} position={[-10.35, 4.2, z]}>
            <NoiseMaterial kind="concrete" color="#334155" repeat={[1, 4]} bumpScale={0.08} />
          </RBox>
          <RBox args={[0.36, 8.4, 0.55]} radius={0.03} position={[10.35, 4.2, z]}>
            <NoiseMaterial kind="concrete" color="#334155" repeat={[1, 4]} bumpScale={0.08} />
          </RBox>
        </React.Fragment>
      ))}
      {[-5.5, 2.5].map((x, idx) => (
        <RBox key={`pilaster-back-${idx}`} args={[0.55, 8.4, 0.36]} radius={0.03} position={[x, 4.2, -11.35]}>
          <NoiseMaterial kind="concrete" color="#334155" repeat={[1, 4]} bumpScale={0.08} />
        </RBox>
      ))}

      {/* High Moonlit Basement Transom Windows with Security Bars (Y = 6.65) */}
      {[-5.0, 5.0].map((z, idx) => (
        <group key={`win-l-${idx}`} position={[-10.36, 6.65, z]} rotation={[0, Math.PI / 2, 0]}>
          <RBox args={[2.8, 1.05, 0.16]} radius={0.03} position={[0, 0, 0]}>
            <NoiseMaterial kind="metal" color="#1e293b" repeat={[2, 1]} metalness={0.6} />
          </RBox>
          <mesh position={[0, 0, 0.05]}>
            <boxGeometry args={[2.45, 0.72, 0.05]} />
            <meshStandardMaterial color="#1e3a5f" emissive="#1d4ed8" emissiveIntensity={0.28} roughness={0.25} />
          </mesh>
          {[-0.8, -0.27, 0.27, 0.8].map((bx, bi) => (
            <mesh key={bi} position={[bx, 0, 0.09]}>
              <cylinderGeometry args={[0.025, 0.025, 0.78, 8]} />
              <NoiseMaterial kind="metal" color="#0f172a" repeat={[1, 1]} metalness={0.8} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Heavy Locked Steel Basement Door & Concrete Stairwell Frame at [6.5, 0, -11.25] */}
      <group position={[6.5, 0, -11.25]}>
        {/* Heavy concrete stairwell frame surround */}
        <RBox args={[0.42, 4.85, 0.56]} radius={0.04} position={[-1.48, 2.42, -0.05]}>
          <NoiseMaterial kind="concrete" color="#64748b" repeat={[1, 3]} bumpScale={0.1} />
        </RBox>
        <RBox args={[0.42, 4.85, 0.56]} radius={0.04} position={[1.48, 2.42, -0.05]}>
          <NoiseMaterial kind="concrete" color="#64748b" repeat={[1, 3]} bumpScale={0.1} />
        </RBox>
        <RBox args={[3.38, 0.44, 0.6]} radius={0.04} position={[0, 4.84, -0.05]}>
          <NoiseMaterial kind="concrete" color="#64748b" repeat={[2, 1]} bumpScale={0.1} />
        </RBox>
        {/* Threshold steel sill */}
        <RBox args={[2.76, 0.07, 0.48]} radius={0.015} position={[0, 0.035, -0.05]}>
          <NoiseMaterial kind="metal" color="#475569" repeat={[2, 1]} metalness={0.75} roughness={0.4} />
        </RBox>

        {/* Crisp CanvasTexture 'BASEMENT' metal sign mounted over door lintel */}
        <group position={[0, 5.58, 0.02]}>
          <RBox args={[2.55, 0.86, 0.08]} radius={0.02} position={[0, 0, 0]}>
            <NoiseMaterial kind="metal" color="#1e293b" repeat={[1, 1]} metalness={0.7} />
          </RBox>
          <mesh position={[0, 0, 0.045]}>
            <planeGeometry args={[2.42, 0.78]} />
            <meshStandardMaterial map={signTex} roughness={0.35} metalness={0.25} />
          </mesh>
        </group>

        {/* Hinged Steel Door Leaf (hinge on left jamb at x = -1.25, swings into stairwell when open) */}
        <group position={[-1.25, 0, 0]} rotation={[0, doorAngle, 0]}>
          <group position={[1.25, 0, 0]}>
            {/* Main heavy steel door slab */}
            <RBox args={[2.48, 4.56, 0.18]} radius={0.03} position={[0, 2.31, 0]}>
              <NoiseMaterial kind="metal" color="#475569" repeat={[2, 3]} metalness={0.68} roughness={0.42} bumpScale={0.06} />
            </RBox>
            {/* Steel reinforcement ribs & kickplate */}
            <RBox args={[2.32, 0.85, 0.22]} radius={0.02} position={[0, 0.48, 0]}>
              <NoiseMaterial kind="metal" color="#334155" repeat={[2, 1]} metalness={0.75} roughness={0.38} />
            </RBox>
            <RBox args={[2.32, 0.16, 0.22]} radius={0.02} position={[0, 2.25, 0]}>
              <NoiseMaterial kind="metal" color="#334155" repeat={[2, 1]} metalness={0.75} roughness={0.38} />
            </RBox>
            {/* Reinforced glass vision window */}
            <RBox args={[0.76, 1.32, 0.24]} radius={0.02} position={[0.45, 3.2, 0]}>
              <NoiseMaterial kind="metal" color="#1e293b" repeat={[1, 1]} metalness={0.75} />
            </RBox>
            <mesh position={[0.45, 3.2, 0]}>
              <boxGeometry args={[0.56, 1.1, 0.26]} />
              <meshStandardMaterial
                color="#bae6fd"
                emissive={doorOpen ? '#fef3c7' : '#fde68a'}
                emissiveIntensity={doorOpen ? 0.85 : 0.42}
                transparent
                opacity={0.72}
                roughness={0.18}
              />
            </mesh>
            {/* Door-mounted 'BASEMENT' metal plate */}
            <mesh position={[-0.36, 3.25, 0.1]}>
              <planeGeometry args={[1.05, 0.35]} />
              <meshStandardMaterial map={signTex} roughness={0.35} metalness={0.3} />
            </mesh>
            {/* Heavy lever handle & deadbolt lock escutcheon */}
            <RBox args={[0.24, 0.62, 0.08]} radius={0.02} position={[0.92, 2.08, 0.1]}>
              <NoiseMaterial kind="metal" color="#cbd5e1" repeat={[1, 1]} metalness={0.85} roughness={0.25} />
            </RBox>
            <RBox args={[0.38, 0.08, 0.14]} radius={0.02} position={[0.8, 2.02, 0.18]}>
              <NoiseMaterial kind="metal" color="#e2e8f0" repeat={[1, 1]} metalness={0.9} roughness={0.2} />
            </RBox>
            <mesh position={[0.92, 2.24, 0.15]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.06, 0.06, 0.06, 12]} />
              <NoiseMaterial kind="metal" color="#eab308" repeat={[1, 1]} metalness={0.8} roughness={0.25} />
            </mesh>
          </group>
        </group>

        {/* Stairwell Alcove Behind Door (Z = -11.5..-17.5 local = -0.25..-6.25) */}
        <group position={[0, 0, -0.35]}>
          {/* Stairwell floor landing */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, -1.6]} receiveShadow>
            <planeGeometry args={[4.8, 3.6]} />
            <NoiseMaterial kind="concrete" color="#94a3b8" repeat={[2, 2]} />
          </mesh>
          {/* Ascending concrete steps */}
          {[0, 1, 2, 3, 4, 5].map((step) => (
            <RBox
              key={step}
              args={[4.2, 0.42, 0.72]}
              radius={0.02}
              position={[0, 0.21 + step * 0.42, -2.5 - step * 0.62]}
            >
              <NoiseMaterial kind="concrete" color="#cbd5e1" repeat={[2, 1]} bumpScale={0.06} />
            </RBox>
          ))}
          {/* Alcove walls & ceiling */}
          <mesh position={[-2.2, 3.6, -3.0]} rotation={[0, Math.PI / 2, 0]}>
            <planeGeometry args={[6.4, 7.2]} />
            <NoiseMaterial kind="stucco" color="#e2e8f0" repeat={[3, 3]} />
          </mesh>
          <mesh position={[2.2, 3.6, -3.0]} rotation={[0, -Math.PI / 2, 0]}>
            <planeGeometry args={[6.4, 7.2]} />
            <NoiseMaterial kind="stucco" color="#e2e8f0" repeat={[3, 3]} />
          </mesh>
          <mesh position={[0, 3.6, -6.1]}>
            <planeGeometry args={[4.8, 7.2]} />
            <NoiseMaterial kind="stucco" color="#f1f5f9" repeat={[2, 3]} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 7.0, -3.0]}>
            <planeGeometry args={[4.8, 6.4]} />
            <NoiseMaterial kind="stucco" color="#f8fafc" repeat={[2, 3]} />
          </mesh>

          {/* Stairwell ceiling lamp & warm hallway spill light when doorOpen=true */}
          <pointLight
            position={[0, 5.4, -2.2]}
            intensity={doorOpen ? 24 : 8}
            distance={doorOpen ? 18 : 8}
            color="#fef3c7"
            decay={1.25}
          />
          {doorOpen && (
            <pointLight
              position={[0, 2.8, 1.4]}
              intensity={18}
              distance={14}
              color="#fde68a"
              decay={1.35}
            />
          )}
        </group>
      </group>

      {/* Industrial Boiler Tank & Pipe Manifolds in Left-Back Corner [-8.0, 0, -8.8] */}
      <IndustrialBoilerUnit gaugeTex={gaugeTex} />

      {/* Warm Corner Wall Sconces (warm/cool lighting contrast) */}
      <WallSconce position={[-10.35, 4.4, 7.8]} rotationY={Math.PI / 2} intensity={uvFloodlights ? 5 : 10} />
      <WallSconce position={[10.35, 4.4, 7.8]} rotationY={-Math.PI / 2} intensity={uvFloodlights ? 5 : 10} />
      <WallSconce position={[-2.2, 4.4, -11.35]} rotationY={0} intensity={uvFloodlights ? 5 : 11} />

      {/* Perimeter Metal Storage Shelves (|X| >= 7.0) */}
      <MetalStorageRack position={[-9.55, 0, -2.2]} rotationY={Math.PI / 2} />
      <MetalStorageRack position={[-9.55, 0, 3.2]} rotationY={Math.PI / 2} />
      <MetalStorageRack position={[9.55, 0, -3.6]} rotationY={-Math.PI / 2} />
      <MetalStorageRack position={[9.55, 0, 2.2]} rotationY={-Math.PI / 2} />

      {/* Grounded Wooden Crates & Boxes along Outer Perimeter (|X| >= 7.0 or Z <= -9.2 or Z >= 8.2) */}
      <WoodenCrate position={[-8.3, 0, 7.4]} size={[1.5, 1.3, 1.5]} rotationY={0.18} />
      <WoodenCrate position={[-8.25, 1.3, 7.35]} size={[1.05, 0.95, 1.05]} rotationY={-0.25} color="#b27d4e" />
      <WoodenCrate position={[-9.1, 0, 9.5]} size={[1.6, 1.4, 1.6]} rotationY={0.08} />
      <WoodenCrate position={[-7.3, 0, 9.9]} size={[1.25, 1.05, 1.25]} rotationY={-0.14} color="#8c5c32" />

      <WoodenCrate position={[8.3, 0, 7.5]} size={[1.55, 1.35, 1.55]} rotationY={-0.22} />
      <WoodenCrate position={[8.35, 1.35, 7.45]} size={[1.0, 0.9, 1.0]} rotationY={0.32} color="#b27d4e" />
      <WoodenCrate position={[9.0, 0, 9.7]} size={[1.5, 1.35, 1.5]} rotationY={-0.1} />
      <WoodenCrate position={[7.2, 0, 10.1]} size={[1.2, 0.95, 1.2]} rotationY={0.2} color="#8c5c32" />

      {/* Low perimeter crates near back & front walls (kept clear of center stage & door path) */}
      <WoodenCrate position={[-3.4, 0, -10.3]} size={[1.65, 1.25, 1.35]} rotationY={0.06} />
      <WoodenCrate position={[-1.6, 0, -10.5]} size={[1.15, 0.9, 1.1]} rotationY={-0.15} color="#ab7849" />
      <WoodenCrate position={[1.4, 0, -10.4]} size={[1.4, 1.15, 1.25]} rotationY={0.12} />

      <WoodenCrate position={[-4.2, 0, 10.3]} size={[1.4, 0.95, 1.2]} rotationY={0.1} />
      <WoodenCrate position={[4.2, 0, 10.3]} size={[1.4, 0.95, 1.2]} rotationY={-0.12} color="#ab7849" />

      {/* Steel Utility Drum & Wall Fuse Cabinet (Outer Perimeter) */}
      <group position={[8.75, 0, -6.8]}>
        <mesh position={[0, 1.05, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.72, 0.72, 2.1, 16]} />
          <NoiseMaterial kind="metal" color="#1e40af" repeat={[2, 2]} metalness={0.55} roughness={0.42} />
        </mesh>
        <mesh position={[0, 2.08, 0]}>
          <cylinderGeometry args={[0.75, 0.75, 0.08, 16]} />
          <NoiseMaterial kind="metal" color="#334155" repeat={[1, 1]} metalness={0.75} />
        </mesh>
      </group>
      <RBox args={[0.24, 2.2, 1.6]} radius={0.03} position={[-10.28, 3.2, -5.8]}>
        <NoiseMaterial kind="metal" color="#475569" repeat={[1, 2]} metalness={0.65} roughness={0.4} />
      </RBox>

      {/* Flush Cast-Iron Floor Drain Grates along Outer Perimeter */}
      <FloorDrainGrate position={[-7.4, 0, 0.4]} />
      <FloorDrainGrate position={[7.4, 0, -0.4]} />
      <FloorDrainGrate position={[-0.2, 0, -9.8]} />
      <FloorDrainGrate position={[0.2, 0, 9.2]} />
    </group>
  );
};

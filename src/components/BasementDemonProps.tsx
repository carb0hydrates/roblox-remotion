import React, {useMemo} from 'react';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {useCurrentFrame} from 'remotion';
import {NoiseMaterial} from '../materials/robloxMaterials';

// ============================================================================
// 1. ChalkSummoningCircleProp
// ============================================================================

function makeChalkCircleTexture(): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, size, size);

  const cx = size / 2;
  const cy = size / 2;
  const outerR = 456;
  const midR = 418;
  const innerR = 290;

  // Deterministic pseudo-random chalk speckle helper
  const drawChalkStroke = (
    drawPath: () => void,
    lineWidth: number,
    color: string,
    glowColor: string,
  ) => {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.shadowColor = glowColor;
    ctx.shadowBlur = 16;
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.beginPath();
    drawPath();
    ctx.stroke();

    // Second slightly jittered pass for authentic chalk texture
    ctx.shadowBlur = 0;
    ctx.globalAlpha = 0.55;
    ctx.lineWidth = Math.max(2, lineWidth * 0.45);
    ctx.beginPath();
    drawPath();
    ctx.stroke();
    ctx.restore();
  };

  // Outer double ring
  drawChalkStroke(
    () => ctx.arc(cx, cy, outerR, 0, Math.PI * 2),
    12,
    '#f5d0fe',
    '#c084fc',
  );
  drawChalkStroke(
    () => ctx.arc(cx, cy, midR, 0, Math.PI * 2),
    7,
    '#e879f9',
    '#a855f7',
  );
  drawChalkStroke(
    () => ctx.arc(cx, cy, innerR, 0, Math.PI * 2),
    6,
    '#f5d0fe',
    '#c084fc',
  );

  // Inner hexagram (two overlapping equilateral triangles)
  for (let tri = 0; tri < 2; tri++) {
    const offset = tri * (Math.PI / 3);
    drawChalkStroke(
      () => {
        for (let i = 0; i <= 3; i++) {
          const a = offset + (i * Math.PI * 2) / 3;
          const x = cx + Math.cos(a) * midR;
          const y = cy + Math.sin(a) * midR;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
      },
      7,
      '#f0abfc',
      '#a855f7',
    );
  }

  // Geometric containment diamonds & radial spokes between midR and outerR (12 segments)
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI * 2) / 12;
    const x1 = cx + Math.cos(a) * innerR;
    const y1 = cy + Math.sin(a) * innerR;
    const x2 = cx + Math.cos(a) * outerR;
    const y2 = cy + Math.sin(a) * outerR;
    drawChalkStroke(
      () => {
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
      },
      4,
      '#e9d5ff',
      '#9333ea',
    );

    // Small geometric diamond glyph between midR and outerR
    const midAngle = a + Math.PI / 12;
    const gx = cx + Math.cos(midAngle) * ((outerR + midR) * 0.5);
    const gy = cy + Math.sin(midAngle) * ((outerR + midR) * 0.5);
    const gr = 12;
    drawChalkStroke(
      () => {
        ctx.moveTo(gx + Math.cos(midAngle) * gr, gy + Math.sin(midAngle) * gr);
        ctx.lineTo(
          gx + Math.cos(midAngle + Math.PI / 2) * (gr * 0.65),
          gy + Math.sin(midAngle + Math.PI / 2) * (gr * 0.65),
        );
        ctx.lineTo(gx - Math.cos(midAngle) * gr, gy - Math.sin(midAngle) * gr);
        ctx.lineTo(
          gx + Math.cos(midAngle - Math.PI / 2) * (gr * 0.65),
          gy + Math.sin(midAngle - Math.PI / 2) * (gr * 0.65),
        );
        ctx.closePath();
      },
      3.5,
      '#f5d0fe',
      '#c084fc',
    );
  }

  // Center containment octagon
  drawChalkStroke(
    () => {
      for (let i = 0; i <= 8; i++) {
        const a = (i * Math.PI * 2) / 8;
        const x = cx + Math.cos(a) * 145;
        const y = cy + Math.sin(a) * 145;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
    },
    5,
    '#e879f9',
    '#a855f7',
  );

  // Subtle chalk dust speckles around the ring
  for (let i = 0; i < 240; i++) {
    const seedA = ((i * 2654435761) >>> 0) / 4294967296;
    const seedR = (((i * 1597334677) ^ 0x9e3779b9) >>> 0) / 4294967296;
    const angle = seedA * Math.PI * 2;
    const rad = innerR + seedR * (outerR - innerR + 18);
    ctx.fillStyle = 'rgba(245, 208, 254, 0.35)';
    ctx.fillRect(cx + Math.cos(angle) * rad, cy + Math.sin(angle) * rad, 3, 3);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

const CANDLE_HEIGHTS = [0.46, 0.38, 0.52, 0.42, 0.5, 0.4];

export const ChalkSummoningCircleProp: React.FC<{
  position?: [number, number, number];
  radius?: number;
  uvBlasted?: boolean;
}> = ({position = [0, 0, 0], radius = 2.6, uvBlasted = false}) => {
  const frame = useCurrentFrame();
  const chalkTex = useMemo(() => makeChalkCircleTexture(), []);

  const chalkPulse = uvBlasted ? 0.24 : 1.55 + Math.sin(frame * 0.14) * 0.25;
  const chalkEmissive = uvBlasted ? '#64748b' : '#c084fc';
  const ringScale = radius * 2.25;

  const candlePositions = useMemo(() => {
    const dist = radius * 1.05;
    return CANDLE_HEIGHTS.map((height, idx) => {
      const angle = (idx * Math.PI * 2) / 6 + Math.PI / 6;
      return {
        x: Math.cos(angle) * dist,
        z: Math.sin(angle) * dist,
        height,
        phase: idx * 1.37,
      };
    });
  }, [radius]);

  return (
    <group position={position}>
      {/* Glowing chalk ring & inner geometric lines at y = 0.025 */}
      <mesh
        position={[0, 0.025, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      >
        <planeGeometry args={[ringScale, ringScale]} />
        <meshStandardMaterial
          map={chalkTex}
          color={uvBlasted ? '#94a3b8' : '#fae8ff'}
          emissive={chalkEmissive}
          emissiveMap={chalkTex}
          emissiveIntensity={chalkPulse}
          transparent
          opacity={uvBlasted ? 0.55 : 0.96}
          depthWrite={false}
          polygonOffset
          polygonOffsetFactor={-2}
          roughness={0.92}
        />
      </mesh>

      {/* Subtle chalk glow pointLight */}
      <pointLight
        position={[0, 0.8, 0]}
        color={uvBlasted ? '#7c3aed' : '#c084fc'}
        intensity={uvBlasted ? 0.4 : 3.2}
        distance={radius * 2.8}
      />

      {/* 6 Grounded 3D wax candles with flames */}
      {candlePositions.map((c, idx) => {
        const flicker = Math.sin(frame * 0.48 + c.phase) * 0.14;
        const flameScaleY = uvBlasted ? 0.28 : 1.0 + flicker;
        const flameScaleXZ = uvBlasted ? 0.32 : 1.0 - flicker * 0.3;

        return (
          <group key={idx} position={[c.x, 0, c.z]}>
            {/* Melted wax puddle base flush on y = 0 */}
            <mesh position={[0, 0.018, 0]} receiveShadow>
              <cylinderGeometry args={[0.17, 0.21, 0.036, 12]} />
              <NoiseMaterial
                kind="stucco"
                color="#e2d5b5"
                roughness={0.78}
                bumpScale={0.03}
              />
            </mesh>
            {/* Wax cylinder body (bottom at y = 0) */}
            <mesh position={[0, c.height / 2, 0]} castShadow receiveShadow>
              <cylinderGeometry args={[0.11, 0.125, c.height, 14]} />
              <NoiseMaterial
                kind="stucco"
                color="#fef3c7"
                roughness={0.7}
                bumpScale={0.04}
              />
            </mesh>
            {/* Dark wax collar drip */}
            <mesh position={[0, c.height - 0.03, 0]} castShadow>
              <cylinderGeometry args={[0.118, 0.108, 0.07, 12]} />
              <NoiseMaterial
                kind="stucco"
                color="#9333ea"
                roughness={0.62}
                bumpScale={0.03}
              />
            </mesh>
            {/* Wick */}
            <mesh position={[0, c.height + 0.03, 0]}>
              <cylinderGeometry args={[0.014, 0.014, 0.07, 6]} />
              <meshStandardMaterial color="#1e293b" roughness={0.9} />
            </mesh>
            {/* Flame (dimmed when uvBlasted=true) */}
            <group
              position={[0, c.height + 0.12, 0]}
              scale={[flameScaleXZ, flameScaleY, flameScaleXZ]}
            >
              <mesh>
                <coneGeometry args={[0.058, 0.17, 10]} />
                <meshStandardMaterial
                  color={uvBlasted ? '#475569' : '#fb923c'}
                  emissive={uvBlasted ? '#64748b' : '#f97316'}
                  emissiveIntensity={uvBlasted ? 0.18 : 2.8 + flicker * 2}
                  roughness={0.3}
                />
              </mesh>
              {!uvBlasted && (
                <mesh position={[0, -0.02, 0]}>
                  <sphereGeometry args={[0.034, 8, 8]} />
                  <meshStandardMaterial
                    color="#fef08a"
                    emissive="#fde047"
                    emissiveIntensity={3.2}
                  />
                </mesh>
              )}
            </group>
          </group>
        );
      })}
    </group>
  );
};

// ============================================================================
// 2. DemonHornsAndAuraProp
// ============================================================================

/**
 * Build a smooth, ribbed, tapered curved demon horn BufferGeometry.
 * Origin (0,0,0) is the horn socket mounted onto the top-side of Malakor's R6 Head.
 */
function buildCurvedHornGeometry(side: -1 | 1): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(side * 0.24, 0.26, -0.05),
    new THREE.Vector3(side * 0.48, 0.68, 0.02),
    new THREE.Vector3(side * 0.42, 1.08, 0.2),
    new THREE.Vector3(side * 0.2, 1.38, 0.35),
  ]);

  const tubularSegments = 24;
  const radialSegments = 12;
  const frames = curve.computeFrenetFrames(tubularSegments, false);
  const baseRadius = 0.17;
  const tipRadius = 0.014;

  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= tubularSegments; i++) {
    const t = i / tubularSegments;
    const pt = curve.getPointAt(t);
    const N = frames.normals[i];
    const B = frames.binormals[i];

    // Smooth taper + subtle horn ridges
    const ridge = 1 + 0.055 * Math.sin(t * Math.PI * 12) * (1 - t);
    const r = (baseRadius * (1 - t) + tipRadius * t) * ridge;

    for (let j = 0; j <= radialSegments; j++) {
      const v = (j / radialSegments) * Math.PI * 2;
      const sin = Math.sin(v);
      const cos = Math.cos(v);

      const nx = cos * N.x + sin * B.x;
      const ny = cos * N.y + sin * B.y;
      const nz = cos * N.z + sin * B.z;

      positions.push(pt.x + r * nx, pt.y + r * ny, pt.z + r * nz);
      normals.push(nx, ny, nz);
      uvs.push(j / radialSegments, t);
    }
  }

  for (let i = 0; i < tubularSegments; i++) {
    for (let j = 0; j < radialSegments; j++) {
      const a = i * (radialSegments + 1) + j;
      const b = (i + 1) * (radialSegments + 1) + j;
      const c = (i + 1) * (radialSegments + 1) + (j + 1);
      const d = i * (radialSegments + 1) + (j + 1);
      indices.push(a, b, d);
      indices.push(b, c, d);
    }
  }

  // Cap tip cleanly
  const tipPt = curve.getPointAt(1);
  const tipCenterIdx = positions.length / 3;
  const tipTangent = curve.getTangentAt(1);
  positions.push(tipPt.x, tipPt.y, tipPt.z);
  normals.push(tipTangent.x, tipTangent.y, tipTangent.z);
  uvs.push(0.5, 1);
  const lastRingStart = tubularSegments * (radialSegments + 1);
  for (let j = 0; j < radialSegments; j++) {
    indices.push(lastRingStart + j, tipCenterIdx, lastRingStart + j + 1);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

export const DemonHornsAndAuraProp: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  scale?: number;
  uvBurnProgress?: number;
}> = ({position, rotationY = 0, scale = 1, uvBurnProgress = 0}) => {
  const frame = useCurrentFrame();
  const burn = Math.max(0, Math.min(1, uvBurnProgress));
  const auraStrength = 1 - burn;

  const leftHornGeo = useMemo(() => buildCurvedHornGeometry(-1), []);
  const rightHornGeo = useMemo(() => buildCurvedHornGeometry(1), []);
  const collarGeo = useMemo(() => new THREE.TorusGeometry(0.18, 0.045, 8, 16), []);

  // Unscaled R6 rig: Torso=3.0, NeckPivot=4.0, Head center=4.6, Head top=5.2.
  // Mount horn sockets slightly embedded at y=5.10, x=+-0.40, z=0.08 so zero gap appears.
  const hornLocalScale = 1 - burn * 0.34;
  const burnFlicker =
    burn > 0.05 && burn < 0.92 ? Math.sin(frame * 0.95) * 0.35 : 0;
  const hornGlow = Math.max(0.16, 1.85 * (1 - burn * 0.85) + burnFlicker);
  const hornColor = burn > 0.65 ? '#581c87' : '#a21caf';
  const hornEmissive = burn > 0.65 ? '#7e22ce' : '#e11d48';

  const wispAngles = useMemo(
    () => [0, 1, 2, 3, 4, 5].map((i) => (i * Math.PI * 2) / 6),
    [],
  );

  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      {/* Left & Right glowing crimson-violet curved horns mounted cleanly on top of Head */}
      {([-1, 1] as const).map((side) => (
        <group
          key={side}
          position={[side * 0.4, 5.1, 0.08]}
          scale={[hornLocalScale, hornLocalScale, hornLocalScale]}
        >
          <mesh
            geometry={collarGeo}
            rotation={[Math.PI / 2, side * 0.25, 0]}
            castShadow
          >
            <NoiseMaterial
              kind="metal"
              color="#1e1b4b"
              metalness={0.7}
              roughness={0.3}
            />
          </mesh>
          <mesh
            geometry={side === -1 ? leftHornGeo : rightHornGeo}
            castShadow
          >
            <meshStandardMaterial
              color={hornColor}
              emissive={hornEmissive}
              emissiveIntensity={hornGlow}
              roughness={0.34}
              metalness={0.18}
            />
          </mesh>
        </group>
      ))}

      {/* Swirling dark-purple shadow aura rings at his feet (shrink & fade as uvBurnProgress -> 1) */}
      {auraStrength > 0.01 && (
        <group>
          {/* Ground dark-purple shadow ring */}
          <mesh
            position={[0, 0.045, 0]}
            rotation={[-Math.PI / 2, 0, frame * 0.045]}
            scale={[auraStrength, auraStrength, 1]}
          >
            <ringGeometry args={[1.28, 1.88, 36]} />
            <meshStandardMaterial
              color="#3b0764"
              emissive="#7e22ce"
              emissiveIntensity={1.4 * auraStrength}
              transparent
              opacity={0.78 * auraStrength}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>

          {/* Tilted swirling torus ring 1 */}
          <mesh
            position={[0, 0.22, 0]}
            rotation={[Math.PI / 2 - 0.14, frame * 0.08, 0.12]}
            scale={[auraStrength, auraStrength, auraStrength]}
          >
            <torusGeometry args={[1.48, 0.075, 10, 32]} />
            <meshStandardMaterial
              color="#4c1d95"
              emissive="#9333ea"
              emissiveIntensity={1.65 * auraStrength}
              transparent
              opacity={0.74 * auraStrength}
              depthWrite={false}
            />
          </mesh>

          {/* Counter-rotating inner torus ring 2 */}
          <mesh
            position={[0, 0.42, 0]}
            rotation={[Math.PI / 2 + 0.16, -frame * 0.11, -0.1]}
            scale={[auraStrength, auraStrength, auraStrength]}
          >
            <torusGeometry args={[1.08, 0.055, 10, 28]} />
            <meshStandardMaterial
              color="#2e1065"
              emissive="#c084fc"
              emissiveIntensity={1.55 * auraStrength}
              transparent
              opacity={0.68 * auraStrength}
              depthWrite={false}
            />
          </mesh>

          {/* Orbiting dark-purple shadow wisps */}
          {wispAngles.map((baseAngle, idx) => {
            const a = baseAngle + frame * 0.09;
            const r = 1.32 * auraStrength;
            const wy = 0.28 + Math.sin(frame * 0.16 + idx * 1.1) * 0.16;
            return (
              <mesh
                key={idx}
                position={[Math.cos(a) * r, wy, Math.sin(a) * r]}
                rotation={[frame * 0.1, a, 0.4]}
                scale={[auraStrength, auraStrength, auraStrength]}
              >
                <octahedronGeometry args={[0.14, 0]} />
                <meshStandardMaterial
                  color="#3b0764"
                  emissive="#a855f7"
                  emissiveIntensity={1.9 * auraStrength}
                  transparent
                  opacity={0.8 * auraStrength}
                />
              </mesh>
            );
          })}

          <pointLight
            position={[0, 0.65, 0]}
            color="#9333ea"
            intensity={3.8 * auraStrength * Math.max(0.25, scale)}
            distance={5.5}
          />
        </group>
      )}
    </group>
  );
};

// ============================================================================
// 3. BreakerBoxAndFloodlightsProp
// ============================================================================

function makeBreakerLabelTexture(breakerOn: boolean): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 384;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 512, 384);

  // Hazard yellow-black top stripe
  ctx.fillStyle = '#eab308';
  ctx.fillRect(16, 16, 480, 58);
  ctx.fillStyle = '#090d16';
  for (let x = -40; x < 540; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, 16);
    ctx.lineTo(x + 22, 16);
    ctx.lineTo(x + 6, 74);
    ctx.lineTo(x - 16, 74);
    ctx.closePath();
    ctx.fill();
  }

  ctx.fillStyle = '#fef08a';
  ctx.font = '900 34px "Segoe UI", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('MAIN UV BREAKER', 256, 134);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '800 24px "Segoe UI", Arial, sans-serif';
  ctx.fillText('STADIUM FLOODLIGHT RIG  |  480V', 256, 178);

  // Status banner
  ctx.fillStyle = breakerOn ? '#581c87' : '#450a0a';
  ctx.fillRect(48, 224, 416, 114);
  ctx.strokeStyle = breakerOn ? '#c084fc' : '#ef4444';
  ctx.lineWidth = 6;
  ctx.strokeRect(48, 224, 416, 114);

  ctx.fillStyle = breakerOn ? '#f3e8ff' : '#fecaca';
  ctx.font = '900 44px "Segoe UI", Arial, sans-serif';
  ctx.fillText(breakerOn ? 'UV POWER: ON' : 'POWER: OFF', 256, 296);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export const BreakerBoxAndFloodlightsProp: React.FC<{
  breakerPos?: [number, number, number];
  breakerRotY?: number;
  breakerOn: boolean;
  targetPos?: [number, number, number];
}> = ({
  breakerPos = [-9.6, 2.8, 2.0],
  breakerRotY = Math.PI / 2,
  breakerOn,
  targetPos = [0, 1.5, -3.5],
}) => {
  const frame = useCurrentFrame();
  const boxGeo = useMemo(() => new RoundedBoxGeometry(1.18, 1.58, 0.34, 2, 0.04), []);
  const doorGeo = useMemo(() => new RoundedBoxGeometry(0.96, 1.32, 0.06, 2, 0.02), []);
  const lampHousingGeo = useMemo(
    () => new RoundedBoxGeometry(1.56, 0.86, 0.56, 2, 0.06),
    [],
  );

  const labelOffTex = useMemo(() => makeBreakerLabelTexture(false), []);
  const labelOnTex = useMemo(() => makeBreakerLabelTexture(true), []);
  const labelTex = breakerOn ? labelOnTex : labelOffTex;

  // Dual floodlight positions at ceiling height y=7.4, positioned forward-above targetPos
  const rigCenterX = Math.max(-5.0, Math.min(5.0, targetPos[0]));
  const rigZ = Math.max(-7.6, Math.min(7.6, targetPos[2] + 2.8));
  const ceilingY = 7.4;

  const floodlights = useMemo(() => {
    const targetVec = new THREE.Vector3(targetPos[0], targetPos[1], targetPos[2]);
    const forward = new THREE.Vector3(0, 0, 1);

    return [-2.3, 2.3].map((offsetX) => {
      const pos: [number, number, number] = [rigCenterX + offsetX, ceilingY, rigZ];
      const originVec = new THREE.Vector3(pos[0], pos[1], pos[2]);
      const delta = targetVec.clone().sub(originVec);
      const dist = Math.max(2.0, delta.length());
      const dir = delta.clone().normalize();
      const quat = new THREE.Quaternion().setFromUnitVectors(forward, dir);
      return {pos, dist, quat};
    });
  }, [rigCenterX, rigZ, targetPos[0], targetPos[1], targetPos[2]]);

  const bulbOffsets = useMemo(
    () => [
      [-0.42, 0.15],
      [0, 0.15],
      [0.42, 0.15],
      [-0.42, -0.15],
      [0, -0.15],
      [0.42, -0.15],
    ],
    [],
  );

  const leverRotX = breakerOn ? -0.68 : 0.68;
  const uvPulse = breakerOn ? 0.92 + Math.sin(frame * 0.45) * 0.08 : 0;

  return (
    <group>
      {/* Wall-mounted steel electrical breaker box */}
      <group position={breakerPos} rotation={[0, breakerRotY, 0]}>
        <mesh geometry={boxGeo} castShadow receiveShadow>
          <NoiseMaterial
            kind="metal"
            color="#475569"
            metalness={0.75}
            roughness={0.34}
          />
        </mesh>
        <mesh geometry={doorGeo} position={[0, 0, 0.17]} castShadow>
          <NoiseMaterial
            kind="metal"
            color="#1e293b"
            metalness={0.68}
            roughness={0.38}
          />
        </mesh>

        {/* Steel conduit pipe running up toward ceiling */}
        <mesh position={[0, 2.9, -0.04]} castShadow>
          <cylinderGeometry args={[0.065, 0.065, 4.6, 10]} />
          <NoiseMaterial
            kind="metal"
            color="#334155"
            metalness={0.78}
            roughness={0.3}
          />
        </mesh>

        {/* Breaker hazard/status CanvasTexture panel */}
        <mesh position={[0, 0.28, 0.205]}>
          <planeGeometry args={[0.84, 0.58]} />
          <meshStandardMaterial
            map={labelTex}
            emissive="#ffffff"
            emissiveMap={labelTex}
            emissiveIntensity={breakerOn ? 0.85 : 0.4}
            roughness={0.28}
          />
        </mesh>

        {/* Status LED indicator */}
        <mesh position={[-0.26, -0.26, 0.215]}>
          <sphereGeometry args={[0.075, 10, 10]} />
          <meshStandardMaterial
            color={breakerOn ? '#c084fc' : '#ef4444'}
            emissive={breakerOn ? '#a855f7' : '#ef4444'}
            emissiveIntensity={2.5}
          />
        </mesh>

        {/* Animated heavy flip lever */}
        <group position={[0.14, -0.26, 0.21]} rotation={[leverRotX, 0, 0]}>
          <mesh position={[0, 0, 0.16]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.036, 0.036, 0.32, 10]} />
            <NoiseMaterial
              kind="metal"
              color="#cbd5e1"
              metalness={0.85}
              roughness={0.22}
            />
          </mesh>
          <mesh position={[0, 0, 0.34]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.06, 0.06, 0.28, 12]} />
            <NoiseMaterial
              kind="metal"
              color={breakerOn ? '#a855f7' : '#dc2626'}
              metalness={0.4}
              roughness={0.38}
            />
          </mesh>
        </group>

        <pointLight
          position={[0, 0.1, 0.85]}
          color={breakerOn ? '#c084fc' : '#f87171'}
          intensity={breakerOn ? 2.8 : 1.4}
          distance={4.5}
        />
      </group>

      {/* Overhead steel ceiling truss bar at y=7.55 */}
      <group position={[rigCenterX, ceilingY + 0.18, rigZ]}>
        <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.07, 0.07, 5.4, 10]} />
          <NoiseMaterial
            kind="metal"
            color="#334155"
            metalness={0.78}
            roughness={0.32}
          />
        </mesh>
        {[-2.3, 2.3].map((ox, i) => (
          <mesh key={i} position={[ox, 0.28, 0]} castShadow>
            <cylinderGeometry args={[0.05, 0.05, 0.65, 8]} />
            <NoiseMaterial
              kind="metal"
              color="#1e293b"
              metalness={0.75}
              roughness={0.35}
            />
          </mesh>
        ))}
      </group>

      {/* Dual Stadium UV Floodlights at ceiling height y=7.4 */}
      {floodlights.map((fl, idx) => (
        <group key={idx} position={fl.pos} quaternion={fl.quat}>
          <mesh geometry={lampHousingGeo} castShadow>
            <NoiseMaterial
              kind="metal"
              color="#1e293b"
              metalness={0.75}
              roughness={0.32}
            />
          </mesh>
          {/* Reflector bezel */}
          <mesh position={[0, 0, 0.28]}>
            <boxGeometry args={[1.36, 0.68, 0.06]} />
            <NoiseMaterial
              kind="metal"
              color="#0f172a"
              metalness={0.8}
              roughness={0.25}
            />
          </mesh>
          {/* 6 UV floodlight bulbs */}
          {bulbOffsets.map(([bx, by], bIdx) => (
            <mesh key={bIdx} position={[bx, by, 0.31]}>
              <sphereGeometry args={[0.105, 10, 10]} />
              <meshStandardMaterial
                color={breakerOn ? '#f5d0fe' : '#3b0764'}
                emissive={breakerOn ? '#c084fc' : '#1e1b4b'}
                emissiveIntensity={breakerOn ? 3.5 * uvPulse : 0.2}
                roughness={0.18}
              />
            </mesh>
          ))}

          {/* Translucent UV light cones aimed toward targetPos when breakerOn=true */}
          {breakerOn && (
            <group>
              <mesh
                position={[0, 0, 0.28 + fl.dist * 0.5]}
                rotation={[-Math.PI / 2, 0, 0]}
              >
                <coneGeometry args={[2.5, fl.dist, 24, 1, true]} />
                <meshBasicMaterial
                  color="#a855f7"
                  transparent
                  opacity={0.15 * uvPulse}
                  side={THREE.DoubleSide}
                  depthWrite={false}
                />
              </mesh>
              <mesh
                position={[0, 0, 0.28 + fl.dist * 0.5]}
                rotation={[-Math.PI / 2, 0, 0]}
              >
                <coneGeometry args={[1.25, fl.dist, 20, 1, true]} />
                <meshBasicMaterial
                  color="#e879f9"
                  transparent
                  opacity={0.18 * uvPulse}
                  side={THREE.DoubleSide}
                  depthWrite={false}
                />
              </mesh>
            </group>
          )}
        </group>
      ))}

      {/* Strong UV pointLights when breakerOn=true */}
      {breakerOn && (
        <>
          <pointLight
            position={[targetPos[0], targetPos[1] + 2.8, targetPos[2] + 0.6]}
            color="#a855f7"
            intensity={24 * uvPulse}
            distance={16}
          />
          <pointLight
            position={[rigCenterX, ceilingY - 1.1, rigZ]}
            color="#d946ef"
            intensity={11 * uvPulse}
            distance={14}
          />
        </>
      )}
    </group>
  );
};

// ============================================================================
// 4. SpellbookProp
// ============================================================================

function makeSpellbookPageTexture(side: 'left' | 'right'): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 768;
  const ctx = canvas.getContext('2d')!;

  // Aged parchment background
  ctx.fillStyle = '#f5e6c8';
  ctx.fillRect(0, 0, 512, 768);

  // Subtle border frame
  ctx.strokeStyle = '#78350f';
  ctx.lineWidth = 6;
  ctx.strokeRect(24, 24, 464, 720);
  ctx.lineWidth = 2;
  ctx.strokeRect(36, 36, 440, 696);

  if (side === 'left') {
    ctx.textAlign = 'center';
    ctx.fillStyle = '#451a03';
    ctx.font = '900 34px Georgia, serif';
    ctx.fillText('SHADOW CODEX', 256, 102);

    ctx.fillStyle = '#78350f';
    ctx.font = '700 22px Georgia, serif';
    ctx.fillText('CHAPTER IV  |  CONTAINMENT', 256, 144);

    // Geometric arcane diagram (no emojis)
    ctx.strokeStyle = '#6b21a8';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(256, 360, 140, 0, Math.PI * 2);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(256, 360, 108, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#991b1b';
    ctx.lineWidth = 4;
    ctx.beginPath();
    for (let i = 0; i <= 3; i++) {
      const a = -Math.PI / 2 + (i * Math.PI * 2) / 3;
      const x = 256 + Math.cos(a) * 132;
      const y = 360 + Math.sin(a) * 132;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Decorative faux text lines at bottom
    ctx.fillStyle = '#57534e';
    for (let i = 0; i < 4; i++) {
      ctx.fillRect(72, 560 + i * 32, 368 - (i === 3 ? 110 : 0), 10);
    }
  } else {
    // Right page with explicit Rule 3 text
    ctx.textAlign = 'center';
    ctx.fillStyle = '#991b1b';
    ctx.font = '900 32px Georgia, serif';
    ctx.fillText('DEMON WEAKNESSES', 256, 104);

    ctx.fillStyle = '#78350f';
    ctx.fillRect(72, 126, 368, 4);

    // Highlight box around Rule 3
    ctx.fillStyle = '#fde68a';
    ctx.fillRect(48, 178, 416, 356);
    ctx.strokeStyle = '#9333ea';
    ctx.lineWidth = 6;
    ctx.strokeRect(48, 178, 416, 356);

    ctx.fillStyle = '#1c1917';
    ctx.font = '900 36px "Segoe UI", Arial, sans-serif';
    ctx.fillText('RULE 3:', 256, 246);
    ctx.fillText('SHADOW DEMONS', 256, 304);
    ctx.fillText('LOSE 90%', 256, 362);

    ctx.fillStyle = '#6b21a8';
    ctx.font = '900 38px "Segoe UI", Arial, sans-serif';
    ctx.fillText('UNDER UV LIGHT', 256, 434);

    ctx.fillStyle = '#dc2626';
    ctx.fillRect(88, 456, 336, 7);

    // Warning footer
    ctx.fillStyle = '#451a03';
    ctx.font = '700 22px Georgia, serif';
    ctx.fillText('EXPOSURE CAUSES RAPID SHRINKAGE', 256, 614);
    ctx.fillText('KEEP STADIUM RIGS POWERED OFF', 256, 654);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

export const SpellbookProp: React.FC<{
  position: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
}> = ({position, rotation = [0, 0, 0], scale = 1}) => {
  const leftTex = useMemo(() => makeSpellbookPageTexture('left'), []);
  const rightTex = useMemo(() => makeSpellbookPageTexture('right'), []);

  const coverGeo = useMemo(
    () => new RoundedBoxGeometry(0.62, 0.05, 0.92, 2, 0.015),
    [],
  );
  const pageBlockGeo = useMemo(
    () => new RoundedBoxGeometry(0.56, 0.085, 0.84, 2, 0.015),
    [],
  );
  const spineGeo = useMemo(
    () => new RoundedBoxGeometry(0.16, 0.07, 0.92, 2, 0.02),
    [],
  );

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Leather spine resting on surface y=0 */}
      <mesh geometry={spineGeo} position={[0, 0.035, 0]} castShadow receiveShadow>
        <NoiseMaterial
          kind="fabric"
          color="#451a03"
          roughness={0.78}
          bumpScale={0.05}
        />
      </mesh>

      {/* Left open wing */}
      <group position={[-0.31, 0.055, 0]} rotation={[0, 0, -0.09]}>
        <mesh geometry={coverGeo} castShadow receiveShadow>
          <NoiseMaterial
            kind="fabric"
            color="#451a03"
            roughness={0.78}
            bumpScale={0.05}
          />
        </mesh>
        <mesh geometry={pageBlockGeo} position={[0.02, 0.065, 0]} castShadow>
          <NoiseMaterial
            kind="stucco"
            color="#f5e6c8"
            roughness={0.86}
            bumpScale={0.03}
          />
        </mesh>
        <mesh
          position={[0.02, 0.112, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <planeGeometry args={[0.52, 0.8]} />
          <meshStandardMaterial map={leftTex} roughness={0.75} />
        </mesh>
      </group>

      {/* Right open wing */}
      <group position={[0.31, 0.055, 0]} rotation={[0, 0, 0.09]}>
        <mesh geometry={coverGeo} castShadow receiveShadow>
          <NoiseMaterial
            kind="fabric"
            color="#451a03"
            roughness={0.78}
            bumpScale={0.05}
          />
        </mesh>
        <mesh geometry={pageBlockGeo} position={[-0.02, 0.065, 0]} castShadow>
          <NoiseMaterial
            kind="stucco"
            color="#f5e6c8"
            roughness={0.86}
            bumpScale={0.03}
          />
        </mesh>
        <mesh
          position={[-0.02, 0.112, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <planeGeometry args={[0.52, 0.8]} />
          <meshStandardMaterial
            map={rightTex}
            emissive="#fef3c7"
            emissiveMap={rightTex}
            emissiveIntensity={0.22}
            roughness={0.72}
          />
        </mesh>
      </group>
    </group>
  );
};

// ============================================================================
// 5. LivestreamPhoneProp
// ============================================================================

export type LivestreamPhoneMode = 'tessa_live' | 'exposed';

function makeLivestreamPhoneTexture(mode: LivestreamPhoneMode): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 384;
  canvas.height = 768;
  const ctx = canvas.getContext('2d')!;

  if (mode === 'tessa_live') {
    ctx.fillStyle = '#090d16';
    ctx.fillRect(0, 0, 384, 768);

    // Top LIVE | 4.8K badge
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(20, 28, 344, 76);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 42px "Segoe UI", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('LIVE | 4.8K', 192, 80);

    // Streamer bar
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(20, 120, 344, 52);
    ctx.fillStyle = '#f472b6';
    ctx.font = '800 24px "Segoe UI", Arial, sans-serif';
    ctx.fillText('@TESSA_CAM  •  BASEMENT', 192, 154);

    // Moody basement stream preview frame
    ctx.fillStyle = '#170f26';
    ctx.fillRect(20, 190, 344, 290);
    ctx.strokeStyle = '#9333ea';
    ctx.lineWidth = 4;
    ctx.strokeRect(20, 190, 344, 290);

    // Simple silhouette / summoning circle preview graphic
    ctx.strokeStyle = '#c084fc';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(192, 410, 110, 34, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#4b2c5e';
    ctx.fillRect(166, 265, 52, 128);
    ctx.fillStyle = '#e11d48';
    ctx.fillRect(156, 240, 14, 30);
    ctx.fillRect(214, 240, 14, 30);

    // Live chat comments (no emojis)
    const chat = [
      {user: 'JAKE_09:', msg: 'WAIT IS THAT REAL?!', color: '#38bdf8'},
      {user: 'MIA_V:', msg: 'KAI IS SO COOKED', color: '#f472b6'},
      {user: 'TYLER:', msg: 'WHY IS HE CHILL LOL', color: '#4ade80'},
    ];
    chat.forEach((row, i) => {
      const y = 506 + i * 76;
      ctx.fillStyle = '#111827';
      ctx.fillRect(20, y, 344, 62);
      ctx.textAlign = 'left';
      ctx.fillStyle = row.color;
      ctx.font = '800 20px "Segoe UI", Arial, sans-serif';
      ctx.fillText(row.user, 34, y + 26);
      ctx.fillStyle = '#f8fafc';
      ctx.font = '700 20px "Segoe UI", Arial, sans-serif';
      ctx.fillText(row.msg, 34, y + 51);
    });
  } else {
    ctx.fillStyle = '#180614';
    ctx.fillRect(0, 0, 384, 768);

    // Top EXPOSED | 18.2K badge
    ctx.fillStyle = '#b91c1c';
    ctx.fillRect(16, 24, 352, 86);
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 5;
    ctx.strokeRect(16, 24, 352, 86);
    ctx.fillStyle = '#fef08a';
    ctx.font = '900 38px "Segoe UI", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('EXPOSED | 18.2K', 192, 80);

    // Confession & receipt cards
    ctx.fillStyle = '#3b0764';
    ctx.fillRect(20, 132, 344, 152);
    ctx.strokeStyle = '#c084fc';
    ctx.lineWidth = 4;
    ctx.strokeRect(20, 132, 344, 152);

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 26px "Segoe UI", Arial, sans-serif';
    ctx.fillText('DEMON CONFESSION:', 192, 174);
    ctx.fillStyle = '#f0abfc';
    ctx.font = '800 24px "Segoe UI", Arial, sans-serif';
    ctx.fillText('"TESSA SUMMONED ME!"', 192, 214);
    ctx.fillStyle = '#fca5a5';
    ctx.font = '700 20px "Segoe UI", Arial, sans-serif';
    ctx.fillText('CARD: SCHOOL_ADMIN_04', 192, 256);

    // Viral chat feed (no emojis)
    const chat = [
      {user: 'CLASS_204:', msg: 'CAUGHT IN 4K!!', color: '#fde047'},
      {user: 'DEAN_BOT:', msg: 'PRINCIPAL ON THE WAY', color: '#f87171'},
      {user: 'ZACK_MVP:', msg: 'KAI W OF THE YEAR', color: '#22d3ee'},
      {user: 'MIA_V:', msg: 'TESSA IS DONE FOR', color: '#c084fc'},
    ];
    chat.forEach((row, i) => {
      const y = 310 + i * 102;
      ctx.fillStyle = '#1e1b4b';
      ctx.fillRect(20, y, 344, 84);
      ctx.strokeStyle = row.color;
      ctx.lineWidth = 2;
      ctx.strokeRect(20, y, 344, 84);
      ctx.textAlign = 'left';
      ctx.fillStyle = row.color;
      ctx.font = '900 22px "Segoe UI", Arial, sans-serif';
      ctx.fillText(row.user, 34, y + 32);
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 22px "Segoe UI", Arial, sans-serif';
      ctx.fillText(row.msg, 34, y + 66);
    });
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

export const LivestreamPhoneProp: React.FC<{
  position: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  mode?: LivestreamPhoneMode;
}> = ({position, rotation = [0, 0, 0], scale = 1, mode = 'tessa_live'}) => {
  const frame = useCurrentFrame();
  const tessaTex = useMemo(() => makeLivestreamPhoneTexture('tessa_live'), []);
  const exposedTex = useMemo(() => makeLivestreamPhoneTexture('exposed'), []);
  const screenTex = mode === 'exposed' ? exposedTex : tessaTex;

  const bodyGeo = useMemo(
    () => new RoundedBoxGeometry(0.46, 0.9, 0.055, 2, 0.025),
    [],
  );
  const bumpGeo = useMemo(
    () => new RoundedBoxGeometry(0.16, 0.18, 0.02, 2, 0.01),
    [],
  );

  const screenPulse =
    mode === 'exposed' ? 1.05 + Math.sin(frame * 0.45) * 0.16 : 1.0;

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Phone chassis */}
      <mesh geometry={bodyGeo} castShadow>
        <NoiseMaterial
          kind="metal"
          color="#0f172a"
          metalness={0.8}
          roughness={0.25}
        />
      </mesh>
      {/* Back camera bump */}
      <mesh geometry={bumpGeo} position={[-0.11, 0.31, -0.032]}>
        <NoiseMaterial
          kind="metal"
          color="#1e293b"
          metalness={0.85}
          roughness={0.2}
        />
      </mesh>
      {/* Glowing screen */}
      <mesh position={[0, 0, 0.03]}>
        <planeGeometry args={[0.4, 0.8]} />
        <meshStandardMaterial
          map={screenTex}
          emissive="#ffffff"
          emissiveMap={screenTex}
          emissiveIntensity={screenPulse}
          roughness={0.18}
        />
      </mesh>
    </group>
  );
};

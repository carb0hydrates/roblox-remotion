import React, {useLayoutEffect, useMemo, useRef} from 'react';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {blendPose, evaluatePose, type PoseKeyframeSpec, type PoseName} from '../animation/poses';

export type CustomArchetype =
  | 'demon'
  | 'robot'
  | 'shadow_entity'
  | 'beast'
  | 'angel'
  | 'superhero'
  | 'scp_anomaly'
  | 'cyborg';

export interface CustomAnatomySpec {
  torsoSize: [number, number, number];
  headSize: [number, number, number];
  armSize: [number, number, number];
  legSize: [number, number, number];
  skinColor: string;
  accentColor: string;
  glowColor: string;
  horns?: boolean;
  claws?: boolean;
  spines?: boolean;
  visor?: boolean;
  surfaceLines?: boolean;
  wings?: 'angel' | 'demon' | 'cyber' | 'none';
  halo?: boolean;
  multiEyes?: number;
  tentacles?: number;
  tail?: boolean;
  cape?: boolean;
  auraRing?: boolean;
  containmentCollar?: boolean;
  roughness?: number;
  metalness?: number;
  heightScale?: number;
}

export const ARCHETYPE_ANATOMIES: Record<CustomArchetype, CustomAnatomySpec> = {
  demon: {
    torsoSize: [1.28, 2.25, 0.72],
    headSize: [0.82, 1.38, 0.84],
    armSize: [0.52, 2.95, 0.52],
    legSize: [0.58, 2.85, 0.58],
    skinColor: '#3b0a14',
    accentColor: '#1f1620',
    glowColor: '#ff3b30',
    horns: true,
    claws: true,
    spines: true,
    visor: false,
    surfaceLines: true,
    roughness: 0.62,
    metalness: 0.25,
    heightScale: 1.18,
  },
  robot: {
    torsoSize: [1.75, 2.0, 1.05],
    headSize: [1.05, 0.92, 0.98],
    armSize: [0.68, 2.05, 0.68],
    legSize: [0.74, 2.1, 0.74],
    skinColor: '#64748b',
    accentColor: '#1e293b',
    glowColor: '#38bdf8',
    horns: false,
    claws: false,
    spines: false,
    visor: true,
    surfaceLines: true,
    roughness: 0.25,
    metalness: 0.8,
    heightScale: 1.04,
  },
  shadow_entity: {
    torsoSize: [1.18, 2.3, 0.68],
    headSize: [0.86, 1.28, 0.86],
    armSize: [0.46, 2.8, 0.46],
    legSize: [0.52, 2.75, 0.52],
    skinColor: '#09090f',
    accentColor: '#1e1b4b',
    glowColor: '#a855f7',
    horns: false,
    claws: true,
    spines: true,
    visor: false,
    surfaceLines: true,
    roughness: 0.9,
    metalness: 0.05,
    heightScale: 1.15,
  },
  beast: {
    torsoSize: [2.25, 2.15, 1.35],
    headSize: [1.15, 1.05, 1.28],
    armSize: [0.92, 2.25, 0.92],
    legSize: [0.95, 2.05, 0.98],
    skinColor: '#3f2e21',
    accentColor: '#1c1917',
    glowColor: '#f59e0b',
    horns: true,
    claws: true,
    spines: true,
    visor: false,
    surfaceLines: true,
    roughness: 0.88,
    metalness: 0.02,
    heightScale: 1.16,
  },
  angel: {
    torsoSize: [1.45, 2.15, 0.82],
    headSize: [0.95, 1.08, 0.95],
    armSize: [0.58, 2.35, 0.58],
    legSize: [0.64, 2.4, 0.64],
    skinColor: '#f8fafc',
    accentColor: '#eab308',
    glowColor: '#fef08a',
    horns: false,
    claws: false,
    spines: false,
    visor: false,
    surfaceLines: true,
    wings: 'angel',
    halo: true,
    auraRing: true,
    roughness: 0.45,
    metalness: 0.15,
    heightScale: 1.12,
  },
  superhero: {
    torsoSize: [1.95, 2.15, 1.05],
    headSize: [1.0, 1.05, 1.0],
    armSize: [0.76, 2.2, 0.76],
    legSize: [0.78, 2.25, 0.78],
    skinColor: '#1e3a8a',
    accentColor: '#dc2626',
    glowColor: '#38bdf8',
    horns: false,
    claws: false,
    spines: false,
    visor: true,
    surfaceLines: true,
    cape: true,
    roughness: 0.55,
    metalness: 0.2,
    heightScale: 1.06,
  },
  scp_anomaly: {
    torsoSize: [1.12, 2.45, 0.64],
    headSize: [0.84, 1.48, 0.84],
    armSize: [0.42, 3.25, 0.42],
    legSize: [0.48, 3.15, 0.48],
    skinColor: '#d6d3d1',
    accentColor: '#991b1b',
    glowColor: '#ef4444',
    horns: false,
    claws: true,
    spines: true,
    visor: false,
    surfaceLines: true,
    multiEyes: 4,
    tentacles: 3,
    containmentCollar: true,
    roughness: 0.78,
    metalness: 0.08,
    heightScale: 1.24,
  },
  cyborg: {
    torsoSize: [1.72, 2.1, 0.96],
    headSize: [1.0, 1.04, 1.0],
    armSize: [0.68, 2.15, 0.68],
    legSize: [0.72, 2.2, 0.72],
    skinColor: '#334155',
    accentColor: '#0f172a',
    glowColor: '#22d3ee',
    horns: false,
    claws: false,
    spines: false,
    visor: true,
    surfaceLines: true,
    wings: 'cyber',
    roughness: 0.34,
    metalness: 0.68,
    heightScale: 1.05,
  },
};

export interface CustomCharacterRigProps {
  archetype?: CustomArchetype;
  customAnatomy?: Partial<CustomAnatomySpec>;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  pose?: PoseName;
  poses?: PoseKeyframeSpec[];
  phaseOffset?: number;
  headRotOffset?: [number, number, number];
  bodyLean?: number;
  emissiveEyes?: string;
  rimLight?: boolean;
}

function makeRoundedBox(
  w: number,
  h: number,
  d: number,
  radius = 0.16,
  segments = 5,
): RoundedBoxGeometry {
  const r = Math.min(radius, w * 0.42, h * 0.42, d * 0.42);
  return new RoundedBoxGeometry(w, h, d, segments, r);
}

/**
 * Procedural articulated R6-compatible 3D rig for non-human archetypes
 * (demon, robot, shadow_entity, beast) and per-story custom anatomies.
 */
export const CustomCharacterRig: React.FC<CustomCharacterRigProps> = ({
  archetype = 'demon',
  customAnatomy,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 0.544,
  pose = 'idle',
  poses,
  phaseOffset = 0,
  headRotOffset = [0, 0, 0],
  bodyLean = 0,
  emissiveEyes,
  rimLight = false,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const {gl, scene, camera} = useThree();

  const torsoRef = useRef<THREE.Group>(null);
  const neckRef = useRef<THREE.Group>(null);
  const lShoulderRef = useRef<THREE.Group>(null);
  const rShoulderRef = useRef<THREE.Group>(null);
  const lHipRef = useRef<THREE.Group>(null);
  const rHipRef = useRef<THREE.Group>(null);

  const spec = useMemo<CustomAnatomySpec>(() => {
    const base = ARCHETYPE_ANATOMIES[archetype] ?? ARCHETYPE_ANATOMIES.demon;
    return {
      ...base,
      ...customAnatomy,
      glowColor: emissiveEyes ?? customAnatomy?.glowColor ?? base.glowColor,
    };
  }, [archetype, customAnatomy, emissiveEyes]);

  const geos = useMemo(() => {
    const [tw, th, td] = spec.torsoSize;
    const [hw, hh, hd] = spec.headSize;
    const [aw, ah, ad] = spec.armSize;
    const [lw, lh, ld] = spec.legSize;
    return {
      torso: makeRoundedBox(tw, th, td, 0.16, 5),
      head: makeRoundedBox(hw, hh, hd, 0.18, 5),
      arm: makeRoundedBox(aw, ah, ad, 0.14, 5),
      leg: makeRoundedBox(lw, lh, ld, 0.14, 5),
      handCap: makeRoundedBox(
        aw * 0.88,
        aw * 0.62,
        ad * 0.86,
        Math.min(aw * 0.88, aw * 0.62, ad * 0.86) * 0.44,
        6,
      ),
      footCap: makeRoundedBox(lw * 1.05, lw * 0.65, ld * 1.35, 0.16, 5),
      jaw: makeRoundedBox(hw * 0.72, hh * 0.34, hd * 0.78, 0.12, 4),
      visor: makeRoundedBox(hw * 0.92, hh * 0.22, 0.12, 0.04, 3),
      eyeSlit: makeRoundedBox(hw * 0.24, hh * 0.11, 0.08, 0.03, 3),
      seamV: makeRoundedBox(0.035, th * 0.84, 0.035, 0.015, 3),
      armSeam: makeRoundedBox(0.03, ah * 0.82, 0.03, 0.012, 3),
      legSeam: makeRoundedBox(0.03, lh * 0.82, 0.03, 0.012, 3),
      rib: makeRoundedBox(tw * 0.78, 0.12, td + 0.07, 0.04, 3),
      shard: makeRoundedBox(0.18, 0.55, 0.18, 0.06, 3),
    };
  }, [spec]);

  const baseTorsoY = spec.legSize[1] + spec.torsoSize[1] * 0.5;
  const finalScale = scale * (spec.heightScale ?? 1.0);

  useLayoutEffect(() => {
    let p = evaluatePose(pose, frame, fps, phaseOffset);
    if (poses && poses.length > 0) {
      let prevIdx = -1;
      let currIdx = -1;
      for (let i = 0; i < poses.length; i++) {
        if (frame >= poses[i].atFrame) {
          prevIdx = currIdx;
          currIdx = i;
        }
      }
      if (currIdx >= 0) {
        const currKf = poses[currIdx];
        const currState = evaluatePose(currKf.pose, frame, fps, phaseOffset);
        const blendLen = currKf.blendFrames ?? 10;
        if (prevIdx >= 0 && blendLen > 0 && frame - currKf.atFrame < blendLen) {
          const prevState = evaluatePose(poses[prevIdx].pose, frame, fps, phaseOffset);
          p = blendPose(prevState, currState, (frame - currKf.atFrame) / blendLen);
        } else {
          p = currState;
        }
      }
    }

    if (torsoRef.current) {
      torsoRef.current.position.set(
        p.torsoPosOffset[0],
        baseTorsoY + p.torsoPosOffset[1],
        p.torsoPosOffset[2],
      );
      torsoRef.current.rotation.set(p.torsoRot[0] + bodyLean, p.torsoRot[1], p.torsoRot[2]);
    }
    if (neckRef.current) {
      neckRef.current.rotation.set(
        p.neckRot[0] + headRotOffset[0],
        p.neckRot[1] + headRotOffset[1],
        p.neckRot[2] + headRotOffset[2],
      );
    }
    if (lShoulderRef.current) {
      lShoulderRef.current.rotation.set(
        p.leftShoulderRot[0],
        p.leftShoulderRot[1],
        p.leftShoulderRot[2],
      );
    }
    if (rShoulderRef.current) {
      rShoulderRef.current.rotation.set(
        p.rightShoulderRot[0],
        p.rightShoulderRot[1],
        p.rightShoulderRot[2],
      );
    }
    if (lHipRef.current) {
      lHipRef.current.rotation.set(p.leftHipRot[0], p.leftHipRot[1], p.leftHipRot[2]);
    }
    if (rHipRef.current) {
      rHipRef.current.rotation.set(p.rightHipRot[0], p.rightHipRot[1], p.rightHipRot[2]);
    }

    const renderFn = scene.userData.__renderPostProcessing as (() => void) | undefined;
    if (renderFn) {
      renderFn();
    } else {
      gl.render(scene, camera);
    }
  }, [pose, poses, frame, fps, phaseOffset, bodyLean, headRotOffset, baseTorsoY, gl, scene, camera]);

  const [tw, th, td] = spec.torsoSize;
  const [hw, hh, hd] = spec.headSize;
  const [aw, ah, ad] = spec.armSize;
  const [lw, lh, ld] = spec.legSize;
  const rough = spec.roughness ?? 0.65;
  const metal = spec.metalness ?? 0.2;

  return (
    <group position={position} rotation={rotation} scale={finalScale}>
      {rimLight && (
        <pointLight position={[0, 4.6, -2.2]} color={spec.glowColor} intensity={7} distance={7} />
      )}

      {/* Torso Pivot */}
      <group ref={torsoRef} position={[0, baseTorsoY, 0]}>
        <mesh geometry={geos.torso} castShadow receiveShadow>
          <meshStandardMaterial color={spec.skinColor} roughness={rough} metalness={metal} />
        </mesh>

        {/* Subtle 3D seam/surface lines */}
        {spec.surfaceLines && (
          <>
            <mesh geometry={geos.seamV} position={[-tw * 0.26, 0, td * 0.5]} castShadow>
              <meshStandardMaterial color={spec.accentColor} roughness={0.5} metalness={0.35} />
            </mesh>
            <mesh geometry={geos.seamV} position={[tw * 0.26, 0, td * 0.5]} castShadow>
              <meshStandardMaterial color={spec.accentColor} roughness={0.5} metalness={0.35} />
            </mesh>
          </>
        )}

        {/* Rib / Spine Ridges */}
        {spec.spines &&
          [-0.45, -0.05, 0.35].map((ry, idx) => (
            <mesh key={idx} geometry={geos.rib} position={[0, ry, 0]} castShadow>
              <meshStandardMaterial color={spec.accentColor} roughness={0.5} metalness={0.4} />
            </mesh>
          ))}

        {/* Emissive Chest Core (Demon / Robot / Shadow Entity / Cyborg) */}
        {(archetype === 'demon' ||
          archetype === 'robot' ||
          archetype === 'shadow_entity' ||
          archetype === 'cyborg') && (
          <mesh position={[0, th * 0.16, td * 0.52]}>
            <octahedronGeometry args={[0.18, 0]} />
            <meshStandardMaterial
              color={spec.glowColor}
              emissive={spec.glowColor}
              emissiveIntensity={2.6}
              toneMapped={false}
            />
          </mesh>
        )}

        {/* Containment Collar (SCP Anomaly or custom) */}
        {spec.containmentCollar && (
          <group position={[0, th * 0.48, 0]}>
            <mesh castShadow>
              <cylinderGeometry args={[tw * 0.38, tw * 0.42, 0.24, 14]} />
              <meshStandardMaterial color="#f59e0b" roughness={0.35} metalness={0.65} />
            </mesh>
            <mesh position={[0, 0, tw * 0.4]}>
              <sphereGeometry args={[0.09, 10, 10]} />
              <meshStandardMaterial
                color={spec.glowColor}
                emissive={spec.glowColor}
                emissiveIntensity={2.8}
                toneMapped={false}
              />
            </mesh>
          </group>
        )}

        {/* Modular 3D Wings (Angel / Demon / Cyber) */}
        {spec.wings &&
          spec.wings !== 'none' &&
          [-1, 1].map((side) => (
            <group
              key={`wing-${side}`}
              position={[side * (tw * 0.45), th * 0.28, -td * 0.52]}
              rotation={[0.18, side * -0.42, side * 0.14]}
            >
              {[0, 1, 2].map((featherIdx) => {
                const len = 1.65 - featherIdx * 0.34;
                const yOff = 0.22 - featherIdx * 0.38;
                const xOff = side * (0.72 - featherIdx * 0.12);
                const wingColor =
                  spec.wings === 'angel'
                    ? '#f8fafc'
                    : spec.wings === 'cyber'
                      ? spec.glowColor
                      : spec.accentColor;
                const isEmissive = spec.wings === 'cyber';
                return (
                  <mesh
                    key={featherIdx}
                    position={[xOff, yOff, -0.08 * featherIdx]}
                    rotation={[0, 0, side * (-0.25 - featherIdx * 0.14)]}
                    castShadow
                  >
                    <boxGeometry args={[len, 0.24, 0.08]} />
                    <meshStandardMaterial
                      color={wingColor}
                      emissive={isEmissive ? spec.glowColor : spec.wings === 'angel' ? '#fef9c3' : '#000000'}
                      emissiveIntensity={isEmissive ? 1.8 : spec.wings === 'angel' ? 0.35 : 0}
                      roughness={spec.wings === 'cyber' ? 0.25 : 0.6}
                      metalness={spec.wings === 'cyber' ? 0.7 : 0.1}
                    />
                  </mesh>
                );
              })}
            </group>
          ))}

        {/* Draped Cape */}
        {spec.cape && (
          <mesh position={[0, -th * 0.18, -td * 0.56]} rotation={[0.14, 0, 0]} castShadow>
            <boxGeometry args={[tw * 0.92, th * 1.25, 0.08]} />
            <meshStandardMaterial color={spec.accentColor} roughness={0.78} metalness={0.05} />
          </mesh>
        )}

        {/* Dorsal Tendrils / Tentacles (SCP / Shadow) */}
        {spec.tentacles &&
          spec.tentacles > 0 &&
          Array.from({length: Math.min(4, spec.tentacles)}).map((_, idx) => {
            const side = idx % 2 === 0 ? -1 : 1;
            const row = Math.floor(idx / 2);
            return (
              <group
                key={`tent-${idx}`}
                position={[side * (tw * 0.35), th * (0.15 - row * 0.32), -td * 0.5]}
                rotation={[-0.35 - row * 0.15, side * 0.45, side * 0.32]}
              >
                <mesh position={[0, 0.55, -0.25]} castShadow>
                  <cylinderGeometry args={[0.07, 0.13, 1.25, 8]} />
                  <meshStandardMaterial color={spec.accentColor} roughness={0.6} metalness={0.15} />
                </mesh>
                <mesh position={[0, 1.15, -0.55]} rotation={[-0.45, 0, 0]} castShadow>
                  <coneGeometry args={[0.07, 0.85, 8]} />
                  <meshStandardMaterial
                    color={spec.glowColor}
                    emissive={spec.glowColor}
                    emissiveIntensity={1.4}
                  />
                </mesh>
              </group>
            );
          })}

        {/* Floating Geometric Aura Ring */}
        {spec.auraRing && (
          <mesh position={[0, th * 0.25, -td * 0.68]}>
            <torusGeometry args={[tw * 0.85, 0.05, 8, 28]} />
            <meshStandardMaterial
              color={spec.glowColor}
              emissive={spec.glowColor}
              emissiveIntensity={2.0}
              toneMapped={false}
            />
          </mesh>
        )}

        {/* Articulated Tail */}
        {spec.tail && (
          <mesh position={[0, -th * 0.42, -td * 0.65]} rotation={[-0.75, 0, 0]} castShadow>
            <coneGeometry args={[0.12, 1.35, 8]} />
            <meshStandardMaterial color={spec.accentColor} roughness={0.55} metalness={0.2} />
          </mesh>
        )}

        {/* Floating Shadow Shards */}
        {archetype === 'shadow_entity' &&
          [-1, 1].map((side) => (
            <mesh
              key={side}
              geometry={geos.shard}
              position={[side * (tw * 0.72), th * 0.42, -0.05]}
              rotation={[0.2, 0, side * -0.35]}
              castShadow
            >
              <meshStandardMaterial color={spec.accentColor} roughness={0.4} metalness={0.5} />
            </mesh>
          ))}

        {/* Neck & Head Pivot */}
        <group ref={neckRef} position={[0, th * 0.5 + hh * 0.52, 0]}>
          <mesh geometry={geos.head} castShadow receiveShadow>
            <meshStandardMaterial color={spec.skinColor} roughness={rough} metalness={metal} />
          </mesh>

          {/* Tapered Jaw / Snout */}
          {(archetype === 'demon' || archetype === 'beast') && (
            <mesh
              geometry={geos.jaw}
              position={[0, -hh * 0.36, archetype === 'beast' ? hd * 0.26 : hd * 0.08]}
              castShadow
            >
              <meshStandardMaterial color={spec.skinColor} roughness={rough} metalness={metal} />
            </mesh>
          )}

          {/* Glowing Eyes, Multi-Eyes (SCP/Seraphim), or Robot Visor */}
          {spec.visor ? (
            <mesh geometry={geos.visor} position={[0, hh * 0.08, hd * 0.49]}>
              <meshStandardMaterial
                color={spec.glowColor}
                emissive={spec.glowColor}
                emissiveIntensity={2.6}
                toneMapped={false}
              />
            </mesh>
          ) : spec.multiEyes && spec.multiEyes > 2 ? (
            Array.from({length: Math.min(6, spec.multiEyes)}).map((_, idx) => {
              const row = Math.floor(idx / 2);
              const side = idx % 2 === 0 ? -1 : 1;
              return (
                <mesh
                  key={`eye-${idx}`}
                  position={[
                    side * hw * (0.24 - row * 0.04),
                    hh * (0.22 - row * 0.18),
                    hd * 0.5,
                  ]}
                >
                  <sphereGeometry args={[hw * 0.09, 10, 10]} />
                  <meshStandardMaterial
                    color={spec.glowColor}
                    emissive={spec.glowColor}
                    emissiveIntensity={2.8}
                    toneMapped={false}
                  />
                </mesh>
              );
            })
          ) : (
            [-1, 1].map((side) => (
              <mesh
                key={side}
                geometry={geos.eyeSlit}
                position={[side * hw * 0.24, hh * 0.1, hd * 0.49]}
                rotation={[0, 0, side * -0.18]}
              >
                <meshStandardMaterial
                  color={spec.glowColor}
                  emissive={spec.glowColor}
                  emissiveIntensity={2.6}
                  toneMapped={false}
                />
              </mesh>
            ))
          )}

          {/* Floating Angel Halo */}
          {spec.halo && (
            <mesh position={[0, hh * 0.78, 0]} rotation={[Math.PI * 0.48, 0, 0]}>
              <torusGeometry args={[hw * 0.62, 0.055, 10, 28]} />
              <meshStandardMaterial
                color={spec.glowColor}
                emissive={spec.glowColor}
                emissiveIntensity={2.5}
                toneMapped={false}
              />
            </mesh>
          )}

          {/* Robot Antenna */}
          {archetype === 'robot' && (
            <group position={[hw * 0.36, hh * 0.58, 0]}>
              <mesh position={[0, 0.22, 0]}>
                <cylinderGeometry args={[0.03, 0.04, 0.48, 8]} />
                <meshStandardMaterial color={spec.accentColor} metalness={0.85} roughness={0.22} />
              </mesh>
              <mesh position={[0, 0.48, 0]}>
                <sphereGeometry args={[0.08, 10, 10]} />
                <meshStandardMaterial
                  color={spec.glowColor}
                  emissive={spec.glowColor}
                  emissiveIntensity={2.5}
                  toneMapped={false}
                />
              </mesh>
            </group>
          )}

          {/* Swept-Back Curved 3D Horns */}
          {spec.horns &&
            [-1, 1].map((side) => (
              <group
                key={side}
                position={[side * hw * 0.38, hh * 0.42, -0.05]}
                rotation={[-0.45, 0, side * -0.45]}
              >
                <mesh position={[0, 0.34, 0]} castShadow>
                  <coneGeometry args={[0.14, 0.72, 10]} />
                  <meshStandardMaterial color={spec.accentColor} roughness={0.35} metalness={0.3} />
                </mesh>
                <mesh position={[0, 0.74, -0.16]} rotation={[-0.45, 0, 0]} castShadow>
                  <coneGeometry args={[0.09, 0.52, 8]} />
                  <meshStandardMaterial color={spec.accentColor} roughness={0.35} metalness={0.3} />
                </mesh>
              </group>
            ))}
        </group>

        {/* Left Arm Pivot */}
        <group
          ref={lShoulderRef}
          position={[-(tw * 0.5 + aw * 0.55), th * 0.5 - ah * 0.08, 0]}
        >
          <mesh geometry={geos.arm} position={[0, -ah * 0.42, 0]} castShadow receiveShadow>
            <meshStandardMaterial color={spec.skinColor} roughness={rough} metalness={metal} />
          </mesh>
          {spec.surfaceLines && (
            <mesh
              geometry={geos.armSeam}
              position={[-aw * 0.5, -ah * 0.42, 0]}
              castShadow
            >
              <meshStandardMaterial color={spec.accentColor} roughness={0.45} metalness={0.35} />
            </mesh>
          )}
          <mesh geometry={geos.handCap} position={[0, -ah * 0.9, 0]} castShadow>
            <meshStandardMaterial color={spec.accentColor} roughness={rough} metalness={metal} />
          </mesh>
          {spec.claws &&
            [-0.14, 0, 0.14].map((cx, idx) => (
              <mesh
                key={idx}
                position={[cx, -ah * 0.96 - 0.16, ad * 0.2]}
                rotation={[0.25, 0, 0]}
                castShadow
              >
                <coneGeometry args={[0.05, 0.34, 6]} />
                <meshStandardMaterial color={spec.accentColor} roughness={0.3} metalness={0.6} />
              </mesh>
            ))}
        </group>

        {/* Right Arm Pivot */}
        <group
          ref={rShoulderRef}
          position={[tw * 0.5 + aw * 0.55, th * 0.5 - ah * 0.08, 0]}
        >
          <mesh geometry={geos.arm} position={[0, -ah * 0.42, 0]} castShadow receiveShadow>
            <meshStandardMaterial color={spec.skinColor} roughness={rough} metalness={metal} />
          </mesh>
          {spec.surfaceLines && (
            <mesh
              geometry={geos.armSeam}
              position={[aw * 0.5, -ah * 0.42, 0]}
              castShadow
            >
              <meshStandardMaterial color={spec.accentColor} roughness={0.45} metalness={0.35} />
            </mesh>
          )}
          <mesh geometry={geos.handCap} position={[0, -ah * 0.9, 0]} castShadow>
            <meshStandardMaterial color={spec.accentColor} roughness={rough} metalness={metal} />
          </mesh>
          {spec.claws &&
            [-0.14, 0, 0.14].map((cx, idx) => (
              <mesh
                key={idx}
                position={[cx, -ah * 0.96 - 0.16, ad * 0.2]}
                rotation={[0.25, 0, 0]}
                castShadow
              >
                <coneGeometry args={[0.05, 0.34, 6]} />
                <meshStandardMaterial color={spec.accentColor} roughness={0.3} metalness={0.6} />
              </mesh>
            ))}
        </group>

        {/* Left Leg Pivot */}
        <group ref={lHipRef} position={[-tw * 0.27, -th * 0.5, 0]}>
          <mesh geometry={geos.leg} position={[0, -lh * 0.5, 0]} castShadow receiveShadow>
            <meshStandardMaterial color={spec.skinColor} roughness={rough} metalness={metal} />
          </mesh>
          {spec.surfaceLines && (
            <mesh geometry={geos.legSeam} position={[-lw * 0.5, -lh * 0.5, 0]} castShadow>
              <meshStandardMaterial color={spec.accentColor} roughness={0.45} metalness={0.35} />
            </mesh>
          )}
          <mesh geometry={geos.footCap} position={[0, -lh + lw * 0.28, ld * 0.18]} castShadow>
            <meshStandardMaterial color={spec.accentColor} roughness={rough} metalness={metal} />
          </mesh>
        </group>

        {/* Right Leg Pivot */}
        <group ref={rHipRef} position={[tw * 0.27, -th * 0.5, 0]}>
          <mesh geometry={geos.leg} position={[0, -lh * 0.5, 0]} castShadow receiveShadow>
            <meshStandardMaterial color={spec.skinColor} roughness={rough} metalness={metal} />
          </mesh>
          {spec.surfaceLines && (
            <mesh geometry={geos.legSeam} position={[lw * 0.5, -lh * 0.5, 0]} castShadow>
              <meshStandardMaterial color={spec.accentColor} roughness={0.45} metalness={0.35} />
            </mesh>
          )}
          <mesh geometry={geos.footCap} position={[0, -lh + lw * 0.28, ld * 0.18]} castShadow>
            <meshStandardMaterial color={spec.accentColor} roughness={rough} metalness={metal} />
          </mesh>
        </group>
      </group>
    </group>
  );
};

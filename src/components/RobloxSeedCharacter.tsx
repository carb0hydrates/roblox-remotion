import React, {useEffect, useLayoutEffect, useMemo, useRef, useState} from 'react';
import * as THREE from 'three';
import {GLTFLoader, type GLTF} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {useThree} from '@react-three/fiber';
import {
  cancelRender,
  continueRender,
  delayRender,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {
  FACE_EMOTIONS,
  HAIRSTYLES,
  OUTFITS,
  type FaceId,
  type HairId,
  type OutfitId,
} from '../assets/catalog';
import {
  blendPose,
  evaluatePose,
  type PoseName,
} from '../animation/poses';
import {
  CustomCharacterRig,
  type CustomAnatomySpec,
  type CustomArchetype,
} from './CustomCharacterRig';
import {FAST_ROUNDED_SEGMENTS, IS_FAST_RENDER} from '../config/renderMode';

const CUSTOM_RIG_ARCHETYPES = new Set<CharacterArchetype>([
  'demon',
  'robot',
  'shadow_entity',
  'beast',
  'angel',
  'superhero',
  'scp_anomaly',
  'cyborg',
]);

/** Global default character scale so R6 characters (~2.96 units tall) fit naturally inside environments */
export const DEFAULT_CHARACTER_SCALE = 0.544;

const BEVEL_MESH_NAMES = new Set([
  'Torso',
  'Right Arm',
  'Left Arm',
  'Right Leg',
  'Left Leg',
  'RightArm',
  'LeftArm',
  'RightLeg',
  'LeftLeg',
]);

type AxisFace = 0 | 1 | 2 | 3 | 4 | 5; // +X, -X, +Y, -Y, +Z, -Z

function getFaceCoords(
  face: AxisFace,
  px: number,
  py: number,
  pz: number,
  min: THREE.Vector3,
  size: THREE.Vector3,
): [number, number] {
  const nx = size.x > 1e-5 ? (px - min.x) / size.x : 0.5;
  const ny = size.y > 1e-5 ? (py - min.y) / size.y : 0.5;
  const nz = size.z > 1e-5 ? (pz - min.z) / size.z : 0.5;
  switch (face) {
    case 0: // +X
    case 1: // -X
      return [Math.max(0, Math.min(1, nz)), Math.max(0, Math.min(1, ny))];
    case 2: // +Y
    case 3: // -Y
      return [Math.max(0, Math.min(1, nx)), Math.max(0, Math.min(1, nz))];
    case 4: // +Z
    case 5: // -Z
    default:
      return [Math.max(0, Math.min(1, nx)), Math.max(0, Math.min(1, ny))];
  }
}

function dominantAxisFace(nx: number, ny: number, nz: number): AxisFace {
  const ax = Math.abs(nx);
  const ay = Math.abs(ny);
  const az = Math.abs(nz);
  if (ax >= ay && ax >= az) return nx >= 0 ? 0 : 1;
  if (ay >= ax && ay >= az) return ny >= 0 ? 2 : 3;
  return nz >= 0 ? 4 : 5;
}

/**
 * Replace sharp 90-degree R6 box limb/torso geometry with a smoothly bevelled
 * RoundedBoxGeometry while preserving the original outfit's UV-baked texture mapping.
 */
function bevelizeBoxGeometryWithUVs(
  origGeo: THREE.BufferGeometry,
  radius = 0.20,
  segments = 6,
): THREE.BufferGeometry {
  const posAttr = origGeo.getAttribute('position');
  const normAttr = origGeo.getAttribute('normal');
  const uvAttr = origGeo.getAttribute('uv');
  if (!posAttr || !normAttr || !uvAttr) return origGeo;

  origGeo.computeBoundingBox();
  const bbox = origGeo.boundingBox;
  if (!bbox) return origGeo;

  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  bbox.getSize(size);
  bbox.getCenter(center);

  if (size.x < 0.2 || size.y < 0.2 || size.z < 0.2) return origGeo;

  // Collect UV samples per face (minS/maxS/minT/maxT -> UV)
  interface FaceUVSample {
    s: number;
    t: number;
    u: number;
    v: number;
  }
  const faceSamples: FaceUVSample[][] = [[], [], [], [], [], []];

  const index = origGeo.getIndex();
  const count = index ? index.count : posAttr.count;
  for (let i = 0; i < count; i++) {
    const vi = index ? index.getX(i) : i;
    const face = dominantAxisFace(normAttr.getX(vi), normAttr.getY(vi), normAttr.getZ(vi));
    const [s, t] = getFaceCoords(
      face,
      posAttr.getX(vi),
      posAttr.getY(vi),
      posAttr.getZ(vi),
      bbox.min,
      size,
    );
    faceSamples[face].push({s, t, u: uvAttr.getX(vi), v: uvAttr.getY(vi)});
  }

  // Fit affine UV mapping per face: u = a0 + a1*s + a2*t, v = b0 + b1*s + b2*t
  const faceAffine: Array<{
    u00: number;
    u10: number;
    u01: number;
    v00: number;
    v10: number;
    v01: number;
  } | null> = faceSamples.map((samples) => {
    if (samples.length < 3) return null;
    // Find extreme corners (0,0), (1,0), (0,1), (1,1)
    let p00 = samples[0];
    let p10 = samples[0];
    let p01 = samples[0];
    let p11 = samples[0];
    let d00 = Infinity;
    let d10 = Infinity;
    let d01 = Infinity;
    let d11 = Infinity;
    for (const sp of samples) {
      const c00 = sp.s * sp.s + sp.t * sp.t;
      const c10 = (1 - sp.s) * (1 - sp.s) + sp.t * sp.t;
      const c01 = sp.s * sp.s + (1 - sp.t) * (1 - sp.t);
      const c11 = (1 - sp.s) * (1 - sp.s) + (1 - sp.t) * (1 - sp.t);
      if (c00 < d00) {
        d00 = c00;
        p00 = sp;
      }
      if (c10 < d10) {
        d10 = c10;
        p10 = sp;
      }
      if (c01 < d01) {
        d01 = c01;
        p01 = sp;
      }
      if (c11 < d11) {
        d11 = c11;
        p11 = sp;
      }
    }
    return {
      u00: p00.u,
      u10: p10.u - p00.u,
      u01: p01.u - p00.u + (p11.u - p10.u - (p01.u - p00.u)) * 0.5,
      v00: p00.v,
      v10: p10.v - p00.v,
      v01: p01.v - p00.v + (p11.v - p10.v - (p01.v - p00.v)) * 0.5,
    };
  });

  const safeRadius = Math.min(radius, size.x * 0.44, size.y * 0.44, size.z * 0.44);
  const rounded = new RoundedBoxGeometry(size.x, size.y, size.z, segments, safeRadius);
  rounded.translate(center.x, center.y, center.z);

  const rPos = rounded.getAttribute('position');
  const rNorm = rounded.getAttribute('normal');
  const rUv = rounded.getAttribute('uv');

  for (let i = 0; i < rPos.count; i++) {
    const face = dominantAxisFace(rNorm.getX(i), rNorm.getY(i), rNorm.getZ(i));
    const aff = faceAffine[face];
    if (!aff) continue;
    const [s, t] = getFaceCoords(
      face,
      rPos.getX(i),
      rPos.getY(i),
      rPos.getZ(i),
      bbox.min,
      size,
    );
    const u = aff.u00 + aff.u10 * s + aff.u01 * t;
    const v = aff.v00 + aff.v10 * s + aff.v01 * t;
    rUv.setXY(i, u, v);
  }
  rUv.needsUpdate = true;
  return rounded;
}

const gltfLoader = new GLTFLoader();
const texLoader = new THREE.TextureLoader();

let cachedClothBumpTex: THREE.CanvasTexture | null = null;
function getClothBumpTexture(): THREE.CanvasTexture | null {
  if (cachedClothBumpTex) return cachedClothBumpTex;
  if (typeof document === 'undefined') return null;
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const img = ctx.createImageData(size, size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      // Subtle woven-fabric twill + micro-grain pattern
      const warp = Math.sin((x + (y % 2)) * Math.PI * 0.5) * 14;
      const weft = Math.sin((y + (x % 2)) * Math.PI * 0.5) * 14;
      const grain = (((x * 37 + y * 91) ^ (x * y)) & 15) - 8;
      const v = Math.max(0, Math.min(255, Math.round(128 + warp + weft + grain)));
      const idx = (y * size + x) * 4;
      img.data[idx] = v;
      img.data[idx + 1] = v;
      img.data[idx + 2] = v;
      img.data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 8);
  tex.needsUpdate = true;
  cachedClothBumpTex = tex;
  return tex;
}

const gltfPromiseCache = new Map<string, Promise<GLTF>>();
const texPromiseCache = new Map<string, Promise<THREE.Texture>>();

function loadGltfCached(url: string): Promise<GLTF> {
  let p = gltfPromiseCache.get(url);
  if (!p) {
    p = new Promise<GLTF>((resolve, reject) => {
      gltfLoader.load(url, resolve, undefined, reject);
    });
    gltfPromiseCache.set(url, p);
  }
  return p;
}

function loadTextureCached(url: string): Promise<THREE.Texture> {
  let p = texPromiseCache.get(url);
  if (!p) {
    p = new Promise<THREE.Texture>((resolve, reject) => {
      texLoader.load(
        url,
        (tex) => {
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.needsUpdate = true;
          resolve(tex);
        },
        undefined,
        reject,
      );
    });
    texPromiseCache.set(url, p);
  }
  return p;
}

export interface FaceKeyframe {
  atFrame: number;
  face: FaceId;
}

export interface PoseKeyframe {
  atFrame: number;
  pose: PoseName;
  /** Number of frames to smoothly blend into this pose (default 10) */
  blendFrames?: number;
}

export interface OutfitTrimConfig {
  collar?: boolean;
  belt?: boolean;
  cuffs?: boolean;
  scarf?: boolean;
  accentColor?: string;
}

export interface CharacterDetailsConfig {
  watch?: boolean;
  pocketSquare?: boolean;
  headphones?: boolean;
}

export type CharacterArchetype =
  | 'human'
  | 'angel'
  | 'superhero'
  | 'demon'
  | 'robot'
  | 'shadow_entity'
  | 'beast'
  | 'scp_anomaly'
  | 'cyborg';

export interface RobloxSeedCharacterProps {
  outfit: OutfitId;
  hair?: HairId | null;
  face?: FaceId | null;
  /** Optional timeline of facial expression changes for mid-scene facial acting */
  expressions?: FaceKeyframe[];
  /** Optional timeline of poses with automatic smooth ease-in-out transitions */
  poses?: PoseKeyframe[];
  /** Optional individual hat path under public/, e.g. 'assets/accessories/hats/...' */
  hatPath?: string | null;
  skinColor?: string;
  pose?: PoseName;
  phaseOffset?: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  /** Optional fine-tuning for hair offset in HairMount local space */
  hairOffset?: [number, number, number];
  /** Optional cool 3D black sunglasses mounted directly over FaceMount */
  wearingShades?: boolean;
  /** Optional additive [pitch, yaw, roll] head rotation (radians) to look at speakers or props */
  headRotOffset?: [number, number, number];
  /** Optional forward/backward torso lean in radians */
  bodyLean?: number;
  /** Optional subtle character rim light for visual separation from dark/busy backgrounds */
  rimLight?: boolean;
  /** Optional emissive eye glow color (e.g. '#38bdf8', '#facc15') picked up by Bloom */
  emissiveEyes?: string;
  /** Optional 3D layered outfit trim (collar, belt, cuffs, scarf) parented to torso/arms */
  outfitTrim?: OutfitTrimConfig;
  /** Optional tasteful 3D character details (watch, pocket square, headphones) */
  details?: CharacterDetailsConfig;
  /** Optional character archetype transforming geometry/materials while keeping R6 poses */
  archetype?: CharacterArchetype;
  /** Optional lightweight raised 3D seam/piping lines on torso, sleeves, and trousers (default true) */
  surfaceLines?: boolean;
  /** Optional custom anatomy overrides routed directly to CustomCharacterRig */
  customAnatomy?: Partial<CustomAnatomySpec>;
  /** Optional vertical/overall height multiplier for human characters (default 1.0) */
  heightScale?: number;
}

function resolveActiveFace(
  baseFace: FaceId | null,
  expressions: FaceKeyframe[] | undefined,
  frame: number,
): FaceId | null {
  if (!expressions || expressions.length === 0) return baseFace;
  let active = baseFace;
  for (const kf of expressions) {
    if (frame >= kf.atFrame) {
      active = kf.face;
    }
  }
  return active;
}

function computeFacePlaneSize(tex: THREE.Texture): [number, number] {
  const img = tex.image as {width?: number; height?: number} | undefined;
  const w0 = img?.width ?? 1;
  const h0 = img?.height ?? 1;
  const aspect = w0 > 0 && h0 > 0 ? w0 / h0 : 1;
  const maxW = 0.88;
  const maxH = 0.84;
  let w = maxW;
  let h = w / aspect;
  if (h > maxH) {
    h = maxH;
    w = h * aspect;
  }
  return [w, h];
}

export const RobloxSeedCharacter: React.FC<RobloxSeedCharacterProps> = ({
  outfit,
  hair = null,
  face = null,
  expressions,
  hatPath = null,
  skinColor = '#F2CCA8',
  pose = 'idle',
  poses,
  phaseOffset = 0,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = DEFAULT_CHARACTER_SCALE,
  hairOffset = [0, 0.05, 0],
  wearingShades = false,
  headRotOffset = [0, 0, 0],
  bodyLean = 0,
  rimLight = false,
  emissiveEyes,
  outfitTrim,
  details,
  archetype = 'human',
  surfaceLines = !IS_FAST_RENDER,
  customAnatomy,
  heightScale = 1.0,
}) => {
  const useCustomRig = CUSTOM_RIG_ARCHETYPES.has(archetype) || Boolean(customAnatomy);
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const {gl, scene, camera} = useThree();

  const activeFace = resolveActiveFace(face, expressions, frame);
  const outfitUrl = staticFile(OUTFITS[outfit]);
  const hairUrl = hair ? staticFile(HAIRSTYLES[hair]) : null;
  const hatUrl = hatPath ? staticFile(hatPath) : null;
  const faceUrl = activeFace ? staticFile(FACE_EMOTIONS[activeFace]) : null;

  // Synchronous delayRender on mount so Remotion waits until GLBs + textures are drawn
  const [initHandle] = useState<number | null>(() =>
    useCustomRig
      ? null
      : delayRender(`Init RobloxSeedCharacter(${outfit}, ${hair ?? 'none'}, ${activeFace})`),
  );
  const pendingHandleRef = useRef<number | null>(initHandle);

  const [loaded, setLoaded] = useState<{
    key: string;
    body: THREE.Object3D;
    faceMount: THREE.Object3D | null;
  } | null>(null);

  const [loadedFace, setLoadedFace] = useState<{
    url: string | null;
    tex: THREE.Texture | null;
  }>({url: null, tex: null});

  // Body GLB key excludes faceUrl so mid-scene facial acting swaps textures without reloading the whole rig
  const outfitTrimKey = outfitTrim ? JSON.stringify(outfitTrim) : '';
  const detailsKey = details ? JSON.stringify(details) : '';
  const bodyAssetKey = `${outfitUrl}|${hairUrl ?? ''}|${hatUrl ?? ''}|${skinColor}|${hairOffset.join(',')}|${wearingShades}|${outfitTrimKey}|${detailsKey}|${archetype}|${surfaceLines}`;

  useEffect(() => {
    if (useCustomRig) return;
    let cancelled = false;
    if (pendingHandleRef.current === null) {
      pendingHandleRef.current = delayRender(`Reload RobloxSeedCharacter(${outfit})`);
    }
    const handle = pendingHandleRef.current;

    Promise.all([
      loadGltfCached(outfitUrl),
      hairUrl ? loadGltfCached(hairUrl) : Promise.resolve(null),
      hatUrl ? loadGltfCached(hatUrl) : Promise.resolve(null),
    ])
      .then(([bodyGltf, hairGltf, hatGltf]) => {
        if (cancelled) return;

        const body = bodyGltf.scene.clone(true);
        const clothBump = getClothBumpTexture();
        body.traverse((obj) => {
          if (obj instanceof THREE.Mesh) {
            obj.castShadow = true;
            obj.receiveShadow = true;
            if (BEVEL_MESH_NAMES.has(obj.name) && obj.geometry instanceof THREE.BufferGeometry) {
              obj.geometry = bevelizeBoxGeometryWithUVs(obj.geometry, 0.20, FAST_ROUNDED_SEGMENTS);
            } else if (obj.name === 'Head' && obj.geometry instanceof THREE.BufferGeometry) {
              const posAttr = obj.geometry.getAttribute('position');
              if (posAttr && posAttr.count <= 36) {
                obj.geometry = bevelizeBoxGeometryWithUVs(obj.geometry, 0.16, Math.min(5, FAST_ROUNDED_SEGMENTS));
              } else {
                obj.geometry = obj.geometry.clone();
                obj.geometry.computeVertexNormals();
              }
            }
            if (obj.material instanceof THREE.MeshStandardMaterial) {
              const mat = obj.material.clone();
              if (archetype === 'angel') {
                if (obj.name === 'Head') {
                  mat.color = new THREE.Color(skinColor);
                  mat.roughness = 0.52;
                  mat.metalness = 0.0;
                  mat.envMapIntensity = 0.35;
                } else {
                  mat.map = null;
                  mat.color = new THREE.Color('#f8fafc');
                  mat.roughness = 0.72;
                  mat.metalness = 0.08;
                  mat.envMapIntensity = 0.38;
                  if (clothBump) {
                    mat.bumpMap = clothBump;
                    mat.bumpScale = 0.015;
                  }
                }
              } else if (archetype === 'superhero') {
                if (obj.name === 'Head') {
                  mat.color = new THREE.Color(skinColor);
                  mat.roughness = 0.54;
                  mat.metalness = 0.0;
                  mat.envMapIntensity = 0.32;
                } else {
                  mat.map = null;
                  mat.color = new THREE.Color(obj.name === 'Torso' ? '#1d4ed8' : '#0f172a');
                  mat.roughness = 0.62;
                  mat.metalness = 0.14;
                  mat.envMapIntensity = 0.42;
                  if (clothBump) {
                    mat.bumpMap = clothBump;
                    mat.bumpScale = 0.012;
                  }
                }
              } else if (obj.name === 'Head') {
                mat.color = new THREE.Color(skinColor);
                mat.roughness = 0.54;
                mat.metalness = 0.0;
                mat.envMapIntensity = 0.32;
              } else {
                mat.roughness = 0.84;
                mat.metalness = 0.0;
                mat.envMapIntensity = 0.25;
                if (clothBump) {
                  mat.bumpMap = clothBump;
                  mat.bumpScale = 0.015;
                }
              }
              mat.needsUpdate = true;
              obj.material = mat;
            }
          }
        });

        const hairObj = hairGltf ? hairGltf.scene.clone(true) : null;
        if (hairObj) {
          hairObj.traverse((obj) => {
            if (obj instanceof THREE.Mesh) {
              obj.castShadow = true;
              obj.receiveShadow = true;
            }
          });
        }

        const hatObj = hatGltf ? hatGltf.scene.clone(true) : null;
        if (hatObj) {
          hatObj.traverse((obj) => {
            if (obj instanceof THREE.Mesh) {
              obj.castShadow = true;
              obj.receiveShadow = true;
            }
          });
        }

        const faceMount = body.getObjectByName('FaceMount') ?? null;

        if (faceMount && wearingShades) {
          const shadesGroup = new THREE.Group();
          shadesGroup.name = 'AttachedShades';
          shadesGroup.position.set(0, 0.14, 0.08);
          const lensMat = new THREE.MeshStandardMaterial({
            color: '#090d16',
            metalness: 0.72,
            roughness: 0.16,
          });
          const leftLens = new THREE.Mesh(new RoundedBoxGeometry(0.36, 0.22, 0.07, 2, 0.03), lensMat);
          leftLens.position.set(-0.24, 0, 0);
          const rightLens = new THREE.Mesh(new RoundedBoxGeometry(0.36, 0.22, 0.07, 2, 0.03), lensMat);
          rightLens.position.set(0.24, 0, 0);
          const bridge = new THREE.Mesh(new RoundedBoxGeometry(0.22, 0.06, 0.06, 2, 0.015), lensMat);
          bridge.position.set(0, 0.04, 0);
          shadesGroup.add(leftLens, rightLens, bridge);
          faceMount.add(shadesGroup);
        }

        const hairMount = body.getObjectByName('HairMount');
        if (hairMount) {
          if (hairObj) {
            hairObj.position.set(hairOffset[0], hairOffset[1], hairOffset[2]);
            hairMount.add(hairObj);
          }
          if (hatObj) {
            hatObj.position.set(0, 0.06, 0);
            hairMount.add(hatObj);
          }
        }

        if (outfitTrim) {
          const trimFabricMat = new THREE.MeshStandardMaterial({
            color: outfitTrim.accentColor ?? '#1e293b',
            roughness: 0.52,
            metalness: 0.05,
          });
          const trimLeatherMat = new THREE.MeshStandardMaterial({
            color: '#18181b',
            roughness: 0.38,
            metalness: 0.12,
          });
          const trimMetalMat = new THREE.MeshStandardMaterial({
            color: '#d4af37',
            roughness: 0.22,
            metalness: 0.85,
          });

          const addTrimMesh = (
            parent: THREE.Object3D,
            geo: THREE.BufferGeometry,
            mat: THREE.Material,
            pos: [number, number, number],
            rot: [number, number, number] = [0, 0, 0],
          ) => {
            const m = new THREE.Mesh(geo, mat);
            m.position.set(pos[0], pos[1], pos[2]);
            m.rotation.set(rot[0], rot[1], rot[2]);
            m.castShadow = true;
            m.receiveShadow = true;
            parent.add(m);
          };

          const torsoMesh = body.getObjectByName('Torso');
          if (torsoMesh instanceof THREE.Mesh) {
            torsoMesh.geometry.computeBoundingBox();
            const tb = torsoMesh.geometry.boundingBox;
            if (tb) {
              const tSize = new THREE.Vector3();
              const tCenter = new THREE.Vector3();
              tb.getSize(tSize);
              tb.getCenter(tCenter);

              if (outfitTrim.collar) {
                const collarRim = new RoundedBoxGeometry(
                  tSize.x * 0.56,
                  0.14,
                  tSize.z + 0.08,
                  2,
                  0.035,
                );
                addTrimMesh(torsoMesh, collarRim, trimFabricMat, [
                  tCenter.x,
                  tCenter.y + tSize.y * 0.47,
                  tCenter.z,
                ]);
                const lapelGeo = new RoundedBoxGeometry(0.18, 0.34, 0.06, 2, 0.02);
                addTrimMesh(
                  torsoMesh,
                  lapelGeo,
                  trimFabricMat,
                  [tCenter.x - 0.18, tCenter.y + tSize.y * 0.34, tCenter.z + tSize.z * 0.5 + 0.02],
                  [0, 0, 0.28],
                );
                addTrimMesh(
                  torsoMesh,
                  lapelGeo,
                  trimFabricMat,
                  [tCenter.x + 0.18, tCenter.y + tSize.y * 0.34, tCenter.z + tSize.z * 0.5 + 0.02],
                  [0, 0, -0.28],
                );
              }

              if (outfitTrim.belt) {
                const beltGeo = new RoundedBoxGeometry(
                  tSize.x + 0.08,
                  0.18,
                  tSize.z + 0.08,
                  2,
                  0.04,
                );
                addTrimMesh(torsoMesh, beltGeo, trimLeatherMat, [
                  tCenter.x,
                  tCenter.y - tSize.y * 0.39,
                  tCenter.z,
                ]);
                const buckleGeo = new RoundedBoxGeometry(0.28, 0.22, 0.08, 2, 0.025);
                addTrimMesh(torsoMesh, buckleGeo, trimMetalMat, [
                  tCenter.x,
                  tCenter.y - tSize.y * 0.39,
                  tCenter.z + tSize.z * 0.5 + 0.04,
                ]);
              }

              if (outfitTrim.scarf) {
                const scarfWrapGeo = new RoundedBoxGeometry(
                  tSize.x * 0.72,
                  0.26,
                  tSize.z + 0.16,
                  3,
                  0.085,
                );
                addTrimMesh(torsoMesh, scarfWrapGeo, trimFabricMat, [
                  tCenter.x,
                  tCenter.y + tSize.y * 0.49,
                  tCenter.z,
                ]);
                const scarfTailGeo = new RoundedBoxGeometry(0.3, 0.62, 0.1, 2, 0.035);
                addTrimMesh(
                  torsoMesh,
                  scarfTailGeo,
                  trimFabricMat,
                  [tCenter.x + 0.18, tCenter.y + tSize.y * 0.2, tCenter.z + tSize.z * 0.5 + 0.06],
                  [0.06, 0, -0.08],
                );
              }
            }
          }

          if (outfitTrim.cuffs) {
            for (const armName of ['Left Arm', 'LeftArm', 'Right Arm', 'RightArm']) {
              const armMesh = body.getObjectByName(armName);
              if (armMesh instanceof THREE.Mesh) {
                armMesh.geometry.computeBoundingBox();
                const ab = armMesh.geometry.boundingBox;
                if (ab) {
                  const aSize = new THREE.Vector3();
                  const aCenter = new THREE.Vector3();
                  ab.getSize(aSize);
                  ab.getCenter(aCenter);
                  const cuffGeo = new RoundedBoxGeometry(
                    aSize.x + 0.07,
                    0.15,
                    aSize.z + 0.07,
                    2,
                    0.035,
                  );
                  addTrimMesh(armMesh, cuffGeo, trimFabricMat, [
                    aCenter.x,
                    aCenter.y - aSize.y * 0.24,
                    aCenter.z,
                  ]);
                }
              }
            }
          }
        }

        const addDetailMesh = (
          parent: THREE.Object3D,
          geo: THREE.BufferGeometry,
          mat: THREE.Material,
          pos: [number, number, number],
          rot: [number, number, number] = [0, 0, 0],
        ) => {
          const m = new THREE.Mesh(geo, mat);
          m.position.set(pos[0], pos[1], pos[2]);
          m.rotation.set(rot[0], rot[1], rot[2]);
          m.castShadow = true;
          m.receiveShadow = true;
          parent.add(m);
        };

        if (details) {
          const metalDetailMat = new THREE.MeshStandardMaterial({
            color: '#cbd5e1',
            metalness: 0.85,
            roughness: 0.22,
          });
          const darkStrapMat = new THREE.MeshStandardMaterial({
            color: '#18181b',
            roughness: 0.48,
            metalness: 0.08,
          });
          const clothAccentMat = new THREE.MeshStandardMaterial({
            color: '#f8fafc',
            roughness: 0.82,
            metalness: 0.0,
          });

          if (details.watch) {
            const leftArm = body.getObjectByName('Left Arm') ?? body.getObjectByName('LeftArm');
            if (leftArm instanceof THREE.Mesh) {
              leftArm.geometry.computeBoundingBox();
              const ab = leftArm.geometry.boundingBox;
              if (ab) {
                const aSize = new THREE.Vector3();
                const aCenter = new THREE.Vector3();
                ab.getSize(aSize);
                ab.getCenter(aCenter);
                addDetailMesh(
                  leftArm,
                  new RoundedBoxGeometry(aSize.x + 0.06, 0.08, aSize.z + 0.06, 3, 0.02),
                  darkStrapMat,
                  [aCenter.x, aCenter.y - aSize.y * 0.3, aCenter.z],
                );
                addDetailMesh(
                  leftArm,
                  new RoundedBoxGeometry(0.14, 0.11, 0.06, 2, 0.015),
                  metalDetailMat,
                  [aCenter.x + aSize.x * 0.5 + 0.02, aCenter.y - aSize.y * 0.3, aCenter.z],
                  [0, Math.PI * 0.5, 0],
                );
              }
            }
          }

          if (details.pocketSquare) {
            const torsoMesh = body.getObjectByName('Torso');
            if (torsoMesh instanceof THREE.Mesh) {
              torsoMesh.geometry.computeBoundingBox();
              const tb = torsoMesh.geometry.boundingBox;
              if (tb) {
                const tSize = new THREE.Vector3();
                const tCenter = new THREE.Vector3();
                tb.getSize(tSize);
                tb.getCenter(tCenter);
                addDetailMesh(
                  torsoMesh,
                  new RoundedBoxGeometry(0.22, 0.1, 0.04, 2, 0.012),
                  clothAccentMat,
                  [tCenter.x + tSize.x * 0.24, tCenter.y + tSize.y * 0.18, tCenter.z + tSize.z * 0.5 + 0.015],
                  [0, 0, -0.08],
                );
              }
            }
          }

          if (details.headphones) {
            const headMesh = body.getObjectByName('Head');
            if (headMesh) {
              addDetailMesh(
                headMesh,
                new THREE.TorusGeometry(0.62, 0.055, 10, 24, Math.PI),
                darkStrapMat,
                [0, 0.08, 0],
              );
              for (const side of [-1, 1]) {
                addDetailMesh(
                  headMesh,
                  new RoundedBoxGeometry(0.14, 0.34, 0.3, 3, 0.05),
                  darkStrapMat,
                  [side * 0.62, 0.05, 0],
                );
                addDetailMesh(
                  headMesh,
                  new RoundedBoxGeometry(0.06, 0.26, 0.22, 2, 0.03),
                  metalDetailMat,
                  [side * 0.68, 0.05, 0],
                );
              }
            }
          }
        }

        if (archetype !== 'human') {
          const headMesh = body.getObjectByName('Head');
          const torsoMesh = body.getObjectByName('Torso');
          const leftArm = body.getObjectByName('Left Arm') ?? body.getObjectByName('LeftArm');
          const rightArm = body.getObjectByName('Right Arm') ?? body.getObjectByName('RightArm');

          if (archetype === 'angel') {
            const wingFeatherMat = new THREE.MeshStandardMaterial({
              color: '#f8fafc',
              roughness: 0.68,
              metalness: 0.06,
              emissive: '#fef9c3',
              emissiveIntensity: 0.08,
            });
            const goldTrimMat = new THREE.MeshStandardMaterial({
              color: '#f59e0b',
              roughness: 0.28,
              metalness: 0.82,
            });
            const haloMat = new THREE.MeshStandardMaterial({
              color: '#fde047',
              emissive: '#fbbf24',
              emissiveIntensity: 2.4,
              toneMapped: false,
            });
            if (headMesh) {
              addDetailMesh(
                headMesh,
                new THREE.TorusGeometry(0.48, 0.055, 12, 32),
                haloMat,
                [0, 0.96, -0.02],
                [Math.PI * 0.5 - 0.1, 0, 0],
              );
            }
            if (torsoMesh) {
              addDetailMesh(
                torsoMesh,
                new RoundedBoxGeometry(0.42, 0.42, 0.08, 3, 0.03),
                goldTrimMat,
                [0, 0.2, 0.52],
                [0, 0, Math.PI * 0.25],
              );
              addDetailMesh(
                torsoMesh,
                new RoundedBoxGeometry(2.04, 0.18, 1.06, 3, 0.04),
                goldTrimMat,
                [0, -0.78, 0],
              );
              for (const side of [-1, 1]) {
                addDetailMesh(
                  torsoMesh,
                  new RoundedBoxGeometry(0.28, 0.32, 0.16, 3, 0.05),
                  goldTrimMat,
                  [side * 0.34, 0.48, -0.58],
                  [0.08, -side * 0.25, -side * 0.15],
                );
                const wingBlades: Array<{
                  w: number;
                  h: number;
                  pos: [number, number, number];
                  rot: [number, number, number];
                }> = [
                  {
                    w: 0.28,
                    h: 1.45,
                    pos: [side * 1.15, 0.88, -0.82],
                    rot: [0.18, -side * 0.34, -side * 0.62],
                  },
                  {
                    w: 0.26,
                    h: 1.25,
                    pos: [side * 1.02, 0.52, -0.78],
                    rot: [0.16, -side * 0.32, -side * 0.48],
                  },
                  {
                    w: 0.24,
                    h: 1.02,
                    pos: [side * 0.84, 0.2, -0.74],
                    rot: [0.14, -side * 0.28, -side * 0.34],
                  },
                  {
                    w: 0.22,
                    h: 0.78,
                    pos: [side * 0.62, -0.04, -0.7],
                    rot: [0.12, -side * 0.24, -side * 0.2],
                  },
                ];
                for (const blade of wingBlades) {
                  addDetailMesh(
                    torsoMesh,
                    new RoundedBoxGeometry(blade.w, blade.h, 0.08, 3, 0.035),
                    wingFeatherMat,
                    blade.pos,
                    blade.rot,
                  );
                }
              }
            }
            for (const arm of [leftArm, rightArm]) {
              if (arm) {
                addDetailMesh(
                  arm,
                  new RoundedBoxGeometry(1.06, 0.22, 1.06, 3, 0.05),
                  goldTrimMat,
                  [0, -0.68, 0],
                );
              }
            }
          } else if (archetype === 'superhero') {
            const capeMat = new THREE.MeshStandardMaterial({
              color: '#dc2626',
              roughness: 0.72,
              metalness: 0.06,
            });
            const heroGoldMat = new THREE.MeshStandardMaterial({
              color: '#facc15',
              roughness: 0.26,
              metalness: 0.82,
            });
            const heroAccentMat = new THREE.MeshStandardMaterial({
              color: '#0f172a',
              roughness: 0.45,
              metalness: 0.35,
            });
            const crestGlowMat = new THREE.MeshStandardMaterial({
              color: '#38bdf8',
              emissive: '#38bdf8',
              emissiveIntensity: 2.2,
              toneMapped: false,
            });
            if (torsoMesh) {
              addDetailMesh(
                torsoMesh,
                new RoundedBoxGeometry(0.56, 0.56, 0.08, 3, 0.03),
                heroGoldMat,
                [0, 0.24, 0.52],
                [0, 0, Math.PI * 0.25],
              );
              addDetailMesh(
                torsoMesh,
                new RoundedBoxGeometry(0.32, 0.32, 0.1, 3, 0.025),
                crestGlowMat,
                [0, 0.24, 0.53],
                [0, 0, Math.PI * 0.25],
              );
              addDetailMesh(
                torsoMesh,
                new RoundedBoxGeometry(2.06, 0.2, 1.08, 3, 0.04),
                heroGoldMat,
                [0, -0.78, 0],
              );
              addDetailMesh(
                torsoMesh,
                new RoundedBoxGeometry(1.42, 0.18, 0.14, 3, 0.04),
                heroGoldMat,
                [0, 0.82, -0.54],
              );
              addDetailMesh(
                torsoMesh,
                new RoundedBoxGeometry(1.68, 2.55, 0.08, 4, 0.035),
                capeMat,
                [0, -0.36, -0.82],
                [0.22, 0, 0],
              );
              addDetailMesh(
                torsoMesh,
                new RoundedBoxGeometry(1.86, 0.45, 0.08, 3, 0.035),
                capeMat,
                [0, -1.48, -1.08],
                [0.32, 0, 0],
              );
            }
            for (const [arm, side] of [
              [leftArm, 1],
              [rightArm, -1],
            ] as const) {
              if (arm) {
                addDetailMesh(
                  arm,
                  new RoundedBoxGeometry(1.18, 0.38, 1.18, 3, 0.09),
                  heroGoldMat,
                  [0, 0.72, 0],
                  [0, 0, side * 0.16],
                );
                addDetailMesh(
                  arm,
                  new RoundedBoxGeometry(1.1, 0.64, 1.1, 3, 0.06),
                  heroAccentMat,
                  [0, -0.36, 0],
                );
                addDetailMesh(
                  arm,
                  new RoundedBoxGeometry(1.14, 0.14, 1.14, 3, 0.04),
                  heroGoldMat,
                  [0, -0.08, 0],
                );
              }
            }
          } else if (archetype === 'demon') {
            const hornMat = new THREE.MeshStandardMaterial({
              color: '#1f1215',
              roughness: 0.35,
              metalness: 0.25,
            });
            const pauldronMat = new THREE.MeshStandardMaterial({
              color: '#450a0a',
              roughness: 0.5,
              metalness: 0.3,
            });
            const runeMat = new THREE.MeshStandardMaterial({
              color: '#ef4444',
              emissive: '#ef4444',
              emissiveIntensity: 2.4,
              toneMapped: false,
            });
            if (headMesh) {
              for (const side of [-1, 1]) {
                addDetailMesh(
                  headMesh,
                  new THREE.ConeGeometry(0.11, 0.42, 10),
                  hornMat,
                  [side * 0.36, 0.68, 0.05],
                  [-0.2, 0, -side * 0.35],
                );
                addDetailMesh(
                  headMesh,
                  new THREE.ConeGeometry(0.07, 0.34, 10),
                  hornMat,
                  [side * 0.5, 0.94, -0.02],
                  [-0.45, 0, -side * 0.15],
                );
              }
            }
            if (torsoMesh) {
              addDetailMesh(
                torsoMesh,
                new RoundedBoxGeometry(0.32, 0.32, 0.08, 2, 0.02),
                runeMat,
                [0, 0.15, 0.52],
                [0, 0, Math.PI * 0.25],
              );
            }
            for (const [arm, side] of [
              [leftArm, 1],
              [rightArm, -1],
            ] as const) {
              if (arm) {
                addDetailMesh(
                  arm,
                  new RoundedBoxGeometry(1.16, 0.36, 1.16, 3, 0.08),
                  pauldronMat,
                  [0, 0.72, 0],
                  [0, 0, side * 0.18],
                );
              }
            }
          } else if (archetype === 'robot') {
            const chromeMat = new THREE.MeshStandardMaterial({
              color: '#94a3b8',
              metalness: 0.85,
              roughness: 0.22,
            });
            const coreMat = new THREE.MeshStandardMaterial({
              color: '#22d3ee',
              emissive: '#22d3ee',
              emissiveIntensity: 2.5,
              toneMapped: false,
            });
            if (headMesh) {
              addDetailMesh(
                headMesh,
                new THREE.CylinderGeometry(0.035, 0.045, 0.46, 10),
                chromeMat,
                [0.28, 0.78, -0.08],
              );
              addDetailMesh(headMesh, new THREE.SphereGeometry(0.075, 12, 12), coreMat, [0.28, 1.03, -0.08]);
            }
            if (torsoMesh) {
              addDetailMesh(
                torsoMesh,
                new THREE.CylinderGeometry(0.28, 0.28, 0.08, 16),
                chromeMat,
                [0, 0.22, 0.52],
                [Math.PI * 0.5, 0, 0],
              );
              addDetailMesh(
                torsoMesh,
                new THREE.CylinderGeometry(0.18, 0.18, 0.1, 16),
                coreMat,
                [0, 0.22, 0.53],
                [Math.PI * 0.5, 0, 0],
              );
            }
            for (const arm of [leftArm, rightArm]) {
              if (arm) {
                addDetailMesh(
                  arm,
                  new RoundedBoxGeometry(1.08, 0.68, 1.08, 3, 0.06),
                  chromeMat,
                  [0, -0.35, 0],
                );
              }
            }
          } else if (archetype === 'shadow_entity') {
            const shardMat = new THREE.MeshStandardMaterial({
              color: '#18181b',
              roughness: 0.3,
              metalness: 0.4,
            });
            const voidGlowMat = new THREE.MeshStandardMaterial({
              color: '#a855f7',
              emissive: '#a855f7',
              emissiveIntensity: 2.4,
              toneMapped: false,
            });
            if (torsoMesh) {
              for (const yOff of [0.35, 0.08, -0.18]) {
                addDetailMesh(
                  torsoMesh,
                  new RoundedBoxGeometry(0.92, 0.08, 0.06, 2, 0.02),
                  voidGlowMat,
                  [0, yOff, 0.52],
                );
              }
              addDetailMesh(
                torsoMesh,
                new RoundedBoxGeometry(0.1, 0.72, 0.07, 2, 0.02),
                voidGlowMat,
                [0, 0.08, 0.52],
              );
            }
            for (const [arm, side] of [
              [leftArm, 1],
              [rightArm, -1],
            ] as const) {
              if (arm) {
                addDetailMesh(
                  arm,
                  new THREE.OctahedronGeometry(0.24, 0),
                  shardMat,
                  [side * 0.15, 1.15, 0],
                  [0.2, 0.4, side * 0.3],
                );
              }
            }
          } else if (archetype === 'beast') {
            const furDarkMat = new THREE.MeshStandardMaterial({
              color: '#291d14',
              roughness: 0.92,
              metalness: 0.0,
            });
            if (headMesh) {
              for (const side of [-1, 1]) {
                addDetailMesh(
                  headMesh,
                  new THREE.ConeGeometry(0.16, 0.36, 8),
                  furDarkMat,
                  [side * 0.42, 0.64, 0.04],
                  [0.15, 0, -side * 0.38],
                );
              }
              addDetailMesh(
                headMesh,
                new RoundedBoxGeometry(0.56, 0.32, 0.36, 3, 0.09),
                furDarkMat,
                [0, -0.14, 0.62],
              );
            }
            for (const arm of [leftArm, rightArm]) {
              if (arm) {
                addDetailMesh(
                  arm,
                  new RoundedBoxGeometry(1.16, 0.74, 1.16, 4, 0.12),
                  furDarkMat,
                  [0, -0.28, 0],
                );
              }
            }
          }
        }

        // Rounded 3D hand end-caps and shoe/foot caps so wrists, hands, ankles, and feet have zero sharp corners
        const handCapMat = new THREE.MeshStandardMaterial({
          color: skinColor,
          roughness: 0.54,
          metalness: 0.0,
          envMapIntensity: 0.32,
        });
        const shoeCapMat = new THREE.MeshStandardMaterial({
          color: '#18181b',
          roughness: 0.58,
          metalness: 0.08,
          envMapIntensity: 0.28,
        });
        const seamMat = new THREE.MeshStandardMaterial({
          color: '#1e293b',
          roughness: 0.78,
          metalness: 0.02,
          envMapIntensity: 0.22,
        });

        for (const [armName, side] of [
          ['Left Arm', -1],
          ['LeftArm', -1],
          ['Right Arm', 1],
          ['RightArm', 1],
        ] as const) {
          const armMesh = body.getObjectByName(armName);
          if (armMesh instanceof THREE.Mesh) {
            armMesh.geometry.computeBoundingBox();
            const ab = armMesh.geometry.boundingBox;
            if (ab) {
              const aSize = new THREE.Vector3();
              const aCenter = new THREE.Vector3();
              ab.getSize(aSize);
              ab.getCenter(aCenter);
              const handW = aSize.x * 0.94;
              const handH = aSize.x * 0.72;
              const handD = aSize.z * 0.92;
              const handR = Math.min(handW, handH, handD) * 0.46;
              addDetailMesh(
                armMesh,
                new RoundedBoxGeometry(handW, handH, handD, 6, handR),
                handCapMat,
                [aCenter.x, aCenter.y - aSize.y * 0.5 - 0.04, aCenter.z],
              );
              if (surfaceLines) {
                addDetailMesh(
                  armMesh,
                  new RoundedBoxGeometry(0.03, aSize.y * 0.66, 0.03, 1, 0.008),
                  seamMat,
                  [aCenter.x + side * (aSize.x * 0.5 + 0.012), aCenter.y + aSize.y * 0.06, aCenter.z],
                );
              }
            }
          }
        }

        for (const [legName, side] of [
          ['Left Leg', -1],
          ['LeftLeg', -1],
          ['Right Leg', 1],
          ['RightLeg', 1],
        ] as const) {
          const legMesh = body.getObjectByName(legName);
          if (legMesh instanceof THREE.Mesh) {
            legMesh.geometry.computeBoundingBox();
            const lb = legMesh.geometry.boundingBox;
            if (lb) {
              const lSize = new THREE.Vector3();
              const lCenter = new THREE.Vector3();
              lb.getSize(lSize);
              lb.getCenter(lCenter);
              addDetailMesh(
                legMesh,
                new RoundedBoxGeometry(lSize.x * 1.02, 0.24, lSize.z * 1.14, 4, 0.08),
                shoeCapMat,
                [lCenter.x, lCenter.y - lSize.y * 0.5 + 0.09, lCenter.z + 0.05],
              );
              if (surfaceLines) {
                addDetailMesh(
                  legMesh,
                  new RoundedBoxGeometry(0.03, lSize.y * 0.7, 0.03, 1, 0.008),
                  seamMat,
                  [lCenter.x + side * (lSize.x * 0.5 + 0.012), lCenter.y + lSize.y * 0.04, lCenter.z],
                );
              }
            }
          }
        }

        if (surfaceLines) {
          const torsoMesh = body.getObjectByName('Torso');
          if (torsoMesh instanceof THREE.Mesh) {
            torsoMesh.geometry.computeBoundingBox();
            const tb = torsoMesh.geometry.boundingBox;
            if (tb) {
              const tSize = new THREE.Vector3();
              const tCenter = new THREE.Vector3();
              tb.getSize(tSize);
              tb.getCenter(tCenter);
              // Front center placket seam + left/right side seams
              addDetailMesh(
                torsoMesh,
                new RoundedBoxGeometry(0.032, tSize.y * 0.84, 0.028, 1, 0.008),
                seamMat,
                [tCenter.x, tCenter.y, tCenter.z + tSize.z * 0.5 + 0.012],
              );
              for (const side of [-1, 1]) {
                addDetailMesh(
                  torsoMesh,
                  new RoundedBoxGeometry(0.028, tSize.y * 0.82, 0.03, 1, 0.008),
                  seamMat,
                  [tCenter.x + side * (tSize.x * 0.5 + 0.01), tCenter.y, tCenter.z],
                );
              }
            }
          }
        }

        setLoaded({key: bodyAssetKey, body, faceMount});
      })
      .catch((err) => {
        console.error('Failed loading character assets:', err);
        if (handle !== null) {
          cancelRender(err instanceof Error ? err : new Error(String(err)));
        }
      });

    return () => {
      cancelled = true;
    };
  }, [bodyAssetKey]);

  // Load face texture independently for instant, distortion-free facial acting
  useEffect(() => {
    if (useCustomRig) return;
    let cancelled = false;
    if (!faceUrl) {
      setLoadedFace({url: null, tex: null});
      return;
    }
    if (pendingHandleRef.current === null) {
      pendingHandleRef.current = delayRender(`Load face(${activeFace})`);
    }
    const handle = pendingHandleRef.current;

    loadTextureCached(faceUrl)
      .then((tex) => {
        if (!cancelled) {
          setLoadedFace({url: faceUrl, tex});
        }
      })
      .catch((err) => {
        console.error('Failed loading face texture:', err);
        if (handle !== null) {
          cancelRender(err instanceof Error ? err : new Error(String(err)));
        }
      });

    return () => {
      cancelled = true;
    };
  }, [faceUrl]);

  // Attach or update the aspect-correct face plane whenever body or face texture changes
  useLayoutEffect(() => {
    if (!loaded || !loaded.faceMount) return;
    const faceMount = loaded.faceMount;
    const existing = faceMount.getObjectByName('AttachedFace');
    if (existing) {
      faceMount.remove(existing);
      if (existing instanceof THREE.Mesh) {
        existing.geometry.dispose();
        if (existing.material instanceof THREE.Material) {
          existing.material.dispose();
        }
      }
    }
    const existingGlow = faceMount.getObjectByName('AttachedEmissiveEyes');
    if (existingGlow) {
      faceMount.remove(existingGlow);
      existingGlow.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          child.geometry.dispose();
          if (child.material instanceof THREE.Material) {
            child.material.dispose();
          }
        }
      });
    }
    if (archetype !== 'robot' && loadedFace.url === faceUrl && loadedFace.tex) {
      const [w, h] = computeFacePlaneSize(loadedFace.tex);
      const faceGeo = new THREE.PlaneGeometry(w, h);
      const faceMat = new THREE.MeshStandardMaterial({
        map: loadedFace.tex,
        transparent: true,
        alphaTest: 0.05,
        roughness: 0.45,
        metalness: 0.0,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -1,
      });
      const faceMesh = new THREE.Mesh(faceGeo, faceMat);
      faceMesh.name = 'AttachedFace';
      faceMesh.receiveShadow = true;
      faceMesh.position.set(0, 0, 0.015);
      faceMount.add(faceMesh);
    }
    const effectiveGlowColor =
      emissiveEyes ??
      (archetype === 'robot'
        ? '#22d3ee'
        : archetype === 'demon'
          ? '#ef4444'
          : archetype === 'shadow_entity'
            ? '#a855f7'
            : archetype === 'beast'
              ? '#f59e0b'
              : archetype === 'angel'
                ? '#fde047'
                : archetype === 'superhero'
                  ? '#38bdf8'
                  : undefined);
    if (effectiveGlowColor) {
      const glowGroup = new THREE.Group();
      glowGroup.name = 'AttachedEmissiveEyes';
      const glowColor = new THREE.Color(effectiveGlowColor);
      const glowMat = new THREE.MeshStandardMaterial({
        color: glowColor,
        emissive: glowColor,
        emissiveIntensity: 2.4,
        toneMapped: false,
        transparent: true,
        opacity: 0.92,
      });
      if (archetype === 'robot') {
        const visorGeo = new RoundedBoxGeometry(0.76, 0.18, 0.06, 3, 0.025);
        const visor = new THREE.Mesh(visorGeo, glowMat);
        visor.position.set(0, 0.08, 0.03);
        glowGroup.add(visor);
      } else {
        const eyeGeo = new RoundedBoxGeometry(
          archetype === 'shadow_entity' ? 0.18 : 0.14,
          archetype === 'shadow_entity' ? 0.045 : 0.075,
          0.02,
          2,
          0.015,
        );
        const leftEye = new THREE.Mesh(eyeGeo, glowMat);
        leftEye.position.set(-0.19, 0.08, 0.024);
        const rightEye = new THREE.Mesh(eyeGeo, glowMat);
        rightEye.position.set(0.19, 0.08, 0.024);
        glowGroup.add(leftEye, rightEye);
      }
      faceMount.add(glowGroup);
    }
  }, [loaded, loadedFace, faceUrl, emissiveEyes, archetype]);

  const joints = useMemo(() => {
    if (!loaded) return null;
    const b = loaded.body;
    return {
      torso: b.getObjectByName('Torso'),
      neck: b.getObjectByName('NeckPivot'),
      lShoulder: b.getObjectByName('LeftShoulder'),
      rShoulder: b.getObjectByName('RightShoulder'),
      lHip: b.getObjectByName('LeftHip'),
      rHip: b.getObjectByName('RightHip'),
    };
  }, [loaded]);

  // Apply deterministic pose synchronously (with smooth keyframe blending if `poses` is provided)
  useLayoutEffect(() => {
    if (!joints) return;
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
    if (joints.torso) {
      joints.torso.position.set(
        p.torsoPosOffset[0],
        3.0 + p.torsoPosOffset[1],
        p.torsoPosOffset[2],
      );
      joints.torso.rotation.set(p.torsoRot[0] + bodyLean, p.torsoRot[1], p.torsoRot[2]);
    }
    if (joints.neck) {
      joints.neck.rotation.set(
        p.neckRot[0] + headRotOffset[0],
        p.neckRot[1] + headRotOffset[1],
        p.neckRot[2] + headRotOffset[2],
      );
    }
    if (joints.lShoulder) {
      joints.lShoulder.rotation.set(p.leftShoulderRot[0], p.leftShoulderRot[1], p.leftShoulderRot[2]);
    }
    if (joints.rShoulder) {
      joints.rShoulder.rotation.set(p.rightShoulderRot[0], p.rightShoulderRot[1], p.rightShoulderRot[2]);
    }
    if (joints.lHip) {
      joints.lHip.rotation.set(p.leftHipRot[0], p.leftHipRot[1], p.leftHipRot[2]);
    }
    if (joints.rHip) {
      joints.rHip.rotation.set(p.rightHipRot[0], p.rightHipRot[1], p.rightHipRot[2]);
    }

    const renderFn = scene.userData.__renderPostProcessing as (() => void) | undefined;
    if (renderFn) {
      renderFn();
    } else {
      gl.render(scene, camera);
    }

    const faceReady = !faceUrl || loadedFace.url === faceUrl;
    if (loaded && loaded.key === bodyAssetKey && faceReady && pendingHandleRef.current !== null) {
      const h = pendingHandleRef.current;
      pendingHandleRef.current = null;
      continueRender(h);
    }
  }, [
    joints,
    loaded,
    bodyAssetKey,
    loadedFace,
    faceUrl,
    pose,
    frame,
    fps,
    poses,
    phaseOffset,
    bodyLean,
    headRotOffset[0],
    headRotOffset[1],
    headRotOffset[2],
    gl,
    scene,
    camera,
  ]);

  if (useCustomRig) {
    const customArchetype: CustomArchetype =
      archetype !== 'human' ? (archetype as CustomArchetype) : 'demon';
    const mergedAnatomy: Partial<CustomAnatomySpec> = {
      surfaceLines,
      ...customAnatomy,
    };
    return (
      <CustomCharacterRig
        archetype={customArchetype}
        customAnatomy={mergedAnatomy}
        pose={pose}
        poses={poses}
        phaseOffset={phaseOffset}
        position={position}
        rotation={rotation}
        scale={scale}
        headRotOffset={headRotOffset}
        bodyLean={bodyLean}
        emissiveEyes={emissiveEyes}
        rimLight={rimLight}
      />
    );
  }

  if (!loaded) {
    return null;
  }

  return (
    <group position={position} rotation={rotation} scale={scale * heightScale}>
      <primitive object={loaded.body} />
      {rimLight && (
        <pointLight position={[0, 4.6, -2.2]} color="#dbeafe" intensity={6.5} distance={6.5} />
      )}
    </group>
  );
};

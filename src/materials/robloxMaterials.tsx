import React, {useMemo} from 'react';
import * as THREE from 'three';
import {IS_FAST_RENDER} from '../config/renderMode';

export type SurfaceKind =
  | 'grass'
  | 'asphalt'
  | 'concrete'
  | 'brick'
  | 'stucco'
  | 'wood'
  | 'roof'
  | 'foliage'
  | 'bark'
  | 'metal'
  | 'studs'
  | 'fabric';

interface TexturePair {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  normalMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
}

const baseCache = new Map<
  SurfaceKind,
  {
    colorCanvas: HTMLCanvasElement;
    bumpCanvas: HTMLCanvasElement;
    normalCanvas: HTMLCanvasElement;
    roughnessCanvas: HTMLCanvasElement;
  }
>();

/** Fast deterministic hash noise (0..1) */
function hash2d(x: number, y: number, seed: number): number {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 1442695041);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

/** Smooth tileable value noise (wraps cleanly at `period`) */
function tileNoise(x: number, y: number, period: number, seed: number): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const x0 = ((xi % period) + period) % period;
  const y0 = ((yi % period) + period) % period;
  const x1 = (x0 + 1) % period;
  const y1 = (y0 + 1) % period;
  const a = hash2d(x0, y0, seed);
  const b = hash2d(x1, y0, seed);
  const c = hash2d(x0, y1, seed);
  const d = hash2d(x1, y1, seed);
  return (a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + d * u) * v;
}

function fbmTile(u: number, v: number, baseFreq: number, octaves: number, seed: number): number {
  let val = 0;
  let amp = 0.5;
  let norm = 0;
  let freq = baseFreq;
  for (let o = 0; o < octaves; o++) {
    val += amp * tileNoise(u * freq, v * freq, freq, seed + o * 31);
    norm += amp;
    amp *= 0.5;
    freq *= 2;
  }
  return val / norm;
}

function generateSurfaceCanvases(kind: SurfaceKind): {
  colorCanvas: HTMLCanvasElement;
  bumpCanvas: HTMLCanvasElement;
  normalCanvas: HTMLCanvasElement;
  roughnessCanvas: HTMLCanvasElement;
} {
  const cached = baseCache.get(kind);
  if (cached) return cached;

  const size = 256;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext('2d')!;
  const cImg = cCtx.createImageData(size, size);

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;
  const bImg = bCtx.createImageData(size, size);

  const normalCanvas = document.createElement('canvas');
  normalCanvas.width = size;
  normalCanvas.height = size;
  const nCtx = normalCanvas.getContext('2d')!;
  const nImg = nCtx.createImageData(size, size);

  const roughnessCanvas = document.createElement('canvas');
  roughnessCanvas.width = size;
  roughnessCanvas.height = size;
  const rCtx = roughnessCanvas.getContext('2d')!;
  const rImg = rCtx.createImageData(size, size);

  const cd = cImg.data;
  const bd = bImg.data;
  const nd = nImg.data;
  const rd = rImg.data;

  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const idx = (y * size + x) * 4;

      // Neutral white-centered brightness multiplier (around 0.80..1.05) so Three.js `color` tints cleanly
      let lum = 0.92;
      let tintR = 1.0;
      let tintG = 1.0;
      let tintB = 1.0;
      let bump = 0.5;

      switch (kind) {
        case 'grass': {
          const macro = fbmTile(u, v, 4, 3, 11);
          const fine = hash2d(x, y, 17);
          const blade = tileNoise(u * 24, v * 12, 24, 23);
          lum = 0.86 + (macro - 0.5) * 0.14 + (blade - 0.5) * 0.06 + (fine - 0.5) * 0.025;
          tintG = 1.02;
          tintR = 0.96 + macro * 0.05;
          bump = 0.35 + blade * 0.35 + macro * 0.2;
          break;
        }
        case 'asphalt': {
          const macro = fbmTile(u, v, 6, 3, 31);
          const grit = hash2d(x, y, 37);
          const pebble = tileNoise(u * 24, v * 24, 24, 41);
          lum = 0.80 + (macro - 0.5) * 0.10 + (grit - 0.5) * 0.07 + (pebble - 0.5) * 0.05;
          bump = 0.35 + grit * 0.25 + pebble * 0.25;
          break;
        }
        case 'concrete': {
          const macro = fbmTile(u, v, 5, 3, 53);
          const grain = hash2d(x, y, 59);
          const seamX = x % 128 < 2 || x % 128 > 126;
          const seamY = y % 128 < 2 || y % 128 > 126;
          const isSeam = seamX || seamY;
          lum = isSeam ? 0.78 : 0.92 + (macro - 0.5) * 0.08 + (grain - 0.5) * 0.025;
          bump = isSeam ? 0.2 : 0.55 + (macro - 0.5) * 0.15;
          break;
        }
        case 'brick': {
          const rows = 8;
          const cols = 4;
          const row = Math.floor(v * rows);
          const rowV = (v * rows) % 1;
          const stagger = (row % 2) * 0.5;
          const col = Math.floor((u * cols + stagger) % cols);
          const colU = (u * cols + stagger) % 1;
          const mortar = rowV < 0.08 || colU < 0.045;
          const brickVar = hash2d(col, row, 71);
          const grain = fbmTile(u, v, 12, 2, 73);
          if (mortar) {
            lum = 0.80 + (grain - 0.5) * 0.04;
            bump = 0.18;
          } else {
            lum = 0.88 + (brickVar - 0.5) * 0.12 + (grain - 0.5) * 0.06;
            bump = 0.68 + (grain - 0.5) * 0.18;
          }
          break;
        }
        case 'stucco': {
          const macro = fbmTile(u, v, 6, 3, 83);
          const fine = hash2d(x, y, 89);
          lum = 0.92 + (macro - 0.5) * 0.08 + (fine - 0.5) * 0.025;
          bump = 0.45 + macro * 0.25 + fine * 0.08;
          break;
        }
        case 'wood': {
          const planks = 6;
          const pRow = Math.floor(v * planks);
          const pLocalV = (v * planks) % 1;
          const seam = pLocalV < 0.04;
          const grain = fbmTile(u * 1, v * 4, 8, 3, 97 + pRow * 7);
          const plankTint = hash2d(pRow, 1, 101);
          lum = seam ? 0.65 : 0.86 + (plankTint - 0.5) * 0.09 + (grain - 0.5) * 0.10;
          bump = seam ? 0.15 : 0.48 + grain * 0.32;
          break;
        }
        case 'roof': {
          const rows = 10;
          const cols = 8;
          const row = Math.floor(v * rows);
          const rv = (v * rows) % 1;
          const stag = (row % 2) * 0.5;
          const col = Math.floor((u * cols + stag) % cols);
          const cu = (u * cols + stag) % 1;
          const gap = rv < 0.07 || cu < 0.04;
          const shade = hash2d(col, row, 113);
          lum = gap ? 0.68 : 0.84 + (shade - 0.5) * 0.10 + rv * 0.08;
          bump = gap ? 0.18 : 0.40 + rv * 0.42;
          break;
        }
        case 'foliage': {
          const clusters = fbmTile(u, v, 8, 3, 131);
          const leaf = tileNoise(u * 20, v * 20, 20, 137);
          lum = 0.82 + (clusters - 0.5) * 0.18 + (leaf - 0.5) * 0.10;
          tintG = 1.03;
          bump = 0.30 + clusters * 0.38 + leaf * 0.22;
          break;
        }
        case 'bark': {
          const ridges = fbmTile(u * 3, v * 0.5, 8, 3, 149);
          const fine = hash2d(x, y, 151);
          lum = 0.78 + (ridges - 0.5) * 0.22 + (fine - 0.5) * 0.04;
          bump = ridges * 0.72 + fine * 0.12;
          break;
        }
        case 'metal': {
          const streak = fbmTile(u * 0.5, v * 4, 10, 2, 163);
          lum = 0.90 + (streak - 0.5) * 0.08;
          bump = 0.48 + (streak - 0.5) * 0.18;
          break;
        }
        case 'fabric': {
          const weaveX = Math.sin(u * Math.PI * 64) * 0.5 + 0.5;
          const weaveY = Math.sin(v * Math.PI * 64) * 0.5 + 0.5;
          const macro = fbmTile(u, v, 5, 2, 191);
          lum = 0.88 + (macro - 0.5) * 0.07 + (weaveX * weaveY - 0.25) * 0.05;
          bump = 0.4 + weaveX * weaveY * 0.35;
          break;
        }
        case 'studs': {
          const cells = 4;
          const cx = ((u * cells) % 1) - 0.5;
          const cy = ((v * cells) % 1) - 0.5;
          const dist = Math.sqrt(cx * cx + cy * cy);
          const onStud = dist < 0.28;
          const onRim = dist >= 0.24 && dist < 0.31;
          lum = onRim ? 0.88 : onStud ? 1.02 : 0.95;
          bump = onStud ? 0.88 : onRim ? 0.38 : 0.48;
          break;
        }
      }

      const r = Math.max(0, Math.min(255, Math.round(lum * tintR * 255)));
      const g = Math.max(0, Math.min(255, Math.round(lum * tintG * 255)));
      const b = Math.max(0, Math.min(255, Math.round(lum * tintB * 255)));
      cd[idx] = r;
      cd[idx + 1] = g;
      cd[idx + 2] = b;
      cd[idx + 3] = 255;

      const bv = Math.max(0, Math.min(255, Math.round(bump * 255)));
      bd[idx] = bv;
      bd[idx + 1] = bv;
      bd[idx + 2] = bv;
      bd[idx + 3] = 255;

      // Micro-roughness variation centered near 0.88..1.0 so material.roughness scales cleanly
      const roughVal = Math.max(0, Math.min(255, Math.round((0.86 + (1 - bump) * 0.14) * 255)));
      rd[idx] = roughVal;
      rd[idx + 1] = roughVal;
      rd[idx + 2] = roughVal;
      rd[idx + 3] = 255;
    }
  }

  // Sobel gradient from bump heights -> tangent-space normalMap
  const strength = 2.0;
  const sampleH = (sx: number, sy: number) => {
    const wx = ((sx % size) + size) % size;
    const wy = ((sy % size) + size) % size;
    return bd[(wy * size + wx) * 4] / 255;
  };
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      const dx =
        sampleH(x + 1, y - 1) +
        2 * sampleH(x + 1, y) +
        sampleH(x + 1, y + 1) -
        (sampleH(x - 1, y - 1) + 2 * sampleH(x - 1, y) + sampleH(x - 1, y + 1));
      const dy =
        sampleH(x - 1, y + 1) +
        2 * sampleH(x, y + 1) +
        sampleH(x + 1, y + 1) -
        (sampleH(x - 1, y - 1) + 2 * sampleH(x, y - 1) + sampleH(x + 1, y - 1));
      const nx = -dx * strength;
      const ny = -dy * strength;
      const nz = 1.0;
      const invLen = 1 / Math.sqrt(nx * nx + ny * ny + nz * nz);
      nd[idx] = Math.round(((nx * invLen) * 0.5 + 0.5) * 255);
      nd[idx + 1] = Math.round(((ny * invLen) * 0.5 + 0.5) * 255);
      nd[idx + 2] = Math.round(((nz * invLen) * 0.5 + 0.5) * 255);
      nd[idx + 3] = 255;
    }
  }

  cCtx.putImageData(cImg, 0, 0);
  bCtx.putImageData(bImg, 0, 0);
  nCtx.putImageData(nImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);

  const pair = {colorCanvas, bumpCanvas, normalCanvas, roughnessCanvas};
  baseCache.set(kind, pair);
  return pair;
}

const repeatCache = new Map<string, TexturePair>();

export function getSurfaceTextures(
  kind: SurfaceKind,
  repeat: [number, number] = [1, 1],
): TexturePair {
  const key = `${kind}:${repeat[0]}x${repeat[1]}`;
  const cached = repeatCache.get(key);
  if (cached) return cached;

  const {colorCanvas, bumpCanvas, normalCanvas, roughnessCanvas} = generateSurfaceCanvases(kind);

  const map = new THREE.CanvasTexture(colorCanvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(repeat[0], repeat[1]);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = IS_FAST_RENDER ? 1 : 4;
  map.needsUpdate = true;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(repeat[0], repeat[1]);
  bumpMap.anisotropy = 4;
  bumpMap.needsUpdate = true;

  const normalMap = new THREE.CanvasTexture(normalCanvas);
  normalMap.wrapS = THREE.RepeatWrapping;
  normalMap.wrapT = THREE.RepeatWrapping;
  normalMap.repeat.set(repeat[0], repeat[1]);
  normalMap.anisotropy = 4;
  normalMap.needsUpdate = true;

  const roughnessMap = new THREE.CanvasTexture(roughnessCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(repeat[0], repeat[1]);
  roughnessMap.anisotropy = 4;
  roughnessMap.needsUpdate = true;

  const pair = {map, bumpMap, normalMap, roughnessMap};
  repeatCache.set(key, pair);
  return pair;
}

export interface NoiseMaterialProps {
  kind: SurfaceKind;
  color?: string;
  repeat?: [number, number];
  roughness?: number;
  metalness?: number;
  bumpScale?: number;
  emissive?: string;
  emissiveIntensity?: number;
}

/** Drop-in textured + noisy PBR material for Roblox Three.js environments */
export const NoiseMaterial: React.FC<NoiseMaterialProps> = ({
  kind,
  color = '#ffffff',
  repeat = [1, 1],
  roughness = 0.85,
  metalness = 0.04,
  bumpScale = 0.08,
  emissive,
  emissiveIntensity = 0,
}) => {
  const {map, bumpMap, normalMap, roughnessMap} = useMemo(
    () => getSurfaceTextures(kind, repeat),
    [kind, repeat[0], repeat[1]],
  );
  const normalScale = useMemo(() => new THREE.Vector2(0.45, 0.45), []);

  if (IS_FAST_RENDER) {
    return (
      <meshStandardMaterial
        color={color}
        map={map}
        roughness={roughness}
        metalness={metalness}
        emissive={emissive}
        emissiveIntensity={emissiveIntensity}
      />
    );
  }

  return (
    <meshStandardMaterial
      color={color}
      map={map}
      bumpMap={bumpMap}
      bumpScale={bumpScale}
      normalMap={normalMap}
      normalScale={normalScale}
      roughnessMap={roughnessMap}
      roughness={roughness}
      metalness={metalness}
      emissive={emissive}
      emissiveIntensity={emissiveIntensity}
    />
  );
};

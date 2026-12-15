import React, {useEffect, useLayoutEffect, useRef, useState} from 'react';
import * as THREE from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {useThree} from '@react-three/fiber';
import {continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import {FAST_SHADOW_MAP_SIZE, IS_FAST_RENDER} from '../config/renderMode';

export type SkyMode = 'day' | 'night' | 'sunset' | 'alert';

const SKYBOX_FILES: Record<SkyMode, string> = {
  day: 'assets/skyboxes/skybox-day.png',
  night: 'assets/skyboxes/skybox-night.png',
  sunset: 'assets/skyboxes/skybox-sunset.png',
  alert: 'assets/skyboxes/skybox-night.png',
};

const texLoader = new THREE.TextureLoader();
const skyTexCache = new Map<string, Promise<THREE.Texture>>();

function loadSkyTexture(url: string): Promise<THREE.Texture> {
  let p = skyTexCache.get(url);
  if (!p) {
    p = new Promise<THREE.Texture>((resolve, reject) => {
      texLoader.load(
        url,
        (tex) => {
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.wrapS = THREE.RepeatWrapping;
          tex.wrapT = THREE.ClampToEdgeWrapping;
          tex.needsUpdate = true;
          resolve(tex);
        },
        undefined,
        reject,
      );
    });
    skyTexCache.set(url, p);
  }
  return p;
}

export interface RobloxSkyboxProps {
  mode?: SkyMode;
  /** Optional cloud drift speed in radians per second */
  driftSpeed?: number;
}

/**
 * 360° panoramic cloud Skybox + atmospheric lighting rig for Remotion ThreeCanvas.
 * Uses delayRender + gl.render() so skybox textures are guaranteed ready on frame 0.
 */
export const RobloxSkybox: React.FC<RobloxSkyboxProps> = ({
  mode = 'day',
  driftSpeed = 0.012,
}) => {
  const frame = useCurrentFrame();
  const {gl, scene, camera} = useThree();
  const url = staticFile(SKYBOX_FILES[mode]);

  const [initHandle] = useState(() => delayRender(`Load Skybox(${mode})`));
  const pendingRef = useRef<number | null>(initHandle);
  const [skyTex, setSkyTex] = useState<{url: string; tex: THREE.Texture} | null>(null);

  useEffect(() => {
    let cancelled = false;
    if (pendingRef.current === null) {
      pendingRef.current = delayRender(`Switch Skybox(${mode})`);
    }
    loadSkyTexture(url)
      .then((tex) => {
        if (!cancelled) {
          setSkyTex({url, tex});
        }
      })
      .catch((err) => {
        console.error('Skybox load failed:', err);
        if (pendingRef.current !== null) {
          const h = pendingRef.current;
          pendingRef.current = null;
          continueRender(h);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [url, mode]);

  useEffect(() => {
    if (IS_FAST_RENDER) {
      scene.environment = null;
      return;
    }
    const pmremGenerator = new THREE.PMREMGenerator(gl);
    const roomEnv = new RoomEnvironment();
    const envRT = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();
    return () => {
      scene.environment = null;
      envRT.dispose();
    };
  }, [gl, scene]);

  useLayoutEffect(() => {
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = mode === 'night' ? 1.05 : mode === 'sunset' ? 1.06 : 1.02;
    scene.environmentIntensity =
      mode === 'night' ? 0.25 : mode === 'sunset' ? 0.5 : mode === 'alert' ? 0.3 : 0.45;
    if (skyTex && skyTex.url === url) {
      const renderFn = scene.userData.__renderPostProcessing as (() => void) | undefined;
      if (renderFn) {
        renderFn();
      } else {
        gl.render(scene, camera);
      }
      if (pendingRef.current !== null) {
        const h = pendingRef.current;
        pendingRef.current = null;
        continueRender(h);
      }
    }
  }, [skyTex, url, mode, frame, gl, scene, camera]);

  const rotY = (frame / 30) * driftSpeed;
  const alertFlash = mode === 'alert' && Math.floor(frame / 4) % 2 === 0;

  const preset = {
    day: {
      bg: '#7cc4fa',
      fog: '#b8e0ff',
      fogNear: 44,
      fogFar: 130,
      ambient: 0.24,
      hemiSky: '#dcf2ff',
      hemiGround: '#5f7d4c',
      hemiInt: 0.48,
      sunPos: [22, 32, 20] as [number, number, number],
      sunColor: '#fff6e3',
      sunInt: 2.1,
      fillPos: [-18, 14, -12] as [number, number, number],
      fillColor: '#bfdbfe',
      fillInt: 0.35,
      rimPos: [-16, 16, -22] as [number, number, number],
      rimColor: '#bfdbfe',
      rimInt: 0.9,
      domeTint: '#ffffff',
    },
    night: {
      bg: '#081024',
      fog: '#101d3b',
      fogNear: 34,
      fogFar: 112,
      ambient: 0.14,
      hemiSky: '#587ad0',
      hemiGround: '#162033',
      hemiInt: 0.32,
      sunPos: [-18, 28, 16] as [number, number, number],
      sunColor: '#8eb8ff',
      sunInt: 1.35,
      fillPos: [16, 10, -10] as [number, number, number],
      fillColor: '#334155',
      fillInt: 0.22,
      rimPos: [14, 14, -20] as [number, number, number],
      rimColor: '#60a5fa',
      rimInt: 1.05,
      domeTint: '#c8d8ff',
    },
    sunset: {
      bg: '#f4a261',
      fog: '#f8cfa4',
      fogNear: 42,
      fogFar: 126,
      ambient: 0.26,
      hemiSky: '#ffe2c4',
      hemiGround: '#5b4b49',
      hemiInt: 0.52,
      sunPos: [-26, 15, 18] as [number, number, number],
      sunColor: '#ffd099',
      sunInt: 2.3,
      fillPos: [20, 14, -14] as [number, number, number],
      fillColor: '#93c5fd',
      fillInt: 0.35,
      rimPos: [18, 12, -20] as [number, number, number],
      rimColor: '#93c5fd',
      rimInt: 1.0,
      domeTint: '#fff5eb',
    },
    alert: {
      bg: '#1c2438',
      fog: '#242f48',
      fogNear: 34,
      fogFar: 110,
      ambient: 0.18,
      hemiSky: '#6b7fa8',
      hemiGround: '#242b38',
      hemiInt: 0.36,
      sunPos: [14, 22, 16] as [number, number, number],
      sunColor: '#d0dcff',
      sunInt: 1.4,
      fillPos: [-16, 10, -10] as [number, number, number],
      fillColor: '#475569',
      fillInt: 0.25,
      rimPos: [-14, 14, -20] as [number, number, number],
      rimColor: '#93c5fd',
      rimInt: 0.85,
      domeTint: '#9fb2d8',
    },
  }[mode];

  return (
    <group>
      <color attach="background" args={[preset.bg]} />
      <fog attach="fog" args={[preset.fog, preset.fogNear, preset.fogFar]} />

      {/* Panoramic 360 Sky Dome */}
      {skyTex && (
        <mesh rotation={[0, rotY, 0]} scale={[-1, 1, 1]}>
          <sphereGeometry args={[120, 40, 24]} />
          <meshBasicMaterial
            map={skyTex.tex}
            color={preset.domeTint}
            side={THREE.BackSide}
            depthWrite={false}
            fog={false}
          />
        </mesh>
      )}

      <ambientLight intensity={preset.ambient} />
      <hemisphereLight args={[preset.hemiSky, preset.hemiGround, preset.hemiInt]} />
      <directionalLight
        position={preset.sunPos}
        intensity={preset.sunInt}
        color={preset.sunColor}
        castShadow={!IS_FAST_RENDER}
        shadow-mapSize={FAST_SHADOW_MAP_SIZE}
        shadow-camera-left={-38}
        shadow-camera-right={38}
        shadow-camera-top={38}
        shadow-camera-bottom={-38}
        shadow-camera-near={1}
        shadow-camera-far={95}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
      />
      {/* Cool/warm bounce fill light so shadowed surfaces retain detail */}
      <directionalLight
        position={preset.fillPos}
        intensity={preset.fillInt}
        color={preset.fillColor}
      />
      {/* Dedicated rim light for silhouette separation */}
      <directionalLight
        position={preset.rimPos}
        intensity={preset.rimInt}
        color={preset.rimColor}
      />

      {mode === 'alert' && (
        <>
          <pointLight
            position={[-6, 6, -4]}
            color="#ff2222"
            intensity={alertFlash ? 42 : 4}
            distance={32}
          />
          <pointLight
            position={[6, 6, -4]}
            color="#2266ff"
            intensity={!alertFlash ? 42 : 4}
            distance={32}
          />
        </>
      )}
    </group>
  );
};

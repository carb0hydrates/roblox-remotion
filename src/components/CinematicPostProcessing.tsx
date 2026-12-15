import React, {useEffect, useLayoutEffect, useRef} from 'react';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {useCurrentFrame} from 'remotion';
import {IS_FAST_RENDER} from '../config/renderMode';
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/examples/jsm/postprocessing/RenderPass.js';
import {SSAOPass} from 'three/examples/jsm/postprocessing/SSAOPass.js';
import {UnrealBloomPass} from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import {BokehPass} from 'three/examples/jsm/postprocessing/BokehPass.js';
import {ShaderPass} from 'three/examples/jsm/postprocessing/ShaderPass.js';
import {OutputPass} from 'three/examples/jsm/postprocessing/OutputPass.js';

const MultiplicativeVignetteShader = {
  uniforms: {
    tDiffuse: {value: null as THREE.Texture | null},
    offset: {value: 1.25},
    darkness: {value: 0.35},
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform float darkness;
    uniform float offset;
    varying vec2 vUv;
    void main() {
      vec4 texel = texture2D(tDiffuse, vUv);
      vec2 uv = (vUv - vec2(0.5)) * vec2(offset);
      float vig = clamp(1.0 - dot(uv, uv) * darkness, 0.0, 1.0);
      gl_FragColor = vec4(texel.rgb * vig, texel.a);
    }
  `,
};

export interface CinematicPostProcessingProps {
  /** Enable/disable the entire EffectComposer pipeline (default true) */
  enabled?: boolean;
  /** World-space [x, y, z] point to auto-focus BokehPass DoF on */
  focusTarget?: [number, number, number];
  /** Explicit DoF focus distance in world units (used if focusTarget is omitted) */
  focusDistance?: number;
  /** BokehPass aperture (default 0.00018) */
  dofAperture?: number;
  /** BokehPass max blur (default 0.008) */
  maxBlur?: number;
  /** UnrealBloomPass strength (default 0.38) */
  bloomStrength?: number;
  /** UnrealBloomPass luminance threshold (default 0.85) */
  bloomThreshold?: number;
  /** UnrealBloomPass radius (default 0.45) */
  bloomRadius?: number;
  /** SSAOPass composite opacity/intensity in [0, 1] (default 0.65) */
  ssaoIntensity?: number;
  /** SSAOPass kernel radius (default 0.6) */
  ssaoKernelRadius?: number;
  /** Vignette darkness (default 0.35) */
  vignetteDarkness?: number;
  /** Vignette offset (default 1.25) */
  vignetteOffset?: number;
}

interface ComposerRig {
  composer: EffectComposer;
  renderPass: RenderPass;
  ssaoPass: SSAOPass;
  bloomPass: UnrealBloomPass;
  bokehPass: BokehPass;
  vignettePass: ShaderPass;
  outputPass: OutputPass;
}

/**
 * Deterministic Three.js EffectComposer post-processing pipeline for Remotion ThreeCanvas:
 * RenderPass -> SSAOPass -> UnrealBloomPass -> BokehPass (DoF) -> Vignette -> OutputPass.
 *
 * Place as the last child inside <ThreeCanvas> so its `useLayoutEffect` runs after
 * camera and character joint updates.
 */
export const CinematicPostProcessing: React.FC<CinematicPostProcessingProps> = ({
  enabled = !IS_FAST_RENDER,
  focusTarget,
  focusDistance,
  dofAperture = 0.00018,
  maxBlur = 0.008,
  bloomStrength = 0.38,
  bloomThreshold = 0.85,
  bloomRadius = 0.45,
  ssaoIntensity = 0.65,
  ssaoKernelRadius = 0.6,
  vignetteDarkness = 0.35,
  vignetteOffset = 1.25,
}) => {
  const frame = useCurrentFrame();
  const {gl, scene, camera, size} = useThree();
  const rigRef = useRef<ComposerRig | null>(null);

  const latestRef = useRef({
    enabled,
    focusTarget,
    focusDistance,
    dofAperture,
    maxBlur,
    bloomStrength,
    bloomThreshold,
    bloomRadius,
    ssaoIntensity,
    ssaoKernelRadius,
    vignetteDarkness,
    vignetteOffset,
    gl,
    scene,
    camera,
    size,
  });
  latestRef.current = {
    enabled,
    focusTarget,
    focusDistance,
    dofAperture,
    maxBlur,
    bloomStrength,
    bloomThreshold,
    bloomRadius,
    ssaoIntensity,
    ssaoKernelRadius,
    vignetteDarkness,
    vignetteOffset,
    gl,
    scene,
    camera,
    size,
  };

  const renderWithPostRef = useRef<(() => void) | null>(null);
  if (!renderWithPostRef.current) {
    renderWithPostRef.current = () => {
      const cur = latestRef.current;
      if (!cur.enabled) return;

      cur.gl.toneMapping = THREE.ACESFilmicToneMapping;

      const w = Math.max(1, cur.size.width);
      const h = Math.max(1, cur.size.height);
      const dpr = cur.gl.getPixelRatio();

      if (!rigRef.current) {
        const renderTarget = new THREE.WebGLRenderTarget(w * dpr, h * dpr, {
          type: THREE.HalfFloatType,
          samples: 4,
        });
        const composer = new EffectComposer(cur.gl, renderTarget);

        const renderPass = new RenderPass(cur.scene, cur.camera);
        const ssaoPass = new SSAOPass(cur.scene, cur.camera, w * dpr, h * dpr);
        ssaoPass.output = SSAOPass.OUTPUT.Default;
        ssaoPass.minDistance = 0.002;
        ssaoPass.maxDistance = 0.08;

        const bloomPass = new UnrealBloomPass(
          new THREE.Vector2(w * dpr, h * dpr),
          cur.bloomStrength,
          cur.bloomRadius,
          cur.bloomThreshold,
        );

        const bokehPass = new BokehPass(cur.scene, cur.camera, {
          focus: 12.0,
          aspect: w / h,
          aperture: cur.dofAperture,
          maxblur: cur.maxBlur,
        });

        const vignettePass = new ShaderPass(MultiplicativeVignetteShader);
        const outputPass = new OutputPass();

        composer.addPass(renderPass);
        composer.addPass(ssaoPass);
        composer.addPass(bloomPass);
        composer.addPass(bokehPass);
        composer.addPass(vignettePass);
        composer.addPass(outputPass);

        rigRef.current = {
          composer,
          renderPass,
          ssaoPass,
          bloomPass,
          bokehPass,
          vignettePass,
          outputPass,
        };
      }

      const rig = rigRef.current;
      rig.renderPass.scene = cur.scene;
      rig.renderPass.camera = cur.camera;
      rig.ssaoPass.scene = cur.scene;
      rig.ssaoPass.camera = cur.camera;
      rig.bokehPass.scene = cur.scene;
      rig.bokehPass.camera = cur.camera;

      rig.composer.setPixelRatio(dpr);
      rig.composer.setSize(w, h);

      rig.ssaoPass.enabled = cur.ssaoIntensity > 0;
      rig.ssaoPass.kernelRadius = cur.ssaoKernelRadius;
      rig.ssaoPass.minDistance = 0.002;
      rig.ssaoPass.maxDistance = 0.08;
      const copyUniforms = rig.ssaoPass.copyMaterial.uniforms as Record<string, THREE.IUniform>;
      if (copyUniforms.opacity) {
        copyUniforms.opacity.value = Math.max(0, Math.min(1, cur.ssaoIntensity));
      }

      rig.bloomPass.enabled = cur.bloomStrength > 0;
      rig.bloomPass.strength = cur.bloomStrength;
      rig.bloomPass.radius = cur.bloomRadius;
      rig.bloomPass.threshold = cur.bloomThreshold;

      rig.bokehPass.enabled = cur.dofAperture > 0 && cur.maxBlur > 0;
      let resolvedFocus = cur.focusDistance ?? 12.0;
      if (cur.focusTarget) {
        resolvedFocus = Math.hypot(
          cur.camera.position.x - cur.focusTarget[0],
          cur.camera.position.y - cur.focusTarget[1],
          cur.camera.position.z - cur.focusTarget[2],
        );
      }
      const bokehUniforms = rig.bokehPass.uniforms as Record<string, THREE.IUniform>;
      if (bokehUniforms.focus) bokehUniforms.focus.value = Math.max(0.5, resolvedFocus);
      if (bokehUniforms.aspect) bokehUniforms.aspect.value = w / h;
      if (bokehUniforms.aperture) bokehUniforms.aperture.value = cur.dofAperture;
      if (bokehUniforms.maxblur) bokehUniforms.maxblur.value = cur.maxBlur;
      if ('near' in cur.camera && typeof cur.camera.near === 'number' && bokehUniforms.nearClip) {
        bokehUniforms.nearClip.value = cur.camera.near;
      }
      if ('far' in cur.camera && typeof cur.camera.far === 'number' && bokehUniforms.farClip) {
        bokehUniforms.farClip.value = cur.camera.far;
      }

      rig.vignettePass.enabled = cur.vignetteDarkness > 0;
      const vigUniforms = rig.vignettePass.uniforms as Record<string, THREE.IUniform>;
      if (vigUniforms.offset) vigUniforms.offset.value = cur.vignetteOffset;
      if (vigUniforms.darkness) vigUniforms.darkness.value = cur.vignetteDarkness;

      rig.composer.render();
    };
  }

  // Synchronously flag active post-processing and expose render callback for async sibling loads
  scene.userData.__postProcessingActive = enabled;
  scene.userData.__renderPostProcessing = enabled ? renderWithPostRef.current : undefined;

  useEffect(() => {
    return () => {
      scene.userData.__postProcessingActive = false;
      delete scene.userData.__renderPostProcessing;
      if (rigRef.current) {
        rigRef.current.composer.dispose();
        rigRef.current = null;
      }
    };
  }, [scene]);

  useLayoutEffect(() => {
    scene.userData.__postProcessingActive = enabled;
    scene.userData.__renderPostProcessing = enabled ? renderWithPostRef.current : undefined;
    if (!enabled) {
      return;
    }
    renderWithPostRef.current?.();
  }, [
    enabled,
    frame,
    gl,
    scene,
    camera,
    size.width,
    size.height,
    focusTarget?.[0],
    focusTarget?.[1],
    focusTarget?.[2],
    focusDistance,
    dofAperture,
    maxBlur,
    bloomStrength,
    bloomThreshold,
    bloomRadius,
    ssaoIntensity,
    ssaoKernelRadius,
    vignetteDarkness,
    vignetteOffset,
  ]);

  return null;
};

/**
 * Global opt-in fast-render mode for CPU/CI environments (e.g. GitHub Actions swangle).
 * Set REMOTION_FAST_RENDER=1 in the environment before bundling/rendering.
 */
export const IS_FAST_RENDER =
  typeof process !== 'undefined' && process.env?.REMOTION_FAST_RENDER === '1';

/** RoundedBoxGeometry segments for character limbs/torso */
export const FAST_ROUNDED_SEGMENTS = IS_FAST_RENDER ? 2 : 6;

/** RoundedBoxGeometry segments for environment props/architecture */
export const FAST_PROP_SEGMENTS = IS_FAST_RENDER ? 1 : 4;

/** Directional sun shadow map resolution */
export const FAST_SHADOW_MAP_SIZE: [number, number] = IS_FAST_RENDER
  ? [512, 512]
  : [4096, 4096];

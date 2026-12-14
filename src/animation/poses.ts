export type PoseName =
  | 'idle'
  | 'walk'
  | 'run'
  | 'talk'
  | 'wave'
  | 'shocked'
  | 'point'
  | 'sit'
  | 'think'
  | 'scared'
  | 'laugh'
  | 'angry'
  | 'sad'
  | 'nod'
  | 'crossedArms';

export type Vec3Tuple = [number, number, number];

export interface RigPoseState {
  torsoPosOffset: Vec3Tuple;
  torsoRot: Vec3Tuple;
  neckRot: Vec3Tuple;
  leftShoulderRot: Vec3Tuple;
  rightShoulderRot: Vec3Tuple;
  leftHipRot: Vec3Tuple;
  rightHipRot: Vec3Tuple;
}

export type PoseEasing = 'linear' | 'smoothstep' | 'smootherstep';

export interface PoseKeyframeSpec {
  atFrame: number;
  pose: PoseName;
  /** Number of frames to smoothly blend into this pose (default 12) */
  blendFrames?: number;
}

export interface WalkPathOptions {
  /** Threshold at start/end progress where `isMoving` becomes false (default 0.02) */
  stopThreshold?: number;
  /** Normalized progress window [0.02..0.45] for smooth start ramp-in and walk-to-idle settling (default 0.16) */
  settleWindow?: number;
  /** Optional starting yaw angle (radians) to smoothly turn toward travel direction */
  fromRotY?: number;
  /** Optional ending yaw angle (radians) to smoothly settle toward at walk end */
  endRotY?: number;
  /** Fallback yaw angle if `from` and `to` coincide (default 0) */
  fallbackRotY?: number;
  /** Locomotion pose while moving (default 'walk') */
  movePose?: 'walk' | 'run';
  /** Resting pose before locomotion begins (default 'idle') */
  startPose?: PoseName;
  /** Resting pose after walk-to-idle settling completes (default 'idle') */
  endPose?: PoseName;
}

export interface WalkPathResult {
  position: Vec3Tuple;
  rotY: number;
  isMoving: boolean;
  /** Normalized instantaneous speed factor in [0, 1] matching quintic ease-in-out */
  speedFactor: number;
  /** Smooth stride envelope in [0, 1] (0 at start/end rest, 1 at full walk/run cruise) */
  strideWeight: number;
  /** Smooth [0, 1] progress through the walk-to-idle settle window at the end of the path */
  settleProgress: number;
  /** Suggested discrete pose name for callers using `<RobloxSeedCharacter pose={...} />` */
  suggestedPose: PoseName;
  /** Evaluate stride-damped rig pose with seamless walk-to-idle settling (zero snap) */
  evaluateRigPose: (frame: number, fps: number, phaseOffset?: number) => RigPoseState;
}

export interface WalkPoseOptions {
  /** Locomotion pose while walking (default 'walk') */
  movePose?: 'walk' | 'run';
  /** Resting pose at t=0 (default 'idle') */
  startPose?: PoseName;
  /** Resting pose at t=1 (default 'idle') */
  endPose?: PoseName;
  /** Normalized progress window [0.02..0.45] for ramp-in and walk-to-idle settling (default 0.16) */
  settleWindow?: number;
}

export interface WalkToIdlePosesOptions {
  startFrame: number;
  endFrame: number;
  movePose?: 'walk' | 'run';
  startPose?: PoseName;
  endPose?: PoseName;
  /** Frames to ease out of `startPose` into `movePose` (default 8) */
  startBlendFrames?: number;
  /** Frames before `endFrame` to smoothly settle from walk into `endPose` (default 14) */
  settleFrames?: number;
}

function clamp01(v: number): number {
  if (!Number.isFinite(v)) return 0;
  return Math.max(0, Math.min(1, v));
}

export function smoothstep(t: number): number {
  const c = clamp01(t);
  return c * c * (3 - 2 * c);
}

/** Quintic C2-continuous ease-in-out curve (zero velocity and acceleration at endpoints) */
export function smootherstep(t: number): number {
  const c = clamp01(t);
  return c * c * c * (c * (c * 6 - 15) + 10);
}

function easeInOut(t: number, easing: PoseEasing = 'smootherstep'): number {
  if (easing === 'linear') return clamp01(t);
  if (easing === 'smoothstep') return smoothstep(t);
  return smootherstep(t);
}

function lerpVec3(a: Vec3Tuple, b: Vec3Tuple, t: number): Vec3Tuple {
  return [
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t,
    a[2] + (b[2] - a[2]) * t,
  ];
}

function lerpAngleShortest(a: number, b: number, t: number): number {
  const twoPi = Math.PI * 2;
  let diff = ((b - a + Math.PI) % twoPi + twoPi) % twoPi - Math.PI;
  if (diff < -Math.PI) diff += twoPi;
  return a + diff * clamp01(t);
}

/**
 * Smoothly blend between two rig pose states using quintic ease-in-out interpolation (default)
 * so transitions start and settle without abrupt pose snaps.
 */
export function blendPose(
  a: RigPoseState,
  b: RigPoseState,
  progress: number,
  options?: {easing?: PoseEasing},
): RigPoseState {
  const t = easeInOut(progress, options?.easing ?? 'smootherstep');
  return {
    torsoPosOffset: lerpVec3(a.torsoPosOffset, b.torsoPosOffset, t),
    torsoRot: lerpVec3(a.torsoRot, b.torsoRot, t),
    neckRot: lerpVec3(a.neckRot, b.neckRot, t),
    leftShoulderRot: lerpVec3(a.leftShoulderRot, b.leftShoulderRot, t),
    rightShoulderRot: lerpVec3(a.rightShoulderRot, b.rightShoulderRot, t),
    leftHipRot: lerpVec3(a.leftHipRot, b.leftHipRot, t),
    rightHipRot: lerpVec3(a.rightHipRot, b.rightHipRot, t),
  };
}

/**
 * Evaluate a walk/run pose at normalized path `progress` with smooth ease-in departure
 * and natural walk-to-idle settling so limbs decelerate to rest without mid-stride snaps.
 */
export function evaluateWalkPose(
  progress: number,
  frame: number,
  fps: number,
  options?: WalkPoseOptions & {phaseOffset?: number},
): RigPoseState {
  const raw = clamp01(progress);
  const window = Math.max(0.02, Math.min(0.45, options?.settleWindow ?? 0.16));
  const phaseOffset = options?.phaseOffset ?? 0;
  const movePose = options?.movePose ?? 'walk';
  const startPose = options?.startPose ?? 'idle';
  const endPose = options?.endPose ?? 'idle';

  const rampIn = raw < window ? smootherstep(raw / window) : 1;
  const settleOut = raw > 1 - window ? smootherstep((raw - (1 - window)) / window) : 0;
  const strideWeight = clamp01(rampIn * (1 - settleOut));

  const moveState = evaluatePose(movePose, frame, fps, phaseOffset);
  const restPose = raw <= 0.5 ? startPose : endPose;
  const restState = evaluatePose(restPose, frame, fps, phaseOffset);

  // `strideWeight` is already quintic-eased, so linear blend avoids double-sharpening the curve
  return blendPose(restState, moveState, strideWeight, {easing: 'linear'});
}

/**
 * Generate a smooth `PoseKeyframeSpec[]` timeline (for `<RobloxSeedCharacter poses={...} />`)
 * that eases smoothly into walking/running and settles back to `endPose` before `endFrame`.
 */
export function createWalkToIdlePoses(options: WalkToIdlePosesOptions): PoseKeyframeSpec[] {
  const startFrame = Math.round(options.startFrame);
  const endFrame = Math.max(startFrame + 1, Math.round(options.endFrame));
  const duration = endFrame - startFrame;
  const movePose = options.movePose ?? 'walk';
  const startPose = options.startPose ?? 'idle';
  const endPose = options.endPose ?? 'idle';

  const startBlend = Math.min(
    Math.max(0, Math.round(options.startBlendFrames ?? 8)),
    Math.floor(duration * 0.35),
  );
  const settleFrames = Math.min(
    Math.max(4, Math.round(options.settleFrames ?? 14)),
    Math.max(4, Math.floor(duration * 0.45)),
  );
  const settleStart = Math.max(startFrame + 1, endFrame - settleFrames);

  const keyframes: PoseKeyframeSpec[] = [];
  if (startPose !== movePose && startBlend > 0 && startFrame + 1 < settleStart) {
    keyframes.push({atFrame: startFrame, pose: startPose, blendFrames: 0});
    keyframes.push({atFrame: startFrame + 1, pose: movePose, blendFrames: startBlend});
  } else {
    keyframes.push({atFrame: startFrame, pose: movePose, blendFrames: startBlend});
  }
  keyframes.push({atFrame: settleStart, pose: endPose, blendFrames: settleFrames});
  return keyframes;
}

/**
 * Evaluate a `PoseKeyframeSpec[]` timeline with cascading quintic ease-in-out transitions
 * so overlapping or rapid pose changes never snap abruptly.
 */
export function evaluatePoseSequence(
  keyframes: ReadonlyArray<PoseKeyframeSpec>,
  frame: number,
  fps: number,
  phaseOffset = 0,
  defaultPose: PoseName = 'idle',
): RigPoseState {
  if (!keyframes || keyframes.length === 0) {
    return evaluatePose(defaultPose, frame, fps, phaseOffset);
  }
  const sorted = [...keyframes].sort((a, b) => a.atFrame - b.atFrame);
  let state = evaluatePose(defaultPose, frame, fps, phaseOffset);

  for (let i = 0; i < sorted.length; i++) {
    const kf = sorted[i];
    if (frame < kf.atFrame) break;
    const target = evaluatePose(kf.pose, frame, fps, phaseOffset);
    const blendLen = kf.blendFrames ?? (i === 0 ? 0 : 12);
    const elapsed = frame - kf.atFrame;
    if (blendLen > 0 && elapsed < blendLen) {
      state = blendPose(state, target, elapsed / blendLen);
    } else {
      state = target;
    }
  }
  return state;
}

/**
 * Evaluate a natural quintic-eased locomotion path between two world positions.
 * Provides smooth acceleration, steady walking/running, and walk-to-idle settling without sliding or pose snaps.
 */
export function evaluateWalkPath(
  from: Vec3Tuple,
  to: Vec3Tuple,
  progress: number,
  options?: WalkPathOptions,
): WalkPathResult {
  const raw = clamp01(progress);
  const eased = smootherstep(raw);
  const dx = to[0] - from[0];
  const dz = to[2] - from[2];
  const distXZ = Math.hypot(dx, dz);
  const pathRotY = distXZ > 0.001 ? Math.atan2(dx, dz) : (options?.fallbackRotY ?? 0);

  const window = Math.max(0.02, Math.min(0.45, options?.settleWindow ?? 0.16));
  const rampIn = raw < window ? smootherstep(raw / window) : 1;
  const settleProgress = raw > 1 - window ? smootherstep((raw - (1 - window)) / window) : 0;
  const strideWeight = distXZ > 0.05 ? clamp01(rampIn * (1 - settleProgress)) : 0;

  let rotY = pathRotY;
  if (options?.fromRotY !== undefined && raw < window) {
    rotY = lerpAngleShortest(options.fromRotY, pathRotY, rampIn);
  }
  if (options?.endRotY !== undefined && raw > 1 - window) {
    rotY = lerpAngleShortest(rotY, options.endRotY, settleProgress);
  }

  const thresh = options?.stopThreshold ?? 0.02;
  // Normalized quintic derivative: 30*r^2*(1-r)^2 / 1.875 = 16*r^2*(1-r)^2 in [0, 1]
  const speedFactor = distXZ > 0.05 ? clamp01(16 * raw * raw * (1 - raw) * (1 - raw)) : 0;
  const isMoving = raw > thresh && raw < 1 - thresh && distXZ > 0.05;

  const movePose = options?.movePose ?? 'walk';
  const startPose = options?.startPose ?? 'idle';
  const endPose = options?.endPose ?? 'idle';
  const suggestedPose: PoseName = isMoving
    ? movePose
    : raw <= thresh
      ? startPose
      : endPose;

  return {
    position: [
      from[0] + dx * eased,
      from[1] + (to[1] - from[1]) * eased,
      from[2] + dz * eased,
    ],
    rotY,
    isMoving,
    speedFactor,
    strideWeight,
    settleProgress,
    suggestedPose,
    evaluateRigPose: (frame: number, fps: number, phaseOffset = 0) =>
      evaluateWalkPose(raw, frame, fps, {
        movePose,
        startPose,
        endPose,
        settleWindow: window,
        phaseOffset,
      }),
  };
}

export function evaluatePose(
  pose: PoseName,
  frame: number,
  fps: number,
  phaseOffset = 0,
): RigPoseState {
  const safeFrame = Number.isFinite(frame) ? frame : 0;
  const safeFps = Number.isFinite(fps) && fps > 0 ? fps : 30;
  const safePhase = Number.isFinite(phaseOffset) ? phaseOffset : 0;
  const t = safeFrame / safeFps + safePhase;

  switch (pose) {
    case 'walk': {
      const w = t * 5.6;
      const swing = Math.sin(w);
      // Subtle grounded double-frequency vertical cadence (no pogo-stick hopping)
      const bounce = Math.abs(Math.sin(w)) * 0.055;
      return {
        torsoPosOffset: [0, bounce, 0],
        torsoRot: [0.055, Math.sin(w) * 0.055, Math.sin(w) * 0.02],
        neckRot: [-0.03, -Math.sin(w) * 0.04, 0],
        // Natural opposite arm/leg swing with relaxed shoulder angle
        leftShoulderRot: [-swing * 0.52, 0, 0.06],
        rightShoulderRot: [swing * 0.52, 0, -0.06],
        leftHipRot: [swing * 0.6, 0, 0],
        rightHipRot: [-swing * 0.6, 0, 0],
      };
    }

    case 'run': {
      const w = t * 10.2;
      const swing = Math.sin(w);
      const bounce = Math.abs(Math.sin(w)) * 0.13;
      return {
        torsoPosOffset: [0, bounce, 0],
        torsoRot: [0.18, Math.sin(w) * 0.1, Math.sin(w) * 0.035],
        neckRot: [-0.14, -Math.sin(w) * 0.06, 0],
        leftShoulderRot: [-swing * 0.92 - 0.16, 0, 0.09],
        rightShoulderRot: [swing * 0.92 - 0.16, 0, -0.09],
        leftHipRot: [swing * 0.96, 0, 0],
        rightHipRot: [-swing * 0.96, 0, 0],
      };
    }

    case 'talk': {
      // Natural asymmetric conversational gestures — one hand leads, torso & head stay grounded
      const g1 = Math.sin(t * 3.4);
      const g2 = Math.sin(t * 2.6 + 0.8);
      const nod = Math.sin(t * 4.2) * 0.04;
      return {
        torsoPosOffset: [0, Math.sin(t * 2.0) * 0.015, 0],
        torsoRot: [0.02, Math.sin(t * 1.1) * 0.04, Math.sin(t * 0.9) * 0.012],
        neckRot: [nod - 0.01, Math.sin(t * 1.4) * 0.08, Math.sin(t * 1.1) * 0.025],
        leftShoulderRot: [-0.22 + g1 * 0.14, 0.06, 0.09 + Math.max(0, g1) * 0.06],
        rightShoulderRot: [-0.52 + g2 * 0.22, -0.08, -0.11 - Math.max(0, g2) * 0.08],
        leftHipRot: [-0.02, 0, 0.02],
        rightHipRot: [0.03, 0, -0.02],
      };
    }

    case 'wave': {
      const wave = Math.sin(t * 7.2);
      return {
        torsoPosOffset: [0, Math.sin(t * 2.0) * 0.015, 0],
        torsoRot: [0, 0.06, -0.025],
        neckRot: [-0.02, -0.06, 0.05 + wave * 0.02],
        leftShoulderRot: [0.04, 0, 0.07],
        rightShoulderRot: [-2.05, 0, -0.28 + wave * 0.22],
        leftHipRot: [0, 0, 0.02],
        rightHipRot: [0, 0, -0.02],
      };
    }

    case 'shocked': {
      const tremor = Math.sin(t * 14.0) * 0.015;
      return {
        torsoPosOffset: [tremor * 0.5, 0.04 + Math.abs(Math.sin(t * 5.0)) * 0.025, 0],
        torsoRot: [-0.12, 0, tremor * 0.3],
        neckRot: [-0.1, tremor * 0.8, 0],
        leftShoulderRot: [-1.85, 0.12, 0.26 + tremor],
        rightShoulderRot: [-1.85, -0.12, -0.26 - tremor],
        leftHipRot: [-0.08, 0, 0.04],
        rightHipRot: [-0.08, 0, -0.04],
      };
    }

    case 'scared': {
      const tremble = Math.sin(t * 13.0) * 0.014;
      return {
        torsoPosOffset: [tremble * 0.5, -0.03 + Math.sin(t * 3.2) * 0.012, 0],
        torsoRot: [-0.09, Math.sin(t * 1.4) * 0.035, tremble * 0.25],
        neckRot: [0.05, Math.sin(t * 2.3) * 0.1, 0],
        leftShoulderRot: [-0.95 + tremble, 0.24, -0.18],
        rightShoulderRot: [-0.95 - tremble, -0.24, 0.18],
        leftHipRot: [0.08, 0, 0.04],
        rightHipRot: [-0.06, 0, -0.04],
      };
    }

    case 'think': {
      const sway = Math.sin(t * 1.1) * 0.02;
      return {
        torsoPosOffset: [0, Math.sin(t * 1.8) * 0.012, 0],
        torsoRot: [0.03, -0.06 + sway, 0.015],
        neckRot: [0.09, 0.1 + sway, -0.07],
        leftShoulderRot: [0.08, 0, 0.08],
        rightShoulderRot: [-1.28 + Math.sin(t * 1.8) * 0.025, -0.32, 0.24],
        leftHipRot: [-0.02, 0, 0.02],
        rightHipRot: [0.03, 0, -0.02],
      };
    }

    case 'laugh': {
      const bob = Math.abs(Math.sin(t * 7.5)) * 0.045;
      return {
        torsoPosOffset: [0, bob, 0],
        torsoRot: [-0.1 - Math.sin(t * 7.5) * 0.035, 0, 0],
        neckRot: [-0.12 + Math.sin(t * 7.5) * 0.04, Math.sin(t * 1.8) * 0.05, 0],
        leftShoulderRot: [-0.55 + Math.sin(t * 7.5) * 0.12, 0, 0.22],
        rightShoulderRot: [-0.55 - Math.sin(t * 7.5) * 0.12, 0, -0.22],
        leftHipRot: [0.04, 0, 0.02],
        rightHipRot: [-0.03, 0, -0.02],
      };
    }

    case 'angry': {
      const pulse = Math.sin(t * 4.2) * 0.03;
      return {
        torsoPosOffset: [0, Math.abs(Math.sin(t * 2.2)) * 0.012, 0],
        torsoRot: [0.1, Math.sin(t * 1.4) * 0.025, 0],
        neckRot: [0.06, 0, Math.sin(t * 1.8) * 0.025],
        leftShoulderRot: [-0.28 + pulse, 0, 0.18],
        rightShoulderRot: [-0.28 - pulse, 0, -0.18],
        leftHipRot: [-0.07, 0, 0.04],
        rightHipRot: [0.08, 0, -0.04],
      };
    }

    case 'sad': {
      const sigh = Math.sin(t * 1.4);
      return {
        torsoPosOffset: [0, -0.03 + sigh * 0.012, 0],
        torsoRot: [0.12, 0, 0],
        neckRot: [0.2 + sigh * 0.025, Math.sin(t * 0.6) * 0.05, 0],
        leftShoulderRot: [0.12, 0, 0.04],
        rightShoulderRot: [0.12, 0, -0.04],
        leftHipRot: [0, 0, 0.02],
        rightHipRot: [0, 0, -0.02],
      };
    }

    case 'nod': {
      const nod = Math.sin(t * 3.4) * 0.08;
      return {
        torsoPosOffset: [0, Math.sin(t * 1.8) * 0.012, 0],
        torsoRot: [0.02, Math.sin(t * 0.7) * 0.03, 0],
        neckRot: [0.04 + nod, Math.sin(t * 0.9) * 0.05, 0.02],
        leftShoulderRot: [0.05, 0, 0.06],
        rightShoulderRot: [-0.08, 0, -0.07],
        leftHipRot: [-0.02, 0, 0.02],
        rightHipRot: [0.02, 0, -0.02],
      };
    }

    case 'crossedArms': {
      const breath = Math.sin(t * 1.6);
      return {
        torsoPosOffset: [0, breath * 0.012, 0],
        torsoRot: [-0.02, Math.sin(t * 0.5) * 0.025, 0],
        neckRot: [0.01, Math.sin(t * 0.7) * 0.06, 0],
        leftShoulderRot: [-0.88, 0.5, -0.32],
        rightShoulderRot: [-0.88, -0.5, 0.32],
        leftHipRot: [-0.02, 0, 0.03],
        rightHipRot: [0.02, 0, -0.03],
      };
    }

    case 'point': {
      const pulse = Math.sin(t * 3.2) * 0.035;
      return {
        torsoPosOffset: [0, Math.sin(t * 1.8) * 0.012, 0],
        torsoRot: [0.04, -0.14, 0],
        neckRot: [-0.02, 0.12, 0],
        leftShoulderRot: [0.08, 0, 0.08],
        rightShoulderRot: [-1.38 + pulse, 0.12, -0.06],
        leftHipRot: [-0.05, 0, 0],
        rightHipRot: [0.07, 0, 0],
      };
    }

    case 'sit': {
      return {
        torsoPosOffset: [0, -1.25, 0],
        torsoRot: [0.03, 0, 0],
        neckRot: [0, Math.sin(t * 1.1) * 0.08, 0],
        leftShoulderRot: [-0.32, 0, 0.08],
        rightShoulderRot: [-0.32, 0, -0.08],
        leftHipRot: [-1.45, 0, 0.06],
        rightHipRot: [-1.45, 0, -0.06],
      };
    }

    case 'idle':
    default: {
      // Subtle, grounded stillness with gentle breathing
      const breath = Math.sin(t * 1.8);
      const sway = Math.sin(t * 0.65);
      return {
        torsoPosOffset: [0, breath * 0.014, 0],
        torsoRot: [0.008, sway * 0.025, sway * 0.008],
        neckRot: [breath * 0.018, Math.sin(t * 0.8) * 0.06, Math.sin(t * 0.5) * 0.015],
        leftShoulderRot: [Math.sin(t * 1.2) * 0.03, 0, 0.06 + breath * 0.01],
        rightShoulderRot: [-Math.sin(t * 1.2) * 0.03, 0, -0.06 - breath * 0.01],
        leftHipRot: [-0.01, 0, 0.015],
        rightHipRot: [0.01, 0, -0.015],
      };
    }
  }
}

import React from 'react';
import {
  AbsoluteFill,
  Audio,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import cuesData from '../data/basement-demon-cues.json';
import {SchoolBasement, SchoolHallway} from '../locations';
import {RobloxSeedCharacter} from '../components/RobloxSeedCharacter';
import {ShortsHUD, type CaptionCue} from '../components/ShortsHUD';
import {
  BreakerBoxAndFloodlightsProp,
  ChalkSummoningCircleProp,
  DemonHornsAndAuraProp,
  LivestreamPhoneProp,
  SpellbookProp,
  type LivestreamPhoneMode,
} from '../components/BasementDemonProps';
import {BackpackProp, SodaCanProp} from '../components/SmartboardProps';
import {NoiseMaterial} from '../materials/robloxMaterials';
import {createCharacterFromSeed, type FaceId} from '../assets/catalog';
import {
  createWalkToIdlePoses,
  evaluateWalkPath,
  smootherstep,
  type PoseKeyframeSpec,
} from '../animation/poses';
import {
  CinematicCamera,
  ROOM_CAMERA_BOUNDS,
  clampCameraShot,
  interpolateShot,
  type CameraBounds,
  type CameraShot,
} from '../camera/shotSystem';

const HOLD_END_FRAMES = 15;
export const BASEMENT_DEMON_DURATION = cuesData.durationInFrames + HOLD_END_FRAMES;
const CAPTIONS = cuesData.captions as CaptionCue[];

const TIMINGS = cuesData.beatTimings;
const B = (i: number) => TIMINGS[Math.min(i, TIMINGS.length - 1)];

// Verified interior camera bounds preventing any wall, pillar, or ceiling occlusion
const BASEMENT_BOUNDS: CameraBounds = {
  ...ROOM_CAMERA_BOUNDS.SchoolBasement,
  margin: 0.45,
};
const HALLWAY_BOUNDS: CameraBounds = {
  ...ROOM_CAMERA_BOUNDS.SchoolHallway,
  margin: 0.45,
};

// === MAIN CAST APPEARANCES ===
const KAI_APPEARANCE = {
  outfit: 'Street_Hoodie_Green' as const,
  hair: 'Black_Messy_Anime' as const,
  skinColor: '#F2CCA8',
};

const MALAKOR_APPEARANCE = {
  outfit: 'Dark_Suit_Jacket' as const,
  hair: null,
  skinColor: '#4b2c5e',
};

const TESSA_APPEARANCE = {
  outfit: 'School_Blazer_Girl' as const,
  hair: 'Blonde_Bob' as const,
  hairOffset: [0, 0.05, -0.04] as [number, number, number],
  skinColor: '#F5DEC9',
};

const REX_APPEARANCE = {
  outfit: 'Casual_Bacon_Jacket' as const,
  hair: 'Brown_Floof' as const,
  skinColor: '#F5DEC9',
};

// === SEEDED BACKGROUND PEERS (4-5 per location, distinct outfits) ===
const BASEMENT_PEER_1 = createCharacterFromSeed(8101, {
  outfit: 'Casual_GreyHoodie',
  hair: 'Bacon_Brown',
  face: 'ohMy',
});
const BASEMENT_PEER_2 = createCharacterFromSeed(8102, {
  outfit: 'School_Cardigan',
  hair: 'Cute_Girl',
  face: 'scared',
});
const BASEMENT_PEER_3 = createCharacterFromSeed(8103, {
  outfit: 'Waiter_Vest',
  hair: 'Brown_Floof',
  face: 'shocked',
});
const BASEMENT_PEER_4 = createCharacterFromSeed(8104, {
  outfit: 'Office_RedTie',
  hair: 'Blonde',
  face: 'ohMy',
});
const BASEMENT_PEER_5 = createCharacterFromSeed(8105, {
  outfit: 'Businessman_Suit',
  hair: 'Black_Messy_Anime',
  face: 'confused',
});

const HALL_PEER_1 = createCharacterFromSeed(8201, {
  outfit: 'Casual_GreyHoodie',
  hair: 'Bacon_Brown',
  face: 'happy',
});
const HALL_PEER_2 = createCharacterFromSeed(8202, {
  outfit: 'School_Cardigan',
  hair: 'Cute_Girl',
  face: 'happy',
});
const HALL_PEER_3 = createCharacterFromSeed(8203, {
  outfit: 'Waiter_Vest',
  hair: 'Blonde',
  face: 'closedSmile',
});
const HALL_PEER_4 = createCharacterFromSeed(8204, {
  outfit: 'Office_RedTie',
  hair: 'Black_Messy_Anime',
  face: 'happy',
});

// === SMOOTH POSE TIMELINES ===
const KAI_POSES: PoseKeyframeSpec[] = [
  {atFrame: 0, pose: 'crossedArms', blendFrames: 0},
  {atFrame: B(3).startFrame, pose: 'talk', blendFrames: 10},
  {atFrame: B(3).startFrame + 38, pose: 'crossedArms', blendFrames: 12},
  {atFrame: B(5).startFrame, pose: 'crossedArms', blendFrames: 10},
  ...createWalkToIdlePoses({
    startFrame: B(6).startFrame,
    endFrame: B(6).endFrame - 18,
    movePose: 'walk',
    startPose: 'crossedArms',
    endPose: 'think',
    startBlendFrames: 8,
    settleFrames: 12,
  }),
  {atFrame: B(7).startFrame, pose: 'point', blendFrames: 10},
  {atFrame: B(7).startFrame + 36, pose: 'talk', blendFrames: 10},
  ...createWalkToIdlePoses({
    startFrame: B(8).startFrame,
    endFrame: B(8).startFrame + 40,
    movePose: 'run',
    startPose: 'talk',
    endPose: 'point',
    startBlendFrames: 6,
    settleFrames: 10,
  }),
  {atFrame: B(8).endFrame - 12, pose: 'crossedArms', blendFrames: 12},
  {atFrame: B(10).startFrame, pose: 'crossedArms', blendFrames: 10},
  {atFrame: B(12).startFrame, pose: 'wave', blendFrames: 10},
  {atFrame: B(13).startFrame, pose: 'crossedArms', blendFrames: 12},
  {atFrame: B(13).startFrame + 45, pose: 'laugh', blendFrames: 12},
];

const MALAKOR_POSES: PoseKeyframeSpec[] = [
  {atFrame: 0, pose: 'angry', blendFrames: 0},
  {atFrame: B(2).startFrame, pose: 'angry', blendFrames: 8},
  {atFrame: B(2).startFrame + 44, pose: 'shocked', blendFrames: 10},
  {atFrame: B(3).startFrame, pose: 'idle', blendFrames: 12},
  {atFrame: B(5).startFrame, pose: 'angry', blendFrames: 10},
  {atFrame: B(7).startFrame, pose: 'idle', blendFrames: 12},
  {atFrame: B(8).startFrame + 32, pose: 'shocked', blendFrames: 8},
  {atFrame: B(9).startFrame, pose: 'scared', blendFrames: 10},
  {atFrame: B(10).startFrame, pose: 'scared', blendFrames: 12},
  {atFrame: B(11).startFrame, pose: 'talk', blendFrames: 8},
  {atFrame: B(13).startFrame, pose: 'scared', blendFrames: 12},
];

const TESSA_HALLWAY_POSES: PoseKeyframeSpec[] = [
  {atFrame: B(1).startFrame, pose: 'laugh', blendFrames: 0},
  {atFrame: B(1).startFrame + 34, pose: 'talk', blendFrames: 10},
  {atFrame: B(4).startFrame, pose: 'crossedArms', blendFrames: 10},
  {atFrame: B(12).startFrame, pose: 'run', blendFrames: 6},
];

const REX_HALLWAY_POSES: PoseKeyframeSpec[] = [
  {atFrame: B(1).startFrame, pose: 'laugh', blendFrames: 0},
  {atFrame: B(4).startFrame, pose: 'talk', blendFrames: 10},
  {atFrame: B(4).startFrame + 38, pose: 'shocked', blendFrames: 10},
  {atFrame: B(12).startFrame, pose: 'run', blendFrames: 6},
];

function getBeatIndex(frame: number): number {
  for (let i = 0; i < TIMINGS.length; i++) {
    const nextStart =
      i + 1 < TIMINGS.length ? TIMINGS[i + 1].startFrame : BASEMENT_DEMON_DURATION;
    if (frame < nextStart) return i;
  }
  return TIMINGS.length - 1;
}

/**
 * Grounded 3D selfie-tripod stand for LivestreamPhoneProp so phones are never floating.
 */
const PhoneTripodStand: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  scale?: number;
  mode?: LivestreamPhoneMode;
  phoneHeight?: number;
}> = ({
  position,
  rotationY = 0,
  scale = 1,
  mode = 'tessa_live',
  phoneHeight = 1.85,
}) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    <mesh position={[0, 0.04, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[0.3, 0.36, 0.08, 14]} />
      <NoiseMaterial kind="metal" color="#1e293b" metalness={0.7} roughness={0.35} />
    </mesh>
    <mesh position={[0, phoneHeight / 2, -0.04]} castShadow>
      <cylinderGeometry args={[0.04, 0.055, phoneHeight, 10]} />
      <NoiseMaterial kind="metal" color="#475569" metalness={0.75} roughness={0.3} />
    </mesh>
    <mesh position={[0, phoneHeight, -0.03]} castShadow>
      <boxGeometry args={[0.48 * scale, 0.12, 0.1]} />
      <NoiseMaterial kind="metal" color="#0f172a" metalness={0.7} roughness={0.35} />
    </mesh>
    <LivestreamPhoneProp
      position={[0, phoneHeight + 0.06, 0.03]}
      scale={scale}
      mode={mode}
    />
  </group>
);

type SceneLocation = 'basement' | 'hallway';

/**
 * "She Texted 'Sneak Downstairs Alone'... Then Locked Me With A Demon"
 * 9:16 3D Roblox teen supernatural reversal Short (1080x1920 @ 30fps).
 */
export const BasementDemonShort: React.FC = () => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();

  const beatIdx = getBeatIndex(frame);
  const bt = TIMINGS[beatIdx];
  const nextStart =
    beatIdx + 1 < TIMINGS.length
      ? TIMINGS[beatIdx + 1].startFrame
      : BASEMENT_DEMON_DURATION;
  const shotDur = Math.max(1, nextStart - bt.startFrame);
  const p = Math.max(0, Math.min(1, (frame - bt.startFrame) / shotDur));

  const location: SceneLocation =
    beatIdx === 1 || beatIdx === 4 || beatIdx === 12 ? 'hallway' : 'basement';

  // Breaker & UV floodlights ignite mid-Beat 8 (frame 768) and stay active through Beat 13
  const breakerFlipFrame = B(8).startFrame + 36; // frame 768
  const uvFloodlights = frame >= breakerFlipFrame;
  const doorOpen = beatIdx === 13;

  // Malakor smooth shrink (1.12 -> 0.30) & shadow-aura burn across Beat 8-9
  const shrinkStart = breakerFlipFrame;
  const shrinkEnd = B(9).endFrame;
  const rawBurn = Math.max(
    0,
    Math.min(1, (frame - shrinkStart) / Math.max(1, shrinkEnd - shrinkStart)),
  );
  const uvBurnProgress = frame < shrinkStart ? 0 : rawBurn;
  const malakorScale = 1.12 - (1.12 - 0.3) * smootherstep(uvBurnProgress);

  // Kai defaults (strong composed MC; shades on from Beat 8+)
  let kaiPos: [number, number, number] = [2.6, 0, 1.6];
  let kaiRotY = -2.35;
  let kaiFace: FaceId = 'smug';
  let kaiHeadRot: [number, number, number] = [0, 0, 0];
  const kaiShades = beatIdx >= 8;

  // Malakor defaults inside ChalkSummoningCircleProp
  const malakorPos: [number, number, number] = [-0.6, 0, -4.2];
  let malakorRotY = 0.45;
  let malakorFace: FaceId = 'angry';

  // Tessa & Rex defaults (Hallway)
  let tessaPos: [number, number, number] = [0.3, 0, 1.8];
  let tessaRotY = -0.15;
  let tessaFace: FaceId = 'laugh';

  let rexPos: [number, number, number] = [-2.1, 0, -1.2];
  let rexRotY = 0.25;
  let rexFace: FaceId = 'smug';

  // Camera
  let cam: CameraShot = {pos: [4.4, 3.8, 9.4], lookAt: [0.2, 2.3, -2.8], fov: 56};

  switch (beatIdx) {
    case 0: {
      // Beat 0 (0s hook): Wide basement establishing — Kai composed facing Malakor + background peers visible
      kaiPos = [2.6, 0, 1.6];
      kaiRotY = -2.35;
      kaiFace = 'smug';
      malakorRotY = 0.48;
      malakorFace = 'angry';
      cam = interpolateShot(
        {pos: [4.6, 3.8, 9.6], lookAt: [0.0, 2.3, -3.2], fov: 56},
        {pos: [4.0, 3.6, 8.8], lookAt: [-0.1, 2.3, -3.4], fov: 55},
        p,
        {easing: 'smootherstep', bounds: BASEMENT_BOUNDS},
      );
      break;
    }

    case 1: {
      // Beat 1 (Hallway): Active speaker Tessa bragging on livestream with full Rex, phone & peers uncropped
      tessaPos = [0.3, 0, 1.8];
      tessaRotY = -0.15;
      tessaFace = 'laugh';
      rexPos = [-2.1, 0, -1.2];
      rexRotY = 0.25;
      rexFace = 'smug';
      cam = interpolateShot(
        {pos: [0.2, 3.35, 13.8], lookAt: [0.0, 2.0, 0.2], fov: 48},
        {pos: [0.0, 3.25, 12.8], lookAt: [0.0, 2.0, 0.2], fov: 47},
        p,
        {easing: 'smootherstep', bounds: HALLWAY_BOUNDS},
      );
      break;
    }

    case 2: {
      // Beat 2 (Basement): Active speaker Malakor roaring ("WAIT, WHY AREN'T YOU RUNNING?!") + peers behind
      kaiPos = [2.6, 0, 1.6];
      kaiRotY = -2.35;
      kaiFace = 'smug';
      malakorRotY = 0.45;
      malakorFace = p < 0.55 ? 'angry' : 'shocked';
      cam = interpolateShot(
        {pos: [-2.6, 3.4, 6.2], lookAt: [-0.6, 3.0, -4.4], fov: 54},
        {pos: [-2.0, 3.25, 5.2], lookAt: [-0.6, 3.0, -4.4], fov: 52},
        p,
        {easing: 'smootherstep', bounds: BASEMENT_BOUNDS},
      );
      break;
    }

    case 3: {
      // Beat 3 (MANDATORY ~9s checkpoint @ frame 270): Active speaker Kai calm/smug with Malakor & peers behind
      kaiPos = [2.6, 0, 1.6];
      kaiRotY = -0.35;
      kaiFace = 'smug';
      kaiHeadRot = [0, 0.1, 0];
      malakorRotY = 0.55;
      malakorFace = 'confused';
      cam = interpolateShot(
        {pos: [4.6, 3.2, 9.6], lookAt: [1.3, 2.15, -1.0], fov: 52},
        {pos: [4.2, 3.1, 8.8], lookAt: [1.3, 2.15, -1.0], fov: 51},
        p,
        {easing: 'smootherstep', bounds: BASEMENT_BOUNDS},
      );
      break;
    }

    case 4: {
      // Beat 4 (Hallway): Active speaker Rex panicking; Tessa & staggered peers cleanly framed inside 9:16
      rexPos = [-0.6, 0, 1.4];
      rexRotY = 0.25;
      rexFace = p < 0.5 ? 'confused' : 'ohMy';
      tessaPos = [1.8, 0, -1.6];
      tessaRotY = -0.35;
      tessaFace = 'confused';
      cam = interpolateShot(
        {pos: [-0.2, 3.3, 13.4], lookAt: [0.0, 2.0, 0.0], fov: 48},
        {pos: [-0.4, 3.2, 12.4], lookAt: [-0.1, 2.0, 0.0], fov: 47},
        p,
        {easing: 'smootherstep', bounds: HALLWAY_BOUNDS},
      );
      break;
    }

    case 5: {
      // Beat 5 (Basement): Active speaker Malakor threatening to curse the grade + peers visible behind
      kaiPos = [2.6, 0, 1.6];
      kaiRotY = -2.35;
      kaiFace = 'smug';
      malakorRotY = 0.4;
      malakorFace = 'angry';
      cam = interpolateShot(
        {pos: [0.4, 3.3, 5.8], lookAt: [-0.6, 2.9, -4.4], fov: 54},
        {pos: [0.8, 3.2, 5.0], lookAt: [-0.6, 2.9, -4.4], fov: 52},
        p,
        {easing: 'smootherstep', bounds: BASEMENT_BOUNDS},
      );
      break;
    }

    case 6: {
      // Beat 6 (Basement): Kai walks smoothly to the dropped Spellbook with smug confidence while peers brace
      const walk = evaluateWalkPath([2.6, 0, 1.6], [3.2, 0, 2.3], p / 0.72, {
        fromRotY: -2.35,
        endRotY: 0.2,
      });
      kaiPos = walk.position;
      kaiRotY = walk.rotY;
      kaiFace = 'smug';
      malakorRotY = 0.45;
      malakorFace = 'angry';
      cam = interpolateShot(
        {pos: [1.4, 3.5, 8.8], lookAt: [2.8, 1.5, 1.8], fov: 50},
        {pos: [2.2, 3.1, 7.8], lookAt: [3.2, 1.3, 2.4], fov: 48},
        p,
        {easing: 'smootherstep', bounds: BASEMENT_BOUNDS},
      );
      break;
    }

    case 7: {
      // Beat 7 (Basement): Kai reads Rule 3 from open Spellbook (angled right so Malakor horns don't clip top-left)
      kaiPos = [3.2, 0, 2.3];
      kaiRotY = 0.2;
      kaiFace = p < 0.5 ? 'smug' : 'yeah';
      malakorRotY = 0.45;
      malakorFace = 'confused';
      cam = interpolateShot(
        {pos: [2.6, 3.0, 9.6], lookAt: [3.6, 1.6, 2.7], fov: 49},
        {pos: [2.2, 2.9, 8.8], lookAt: [3.5, 1.65, 2.5], fov: 47},
        p,
        {easing: 'smootherstep', bounds: BASEMENT_BOUNDS},
      );
      break;
    }

    case 8: {
      // Beat 8 (Basement Climax 1): Kai dashes to right-wall breaker box (3/4 front view, shades + breaker panel visible!)
      const walkP = Math.min(1, p / 0.48);
      const walk = evaluateWalkPath([3.2, 0, 2.3], [8.5, 0, 4.3], walkP, {
        fromRotY: 0.2,
        endRotY: -0.45,
        movePose: 'run',
      });
      kaiPos = walk.position;
      kaiRotY = walk.rotY;
      kaiFace = 'yeah';
      malakorRotY = 0.45;
      malakorFace = uvFloodlights ? 'shocked' : 'angry';
      cam = interpolateShot(
        {pos: [3.8, 3.2, 8.4], lookAt: [8.8, 2.1, 4.8], fov: 52},
        {pos: [4.4, 3.1, 7.8], lookAt: [9.0, 2.15, 4.9], fov: 50},
        p,
        {easing: 'smootherstep', bounds: BASEMENT_BOUNDS},
      );
      break;
    }

    case 9: {
      // Beat 9 (Basement Climax 2): Malakor shrinking under UV floodlight cones while peers watch in awe
      const kaiReturn = evaluateWalkPath([8.5, 0, 4.3], [2.2, 0, -1.8], p, {
        fromRotY: -0.45,
        endRotY: -0.3,
      });
      kaiPos = kaiReturn.position;
      kaiRotY = kaiReturn.rotY;
      kaiFace = 'smug';
      malakorRotY = 0.45;
      malakorFace = p < 0.5 ? 'shocked' : 'scared';
      cam = interpolateShot(
        {pos: [-2.4, 3.4, 5.8], lookAt: [-0.6, 2.5, -4.4], fov: 55},
        {pos: [-1.8, 3.0, 4.4], lookAt: [-0.6, 1.9, -4.4], fov: 52},
        p,
        {easing: 'smootherstep', bounds: BASEMENT_BOUNDS},
      );
      break;
    }

    case 10: {
      // Beat 10 (Basement Climax 3): Kai (shades + crossedArms + smug) + EXPOSED phone + pocket Malakor + peers
      kaiPos = [2.2, 0, -1.8];
      kaiRotY = -0.3;
      kaiFace = 'smug';
      kaiHeadRot = [0, -0.1, 0];
      malakorRotY = 0.45;
      malakorFace = 'scared';
      cam = interpolateShot(
        {pos: [1.5, 2.95, 6.2], lookAt: [0.6, 1.5, -2.8], fov: 50},
        {pos: [1.3, 2.85, 5.4], lookAt: [0.55, 1.45, -2.9], fov: 49},
        p,
        {easing: 'smootherstep', bounds: BASEMENT_BOUNDS},
      );
      break;
    }

    case 11: {
      // Beat 11 (Basement Twist): Pocket Malakor + full EXPOSED phone cleanly framed without right-edge arm crop
      kaiPos = [2.5, 0, -2.6];
      kaiRotY = -0.85;
      kaiFace = 'laugh';
      malakorRotY = 0.35;
      malakorFace = 'crying';
      cam = interpolateShot(
        {pos: [-0.1, 2.3, 2.8], lookAt: [-0.05, 1.15, -3.2], fov: 46},
        {pos: [-0.2, 2.15, 2.2], lookAt: [-0.1, 1.1, -3.4], fov: 44},
        p,
        {easing: 'smootherstep', bounds: BASEMENT_BOUNDS},
      );
      break;
    }

    case 12: {
      // Beat 12 (Hallway Finale 1): Tessa & Rex bolt down hallway cleanly clear of tripod while Kai & class cheer
      const tessaRun = evaluateWalkPath([-1.85, 0, -2.0], [-1.85, 0, 10.5], p, {
        fromRotY: 0,
        endRotY: 0,
        movePose: 'run',
      });
      const rexRun = evaluateWalkPath([1.55, 0, -3.5], [1.55, 0, 9.2], p, {
        fromRotY: 0,
        endRotY: 0,
        movePose: 'run',
      });
      tessaPos = tessaRun.position;
      tessaRotY = tessaRun.rotY;
      tessaFace = 'scared';
      rexPos = rexRun.position;
      rexRotY = rexRun.rotY;
      rexFace = 'shocked';

      kaiPos = [0, 0, -7.2];
      kaiRotY = 0;
      kaiFace = 'yeah';

      cam = interpolateShot(
        {pos: [0.2, 3.6, 16.5], lookAt: [0, 2.1, -1.0], fov: 50},
        {pos: [0.0, 3.4, 15.2], lookAt: [0, 2.1, -1.5], fov: 49},
        p,
        {easing: 'smootherstep', bounds: HALLWAY_BOUNDS},
      );
      break;
    }

    case 13:
    default: {
      // Beat 13 (Basement Finale 2): Widened finale showing Kai, pocket Malakor, open doorway, and cheering peers
      kaiPos = [1.8, 0, 0.2];
      kaiRotY = 0.2;
      kaiFace = p < 0.45 ? 'smug' : 'bigSmile';
      malakorRotY = 0.35;
      malakorFace = 'tired';
      cam = interpolateShot(
        {pos: [1.8, 3.4, 9.6], lookAt: [0.8, 2.2, -3.6], fov: 58},
        {pos: [1.4, 3.2, 8.8], lookAt: [0.7, 2.2, -3.8], fov: 57},
        p,
        {easing: 'smootherstep', bounds: BASEMENT_BOUNDS},
      );
      break;
    }
  }

  // Enforce interior camera clamping defensively
  cam = clampCameraShot(
    cam,
    location === 'basement' ? BASEMENT_BOUNDS : HALLWAY_BOUNDS,
  );

  // Basement peer emotional reactions by beat
  const basementPeerFace: FaceId =
    beatIdx >= 13
      ? 'happy'
      : beatIdx >= 10
        ? 'laugh'
        : beatIdx >= 8
          ? 'woah'
          : beatIdx === 6 || beatIdx === 7
            ? 'scared'
            : 'ohMy';

  // Hallway tripod placement per beat (clear of Rex's x=1.55 run path in Beat 12)
  const hallwayTripodPos: [number, number, number] =
    beatIdx === 1
      ? [1.9, 0, 2.1]
      : beatIdx === 4
        ? [2.8, 0, -1.2]
        : [3.85, 0, 4.8];

  return (
    <AbsoluteFill style={{backgroundColor: '#000000'}}>
      <Audio src={staticFile('audio/basement-demon.wav')} />

      <ThreeCanvas width={width} height={height} shadows dpr={[1, 2]}>
        <CinematicCamera {...cam} />

        {/* === LOCATION: SCHOOL BASEMENT === */}
        {location === 'basement' && (
          <>
            <SchoolBasement uvFloodlights={uvFloodlights} doorOpen={doorOpen} />

            {/* Subtle front fill light on Malakor so his dark purple face & expressions stay crisp pre-UV */}
            <pointLight
              position={[0.0, 4.2, -1.8]}
              color="#e9d5ff"
              intensity={uvFloodlights ? 2.5 : 8.5}
              distance={7.5}
              decay={1.2}
            />

            {/* Grounded Ritual & Tech Props */}
            <ChalkSummoningCircleProp
              position={malakorPos}
              radius={2.2}
              uvBlasted={uvFloodlights}
            />
            <DemonHornsAndAuraProp
              position={malakorPos}
              rotationY={malakorRotY}
              scale={malakorScale}
              uvBurnProgress={uvBurnProgress}
            />
            <BreakerBoxAndFloodlightsProp
              breakerPos={[10.12, 2.35, 5.4]}
              breakerRotY={-Math.PI / 2}
              breakerOn={uvFloodlights}
              targetPos={[-0.6, 1.4, -4.2]}
            />
            <SpellbookProp
              position={[3.6, 0, 3.4]}
              rotation={[0, 0.15, 0]}
              scale={1.45}
            />

            {/* Livestream Phone Tripod: near door Beats 0..9, beside pocket Malakor Beats 10..13 */}
            {beatIdx <= 9 ? (
              <PhoneTripodStand
                position={[4.8, 0, -6.4]}
                rotationY={-0.35}
                scale={1.1}
                mode="tessa_live"
                phoneHeight={1.85}
              />
            ) : (
              <PhoneTripodStand
                position={[0.45, 0, -1.75]}
                rotationY={0.12}
                scale={1.15}
                mode="exposed"
                phoneHeight={1.6}
              />
            )}

            {/* Extra foreground/midground grounded props (clear of camera lines) */}
            <BackpackProp position={[-5.6, 0, 4.8]} rotationY={0.5} color="#16a34a" />
            <BackpackProp position={[-6.4, 0, 7.2]} rotationY={0.35} color="#dc2626" />
            <BackpackProp position={[4.2, 0, -8.5]} rotationY={0.2} color="#2563eb" />
            <SodaCanProp position={[-8.3, 2.25, 7.4]} color="#a855f7" />
            <SodaCanProp position={[8.3, 2.25, 7.5]} color="#ef4444" />

            {/* 5 Seeded Background Peers staged inside visible 9:16 basement frustum (>= 3.0u apart) */}
            <RobloxSeedCharacter
              {...BASEMENT_PEER_1}
              poses={[
                {atFrame: 0, pose: 'shocked', blendFrames: 0},
                {atFrame: B(6).startFrame, pose: 'scared', blendFrames: 12},
                {atFrame: B(10).startFrame, pose: 'laugh', blendFrames: 12},
                {atFrame: B(13).startFrame, pose: 'wave', blendFrames: 12},
              ]}
              face={basementPeerFace}
              position={[-3.8, 0, -6.2]}
              rotation={[0, 0.55, 0]}
              phaseOffset={0.1}
              rimLight
            />
            <RobloxSeedCharacter
              {...BASEMENT_PEER_2}
              poses={[
                {atFrame: 0, pose: 'scared', blendFrames: 0},
                {atFrame: B(8).startFrame + 36, pose: 'shocked', blendFrames: 10},
                {atFrame: B(10).startFrame, pose: 'wave', blendFrames: 12},
                {atFrame: B(13).startFrame, pose: 'laugh', blendFrames: 12},
              ]}
              face={basementPeerFace}
              position={[2.8, 0, -7.8]}
              rotation={[0, -0.35, 0]}
              phaseOffset={0.35}
              rimLight
            />
            <RobloxSeedCharacter
              {...BASEMENT_PEER_3}
              poses={[
                {atFrame: 0, pose: 'idle', blendFrames: 0},
                {atFrame: B(5).startFrame, pose: 'scared', blendFrames: 12},
                {atFrame: B(10).startFrame, pose: 'laugh', blendFrames: 12},
                {atFrame: B(13).startFrame, pose: 'wave', blendFrames: 12},
              ]}
              face={basementPeerFace}
              position={[5.0, 0, -3.6]}
              rotation={[0, -1.2, 0]}
              phaseOffset={0.6}
              rimLight
            />
            <RobloxSeedCharacter
              {...BASEMENT_PEER_4}
              poses={[
                {atFrame: 0, pose: 'shocked', blendFrames: 0},
                {atFrame: B(6).startFrame, pose: 'think', blendFrames: 12},
                {atFrame: B(10).startFrame, pose: 'nod', blendFrames: 10},
                {atFrame: B(13).startFrame, pose: 'laugh', blendFrames: 12},
              ]}
              face={basementPeerFace}
              position={[-3.6, 0, -2.0]}
              rotation={[0, 1.1, 0]}
              phaseOffset={0.85}
              rimLight
            />
            <RobloxSeedCharacter
              {...BASEMENT_PEER_5}
              poses={[
                {atFrame: 0, pose: 'idle', blendFrames: 0},
                {atFrame: B(6).startFrame, pose: 'scared', blendFrames: 12},
                {atFrame: B(10).startFrame, pose: 'laugh', blendFrames: 12},
                {atFrame: B(13).startFrame, pose: 'wave', blendFrames: 12},
              ]}
              face={basementPeerFace}
              position={[5.8, 0, -7.4]}
              rotation={[0, -0.5, 0]}
              phaseOffset={1.1}
              rimLight
            />

            {/* Malakor (Shadow Demon -> Pocket-Sized Demon) */}
            <RobloxSeedCharacter
              {...MALAKOR_APPEARANCE}
              poses={MALAKOR_POSES}
              face={malakorFace}
              position={malakorPos}
              rotation={[0, malakorRotY, 0]}
              scale={malakorScale}
              rimLight
            />
          </>
        )}

        {/* === LOCATION: SCHOOL HALLWAY === */}
        {location === 'hallway' && (
          <>
            <SchoolHallway tense={beatIdx === 4} />

            {/* Grounded Hallway Props */}
            <PhoneTripodStand
              position={hallwayTripodPos}
              rotationY={beatIdx === 12 ? -0.5 : -0.35}
              scale={1.05}
              mode={beatIdx >= 12 ? 'exposed' : 'tessa_live'}
              phoneHeight={1.85}
            />
            <BackpackProp position={[-3.9, 0, -3.2]} rotationY={1.2} color="#dc2626" />
            <BackpackProp position={[3.9, 0, 0.5]} rotationY={-1.3} color="#16a34a" />
            <BackpackProp position={[-3.9, 0, 5.2]} rotationY={1.4} color="#2563eb" />
            <SodaCanProp position={[-4.6, 0.7, 2.2]} color="#22d3ee" />

            {/* 4 Seeded Hallway Peers (staggered X/Z cleanly, >= 3.2u apart) */}
            <RobloxSeedCharacter
              {...HALL_PEER_1}
              poses={[
                {atFrame: B(1).startFrame, pose: 'talk', blendFrames: 0},
                {atFrame: B(12).startFrame, pose: 'wave', blendFrames: 10},
              ]}
              face={beatIdx === 4 ? 'confused' : 'happy'}
              position={beatIdx === 12 ? [-2.8, 0, -8.8] : [-2.8, 0, -5.0]}
              rotation={[0, 0.25, 0]}
              phaseOffset={0.15}
              rimLight
            />
            <RobloxSeedCharacter
              {...HALL_PEER_2}
              poses={[
                {atFrame: B(1).startFrame, pose: 'wave', blendFrames: 0},
                {atFrame: B(12).startFrame, pose: 'laugh', blendFrames: 10},
              ]}
              face={beatIdx === 4 ? 'ohMy' : 'bigSmile'}
              position={beatIdx === 12 ? [2.8, 0, -9.2] : [0.4, 0, -6.5]}
              rotation={[0, -0.25, 0]}
              phaseOffset={0.4}
              rimLight
            />
            <RobloxSeedCharacter
              {...HALL_PEER_3}
              poses={[
                {atFrame: B(1).startFrame, pose: 'idle', blendFrames: 0},
                {atFrame: B(12).startFrame, pose: 'wave', blendFrames: 10},
              ]}
              face={beatIdx === 4 ? 'confused' : 'closedSmile'}
              position={beatIdx === 12 ? [-2.6, 0, -13.0] : [-2.2, 0, -10.0]}
              rotation={[0, 0.2, 0]}
              phaseOffset={0.7}
              rimLight
            />
            <RobloxSeedCharacter
              {...HALL_PEER_4}
              poses={[
                {atFrame: B(1).startFrame, pose: 'nod', blendFrames: 0},
                {atFrame: B(12).startFrame, pose: 'laugh', blendFrames: 10},
              ]}
              face={beatIdx === 4 ? 'ohMy' : 'happy'}
              position={beatIdx === 12 ? [2.7, 0, -13.5] : [2.5, 0, -10.5]}
              rotation={[0, -0.25, 0]}
              phaseOffset={0.95}
              rimLight
            />

            {/* Tessa & Rex */}
            <RobloxSeedCharacter
              {...TESSA_APPEARANCE}
              poses={TESSA_HALLWAY_POSES}
              face={tessaFace}
              position={tessaPos}
              rotation={[0, tessaRotY, 0]}
              rimLight
            />
            <RobloxSeedCharacter
              {...REX_APPEARANCE}
              poses={REX_HALLWAY_POSES}
              face={rexFace}
              position={rexPos}
              rotation={[0, rexRotY, 0]}
              rimLight
            />
          </>
        )}

        {/* === KAI (MC) — present in Basement and Beat 12 Hallway celebration === */}
        {(location === 'basement' || beatIdx === 12) && (
          <RobloxSeedCharacter
            {...KAI_APPEARANCE}
            poses={KAI_POSES}
            face={kaiFace}
            position={kaiPos}
            rotation={[0, kaiRotY, 0]}
            headRotOffset={kaiHeadRot}
            wearingShades={kaiShades}
            rimLight
          />
        )}
      </ThreeCanvas>

      <ShortsHUD captions={CAPTIONS} />
    </AbsoluteFill>
  );
};

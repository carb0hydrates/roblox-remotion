import React from 'react';
import {
  AbsoluteFill,
  Audio,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import cuesData from '../data/vip-door-trap-cues.json';
import {RobloxTown, SchoolHallway, VIPLounge} from '../locations';
import {RobloxSeedCharacter} from '../components/RobloxSeedCharacter';
import {ShortsHUD, type CaptionCue} from '../components/ShortsHUD';
import {
  AudioVisualCartProp,
  BackpackProp,
  SodaCanProp,
  TabletDeviceProp,
} from '../components/SmartboardProps';
import {createCharacterFromSeed, type FaceId} from '../assets/catalog';
import {
  createWalkToIdlePoses,
  evaluateWalkPath,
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
export const VIP_DOOR_TRAP_DURATION = cuesData.durationInFrames + HOLD_END_FRAMES;
const CAPTIONS = cuesData.captions as CaptionCue[];

const TIMINGS = cuesData.beatTimings;
const B = (i: number) => TIMINGS[Math.min(i, TIMINGS.length - 1)];

const VIP_BOUNDS: CameraBounds = {
  ...ROOM_CAMERA_BOUNDS.VIPLounge,
  margin: 0.45,
};
const HALLWAY_BOUNDS: CameraBounds = {
  ...ROOM_CAMERA_BOUNDS.SchoolHallway,
  margin: 0.45,
};

const NOAH_APPEARANCE = {
  outfit: 'Casual_Bacon_Jacket' as const,
  hair: 'Black_Messy_Anime' as const,
  skinColor: '#F2CCA8',
};

const MIA_APPEARANCE = {
  outfit: 'School_Blazer_Girl' as const,
  hair: 'Blonde_Bob' as const,
  hairOffset: [0, 0.05, -0.04] as [number, number, number],
  skinColor: '#F5DEC9',
};

const TRENT_APPEARANCE = {
  outfit: 'Office_RedTie' as const,
  hair: 'Bacon_Brown' as const,
  hairOffset: [0, 0.05, -0.03] as [number, number, number],
  skinColor: '#F5DEC9',
};

const MARCUS_APPEARANCE = {
  outfit: 'Security_Guard' as const,
  hair: 'Brown_Floof' as const,
  skinColor: '#C68659',
};

// 5 seeded background peers (distinct outfits & >= 3.0 unit spacing)
const VIP_PEER_1 = createCharacterFromSeed(8401, {
  outfit: 'Street_Hoodie_Green',
  hair: 'Brown_Floof',
  face: 'happy',
});
const VIP_PEER_2 = createCharacterFromSeed(8402, {
  outfit: 'School_Cardigan',
  hair: 'Brown_Floof',
  face: 'happy',
});
const VIP_PEER_3 = createCharacterFromSeed(8403, {
  outfit: 'Casual_GreyHoodie',
  hair: 'Black_Messy_Anime',
  face: 'closedSmile',
});
const VIP_PEER_4 = createCharacterFromSeed(8404, {
  outfit: 'Waiter_Vest',
  hair: 'Bacon_Brown',
  face: 'neutral',
});
const VIP_PEER_5 = createCharacterFromSeed(8405, {
  outfit: 'Dark_Suit_Jacket',
  hair: 'Brown_Floof',
  face: 'happy',
});

// Smooth pose timelines using blendFrames & createWalkToIdlePoses
const NOAH_POSES: PoseKeyframeSpec[] = [
  {atFrame: 0, pose: 'crossedArms', blendFrames: 0},
  {atFrame: B(5).startFrame, pose: 'talk', blendFrames: 12},
  {atFrame: B(5).startFrame + 42, pose: 'crossedArms', blendFrames: 12},
  {atFrame: B(7).startFrame, pose: 'think', blendFrames: 10},
  {atFrame: B(8).startFrame, pose: 'point', blendFrames: 10},
  {atFrame: B(9).startFrame, pose: 'crossedArms', blendFrames: 12},
  {atFrame: B(11).startFrame, pose: 'laugh', blendFrames: 12},
  ...createWalkToIdlePoses({
    startFrame: B(12).startFrame,
    endFrame: B(12).endFrame,
    movePose: 'walk',
    startPose: 'laugh',
    endPose: 'crossedArms',
    startBlendFrames: 8,
    settleFrames: 14,
  }),
  {atFrame: B(13).startFrame, pose: 'crossedArms', blendFrames: 12},
];

const MIA_POSES: PoseKeyframeSpec[] = [
  {atFrame: 0, pose: 'idle', blendFrames: 0},
  {atFrame: B(2).startFrame, pose: 'talk', blendFrames: 10},
  {atFrame: B(3).startFrame, pose: 'crossedArms', blendFrames: 12},
  ...createWalkToIdlePoses({
    startFrame: B(6).startFrame,
    endFrame: B(7).endFrame,
    movePose: 'walk',
    startPose: 'idle',
    endPose: 'talk',
    startBlendFrames: 8,
    settleFrames: 14,
  }),
  {atFrame: B(8).startFrame, pose: 'idle', blendFrames: 10},
  {atFrame: B(9).startFrame, pose: 'shocked', blendFrames: 10},
  {atFrame: B(10).startFrame, pose: 'laugh', blendFrames: 12},
  {atFrame: B(12).startFrame, pose: 'wave', blendFrames: 12},
  {atFrame: B(13).startFrame, pose: 'laugh', blendFrames: 12},
];

const TRENT_POSES: PoseKeyframeSpec[] = [
  {atFrame: 0, pose: 'angry', blendFrames: 0},
  {atFrame: B(1).startFrame, pose: 'point', blendFrames: 10},
  {atFrame: B(3).startFrame, pose: 'laugh', blendFrames: 10},
  {atFrame: B(3).startFrame + 38, pose: 'point', blendFrames: 10},
  {atFrame: B(4).startFrame, pose: 'crossedArms', blendFrames: 12},
  {atFrame: B(6).startFrame, pose: 'laugh', blendFrames: 10},
  {atFrame: B(8).startFrame, pose: 'crossedArms', blendFrames: 10},
  {atFrame: B(9).startFrame, pose: 'shocked', blendFrames: 8},
  {atFrame: B(10).startFrame, pose: 'scared', blendFrames: 10},
  {atFrame: B(11).startFrame, pose: 'sad', blendFrames: 12},
];

const MARCUS_POSES: PoseKeyframeSpec[] = [
  {atFrame: 0, pose: 'idle', blendFrames: 0},
  ...createWalkToIdlePoses({
    startFrame: B(3).startFrame,
    endFrame: B(3).endFrame,
    movePose: 'walk',
    startPose: 'idle',
    endPose: 'crossedArms',
    startBlendFrames: 8,
    settleFrames: 14,
  }),
  {atFrame: B(4).startFrame, pose: 'point', blendFrames: 10},
  {atFrame: B(5).startFrame, pose: 'think', blendFrames: 12},
  ...createWalkToIdlePoses({
    startFrame: B(8).startFrame,
    endFrame: B(8).endFrame,
    movePose: 'walk',
    startPose: 'think',
    endPose: 'point',
    startBlendFrames: 8,
    settleFrames: 14,
  }),
  {atFrame: B(9).startFrame, pose: 'shocked', blendFrames: 10},
  {atFrame: B(11).startFrame, pose: 'angry', blendFrames: 10},
  {atFrame: B(11).startFrame + 48, pose: 'nod', blendFrames: 12},
  {atFrame: B(12).startFrame, pose: 'crossedArms', blendFrames: 12},
];

function getBeatIndex(frame: number): number {
  for (let i = 0; i < TIMINGS.length; i++) {
    const nextStart =
      i + 1 < TIMINGS.length ? TIMINGS[i + 1].startFrame : VIP_DOOR_TRAP_DURATION;
    if (frame < nextStart) return i;
  }
  return TIMINGS.length - 1;
}

type SceneLocation = 'vipLounge' | 'hallway' | 'exterior';

/**
 * "She Locked The VIP Door With Me... Then Trent Walked In"
 * 9:16 3D Roblox teen VIP lounge status-reversal Short (1080x1920 @ 30fps).
 */
export const VipDoorTrapShort: React.FC = () => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();

  const beatIdx = getBeatIndex(frame);
  const bt = TIMINGS[beatIdx];
  const nextStart =
    beatIdx + 1 < TIMINGS.length ? TIMINGS[beatIdx + 1].startFrame : VIP_DOOR_TRAP_DURATION;
  const shotDur = Math.max(1, nextStart - bt.startFrame);
  const p = Math.max(0, Math.min(1, (frame - bt.startFrame) / shotDur));

  const hallP = Math.max(
    0,
    Math.min(1, (frame - B(6).startFrame) / Math.max(1, B(7).endFrame - B(6).startFrame)),
  );

  let location: SceneLocation = 'vipLounge';
  if (beatIdx === 6 || beatIdx === 7) location = 'hallway';
  else if (beatIdx >= 12) location = 'exterior';

  // Main cast defaults inside VIPLounge (all >= 3.0 units apart)
  let noahPos: [number, number, number] = [-2.2, 0, -5.8];
  let noahRotY = 0.4;
  let noahFace: FaceId = 'smug';
  let noahHeadRot: [number, number, number] = [0, 0, 0];
  const noahShades = beatIdx >= 12;

  let miaPos: [number, number, number] = [0.8, 0, -6.4];
  let miaRotY = -0.3;
  let miaFace: FaceId = 'ohMy';
  let miaHeadRot: [number, number, number] = [0, 0, 0];

  let trentPos: [number, number, number] = [4.2, 0, -2.2];
  let trentRotY = -0.65;
  let trentFace: FaceId = 'angry';

  let marcusPos: [number, number, number] = [11.4, 0, -2.6];
  let marcusRotY = -Math.PI / 2;
  let marcusFace: FaceId = 'neutral';

  const screenMode = beatIdx >= 9 ? 'busted' : 'private_event';
  const alertLights = beatIdx === 9 || beatIdx === 10;
  const doorLocked = beatIdx < 10;
  const scannerStatus =
    beatIdx >= 9 ? 'busted' : beatIdx === 8 ? 'scanning' : 'ready';

  let cam: CameraShot = {pos: [0.6, 4.1, 5.2], lookAt: [0.2, 2.5, -8.2], fov: 58};

  switch (beatIdx) {
    case 0: {
      // Beat 0 (0s hook): Wide establishing VIPLounge showing Noah, Mia, Trent, Scanner & VIP screen
      noahPos = [-2.0, 0, -5.8];
      noahRotY = 0.42;
      noahFace = 'smug';
      miaPos = [1.0, 0, -6.4];
      miaRotY = 0.55;
      miaFace = 'ohMy';
      trentPos = [4.2, 0, -2.2];
      trentRotY = -0.7;
      trentFace = 'angry';
      marcusPos = [11.6, 0, -2.6];
      marcusRotY = -1.55;
      cam = interpolateShot(
        {pos: [0.6, 4.3, 7.6], lookAt: [0.4, 2.5, -7.2], fov: 60},
        {pos: [0.5, 4.1, 6.6], lookAt: [0.4, 2.5, -7.2], fov: 58},
        p,
        {easing: 'smootherstep', bounds: VIP_BOUNDS},
      );
      break;
    }

    case 1: {
      // Beat 1: Active speaker Trent shouting at the VIP entrance (wider environment framing)
      noahFace = 'smug';
      miaFace = 'confused';
      trentPos = [4.2, 0, -2.2];
      trentRotY = -0.7;
      trentFace = 'angry';
      marcusPos = [11.6, 0, -2.6];
      cam = interpolateShot(
        {pos: [-2.4, 3.8, 5.2], lookAt: [4.2, 2.15, -2.6], fov: 52},
        {pos: [-1.6, 3.6, 4.4], lookAt: [4.2, 2.15, -2.6], fov: 50},
        p,
        {easing: 'smootherstep', bounds: VIP_BOUNDS},
      );
      break;
    }

    case 2: {
      // Beat 2: Active speaker Mia calmly defending Noah with lounge & VIP screen visible
      noahFace = 'calmSmile';
      miaPos = [0.8, 0, -6.4];
      miaRotY = 0.55;
      miaFace = 'hmph';
      trentFace = 'angry';
      marcusPos = [11.4, 0, -2.6];
      cam = interpolateShot(
        {pos: [2.8, 3.8, 3.6], lookAt: [0.2, 2.2, -6.4], fov: 52},
        {pos: [2.2, 3.6, 2.8], lookAt: [0.2, 2.2, -6.4], fov: 50},
        p,
        {easing: 'smootherstep', bounds: VIP_BOUNDS},
      );
      break;
    }

    case 3: {
      // Beat 3 (~9s checkpoint @ frame 270): Active speaker Trent calling Security; Marcus walks in!
      noahFace = 'smug';
      miaFace = 'hmph';
      trentPos = [4.2, 0, -2.2];
      trentRotY = -0.65;
      trentFace = p < 0.55 ? 'laugh' : 'angry';
      const walk = evaluateWalkPath([10.5, 0, -2.8], [6.0, 0, -5.8], p, {
        fromRotY: -1.5,
        endRotY: -0.9,
      });
      marcusPos = walk.position;
      marcusRotY = walk.rotY;
      marcusFace = 'hmph';
      cam = interpolateShot(
        {pos: [-2.6, 3.9, 5.2], lookAt: [4.8, 2.15, -3.4], fov: 54},
        {pos: [-1.8, 3.7, 4.4], lookAt: [4.8, 2.15, -3.4], fov: 52},
        p,
        {easing: 'smootherstep', bounds: VIP_BOUNDS},
      );
      break;
    }

    case 4: {
      // Beat 4: Active speaker Marcus confronting Noah (100% unobstructed sightline!)
      noahFace = 'smug';
      miaFace = 'confused';
      trentPos = [1.4, 0, -2.2];
      trentFace = 'smug';
      marcusPos = [6.0, 0, -5.8];
      marcusRotY = -1.2;
      marcusFace = 'hmph';
      cam = interpolateShot(
        {pos: [4.2, 3.6, 0.4], lookAt: [6.0, 2.15, -5.8], fov: 50},
        {pos: [4.4, 3.45, -0.4], lookAt: [6.0, 2.15, -5.8], fov: 49},
        p,
        {easing: 'smootherstep', bounds: VIP_BOUNDS},
      );
      break;
    }

    case 5: {
      // Beat 5: Active speaker Noah calmly countering ("scan Trent's wristband first")
      noahPos = [-2.2, 0, -5.8];
      noahRotY = 0.55;
      noahFace = p < 0.5 ? 'smug' : 'calmSmile';
      miaFace = 'calmSmile';
      trentFace = 'confused';
      marcusPos = [6.0, 0, -5.8];
      marcusRotY = -1.2;
      marcusFace = 'confused';
      cam = interpolateShot(
        {pos: [2.2, 3.7, 3.0], lookAt: [-2.2, 2.2, -5.8], fov: 51},
        {pos: [1.6, 3.5, 2.2], lookAt: [-2.2, 2.2, -5.8], fov: 49},
        p,
        {easing: 'smootherstep', bounds: VIP_BOUNDS},
      );
      break;
    }

    case 6: {
      // Beat 6 (Hallway Flashback 1): Trent flexing fake printed VIP passes by cart (clean separation)
      location = 'hallway';
      trentPos = [-0.7, 0, -2.5];
      trentRotY = 0.35;
      trentFace = 'laugh';
      noahPos = [1.4, 0, -7.0];
      noahRotY = -0.55;
      noahFace = 'smug';
      const miaWalk = evaluateWalkPath([-2.4, 0, -9.2], [-2.3, 0, -6.5], hallP, {
        fromRotY: 0.25,
        endRotY: 0.35,
      });
      miaPos = miaWalk.position;
      miaRotY = miaWalk.rotY;
      miaFace = 'confused';
      cam = interpolateShot(
        {pos: [1.8, 3.8, 4.8], lookAt: [-1.1, 2.1, -3.2], fov: 54},
        {pos: [1.4, 3.6, 3.8], lookAt: [-1.1, 2.1, -3.2], fov: 52},
        p,
        {easing: 'smootherstep', bounds: HALLWAY_BOUNDS},
      );
      break;
    }

    case 7: {
      // Beat 7 (Hallway Flashback 2): Noah & Mia inspecting security scanner (Trent clear behind cam)
      location = 'hallway';
      trentPos = [-1.4, 0, 1.5];
      trentRotY = 0.45;
      trentFace = 'smug';
      noahPos = [1.4, 0, -7.0];
      noahRotY = -0.4;
      noahFace = 'smug';
      noahHeadRot = [0, -0.15, 0];
      const miaWalk = evaluateWalkPath([-2.4, 0, -9.2], [-2.3, 0, -6.5], hallP, {
        fromRotY: 0.25,
        endRotY: 0.35,
      });
      miaPos = miaWalk.position;
      miaRotY = miaWalk.rotY;
      miaFace = 'calmSmile';
      cam = interpolateShot(
        {pos: [-1.0, 3.6, -1.2], lookAt: [1.0, 2.1, -7.0], fov: 54},
        {pos: [-0.8, 3.45, -2.0], lookAt: [1.1, 2.15, -7.0], fov: 53},
        p,
        {easing: 'smootherstep', bounds: HALLWAY_BOUNDS},
      );
      break;
    }

    case 8: {
      // Beat 8 (Turning Point): Noah centered pointing toward Scanner Podium
      noahPos = [-2.2, 0, -5.8];
      noahRotY = 0.65;
      noahFace = 'yeah';
      miaPos = [0.6, 0, -6.4];
      miaRotY = 0.35;
      miaFace = 'happy';
      trentPos = [3.4, 0, -3.8];
      trentRotY = -0.45;
      trentFace = 'confused';
      const walk = evaluateWalkPath([6.0, 0, -5.8], [4.2, 0, -7.2], p, {
        fromRotY: -1.2,
        endRotY: -0.7,
      });
      marcusPos = walk.position;
      marcusRotY = walk.rotY;
      marcusFace = 'neutral';
      cam = interpolateShot(
        {pos: [0.4, 3.8, 2.8], lookAt: [-1.4, 2.2, -6.0], fov: 54},
        {pos: [0.0, 3.6, 2.0], lookAt: [-1.2, 2.2, -6.0], fov: 52},
        p,
        {easing: 'smootherstep', bounds: VIP_BOUNDS},
      );
      break;
    }

    case 9: {
      // Beat 9 (Climax 1): Wide shot showing full BUSTED screen, Scanner Podium, Noah, Mia, Trent & Marcus
      noahPos = [-2.2, 0, -5.8];
      noahRotY = 0.45;
      noahFace = 'smug';
      miaPos = [0.5, 0, -6.4];
      miaRotY = 0.25;
      miaFace = 'shocked';
      trentPos = [3.4, 0, -3.8];
      trentRotY = -0.5;
      trentFace = 'shocked';
      marcusPos = [4.4, 0, -7.2];
      marcusRotY = -0.6;
      marcusFace = 'shocked';
      cam = interpolateShot(
        {pos: [0.6, 4.3, 7.2], lookAt: [0.5, 2.5, -7.4], fov: 62},
        {pos: [0.6, 4.1, 6.4], lookAt: [0.5, 2.55, -7.6], fov: 61},
        p,
        {easing: 'smootherstep', bounds: VIP_BOUNDS},
      );
      break;
    }

    case 10: {
      // Beat 10 (Climax 2): Active speaker Trent panicking ("MY DAD'S CARD!") with wide room context
      noahPos = [-2.2, 0, -5.8];
      noahRotY = 0.6;
      noahFace = 'laugh';
      miaPos = [0.5, 0, -6.4];
      miaRotY = 0.45;
      miaFace = 'laugh';
      trentPos = [3.4, 0, -3.8];
      trentRotY = -0.55;
      trentFace = p < 0.5 ? 'scared' : 'ohMy';
      marcusPos = [4.4, 0, -7.2];
      marcusRotY = -0.45;
      marcusFace = 'angry';
      cam = interpolateShot(
        {pos: [-1.8, 3.8, 4.2], lookAt: [3.2, 2.15, -4.4], fov: 52},
        {pos: [-1.2, 3.6, 3.4], lookAt: [3.2, 2.2, -4.4], fov: 50},
        p,
        {easing: 'smootherstep', bounds: VIP_BOUNDS},
      );
      break;
    }

    case 11: {
      // Beat 11 (Climax 3): Wide two-shot of Marcus, Noah & BUSTED screen ("welcome home, boss")
      noahPos = [-2.2, 0, -5.8];
      noahRotY = 0.65;
      noahFace = 'yeah';
      miaPos = [0.5, 0, -6.4];
      miaRotY = 0.4;
      miaFace = 'bigSmile';
      trentPos = [3.6, 0, -2.6];
      trentRotY = 1.2;
      trentFace = 'crying';
      marcusPos = [4.4, 0, -6.8];
      marcusRotY = p < 0.45 ? -0.25 : -1.25;
      marcusFace = p < 0.45 ? 'angry' : 'calmSmile';
      cam = interpolateShot(
        {pos: [0.2, 4.0, 6.0], lookAt: [0.9, 2.3, -6.8], fov: 58},
        {pos: [0.4, 3.8, 5.2], lookAt: [0.9, 2.3, -6.8], fov: 56},
        p,
        {easing: 'smootherstep', bounds: VIP_BOUNDS},
      );
      break;
    }

    case 12: {
      // Beat 12 (Finale 1): Golden sunset street; wide shot showing Noah, Mia, Trent & cheering squad
      location = 'exterior';
      const walk = evaluateWalkPath([0, 0.02, -3.5], [0, 0.02, 0.0], p, {
        fromRotY: 0,
        endRotY: 0.12,
      });
      noahPos = walk.position;
      noahRotY = walk.rotY;
      noahFace = 'yeah';
      miaPos = [-2.6, 0.02, -2.0];
      miaRotY = 0.55;
      miaFace = 'happy';
      trentPos = [-4.2, 0.18, -5.5];
      trentRotY = 0.45;
      trentFace = 'tired';
      marcusPos = [4.2, 0.18, -5.5];
      marcusRotY = -0.35;
      marcusFace = 'calmSmile';
      cam = interpolateShot(
        {pos: [1.6, 3.9, 8.1], lookAt: [0, 2.1, -2.0], fov: 56},
        {pos: [1.2, 3.6, 7.6], lookAt: [0, 2.1, -1.2], fov: 55},
        p,
        {easing: 'smootherstep'},
      );
      break;
    }

    case 13:
    default: {
      // Beat 13 (Finale 2): Noah mic-drop in shades with Mia & cheering squad cleanly framed
      location = 'exterior';
      noahPos = [0, 0.02, 0.0];
      noahRotY = 0.12;
      noahFace = p < 0.45 ? 'smug' : 'yeah';
      miaPos = [-2.6, 0.02, -2.0];
      miaRotY = 0.55;
      miaFace = 'laugh';
      trentPos = [-4.2, 0.18, -5.5];
      trentRotY = 0.45;
      trentFace = 'hmph';
      marcusPos = [4.2, 0.18, -5.5];
      marcusRotY = -0.35;
      marcusFace = 'closedSmile';
      cam = interpolateShot(
        {pos: [1.4, 3.5, 7.8], lookAt: [0, 2.1, -0.8], fov: 56},
        {pos: [-1.2, 3.4, 7.6], lookAt: [0, 2.1, -0.8], fov: 55},
        p,
        {easing: 'smootherstep'},
      );
      break;
    }
  }

  if (location === 'vipLounge') {
    cam = clampCameraShot(cam, VIP_BOUNDS);
  } else if (location === 'hallway') {
    cam = clampCameraShot(cam, HALLWAY_BOUNDS);
  }

  return (
    <AbsoluteFill style={{backgroundColor: '#000000'}}>
      <Audio src={staticFile('audio/vip-door-trap.wav')} />

      <ThreeCanvas width={width} height={height} shadows dpr={[1, 2]}>
        <CinematicCamera {...cam} />

        {/* === ENVIRONMENTS & GROUNDED 3D PROPS === */}
        {location === 'vipLounge' && (
          <>
            <VIPLounge
              screenMode={screenMode}
              alertLights={alertLights}
              doorLocked={doorLocked}
              scannerStatus={scannerStatus}
            />
            {/* Drinks & Tablet on VIP Low Coffee Table (x=-5.4, y=0.89, z=-3.4) */}
            <SodaCanProp position={[-5.35, 0.89, -4.0]} color="#e879f9" />
            <SodaCanProp position={[-5.45, 0.89, -2.8]} color="#22d3ee" />
            <TabletDeviceProp
              position={[-5.3, 0.92, -3.4]}
              rotation={[-Math.PI / 2, 0, 0.25]}
              scale={0.72}
              kind={beatIdx >= 9 ? 'mirroring' : 'chat'}
            />
            {/* Drinks on VIP Bar Counter (x=8.2, y=1.98, z=4.4) */}
            <SodaCanProp position={[8.0, 1.98, 3.6]} color="#f59e0b" />
            <SodaCanProp position={[8.1, 1.98, 5.0]} color="#ef4444" />
            {/* Grounded Backpacks clear of booths/characters */}
            <BackpackProp position={[-4.2, 0, -8.8]} rotationY={0.4} color="#2563eb" />
            <BackpackProp position={[5.6, 0, 7.2]} rotationY={-0.6} color="#16a34a" />
          </>
        )}

        {location === 'hallway' && (
          <>
            <SchoolHallway />
            <AudioVisualCartProp position={[-2.5, 0, -3.0]} rotationY={0.25} />
            <TabletDeviceProp
              position={[-2.35, 2.35, -2.7]}
              rotation={[-0.25, 0.25, 0]}
              scale={0.95}
              kind="editing"
            />
            <AudioVisualCartProp position={[2.9, 0, -6.8]} rotationY={-0.3} activeAlert />
            <TabletDeviceProp
              position={[2.75, 2.35, -6.5]}
              rotation={[-0.25, -0.3, 0]}
              scale={0.95}
              kind="mirroring"
            />
            <BackpackProp position={[-4.1, 0, -0.4]} rotationY={1.3} color="#dc2626" />
            <BackpackProp position={[4.1, 0, -4.4]} rotationY={-1.4} color="#16a34a" />
            <BackpackProp position={[-4.1, 0, -9.4]} rotationY={1.5} color="#2563eb" />
            <SodaCanProp position={[-4.6, 0.7, 2.2]} color="#22d3ee" />
          </>
        )}

        {location === 'exterior' && (
          <>
            <RobloxTown mood="golden" hideSigns />
            <BackpackProp position={[-5.2, 0.18, -3.8]} rotationY={0.5} color="#7c3aed" />
            <BackpackProp position={[5.6, 0.18, -3.8]} rotationY={-0.4} color="#16a34a" />
            <SodaCanProp position={[-12.2, 0.78, -7.4]} color="#ef4444" />
          </>
        )}

        {/* === SEEDED BACKGROUND PEERS (4-5 per scene, >= 3.0 spacing) === */}
        {location === 'vipLounge' && (
          <>
            <RobloxSeedCharacter
              {...VIP_PEER_1}
              poses={[{atFrame: 0, pose: 'sit', blendFrames: 0}]}
              face={beatIdx >= 9 ? 'happy' : 'ohMy'}
              position={[-7.3, 0.45, -3.4]}
              rotation={[0, Math.PI / 2, 0]}
              phaseOffset={0.15}
            />
            <RobloxSeedCharacter
              {...VIP_PEER_2}
              poses={[
                {atFrame: 0, pose: 'idle', blendFrames: 0},
                {atFrame: B(9).startFrame, pose: 'laugh', blendFrames: 12},
              ]}
              face={beatIdx >= 9 ? 'laugh' : 'confused'}
              position={[-6.8, 0, 2.2]}
              rotation={[0, 1.15, 0]}
              phaseOffset={0.4}
            />
            <RobloxSeedCharacter
              {...VIP_PEER_3}
              poses={[
                {atFrame: 0, pose: 'talk', blendFrames: 0},
                {atFrame: B(10).startFrame, pose: 'wave', blendFrames: 12},
              ]}
              face={beatIdx >= 9 ? 'happy' : 'closedSmile'}
              position={[6.2, 0, 4.8]}
              rotation={[0, -2.3, 0]}
              phaseOffset={0.7}
            />
            <RobloxSeedCharacter
              {...VIP_PEER_4}
              poses={[
                {atFrame: 0, pose: 'idle', blendFrames: 0},
                {atFrame: B(9).startFrame, pose: 'shocked', blendFrames: 10},
                {atFrame: B(10).startFrame, pose: 'laugh', blendFrames: 12},
              ]}
              face={beatIdx >= 10 ? 'laugh' : beatIdx === 9 ? 'shocked' : 'ohMy'}
              position={[11.6, 0, -4.4]}
              rotation={[0, -1.65, 0]}
              phaseOffset={1.0}
            />
            <RobloxSeedCharacter
              {...VIP_PEER_5}
              poses={[
                {atFrame: 0, pose: 'nod', blendFrames: 0},
                {atFrame: B(10).startFrame, pose: 'laugh', blendFrames: 12},
              ]}
              face={beatIdx >= 10 ? 'happy' : 'confused'}
              position={[12.0, 0, -1.0]}
              rotation={[0, -1.75, 0]}
              phaseOffset={1.3}
            />
          </>
        )}

        {location === 'hallway' && (
          <>
            <RobloxSeedCharacter
              {...VIP_PEER_1}
              poses={[{atFrame: 0, pose: 'talk', blendFrames: 0}]}
              face="happy"
              position={[2.4, 0, -10.5]}
              rotation={[0, -0.55, 0]}
            />
            <RobloxSeedCharacter
              {...VIP_PEER_2}
              poses={[{atFrame: 0, pose: 'idle', blendFrames: 0}]}
              face="happy"
              position={[-2.4, 0, -11.5]}
              rotation={[0, 0.55, 0]}
            />
            <RobloxSeedCharacter
              {...VIP_PEER_3}
              poses={[{atFrame: 0, pose: 'nod', blendFrames: 0}]}
              face="happy"
              position={[2.8, 0, -14.8]}
              rotation={[0, -0.45, 0]}
            />
            <RobloxSeedCharacter
              {...VIP_PEER_4}
              poses={[{atFrame: 0, pose: 'walk', blendFrames: 0}]}
              face="closedSmile"
              position={evaluateWalkPath([-0.2, 0, -18.0], [-0.2, 0, -11.0], hallP).position}
              rotation={[0, 0, 0]}
            />
          </>
        )}

        {location === 'exterior' && (
          <>
            <RobloxSeedCharacter
              {...VIP_PEER_1}
              poses={[
                {atFrame: B(12).startFrame, pose: 'wave', blendFrames: 10},
                {atFrame: B(13).startFrame, pose: 'laugh', blendFrames: 12},
              ]}
              face="happy"
              position={[2.7, 0.02, -1.8]}
              rotation={[0, -0.5, 0]}
              phaseOffset={0.2}
            />
            <RobloxSeedCharacter
              {...VIP_PEER_2}
              poses={[{atFrame: B(12).startFrame, pose: 'wave', blendFrames: 10}]}
              face="happy"
              position={[1.8, 0.18, -6.0]}
              rotation={[0, -0.2, 0]}
              phaseOffset={0.5}
            />
            <RobloxSeedCharacter
              {...VIP_PEER_3}
              poses={[{atFrame: B(12).startFrame, pose: 'laugh', blendFrames: 10}]}
              face="closedSmile"
              position={[6.2, 0.02, -1.8]}
              rotation={[0, -0.5, 0]}
              phaseOffset={0.8}
            />
            <RobloxSeedCharacter
              {...VIP_PEER_4}
              poses={[{atFrame: B(12).startFrame, pose: 'wave', blendFrames: 10}]}
              face="happy"
              position={[-6.4, 0.02, -1.4]}
              rotation={[0, 0.5, 0]}
              phaseOffset={1.1}
            />
          </>
        )}

        {/* === MAIN CAST === */}
        {location !== 'hallway' && (
          <RobloxSeedCharacter
            {...MARCUS_APPEARANCE}
            poses={MARCUS_POSES}
            face={marcusFace}
            position={marcusPos}
            rotation={[0, marcusRotY, 0]}
            rimLight
          />
        )}

        <RobloxSeedCharacter
          {...MIA_APPEARANCE}
          poses={MIA_POSES}
          face={miaFace}
          position={miaPos}
          rotation={[0, miaRotY, 0]}
          headRotOffset={miaHeadRot}
          rimLight
        />

        <RobloxSeedCharacter
          {...TRENT_APPEARANCE}
          poses={TRENT_POSES}
          face={trentFace}
          position={trentPos}
          rotation={[0, trentRotY, 0]}
          rimLight
        />

        <RobloxSeedCharacter
          {...NOAH_APPEARANCE}
          poses={NOAH_POSES}
          face={noahFace}
          position={noahPos}
          rotation={[0, noahRotY, 0]}
          headRotOffset={noahHeadRot}
          wearingShades={noahShades}
          rimLight
        />
      </ThreeCanvas>

      <ShortsHUD captions={CAPTIONS} />
    </AbsoluteFill>
  );
};

import React from 'react';
import {
  AbsoluteFill,
  Audio,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import cuesData from '../data/midnight-bedroom-trap-cues.json';
import {
  DanielBedroom,
  MansionInterior,
  RobloxTown,
  SpinningGoldCoin,
} from '../locations';
import {RobloxSeedCharacter} from '../components/RobloxSeedCharacter';
import {ShortsHUD, type CaptionCue} from '../components/ShortsHUD';
import {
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
export const MIDNIGHT_BEDROOM_TRAP_DURATION =
  cuesData.durationInFrames + HOLD_END_FRAMES;
const CAPTIONS = cuesData.captions as CaptionCue[];

const TIMINGS = cuesData.beatTimings;
const B = (i: number) => TIMINGS[Math.min(i, TIMINGS.length - 1)];

// Interior camera bounds with inward safety margin so walls never occlude frames
const BEDROOM_BOUNDS: CameraBounds = {
  ...ROOM_CAMERA_BOUNDS.DanielBedroom,
  margin: 0.45,
};
const MANSION_HALL_BOUNDS: CameraBounds = {
  ...ROOM_CAMERA_BOUNDS.MansionInterior,
  margin: 0.45,
};
const MANSION_WEST_BOUNDS: CameraBounds = {
  ...ROOM_CAMERA_BOUNDS.MansionWestHallway,
  margin: 0.45,
};

const RYAN_APPEARANCE = {
  outfit: 'Street_Hoodie_Green' as const,
  hair: 'Black_Messy_Anime' as const,
  skinColor: '#F2CCA8',
};

const ELENA_APPEARANCE = {
  outfit: 'School_Blazer_Girl' as const,
  hair: 'Blonde_Bob' as const,
  hairOffset: [0, 0.05, -0.04] as [number, number, number],
  skinColor: '#F5DEC9',
};

const STERLING_APPEARANCE = {
  outfit: 'Mayor_Tuxedo' as const,
  hair: 'Bacon_Brown' as const,
  hairOffset: [0, 0.05, -0.03] as [number, number, number],
  skinColor: '#E6B891',
};

const CHAD_APPEARANCE = {
  outfit: 'Office_RedTie' as const,
  hair: 'Brown_Floof' as const,
  skinColor: '#F5DEC9',
};

// Seeded background characters (security & mansion party guests, distinct outfits)
const BG_GUARD_1 = createCharacterFromSeed(9101, {
  outfit: 'Security_Guard',
  hair: 'Black_Messy_Anime',
  face: 'neutral',
});
const BG_GUARD_2 = createCharacterFromSeed(9102, {
  outfit: 'Police_Dark',
  hair: 'Brown_Floof',
  face: 'hmph',
});
const BG_GUEST_1 = createCharacterFromSeed(9103, {
  outfit: 'School_Cardigan',
  hair: 'Bacon_Brown',
  face: 'ohMy',
});
const BG_GUEST_2 = createCharacterFromSeed(9104, {
  outfit: 'Casual_GreyHoodie',
  hair: 'Brown_Floof',
  face: 'happy',
});
const BG_GUEST_3 = createCharacterFromSeed(9105, {
  outfit: 'Dark_Suit_Jacket',
  hair: 'Black_Messy_Anime',
  face: 'closedSmile',
});

// Smooth pose timelines across all 14 beats
const RYAN_POSES: PoseKeyframeSpec[] = [
  {atFrame: 0, pose: 'crossedArms', blendFrames: 0},
  {atFrame: B(5).startFrame, pose: 'talk', blendFrames: 12},
  {atFrame: B(5).startFrame + 38, pose: 'crossedArms', blendFrames: 12},
  {atFrame: B(7).startFrame, pose: 'talk', blendFrames: 10},
  {atFrame: B(8).startFrame, pose: 'point', blendFrames: 10},
  {atFrame: B(9).startFrame, pose: 'crossedArms', blendFrames: 12},
  {atFrame: B(11).startFrame, pose: 'nod', blendFrames: 10},
  ...createWalkToIdlePoses({
    startFrame: B(12).startFrame,
    endFrame: B(12).endFrame,
    movePose: 'walk',
    startPose: 'nod',
    endPose: 'wave',
    startBlendFrames: 8,
    settleFrames: 14,
  }),
  {atFrame: B(13).startFrame, pose: 'crossedArms', blendFrames: 12},
];

const ELENA_POSES: PoseKeyframeSpec[] = [
  {atFrame: 0, pose: 'shocked', blendFrames: 0},
  {atFrame: B(2).startFrame, pose: 'crossedArms', blendFrames: 12},
  {atFrame: B(3).startFrame, pose: 'talk', blendFrames: 10},
  {atFrame: B(4).startFrame, pose: 'idle', blendFrames: 12},
  {atFrame: B(7).startFrame, pose: 'talk', blendFrames: 10},
  {atFrame: B(8).startFrame, pose: 'crossedArms', blendFrames: 10},
  {atFrame: B(9).startFrame, pose: 'shocked', blendFrames: 10},
  {atFrame: B(10).startFrame, pose: 'laugh', blendFrames: 12},
  {atFrame: B(12).startFrame, pose: 'wave', blendFrames: 12},
  {atFrame: B(13).startFrame, pose: 'laugh', blendFrames: 12},
];

const STERLING_POSES: PoseKeyframeSpec[] = [
  {atFrame: 0, pose: 'point', blendFrames: 0},
  {atFrame: B(1).startFrame, pose: 'angry', blendFrames: 10},
  {atFrame: B(3).startFrame, pose: 'crossedArms', blendFrames: 12},
  {atFrame: B(4).startFrame, pose: 'point', blendFrames: 10},
  {atFrame: B(5).startFrame, pose: 'think', blendFrames: 12},
  {atFrame: B(8).startFrame, pose: 'idle', blendFrames: 10},
  {atFrame: B(9).startFrame, pose: 'shocked', blendFrames: 10},
  {atFrame: B(11).startFrame, pose: 'angry', blendFrames: 10},
  {atFrame: B(11).startFrame + 42, pose: 'nod', blendFrames: 12},
  {atFrame: B(12).startFrame, pose: 'crossedArms', blendFrames: 12},
];

const CHAD_POSES: PoseKeyframeSpec[] = [
  {atFrame: 0, pose: 'laugh', blendFrames: 0},
  {atFrame: B(2).startFrame, pose: 'point', blendFrames: 10},
  {atFrame: B(4).startFrame, pose: 'crossedArms', blendFrames: 12},
  ...createWalkToIdlePoses({
    startFrame: B(6).startFrame,
    endFrame: B(6).endFrame,
    movePose: 'walk',
    startPose: 'crossedArms',
    endPose: 'think',
    startBlendFrames: 8,
    settleFrames: 12,
  }),
  {atFrame: B(8).startFrame, pose: 'crossedArms', blendFrames: 10},
  {atFrame: B(9).startFrame, pose: 'shocked', blendFrames: 8},
  {atFrame: B(10).startFrame, pose: 'scared', blendFrames: 10},
  {atFrame: B(12).startFrame, pose: 'sad', blendFrames: 12},
];

function getBeatIndex(frame: number): number {
  for (let i = 0; i < TIMINGS.length; i++) {
    const nextStart =
      i + 1 < TIMINGS.length
        ? TIMINGS[i + 1].startFrame
        : MIDNIGHT_BEDROOM_TRAP_DURATION;
    if (frame < nextStart) return i;
  }
  return TIMINGS.length - 1;
}

type SceneLocation = 'bedroom' | 'mansionHall' | 'westHall' | 'exterior';

/**
 * "Her Billionaire Dad Caught Me In Her Bedroom At Midnight"
 * 9:16 3D Roblox teen mansion-mystery reversal Short (1080x1920 @ 30fps).
 */
export const MidnightBedroomTrapShort: React.FC = () => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();

  const beatIdx = getBeatIndex(frame);
  const bt = TIMINGS[beatIdx];
  const nextStart =
    beatIdx + 1 < TIMINGS.length
      ? TIMINGS[beatIdx + 1].startFrame
      : MIDNIGHT_BEDROOM_TRAP_DURATION;
  const shotDur = Math.max(1, nextStart - bt.startFrame);
  const p = Math.max(0, Math.min(1, (frame - bt.startFrame) / shotDur));

  let location: SceneLocation = 'mansionHall';
  if (beatIdx <= 3 || beatIdx === 7) location = 'bedroom';
  else if (beatIdx === 6) location = 'westHall';
  else if (beatIdx >= 12) location = 'exterior';

  let ryanPos: [number, number, number] = [-1.4, 0, -1.8];
  let ryanRotY = 0.45;
  let ryanFace: FaceId = 'smug';
  let ryanHeadRot: [number, number, number] = [0, 0, 0];
  const ryanShades = beatIdx >= 12;

  let elenaPos: [number, number, number] = [2.2, 0, -3.4];
  let elenaRotY = -0.35;
  let elenaFace: FaceId = 'ohMy';

  let sterlingPos: [number, number, number] = [3.6, 0, -6.2];
  let sterlingRotY = -0.45;
  let sterlingFace: FaceId = 'angry';

  let chadPos: [number, number, number] = [0.6, 0, 1.8];
  let chadRotY = 2.6;
  let chadFace: FaceId = 'laugh';

  let cam: CameraShot = {pos: [0.5, 4.0, 6.2], lookAt: [0.5, 2.1, -3.5], fov: 56};

  switch (beatIdx) {
    case 0: {
      // Beat 0 (0s hook): Wide bedroom shot — Ryan cool, Elena shocked, Sterling bursting in!
      ryanPos = [-1.8, 0, -2.2];
      ryanRotY = 0.5;
      ryanFace = 'smug';
      elenaPos = [1.6, 0, -3.2];
      elenaRotY = 0.25;
      elenaFace = 'ohMy';
      sterlingPos = [4.0, 0, -5.8];
      sterlingRotY = -0.55;
      sterlingFace = 'angry';
      chadPos = [4.2, 0, -1.6];
      chadRotY = -1.2;
      chadFace = 'laugh';
      cam = interpolateShot(
        {pos: [0.6, 4.1, 7.6], lookAt: [1.0, 2.2, -3.4], fov: 58},
        {pos: [0.6, 3.9, 6.8], lookAt: [1.0, 2.2, -3.4], fov: 56},
        p,
        {easing: 'smootherstep', bounds: BEDROOM_BOUNDS},
      );
      break;
    }

    case 1: {
      // Beat 1: Active speaker Mr. Sterling shouting from the doorway (clear corridor)
      ryanPos = [-1.8, 0, -2.2];
      ryanRotY = 0.5;
      ryanFace = 'smug';
      elenaPos = [1.6, 0, -3.2];
      elenaRotY = 0.25;
      elenaFace = 'confused';
      sterlingPos = [4.0, 0, -5.8];
      sterlingRotY = -0.55;
      sterlingFace = 'angry';
      chadPos = [4.2, 0, -1.6];
      chadRotY = -1.2;
      chadFace = 'smug';
      cam = interpolateShot(
        {pos: [1.5, 3.7, 3.2], lookAt: [3.8, 2.2, -5.6], fov: 53},
        {pos: [1.7, 3.6, 2.4], lookAt: [3.8, 2.2, -5.6], fov: 52},
        p,
        {easing: 'smootherstep', bounds: BEDROOM_BOUNDS},
      );
      break;
    }

    case 2: {
      // Beat 2: Active speaker Chad snitching ("Caught him red-handed!")
      ryanPos = [-1.8, 0, -2.2];
      ryanRotY = 0.4;
      ryanFace = 'smug';
      elenaPos = [1.6, 0, -3.2];
      elenaRotY = 0.25;
      elenaFace = 'hmph';
      sterlingPos = [4.0, 0, -5.8];
      sterlingRotY = -0.45;
      sterlingFace = 'angry';
      chadPos = [4.2, 0, -1.6];
      chadRotY = -0.9;
      chadFace = 'laugh';
      cam = interpolateShot(
        {pos: [-1.4, 3.5, 3.4], lookAt: [4.0, 2.15, -1.6], fov: 50},
        {pos: [-0.8, 3.45, 2.8], lookAt: [4.0, 2.15, -1.6], fov: 49},
        p,
        {easing: 'smootherstep', bounds: BEDROOM_BOUNDS},
      );
      break;
    }

    case 3: {
      // Beat 3: Active speaker Elena defending Ryan
      ryanPos = [-1.8, 0, -2.2];
      ryanRotY = 0.55;
      ryanFace = 'calmSmile';
      elenaPos = [1.6, 0, -3.2];
      elenaRotY = 0.35;
      elenaFace = 'hmph';
      sterlingPos = [4.0, 0, -5.8];
      sterlingRotY = -0.5;
      sterlingFace = 'angry';
      chadPos = [4.2, 0, -1.6];
      chadRotY = -1.2;
      chadFace = 'smug';
      cam = interpolateShot(
        {pos: [-0.6, 3.6, 3.8], lookAt: [1.6, 2.2, -3.2], fov: 50},
        {pos: [-0.2, 3.5, 3.0], lookAt: [1.6, 2.2, -3.2], fov: 49},
        p,
        {easing: 'smootherstep', bounds: BEDROOM_BOUNDS},
      );
      break;
    }

    case 4: {
      // Beat 4 (~9s checkpoint @ frame 270): Mansion Grand Entrance Hall — Sterling on flat floor!
      ryanPos = [-3.2, 0, 2.2];
      ryanRotY = 0.95;
      ryanFace = 'smug';
      elenaPos = [-0.4, 0, 0.2];
      elenaRotY = 0.5;
      elenaFace = 'confused';
      sterlingPos = [3.4, 0, -0.2];
      sterlingRotY = -1.0;
      sterlingFace = 'angry';
      chadPos = [2.8, 0, 3.2];
      chadRotY = -1.4;
      chadFace = 'laugh';
      cam = interpolateShot(
        {pos: [-1.8, 4.0, 7.8], lookAt: [2.4, 2.2, 0.0], fov: 56},
        {pos: [-1.2, 3.85, 7.0], lookAt: [2.6, 2.2, 0.0], fov: 54},
        p,
        {easing: 'smootherstep', bounds: MANSION_HALL_BOUNDS},
      );
      break;
    }

    case 5: {
      // Beat 5: Active speaker Ryan calmly countering ("check your own desk")
      ryanPos = [-3.2, 0, 2.2];
      ryanRotY = 0.95;
      ryanFace = p < 0.5 ? 'smug' : 'calmSmile';
      elenaPos = [-0.4, 0, 0.2];
      elenaRotY = -0.5;
      elenaFace = 'calmSmile';
      sterlingPos = [3.4, 0, -0.2];
      sterlingRotY = -1.0;
      sterlingFace = 'confused';
      chadPos = [2.8, 0, 3.2];
      chadRotY = -1.4;
      chadFace = 'confused';
      cam = interpolateShot(
        {pos: [2.2, 3.8, 7.4], lookAt: [-2.8, 2.2, 1.8], fov: 52},
        {pos: [1.6, 3.6, 6.6], lookAt: [-2.8, 2.2, 1.8], fov: 50},
        p,
        {easing: 'smootherstep', bounds: MANSION_HALL_BOUNDS},
      );
      break;
    }

    case 6: {
      // Beat 6 (West Hallway Flashback 1): Chad sneaking down the West Hallway!
      location = 'westHall';
      const chadWalk = evaluateWalkPath([-20.5, 0, -2.5], [-13.5, 0, -2.5], p, {
        fromRotY: Math.PI / 2,
        endRotY: Math.PI / 2,
      });
      chadPos = chadWalk.position;
      chadRotY = chadWalk.rotY;
      chadFace = 'smug';
      ryanPos = [-10.0, 0, -1.2];
      ryanRotY = -Math.PI / 2;
      ryanFace = 'smug';
      elenaPos = [-10.5, 0, -4.4];
      elenaRotY = -1.2;
      elenaFace = 'confused';
      sterlingPos = [2.0, 0, -4.0];
      cam = interpolateShot(
        {pos: [-11.2, 3.6, -0.4], lookAt: [-16.8, 2.0, -2.5], fov: 56},
        {pos: [-10.8, 3.5, -0.6], lookAt: [-15.2, 2.0, -2.5], fov: 54},
        p,
        {easing: 'smootherstep', bounds: MANSION_WEST_BOUNDS},
      );
      break;
    }

    case 7: {
      // Beat 7 (Bedroom Flashback 2): Ryan & Elena locking the backup drive on the desk
      location = 'bedroom';
      ryanPos = [-1.4, 0, -3.8];
      ryanRotY = 2.6;
      ryanFace = 'calmSmile';
      ryanHeadRot = [0, -0.15, 0];
      elenaPos = [1.8, 0, -4.4];
      elenaRotY = -2.4;
      elenaFace = 'happy';
      sterlingPos = [5.5, 0, -1.5];
      chadPos = [-1.0, 0, 5.5];
      cam = interpolateShot(
        {pos: [2.8, 3.8, 3.2], lookAt: [-0.8, 2.2, -4.8], fov: 54},
        {pos: [2.2, 3.6, 2.4], lookAt: [-0.8, 2.2, -4.8], fov: 52},
        p,
        {easing: 'smootherstep', bounds: BEDROOM_BOUNDS},
      );
      break;
    }

    case 8: {
      // Beat 8 (Turning point): Ryan pointing straight at Chad's backpack!
      ryanPos = [-3.2, 0, 2.2];
      ryanRotY = 1.25;
      ryanFace = 'yeah';
      elenaPos = [-0.4, 0, 0.2];
      elenaRotY = 0.6;
      elenaFace = 'happy';
      sterlingPos = [3.4, 0, -0.2];
      sterlingRotY = -0.3;
      sterlingFace = 'confused';
      chadPos = [2.8, 0, 3.2];
      chadRotY = -1.5;
      chadFace = 'ohMy';
      cam = interpolateShot(
        {pos: [-0.8, 3.9, 8.2], lookAt: [0.4, 2.1, 2.0], fov: 56},
        {pos: [-0.4, 3.7, 7.4], lookAt: [0.6, 2.1, 2.0], fov: 54},
        p,
        {easing: 'smootherstep', bounds: MANSION_HALL_BOUNDS},
      );
      break;
    }

    case 9: {
      // Beat 9 (Climax 1): Glowing gold drive drops out of Chad's bag in front of everyone!
      ryanPos = [-3.2, 0, 2.2];
      ryanRotY = 1.2;
      ryanFace = 'smug';
      elenaPos = [-0.4, 0, 0.2];
      elenaRotY = 0.7;
      elenaFace = 'shocked';
      sterlingPos = [3.4, 0, -0.2];
      sterlingRotY = -0.1;
      sterlingFace = 'shocked';
      chadPos = [2.8, 0, 3.2];
      chadRotY = -0.8;
      chadFace = 'shocked';
      cam = interpolateShot(
        {pos: [-0.6, 4.2, 8.6], lookAt: [2.4, 1.8, 2.4], fov: 58},
        {pos: [-0.2, 3.9, 7.8], lookAt: [2.8, 1.7, 2.6], fov: 56},
        p,
        {easing: 'smootherstep', bounds: MANSION_HALL_BOUNDS},
      );
      break;
    }

    case 10: {
      // Beat 10 (Climax 2): Active speaker Chad panicking ("WAIT NO! HE PLANTED THAT!")
      ryanPos = [-3.2, 0, 2.2];
      ryanRotY = 1.2;
      ryanFace = 'laugh';
      elenaPos = [-0.4, 0, 0.2];
      elenaRotY = 0.7;
      elenaFace = 'laugh';
      sterlingPos = [3.4, 0, -0.2];
      sterlingRotY = -0.15;
      sterlingFace = 'angry';
      chadPos = [2.8, 0, 3.2];
      chadRotY = -0.6;
      chadFace = p < 0.5 ? 'scared' : 'ohMy';
      cam = interpolateShot(
        {pos: [-1.4, 3.6, 7.4], lookAt: [2.8, 2.1, 3.0], fov: 50},
        {pos: [-0.8, 3.5, 6.8], lookAt: [2.8, 2.1, 3.0], fov: 49},
        p,
        {easing: 'smootherstep', bounds: MANSION_HALL_BOUNDS},
      );
      break;
    }

    case 11: {
      // Beat 11 (Climax 3): Active speaker Mr. Sterling ("Guards, throw him out!")
      ryanPos = [-3.2, 0, 2.2];
      ryanRotY = 1.0;
      ryanFace = 'yeah';
      elenaPos = [-0.4, 0, 0.2];
      elenaRotY = 0.6;
      elenaFace = 'bigSmile';
      sterlingPos = [3.4, 0, -0.2];
      sterlingRotY = p < 0.48 ? -0.1 : -1.2;
      sterlingFace = p < 0.48 ? 'angry' : 'calmSmile';
      chadPos = [2.8, 0, 3.2];
      chadRotY = -0.4;
      chadFace = 'crying';
      cam = interpolateShot(
        {pos: [-0.8, 4.0, 7.8], lookAt: [2.0, 2.2, 0.2], fov: 56},
        {pos: [-0.4, 3.8, 7.0], lookAt: [1.8, 2.2, 0.2], fov: 54},
        p,
        {easing: 'smootherstep', bounds: MANSION_HALL_BOUNDS},
      );
      break;
    }

    case 12: {
      // Beat 12 (Finale 1): Golden sunset street — Chad kicked to curb, Ryan & squad celebrating
      location = 'exterior';
      const walk = evaluateWalkPath([0, 0.02, -3.5], [0, 0.02, 0.0], p, {
        fromRotY: 0,
        endRotY: 0.12,
      });
      ryanPos = walk.position;
      ryanRotY = walk.rotY;
      ryanFace = 'yeah';
      elenaPos = [-2.7, 0.02, -2.0];
      elenaRotY = 0.55;
      elenaFace = 'happy';
      chadPos = [-4.4, 0.18, -5.5];
      chadRotY = 0.45;
      chadFace = 'tired';
      sterlingPos = [4.2, 0.18, -5.5];
      sterlingRotY = -0.35;
      sterlingFace = 'calmSmile';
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
      // Beat 13 (Finale 2): Ryan mic-drop in shades with Elena & squad cheering
      location = 'exterior';
      ryanPos = [0, 0.02, 0.0];
      ryanRotY = 0.12;
      ryanFace = p < 0.45 ? 'smug' : 'yeah';
      elenaPos = [-2.7, 0.02, -2.0];
      elenaRotY = 0.55;
      elenaFace = 'laugh';
      chadPos = [-4.4, 0.18, -5.5];
      chadRotY = 0.45;
      chadFace = 'hmph';
      sterlingPos = [4.2, 0.18, -5.5];
      sterlingRotY = -0.35;
      sterlingFace = 'closedSmile';
      cam = interpolateShot(
        {pos: [1.4, 3.5, 7.8], lookAt: [0, 2.1, -0.8], fov: 56},
        {pos: [-1.2, 3.4, 7.6], lookAt: [0, 2.1, -0.8], fov: 55},
        p,
        {easing: 'smootherstep'},
      );
      break;
    }
  }

  if (location === 'bedroom') {
    cam = clampCameraShot(cam, BEDROOM_BOUNDS);
  } else if (location === 'mansionHall') {
    cam = clampCameraShot(cam, MANSION_HALL_BOUNDS);
  } else if (location === 'westHall') {
    cam = clampCameraShot(cam, MANSION_WEST_BOUNDS);
  }

  return (
    <AbsoluteFill style={{backgroundColor: '#000000'}}>
      <Audio src={staticFile('audio/midnight-bedroom-trap.wav')} />

      <ThreeCanvas width={width} height={height} shadows dpr={[1, 2]}>
        <CinematicCamera {...cam} />

        {/* === ENVIRONMENTS & GROUNDED 3D PROPS === */}
        {location === 'bedroom' && (
          <>
            <DanielBedroom
              clockTime="12:04"
              phoneLit
              phoneVibrating={beatIdx === 0}
              doorOpen
            />
            <BackpackProp position={[-2.5, 0, 2.5]} rotationY={0.4} color="#16a34a" />
            <BackpackProp position={[4.5, 0, 2.8]} rotationY={-0.5} color="#dc2626" />
            <SodaCanProp position={[-1.0, 1.98, -6.5]} color="#22d3ee" />
            <TabletDeviceProp
              position={[-2.2, 2.02, -6.4]}
              rotation={[-Math.PI / 2, 0, 0.2]}
              scale={0.68}
              kind="mirroring"
            />
          </>
        )}

        {(location === 'mansionHall' || location === 'westHall') && (
          <>
            <MansionInterior lightsOn showNoteOnTable />
            {/* Chad's backpack + dropped gold drive in Grand Hall */}
            <BackpackProp position={[3.8, 0, 3.6]} rotationY={-0.6} color="#dc2626" />
            <BackpackProp position={[-4.2, 0, 2.6]} rotationY={0.5} color="#16a34a" />
            {beatIdx >= 9 && location === 'mansionHall' && (
              <SpinningGoldCoin position={[1.9, 0.55, 4.1]} scale={0.75} />
            )}
            <TabletDeviceProp
              position={[-14.0, 1.5, -2.5]}
              rotation={[-0.4, 1.2, 0]}
              scale={0.75}
              kind="editing"
            />
            <SodaCanProp position={[-6.2, 0, 3.8]} color="#f59e0b" />
          </>
        )}

        {location === 'exterior' && (
          <>
            <RobloxTown mood="golden" hideSigns />
            <BackpackProp position={[-5.2, 0.18, -3.8]} rotationY={0.5} color="#dc2626" />
            <BackpackProp position={[5.6, 0.18, -3.8]} rotationY={-0.4} color="#16a34a" />
            <SodaCanProp position={[-12.2, 0.78, -7.4]} color="#22d3ee" />
          </>
        )}

        {/* === SEEDED BACKGROUND CHARACTERS (3-5 per scene, >= 2.8 spacing) === */}
        {location === 'bedroom' && (
          <>
            <RobloxSeedCharacter
              {...BG_GUARD_1}
              poses={[{atFrame: 0, pose: 'crossedArms', blendFrames: 0}]}
              face="hmph"
              position={[5.4, 0, -6.4]}
              rotation={[0, -0.7, 0]}
              rimLight
            />
            <RobloxSeedCharacter
              {...BG_GUARD_2}
              poses={[{atFrame: 0, pose: 'idle', blendFrames: 0}]}
              face="neutral"
              position={[-0.2, 0, -6.2]}
              rotation={[0, 0.2, 0]}
              rimLight
            />
            <RobloxSeedCharacter
              {...BG_GUEST_1}
              poses={[{atFrame: 0, pose: 'shocked', blendFrames: 0}]}
              face="ohMy"
              position={[5.4, 0, 1.8]}
              rotation={[0, -2.2, 0]}
              rimLight
            />
          </>
        )}

        {location === 'mansionHall' && (
          <>
            <RobloxSeedCharacter
              {...BG_GUARD_1}
              poses={[
                {atFrame: 0, pose: 'crossedArms', blendFrames: 0},
                {atFrame: B(9).startFrame, pose: 'point', blendFrames: 10},
              ]}
              face={beatIdx >= 9 ? 'angry' : 'neutral'}
              position={[6.4, 0, -1.8]}
              rotation={[0, -1.2, 0]}
              rimLight
            />
            <RobloxSeedCharacter
              {...BG_GUARD_2}
              poses={[{atFrame: 0, pose: 'crossedArms', blendFrames: 0}]}
              face={beatIdx >= 9 ? 'hmph' : 'neutral'}
              position={[-6.4, 0, -1.8]}
              rotation={[0, 1.2, 0]}
              rimLight
            />
            <RobloxSeedCharacter
              {...BG_GUEST_1}
              poses={[
                {atFrame: 0, pose: 'idle', blendFrames: 0},
                {atFrame: B(9).startFrame, pose: 'shocked', blendFrames: 10},
                {atFrame: B(10).startFrame, pose: 'laugh', blendFrames: 12},
              ]}
              face={beatIdx >= 10 ? 'laugh' : 'ohMy'}
              position={[-5.8, 0, 5.8]}
              rotation={[0, 2.2, 0]}
              rimLight
            />
            <RobloxSeedCharacter
              {...BG_GUEST_2}
              poses={[
                {atFrame: 0, pose: 'talk', blendFrames: 0},
                {atFrame: B(10).startFrame, pose: 'laugh', blendFrames: 12},
              ]}
              face={beatIdx >= 10 ? 'happy' : 'confused'}
              position={[5.8, 0, 5.8]}
              rotation={[0, -2.3, 0]}
              rimLight
            />
            <RobloxSeedCharacter
              {...BG_GUEST_3}
              poses={[{atFrame: 0, pose: 'nod', blendFrames: 0}]}
              face={beatIdx >= 10 ? 'happy' : 'closedSmile'}
              position={[2.2, 4.5, -9.8]}
              rotation={[0, 0.1, 0]}
              rimLight
            />
          </>
        )}

        {location === 'westHall' && (
          <>
            <RobloxSeedCharacter
              {...BG_GUARD_1}
              poses={[{atFrame: 0, pose: 'idle', blendFrames: 0}]}
              face="neutral"
              position={[-18.0, 0, -4.2]}
              rotation={[0, 0.5, 0]}
              rimLight
            />
            <RobloxSeedCharacter
              {...BG_GUEST_1}
              poses={[{atFrame: 0, pose: 'talk', blendFrames: 0}]}
              face="happy"
              position={[-7.5, 0, -3.5]}
              rotation={[0, -1.2, 0]}
              rimLight
            />
            <RobloxSeedCharacter
              {...BG_GUEST_2}
              poses={[{atFrame: 0, pose: 'idle', blendFrames: 0}]}
              face="closedSmile"
              position={[-7.2, 0, 2.2]}
              rotation={[0, -1.8, 0]}
              rimLight
            />
          </>
        )}

        {location === 'exterior' && (
          <>
            <RobloxSeedCharacter
              {...BG_GUEST_1}
              poses={[
                {atFrame: B(12).startFrame, pose: 'wave', blendFrames: 10},
                {atFrame: B(13).startFrame, pose: 'laugh', blendFrames: 12},
              ]}
              face="happy"
              position={[2.8, 0.02, -1.8]}
              rotation={[0, -0.5, 0]}
            />
            <RobloxSeedCharacter
              {...BG_GUEST_2}
              poses={[{atFrame: B(12).startFrame, pose: 'wave', blendFrames: 10}]}
              face="happy"
              position={[1.8, 0.18, -6.0]}
              rotation={[0, -0.2, 0]}
            />
            <RobloxSeedCharacter
              {...BG_GUEST_3}
              poses={[{atFrame: B(12).startFrame, pose: 'laugh', blendFrames: 10}]}
              face="closedSmile"
              position={[6.2, 0.02, -1.8]}
              rotation={[0, -0.5, 0]}
            />
            <RobloxSeedCharacter
              {...BG_GUARD_1}
              poses={[{atFrame: B(12).startFrame, pose: 'crossedArms', blendFrames: 10}]}
              face="calmSmile"
              position={[-6.4, 0.02, -1.4]}
              rotation={[0, 0.5, 0]}
            />
          </>
        )}

        {/* === MAIN CAST === */}
        {location !== 'westHall' && (
          <RobloxSeedCharacter
            {...STERLING_APPEARANCE}
            poses={STERLING_POSES}
            face={sterlingFace}
            position={sterlingPos}
            rotation={[0, sterlingRotY, 0]}
            rimLight
          />
        )}

        <RobloxSeedCharacter
          {...ELENA_APPEARANCE}
          poses={ELENA_POSES}
          face={elenaFace}
          position={elenaPos}
          rotation={[0, elenaRotY, 0]}
          rimLight
        />

        <RobloxSeedCharacter
          {...CHAD_APPEARANCE}
          poses={CHAD_POSES}
          face={chadFace}
          position={chadPos}
          rotation={[0, chadRotY, 0]}
          rimLight
        />

        <RobloxSeedCharacter
          {...RYAN_APPEARANCE}
          poses={RYAN_POSES}
          face={ryanFace}
          position={ryanPos}
          rotation={[0, ryanRotY, 0]}
          headRotOffset={ryanHeadRot}
          wearingShades={ryanShades}
          rimLight
        />
      </ThreeCanvas>

      <ShortsHUD captions={CAPTIONS} />
    </AbsoluteFill>
  );
};

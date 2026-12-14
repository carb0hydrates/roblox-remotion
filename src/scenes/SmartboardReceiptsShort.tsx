import React from 'react';
import {
  AbsoluteFill,
  Audio,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import cuesData from '../data/smartboard-receipts-cues.json';
import {SchoolExterior, SchoolHallway, SchoolClassroom} from '../locations';
import {RobloxSeedCharacter} from '../components/RobloxSeedCharacter';
import {ShortsHUD, type CaptionCue} from '../components/ShortsHUD';
import {
  AudioVisualCartProp,
  BackpackProp,
  ClassroomSmartboardOverlay,
  PottedPlantProp,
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
export const SMARTBOARD_RECEIPTS_DURATION =
  cuesData.durationInFrames + HOLD_END_FRAMES;
const CAPTIONS = cuesData.captions as CaptionCue[];

const TIMINGS = cuesData.beatTimings;
const B = (i: number) => TIMINGS[Math.min(i, TIMINGS.length - 1)];

// Interior bounds clamped inside room walls, curtains, bookshelves, and lockers
const CLASSROOM_BOUNDS: CameraBounds = {
  ...ROOM_CAMERA_BOUNDS.SchoolClassroom,
  margin: 0.45,
};
const HALLWAY_BOUNDS: CameraBounds = {
  ...ROOM_CAMERA_BOUNDS.SchoolHallway,
  margin: 0.45,
};

const ZACK_APPEARANCE = {
  outfit: 'Street_Hoodie_Green' as const,
  hair: 'Black_Messy_Anime' as const,
  skinColor: '#F2CCA8',
};

const BRYCE_APPEARANCE = {
  outfit: 'Office_RedTie' as const,
  hair: 'Brown_Floof' as const,
  skinColor: '#F5DEC9',
};

const CHLOE_APPEARANCE = {
  outfit: 'School_Blazer_Girl' as const,
  hair: 'Blonde_Bob' as const,
  hairOffset: [0, 0.05, -0.04] as [number, number, number],
  skinColor: '#F5DEC9',
};

const TEACHER_APPEARANCE = {
  outfit: 'Teacher_Suspenders' as const,
  hair: 'Bacon_Brown' as const,
  hairOffset: [0, 0.06, -0.03] as [number, number, number],
  skinColor: '#E6B891',
};

// Seeded background peers (4-5 per scene, distinct outfits from Zack/Chloe/Bryce)
const CLASS_PEER_1 = createCharacterFromSeed(7201, {
  outfit: 'Waiter_Vest',
  hair: 'Brown_Floof',
  face: 'neutral',
});
const CLASS_PEER_2 = createCharacterFromSeed(7202, {
  outfit: 'Casual_Bacon_Jacket',
  hair: 'Black_Messy_Anime',
  face: 'neutral',
});
const CLASS_PEER_3 = createCharacterFromSeed(7203, {
  outfit: 'School_Cardigan',
  hair: 'Bacon_Brown',
  face: 'neutral',
});
const CLASS_PEER_4 = createCharacterFromSeed(7204, {
  outfit: 'Dark_Suit_Jacket',
  hair: 'Brown_Floof',
  face: 'neutral',
});
const CLASS_PEER_5 = createCharacterFromSeed(7205, {
  outfit: 'Casual_GreyHoodie',
  hair: 'Blonde_Bob',
  face: 'neutral',
});

const HALL_PEER_1 = createCharacterFromSeed(7301, {
  outfit: 'Casual_GreyHoodie',
  hair: 'Bacon_Brown',
  face: 'happy',
});
const HALL_PEER_2 = createCharacterFromSeed(7302, {
  outfit: 'School_Cardigan',
  hair: 'Blonde_Bob',
  face: 'happy',
});
const HALL_PEER_3 = createCharacterFromSeed(7303, {
  outfit: 'Casual_Bacon_Jacket',
  hair: 'Brown_Floof',
  face: 'happy',
});
const HALL_PEER_4 = createCharacterFromSeed(7304, {
  outfit: 'Dark_Suit_Jacket',
  hair: 'Black_Messy_Anime',
  face: 'closedSmile',
});

// Smooth pose timelines across all 14 beats
const ZACK_POSES: PoseKeyframeSpec[] = [
  {atFrame: 0, pose: 'crossedArms', blendFrames: 0},
  {atFrame: B(5).startFrame, pose: 'talk', blendFrames: 12},
  {atFrame: B(6).startFrame, pose: 'crossedArms', blendFrames: 12},
  {atFrame: B(8).startFrame, pose: 'point', blendFrames: 10},
  {atFrame: B(9).startFrame, pose: 'talk', blendFrames: 10},
  {atFrame: B(9).startFrame + 32, pose: 'crossedArms', blendFrames: 12},
  {atFrame: B(11).startFrame, pose: 'laugh', blendFrames: 12},
  ...createWalkToIdlePoses({
    startFrame: B(12).startFrame,
    endFrame: B(12).endFrame,
    movePose: 'walk',
    startPose: 'laugh',
    endPose: 'wave',
    startBlendFrames: 8,
    settleFrames: 14,
  }),
  {atFrame: B(13).startFrame, pose: 'crossedArms', blendFrames: 12},
];

const BRYCE_POSES: PoseKeyframeSpec[] = [
  {atFrame: 0, pose: 'point', blendFrames: 0},
  {atFrame: B(1).startFrame, pose: 'laugh', blendFrames: 10},
  {atFrame: B(2).startFrame, pose: 'crossedArms', blendFrames: 12},
  {atFrame: B(6).startFrame, pose: 'talk', blendFrames: 10},
  {atFrame: B(7).startFrame, pose: 'laugh', blendFrames: 10},
  {atFrame: B(8).startFrame, pose: 'crossedArms', blendFrames: 10},
  {atFrame: B(9).startFrame, pose: 'shocked', blendFrames: 8},
  {atFrame: B(10).startFrame, pose: 'scared', blendFrames: 10},
  {atFrame: B(12).startFrame, pose: 'sad', blendFrames: 12},
];

const CHLOE_POSES: PoseKeyframeSpec[] = [
  {atFrame: 0, pose: 'sit', blendFrames: 0},
  {atFrame: B(2).startFrame, pose: 'shocked', blendFrames: 10},
  {atFrame: B(2).startFrame + 28, pose: 'talk', blendFrames: 10},
  {atFrame: B(3).startFrame, pose: 'sit', blendFrames: 12},
  ...createWalkToIdlePoses({
    startFrame: B(6).startFrame,
    endFrame: B(7).endFrame,
    movePose: 'walk',
    startPose: 'idle',
    endPose: 'idle',
    startBlendFrames: 8,
    settleFrames: 14,
  }),
  {atFrame: B(8).startFrame, pose: 'sit', blendFrames: 10},
  {atFrame: B(10).startFrame, pose: 'laugh', blendFrames: 12},
  {atFrame: B(12).startFrame, pose: 'wave', blendFrames: 12},
  {atFrame: B(13).startFrame, pose: 'laugh', blendFrames: 12},
];

const TEACHER_POSES: PoseKeyframeSpec[] = [
  {atFrame: 0, pose: 'think', blendFrames: 0},
  ...createWalkToIdlePoses({
    startFrame: B(4).startFrame,
    endFrame: B(4).endFrame,
    movePose: 'walk',
    startPose: 'think',
    endPose: 'point',
    startBlendFrames: 8,
    settleFrames: 14,
  }),
  {atFrame: B(5).startFrame, pose: 'crossedArms', blendFrames: 12},
  {atFrame: B(8).startFrame, pose: 'think', blendFrames: 10},
  {atFrame: B(9).startFrame, pose: 'shocked', blendFrames: 10},
  {atFrame: B(11).startFrame, pose: 'angry', blendFrames: 10},
  {atFrame: B(11).startFrame + 35, pose: 'point', blendFrames: 12},
];

function getBeatIndex(frame: number): number {
  for (let i = 0; i < TIMINGS.length; i++) {
    const nextStart =
      i + 1 < TIMINGS.length ? TIMINGS[i + 1].startFrame : SMARTBOARD_RECEIPTS_DURATION;
    if (frame < nextStart) return i;
  }
  return TIMINGS.length - 1;
}

type SceneLocation = 'classroom' | 'hallway' | 'exterior';

/**
 * "He Projected My Spicy Midnight Texts On The Giant Class Smartboard"
 * 9:16 3D Roblox teen school/esports reversal Short (1080x1920 @ 30fps).
 */
export const SmartboardReceiptsShort: React.FC = () => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();

  const beatIdx = getBeatIndex(frame);
  const bt = TIMINGS[beatIdx];
  const nextStart =
    beatIdx + 1 < TIMINGS.length
      ? TIMINGS[beatIdx + 1].startFrame
      : SMARTBOARD_RECEIPTS_DURATION;
  const shotDur = Math.max(1, nextStart - bt.startFrame);
  const p = Math.max(0, Math.min(1, (frame - bt.startFrame) / shotDur));

  // Continuous progress across Hallway Beats 6..7 (zero teleport on Beat 6->7 cut)
  const hallP = Math.max(
    0,
    Math.min(
      1,
      (frame - B(6).startFrame) / Math.max(1, B(7).endFrame - B(6).startFrame),
    ),
  );

  let location: SceneLocation = 'classroom';
  if (beatIdx === 6 || beatIdx === 7) location = 'hallway';
  else if (beatIdx >= 12) location = 'exterior';

  // Zack (MC)
  let zackPos: [number, number, number] = [2.2, 0, -5.6];
  let zackRotY = -0.35;
  let zackFace: FaceId = 'smug';
  let zackHeadRot: [number, number, number] = [0, 0, 0];
  const zackShades = beatIdx >= 12;

  // Bryce (Rival) — >= 3.9 units from both Teacher and Zack
  let brycePos: [number, number, number] = [-1.4, 0, -7.0];
  let bryceRotY = 0.32;
  let bryceFace: FaceId = 'smug';

  // Chloe (Seated at front-left desk [-5.2, 0.22, -1.45] so center Smartboard sightline stays clear!)
  let chloePos: [number, number, number] = [-5.2, 0.22, -1.45];
  let chloeRotY = Math.PI;
  let chloeFace: FaceId = 'ohMy';
  let chloeHeadRot: [number, number, number] = [0, 0, 0];

  // Ms. Vance (Teacher)
  let teacherPos: [number, number, number] = [-6.2, 0, -5.8];
  let teacherRotY = 0.85;
  let teacherFace: FaceId = 'hmph';

  // Classroom visual state
  const smartboardMode = beatIdx >= 9 ? 'bryce_exposed' : 'leaked_dm';
  const classroomDimmed = beatIdx === 9;

  // Camera
  let cam: CameraShot = {pos: [1.8, 4.3, 5.0], lookAt: [0.0, 2.7, -8.8], fov: 56};

  switch (beatIdx) {
    case 0: {
      // Beat 0 (0s hook): Wide unobstructed classroom shot showing full Smartboard, Bryce, Zack & class
      zackPos = [2.2, 0, -5.6];
      zackRotY = -0.38;
      zackFace = 'smug';
      brycePos = [-1.4, 0, -7.0];
      bryceRotY = 0.4;
      bryceFace = 'laugh';
      chloePos = [-5.2, 0.22, -1.45];
      chloeRotY = Math.PI;
      chloeFace = 'ohMy';
      teacherPos = [-5.2, 0, -6.2];
      teacherRotY = 0.85;
      teacherFace = 'confused';
      cam = interpolateShot(
        {pos: [1.0, 4.4, 5.2], lookAt: [-0.4, 2.65, -8.8], fov: 60},
        {pos: [0.6, 4.2, 4.2], lookAt: [-0.4, 2.7, -9.0], fov: 58},
        p,
        {easing: 'smootherstep', bounds: CLASSROOM_BOUNDS},
      );
      break;
    }

    case 1: {
      // Beat 1: Active speaker Bryce mocking Zack in front of smartboard
      zackPos = [2.2, 0, -5.6];
      zackRotY = -0.5;
      zackFace = 'smug';
      brycePos = [-1.4, 0, -7.0];
      bryceRotY = 0.35;
      bryceFace = 'laugh';
      chloeFace = 'ohMy';
      teacherFace = 'hmph';
      cam = interpolateShot(
        {pos: [2.4, 3.7, 2.4], lookAt: [-1.2, 2.2, -7.0], fov: 48},
        {pos: [1.6, 3.5, 1.4], lookAt: [-1.3, 2.3, -7.0], fov: 46},
        p,
        {easing: 'smootherstep', bounds: CLASSROOM_BOUNDS},
      );
      break;
    }

    case 2: {
      // Beat 2 (~9s checkpoint @ frame 270): Chloe centered in open aisle, Zack/Bryce/board unclipped
      zackPos = [2.0, 0, -5.6];
      zackRotY = -0.35;
      zackFace = 'smug';
      brycePos = [-1.4, 0, -7.0];
      bryceRotY = 0.3;
      bryceFace = 'smug';
      chloePos = [-1.8, 0, -0.4];
      chloeRotY = 0.25;
      chloeFace = 'ohMy';
      chloeHeadRot = [0, 0.08, 0];
      teacherFace = 'angry';
      cam = interpolateShot(
        {pos: [0.6, 3.9, 8.2], lookAt: [-0.8, 2.1, -2.6], fov: 56},
        {pos: [0.3, 3.7, 7.2], lookAt: [-0.8, 2.1, -2.6], fov: 55},
        p,
        {easing: 'smootherstep', bounds: CLASSROOM_BOUNDS},
      );
      break;
    }

    case 3: {
      // Beat 3 (9.5s..12.5s): Strong MC Zack in front-right stage, clear of peer sleeves
      zackPos = [2.2, 0, -5.8];
      zackRotY = -0.35;
      zackFace = 'smug';
      brycePos = [-1.4, 0, -7.0];
      bryceRotY = 0.45;
      bryceFace = 'confused';
      chloePos = [-5.2, 0.22, -1.45];
      chloeRotY = Math.PI;
      chloeFace = 'confused';
      teacherFace = 'angry';
      cam = interpolateShot(
        {pos: [2.0, 3.6, 2.2], lookAt: [2.0, 2.1, -5.8], fov: 46},
        {pos: [1.6, 3.4, 1.2], lookAt: [2.1, 2.15, -5.8], fov: 44},
        p,
        {easing: 'smootherstep', bounds: CLASSROOM_BOUNDS},
      );
      break;
    }

    case 4: {
      // Beat 4: Ms. Vance marches across front-left (>= 3.9 units from Bryce) in wide fullBody shot
      zackPos = [2.2, 0, -5.8];
      zackRotY = -0.6;
      zackFace = 'smug';
      brycePos = [-1.4, 0, -7.0];
      bryceRotY = 0.45;
      bryceFace = 'smug';
      chloeFace = 'ohMy';
      const walk = evaluateWalkPath([-6.2, 0, -5.8], [-4.8, 0, -5.0], p, {
        fromRotY: 0.85,
        endRotY: 0.95,
      });
      teacherPos = walk.position;
      teacherRotY = walk.rotY;
      teacherFace = 'angry';
      cam = interpolateShot(
        {pos: [2.6, 3.8, 2.6], lookAt: [-2.8, 2.0, -4.8], fov: 50},
        {pos: [1.8, 3.6, 1.8], lookAt: [-3.0, 2.0, -4.8], fov: 48},
        p,
        {easing: 'smootherstep', bounds: CLASSROOM_BOUNDS},
      );
      break;
    }

    case 5: {
      // Beat 5: Zack calmly counters from distinct front-left-to-right cross-angle
      zackPos = [2.2, 0, -5.8];
      zackRotY = -0.55;
      zackFace = p < 0.5 ? 'smug' : 'happy';
      brycePos = [-1.4, 0, -7.0];
      bryceRotY = 0.5;
      bryceFace = 'confused';
      chloeFace = 'confused';
      teacherPos = [-4.8, 0, -5.0];
      teacherRotY = 0.95;
      teacherFace = 'hmph';
      cam = interpolateShot(
        {pos: [-1.2, 3.4, -0.4], lookAt: [2.2, 2.2, -5.8], fov: 46},
        {pos: [-0.6, 3.25, -1.2], lookAt: [2.2, 2.25, -5.8], fov: 44},
        p,
        {easing: 'smootherstep', bounds: CLASSROOM_BOUNDS},
      );
      break;
    }

    case 6: {
      // Beat 6 (Hallway Flashback 1): Bryce side-by-side with glowing EDIT DM cart + corridor peers
      location = 'hallway';
      brycePos = [-0.7, 0, -2.4];
      bryceRotY = 0.35;
      bryceFace = 'smug';
      zackPos = [1.0, 0, -6.4];
      zackRotY = -0.65;
      zackFace = 'smug';
      const chloeWalk = evaluateWalkPath([-2.2, 0, -7.8], [-2.2, 0, -5.8], hallP, {
        fromRotY: 0.25,
        endRotY: 0.35,
      });
      chloePos = chloeWalk.position;
      chloeRotY = chloeWalk.rotY;
      chloeFace = 'happy';
      cam = interpolateShot(
        {pos: [0.4, 3.8, 5.2], lookAt: [-1.4, 2.1, -4.0], fov: 53},
        {pos: [0.2, 3.6, 4.2], lookAt: [-1.4, 2.1, -3.8], fov: 52},
        p,
        {easing: 'smootherstep', bounds: HALLWAY_BOUNDS},
      );
      break;
    }

    case 7: {
      // Beat 7 (Hallway Flashback 2): Zack side-by-side with glowing BT SYNC cart, clear of Bryce
      location = 'hallway';
      brycePos = [-1.8, 0, -1.4];
      bryceRotY = 0.45;
      bryceFace = 'laugh';
      zackPos = [0.9, 0, -6.4];
      zackRotY = -0.35;
      zackFace = 'smug';
      zackHeadRot = [0, -0.15, 0];
      const chloeWalk = evaluateWalkPath([-2.2, 0, -7.8], [-2.2, 0, -5.8], hallP, {
        fromRotY: 0.25,
        endRotY: 0.35,
      });
      chloePos = chloeWalk.position;
      chloeRotY = chloeWalk.rotY;
      chloeFace = 'closedSmile';
      cam = interpolateShot(
        {pos: [-0.2, 3.6, 0.2], lookAt: [1.5, 2.1, -6.4], fov: 54},
        {pos: [0.0, 3.45, -0.8], lookAt: [1.6, 2.15, -6.4], fov: 53},
        p,
        {easing: 'smootherstep', bounds: HALLWAY_BOUNDS},
      );
      break;
    }

    case 8: {
      // Beat 8 (Classroom Turning Point): Zack points at smartboard ("Show the REAL screen!")
      zackPos = [2.4, 0, -5.6];
      zackRotY = -0.55;
      zackFace = 'happy';
      brycePos = [-1.4, 0, -7.0];
      bryceRotY = 0.45;
      bryceFace = 'confused';
      chloePos = [-5.2, 0.22, -1.45];
      chloeRotY = Math.PI;
      chloeFace = 'ohMy';
      teacherPos = [-4.8, 0, -5.0];
      teacherRotY = 0.95;
      teacherFace = 'confused';
      cam = interpolateShot(
        {pos: [3.2, 3.6, 2.2], lookAt: [1.2, 2.2, -6.2], fov: 47},
        {pos: [2.6, 3.4, 1.4], lookAt: [1.0, 2.3, -6.4], fov: 45},
        p,
        {easing: 'smootherstep', bounds: CLASSROOM_BOUNDS},
      );
      break;
    }

    case 9: {
      // Beat 9 (Climax 1): Full uncropped LIVE MIRROR smartboard above Bryce & Zack (clear center!)
      zackPos = [2.6, 0, -5.6];
      zackRotY = -0.45;
      zackFace = 'smug';
      brycePos = [-2.4, 0, -6.6];
      bryceRotY = 0.25;
      bryceFace = 'shocked';
      chloePos = [-5.2, 0.22, -1.45];
      chloeRotY = Math.PI;
      chloeFace = 'shocked';
      teacherPos = [-5.8, 0, -5.6];
      teacherRotY = 2.0;
      teacherFace = 'shocked';
      cam = interpolateShot(
        {pos: [0.0, 4.0, 2.8], lookAt: [0.0, 2.8, -9.2], fov: 60},
        {pos: [0.0, 3.85, 2.1], lookAt: [0.0, 2.85, -9.4], fov: 62},
        p,
        {easing: 'smootherstep', bounds: CLASSROOM_BOUNDS},
      );
      break;
    }

    case 10: {
      // Beat 10 (Climax 2): Active speaker Bryce panicking!
      zackPos = [2.6, 0, -5.6];
      zackRotY = -0.65;
      zackFace = 'happy';
      brycePos = [-2.2, 0, -6.6];
      bryceRotY = 0.28;
      bryceFace = p < 0.5 ? 'scared' : 'ohMy';
      chloePos = [-2.4, 0, -0.4];
      chloeRotY = 3.0;
      chloeFace = 'laugh';
      teacherPos = [-5.6, 0, -5.2];
      teacherRotY = 2.15;
      teacherFace = 'angry';
      cam = interpolateShot(
        {pos: [2.0, 3.5, 2.2], lookAt: [-1.9, 2.2, -6.6], fov: 47},
        {pos: [1.4, 3.3, 1.0], lookAt: [-2.0, 2.25, -6.6], fov: 45},
        p,
        {easing: 'smootherstep', bounds: CLASSROOM_BOUNDS},
      );
      break;
    }

    case 11: {
      // Beat 11 (Climax 3): Ms. Vance explodes at Bryce while class laughs
      zackPos = [2.6, 0, -5.6];
      zackRotY = -0.7;
      zackFace = 'laugh';
      brycePos = [-2.0, 0, -6.6];
      bryceRotY = -0.8;
      bryceFace = 'crying';
      chloePos = [-2.4, 0, -0.4];
      chloeRotY = 3.0;
      chloeFace = 'closedSmile';
      teacherPos = [-5.4, 0, -5.0];
      teacherRotY = 2.15;
      teacherFace = 'angry';
      cam = interpolateShot(
        {pos: [2.2, 3.6, 2.4], lookAt: [-3.6, 2.15, -5.8], fov: 48},
        {pos: [1.4, 3.4, 1.4], lookAt: [-3.6, 2.15, -5.8], fov: 46},
        p,
        {easing: 'smootherstep', bounds: CLASSROOM_BOUNDS},
      );
      break;
    }

    case 12: {
      // Beat 12 (Finale 1): Sunset SchoolExterior - Zack walks x=0, all peers >=3.2 from walk & >=3.4 apart
      location = 'exterior';
      const walk = evaluateWalkPath([0, 0.18, -2.8], [0, 0.18, 2.6], p, {
        fromRotY: 0,
        endRotY: 0.15,
      });
      zackPos = walk.position;
      zackRotY = walk.rotY;
      zackFace = 'closedSmile';
      brycePos = [-3.6, 0.35, -5.2];
      bryceRotY = 0.25;
      bryceFace = 'tired';
      chloePos = [-3.3, 0.18, 2.0];
      chloeRotY = 0.55;
      chloeFace = 'happy';
      cam = interpolateShot(
        {pos: [1.8, 4.3, 19.2], lookAt: [0, 2.2, -0.4], fov: 54},
        {pos: [1.2, 3.9, 17.6], lookAt: [0, 2.2, -0.2], fov: 53},
        p,
        {easing: 'smootherstep'},
      );
      break;
    }

    case 13:
    default: {
      // Beat 13 (Finale 2): Zack mic-drop line outside Oakwood High at sunset
      location = 'exterior';
      zackPos = [0, 0.18, 2.6];
      zackRotY = 0.15;
      zackFace = p < 0.45 ? 'smug' : 'closedSmile';
      brycePos = [-3.6, 0.35, -5.2];
      bryceRotY = 0.25;
      bryceFace = 'hmph';
      chloePos = [-3.3, 0.18, 2.0];
      chloeRotY = 0.55;
      chloeFace = 'laugh';
      cam = interpolateShot(
        {pos: [2.2, 3.7, 14.6], lookAt: [0, 2.2, 1.4], fov: 49},
        {pos: [-1.8, 3.5, 14.2], lookAt: [0, 2.2, 1.4], fov: 48},
        p,
        {easing: 'smootherstep'},
      );
      break;
    }
  }

  // Enforce interior camera clamping defensively
  if (location === 'classroom') {
    cam = clampCameraShot(cam, CLASSROOM_BOUNDS);
  } else if (location === 'hallway') {
    cam = clampCameraShot(cam, HALLWAY_BOUNDS);
  }

  return (
    <AbsoluteFill style={{backgroundColor: '#000000'}}>
      <Audio src={staticFile('audio/smartboard-receipts.wav')} />

      <ThreeCanvas width={width} height={height} shadows dpr={[1, 2]}>
        <CinematicCamera {...cam} />

        {/* === ENVIRONMENTS === */}
        {location === 'classroom' && (
          <>
            <SchoolClassroom dimmed={classroomDimmed} />
            <ClassroomSmartboardOverlay mode={smartboardMode} />
            <AudioVisualCartProp
              position={[5.2, 0, -9.2]}
              rotationY={-0.3}
              activeAlert={beatIdx >= 9}
            />
            <PottedPlantProp position={[7.8, 0, -9.4]} />
            {/* Grounded backpacks clear of seated arms */}
            <BackpackProp position={[-6.7, 0, -2.5]} rotationY={0.4} color="#dc2626" />
            <BackpackProp position={[1.75, 0, -2.5]} rotationY={-0.3} color="#2563eb" />
            <BackpackProp position={[6.7, 0, -2.5]} rotationY={-0.5} color="#16a34a" />
            <BackpackProp position={[-6.7, 0, 2.8]} rotationY={0.2} color="#7c3aed" />
            {/* Grounded desk & AV cart props */}
            <SodaCanProp position={[-4.6, 1.79, -2.2]} color="#ef4444" />
            <SodaCanProp position={[0.6, 1.79, -2.2]} color="#22d3ee" />
            <SodaCanProp position={[5.7, 1.79, 2.6]} color="#f59e0b" />
            <TabletDeviceProp
              position={[-0.25, 1.83, -2.25]}
              rotation={[-Math.PI / 2, 0, 0.15]}
              scale={0.65}
              kind="chat"
            />
            <TabletDeviceProp
              position={[4.95, 1.83, -2.25]}
              rotation={[-Math.PI / 2, 0, -0.2]}
              scale={0.65}
              kind="chat"
            />
            <TabletDeviceProp
              position={[5.2, 2.11, -9.0]}
              rotation={[-Math.PI / 2, 0, -0.3]}
              scale={0.78}
              kind="mirroring"
            />
          </>
        )}

        {location === 'hallway' && (
          <>
            <SchoolHallway />
            {/* Grounded hallway props + visible tech carts right beside Bryce & Zack */}
            <AudioVisualCartProp position={[-2.7, 0, -2.5]} rotationY={0.25} />
            <TabletDeviceProp
              position={[-2.55, 2.35, -2.2]}
              rotation={[-0.25, 0.25, 0]}
              scale={0.95}
              kind="editing"
            />
            <AudioVisualCartProp
              position={[2.9, 0, -6.4]}
              rotationY={-0.3}
              activeAlert
            />
            <TabletDeviceProp
              position={[2.75, 2.35, -6.1]}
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
            <SchoolExterior mood="sunset" />
            <BackpackProp position={[4.5, 0.18, 0.6]} rotationY={-0.4} color="#16a34a" />
            <BackpackProp position={[-4.5, 0.18, 2.6]} rotationY={0.5} color="#7c3aed" />
            <SodaCanProp position={[-5.2, 0.79, 0.8]} color="#ef4444" />
            <TabletDeviceProp
              position={[5.2, 0.82, 0.5]}
              rotation={[-Math.PI / 2, 0, 0.35]}
              scale={0.8}
              kind="mirroring"
            />
          </>
        )}

        {/* === SEEDED BACKGROUND PEERS (4-5 per location, >= 2.8-3.2 spacing) === */}
        {location === 'classroom' && (
          <>
            {[
              {cfg: CLASS_PEER_2, pos: [5.2, 0.22, -1.45] as [number, number, number]},
              {cfg: CLASS_PEER_3, pos: [-5.2, 0.22, 3.85] as [number, number, number]},
              {cfg: CLASS_PEER_5, pos: [5.2, 0.22, 3.85] as [number, number, number]},
            ].map((s, idx) => {
              const peerFace: FaceId =
                beatIdx >= 10
                  ? 'happy'
                  : beatIdx === 9
                    ? 'shocked'
                    : beatIdx <= 2
                      ? 'ohMy'
                      : 'confused';
              const lookYaw =
                beatIdx >= 10
                  ? Math.sin(frame * 0.12 + idx) * 0.25
                  : beatIdx === 3 || beatIdx === 5
                    ? 0.22
                    : 0;
              return (
                <RobloxSeedCharacter
                  key={`cp-${idx}`}
                  {...s.cfg}
                  poses={[{atFrame: 0, pose: 'sit', blendFrames: 0}]}
                  face={peerFace}
                  position={s.pos}
                  rotation={[0, Math.PI, 0]}
                  headRotOffset={[0, lookYaw, 0]}
                  phaseOffset={idx * 0.35}
                />
              );
            })}
            <RobloxSeedCharacter
              {...CLASS_PEER_4}
              poses={[
                {atFrame: 0, pose: 'idle', blendFrames: 0},
                {atFrame: B(10).startFrame, pose: 'laugh', blendFrames: 12},
              ]}
              face={beatIdx >= 10 ? 'happy' : 'confused'}
              position={[7.2, 0, 6.8]}
              rotation={[0, -2.5, 0]}
            />
            <RobloxSeedCharacter
              {...CLASS_PEER_1}
              poses={[
                {atFrame: 0, pose: 'idle', blendFrames: 0},
                {atFrame: B(10).startFrame, pose: 'laugh', blendFrames: 12},
              ]}
              face={beatIdx >= 10 ? 'happy' : 'confused'}
              position={[-7.2, 0, 6.8]}
              rotation={[0, 2.5, 0]}
            />
          </>
        )}

        {location === 'hallway' && (
          <>
            <RobloxSeedCharacter
              {...HALL_PEER_1}
              poses={[{atFrame: 0, pose: 'talk', blendFrames: 0}]}
              face="happy"
              position={[2.4, 0, -10.0]}
              rotation={[0, -0.55, 0]}
            />
            <RobloxSeedCharacter
              {...HALL_PEER_2}
              poses={[{atFrame: 0, pose: 'idle', blendFrames: 0}]}
              face="happy"
              position={[-2.4, 0, -11.2]}
              rotation={[0, 0.55, 0]}
            />
            <RobloxSeedCharacter
              {...HALL_PEER_3}
              poses={[{atFrame: 0, pose: 'nod', blendFrames: 0}]}
              face="happy"
              position={[2.9, 0, -14.6]}
              rotation={[0, -0.45, 0]}
            />
            <RobloxSeedCharacter
              {...HALL_PEER_4}
              poses={[{atFrame: 0, pose: 'walk', blendFrames: 0}]}
              face="closedSmile"
              position={
                evaluateWalkPath([-0.2, 0, -17.5], [-0.2, 0, -10.5], hallP).position
              }
              rotation={[0, 0, 0]}
            />
          </>
        )}

        {location === 'exterior' && (
          <>
            <RobloxSeedCharacter
              {...CLASS_PEER_1}
              poses={[
                {atFrame: B(12).startFrame, pose: 'wave', blendFrames: 10},
                {atFrame: B(13).startFrame, pose: 'laugh', blendFrames: 12},
              ]}
              face="happy"
              position={[3.3, 0.18, 1.8]}
              rotation={[0, -0.55, 0]}
              phaseOffset={0.2}
            />
            <RobloxSeedCharacter
              {...CLASS_PEER_2}
              poses={[{atFrame: B(12).startFrame, pose: 'wave', blendFrames: 10}]}
              face="happy"
              position={[-4.2, 0.18, -1.6]}
              rotation={[0, 0.45, 0]}
              phaseOffset={0.5}
            />
            <RobloxSeedCharacter
              {...CLASS_PEER_3}
              poses={[{atFrame: B(12).startFrame, pose: 'laugh', blendFrames: 10}]}
              face="closedSmile"
              position={[4.2, 0.18, -1.8]}
              rotation={[0, -0.45, 0]}
              phaseOffset={0.8}
            />
            <RobloxSeedCharacter
              {...HALL_PEER_3}
              poses={[{atFrame: B(12).startFrame, pose: 'wave', blendFrames: 10}]}
              face="happy"
              position={[3.6, 0.18, -5.0]}
              rotation={[0, -0.4, 0]}
              phaseOffset={1.1}
            />
          </>
        )}

        {/* === MAIN CAST === */}
        {location === 'classroom' && (
          <RobloxSeedCharacter
            {...TEACHER_APPEARANCE}
            poses={TEACHER_POSES}
            face={teacherFace}
            position={teacherPos}
            rotation={[0, teacherRotY, 0]}
            rimLight
          />
        )}

        <RobloxSeedCharacter
          {...CHLOE_APPEARANCE}
          poses={CHLOE_POSES}
          face={chloeFace}
          position={chloePos}
          rotation={[0, chloeRotY, 0]}
          headRotOffset={chloeHeadRot}
          rimLight
        />

        <RobloxSeedCharacter
          {...BRYCE_APPEARANCE}
          poses={BRYCE_POSES}
          face={bryceFace}
          position={brycePos}
          rotation={[0, bryceRotY, 0]}
          rimLight
        />

        <RobloxSeedCharacter
          {...ZACK_APPEARANCE}
          poses={ZACK_POSES}
          face={zackFace}
          position={zackPos}
          rotation={[0, zackRotY, 0]}
          headRotOffset={zackHeadRot}
          wearingShades={zackShades}
          rimLight
        />
      </ThreeCanvas>

      <ShortsHUD captions={CAPTIONS} />
    </AbsoluteFill>
  );
};

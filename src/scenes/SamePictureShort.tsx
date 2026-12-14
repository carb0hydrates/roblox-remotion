import React from 'react';
import {
  AbsoluteFill,
  Audio,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import cuesData from '../data/same-picture-cues.json';
import {SchoolExterior, SchoolHallway, SchoolClassroom} from '../locations';
import {RobloxSeedCharacter, type FaceKeyframe} from '../components/RobloxSeedCharacter';
import {SchoolPhoneProp, type PhoneScreenMode} from '../components/SchoolPhoneProp';
import {ShortsHUD, type CaptionCue} from '../components/ShortsHUD';
import {createCharacterFromSeed, type FaceId} from '../assets/catalog';
import {evaluateWalkPath, type PoseName} from '../animation/poses';
import {
  CinematicCamera,
  composeCharacterShot,
  composeGroupShot,
  interpolateShot,
  type CameraShot,
} from '../camera/shotSystem';

const HOLD_BEFORE_BLACK_FRAMES = 24;
export const SAME_PICTURE_DURATION = cuesData.durationInFrames + HOLD_BEFORE_BLACK_FRAMES;
const CAPTIONS = cuesData.captions as CaptionCue[];

const ETHAN_APPEARANCE = {
  outfit: 'Casual_GreyHoodie' as const,
  hair: 'Brown_Floof' as const,
  skinColor: '#F5DEC9',
};

const RYAN_APPEARANCE = {
  outfit: 'Street_Hoodie_Green' as const,
  hair: 'Bacon_Brown' as const,
  skinColor: '#F2CCA8',
};

const TEACHER_APPEARANCE = {
  outfit: 'Teacher_Suspenders' as const,
  hair: 'Bacon_Brown' as const,
  skinColor: '#E6B891',
};

const MYSTERY_FIGURE_APPEARANCE = {
  outfit: 'Dark_Suit_Jacket' as const,
  hair: 'Black_Messy_Anime' as const,
  skinColor: '#1E293B',
};

const STUDENT_1 = createCharacterFromSeed(5011, {
  outfit: 'School_Blazer_Girl',
  hair: 'Cute_Girl',
  face: 'confused',
});
const STUDENT_2 = createCharacterFromSeed(5012, {
  outfit: 'Casual_Bacon_Jacket',
  hair: 'Bacon_Brown',
  face: 'shocked',
});
const STUDENT_3 = createCharacterFromSeed(5013, {
  outfit: 'School_Blazer_Girl',
  hair: 'Blonde_Bob',
  face: 'scared',
});
const STUDENT_4 = createCharacterFromSeed(5014, {
  outfit: 'Street_Hoodie_Green',
  hair: 'Black_Messy_Anime',
  face: 'neutral',
});
const STUDENT_5 = createCharacterFromSeed(5015, {
  outfit: 'School_Cardigan',
  hair: 'Brown_Floof',
  face: 'confused',
});
const STUDENT_6 = createCharacterFromSeed(5016, {
  outfit: 'School_Blazer_Girl',
  hair: 'Blonde',
  face: 'neutral',
});

function lerp(a: number, b: number, t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return a + (b - a) * c;
}

function getBeatIndex(frame: number): number {
  const timings = cuesData.beatTimings;
  for (let i = 0; i < timings.length; i++) {
    const nextStart =
      i + 1 < timings.length ? timings[i + 1].startFrame : SAME_PICTURE_DURATION;
    if (frame < nextStart) {
      return i;
    }
  }
  return timings.length - 1;
}

type SceneLocation = 'exterior' | 'hallway' | 'classroom';

/**
 * "Everyone in School Had the Same Picture of Me"
 * 9:16 3D Roblox mystery-suspense Short (1080x1920 @ 30fps).
 */
export const SamePictureShort: React.FC = () => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();

  const beatIdx = getBeatIndex(frame);
  const bt = cuesData.beatTimings[beatIdx];
  const nextStart =
    beatIdx + 1 < cuesData.beatTimings.length
      ? cuesData.beatTimings[beatIdx + 1].startFrame
      : SAME_PICTURE_DURATION;
  const shotDur = Math.max(1, nextStart - bt.startFrame);
  const p = Math.max(0, Math.min(1, (frame - bt.startFrame) / shotDur));

  // Final beat ("WHO TOOK THE PICTURE?") cuts to pure black with clean ShortsHUD caption
  if (beatIdx >= 24) {
    return (
      <AbsoluteFill style={{backgroundColor: '#000000'}}>
        <Audio src={staticFile('audio/same-picture.wav')} />
        <ShortsHUD captions={CAPTIONS} />
      </AbsoluteFill>
    );
  }

  let location: SceneLocation = 'hallway';
  let hallwayTense = false;
  let classroomDimmed = false;

  let cam: CameraShot = {pos: [0, 4.5, 6], lookAt: [0, 2.2, -10], fov: 48};

  // Ethan state
  let ethanPos: [number, number, number] = [0, 0, -6];
  let ethanRotY = 0;
  let ethanPose: PoseName = 'idle';
  let ethanFace: FaceId = 'calmSmile';
  let ethanExpressions: FaceKeyframe[] | undefined;
  let ethanHeadRot: [number, number, number] = [0, 0, 0];

  // Ryan state
  let showRyan = false;
  let ryanPos: [number, number, number] = [-3.2, 0, 6.2];
  let ryanRotY = 1.25;
  let ryanPose: PoseName = 'idle';
  let ryanFace: FaceId = 'neutral';
  let ryanHeadRot: [number, number, number] = [0, 0, 0];

  // Teacher state
  let showTeacher = false;
  let teacherPos: [number, number, number] = [-1.2, 0, -8.4];
  let teacherRotY = 0.25;
  let teacherPose: PoseName = 'idle';
  let teacherFace: FaceId = 'hmph';

  // Mysterious figure state
  let showMysteryFigure = false;

  // Phone prop state
  let showEthanPhone = false;
  let ethanPhonePos: [number, number, number] = [0, 2.2, 0];
  let ethanPhoneRot: [number, number, number] = [0, 0, 0];
  let ethanPhoneScale = 1.0;
  let ethanPhoneMode: PhoneScreenMode = 'entrance';
  let ethanPhoneVibrating = false;

  // Group phone props for hallway students
  let showHallwayPhones = false;
  let studentsTurnTowardEthan = 0;

  switch (beatIdx) {
    case 0: {
      // Scene 1a: Wide School Exterior establishing shot as Ethan arrives
      location = 'exterior';
      const walk = evaluateWalkPath([0, 0.16, 4.5], [0, 0.16, -2.5], p);
      ethanPos = walk.position;
      ethanRotY = Math.PI; // walking toward school entrance (-Z)
      ethanPose = walk.isMoving ? 'walk' : 'idle';
      ethanFace = 'calmSmile';

      cam = interpolateShot(
        {pos: [18.0, 12.2, 31.0], lookAt: [0, 4.5, -10.0], fov: 50},
        {pos: [13.5, 10.0, 25.0], lookAt: [0, 4.2, -9.0], fov: 48},
        p,
      );
      break;
    }

    case 1: {
      // Scene 1b: Populated School Hallway — Ethan walks in, students stop and stare
      location = 'hallway';
      const walk = evaluateWalkPath([0, 0, -17.5], [0, 0, -10.5], p);
      ethanPos = walk.position;
      ethanRotY = 0;
      ethanPose = walk.isMoving ? 'walk' : 'idle';
      ethanFace = 'calmSmile';
      ethanExpressions = [
        {atFrame: bt.startFrame, face: 'calmSmile'},
        {atFrame: bt.startFrame + Math.floor(shotDur * 0.65), face: 'confused'},
      ];
      studentsTurnTowardEthan = Math.max(0, (p - 0.45) / 0.55);

      cam = interpolateShot(
        {pos: [1.8, 4.3, 4.5], lookAt: [0, 2.2, -13.0], fov: 48},
        {pos: [1.2, 3.8, 1.5], lookAt: [0, 2.2, -11.0], fov: 46},
        p,
      );
      break;
    }

    case 2: {
      // Scene 1c: Students looking at their glowing phones
      location = 'hallway';
      showHallwayPhones = true;
      ethanPos = [0, 0, -10.5];
      ethanPose = 'idle';
      ethanFace = 'confused';
      studentsTurnTowardEthan = 0.3;

      cam = composeGroupShot(
        [
          [-3.0, 0, -4.5],
          [3.1, 0, -5.2],
          [-2.8, 0, -0.5],
        ],
        'fullBody',
        0.15,
        0.92,
      );
      cam.pos[1] = 3.2;
      cam.pos[2] = lerp(6.8, 5.2, p);
      break;
    }

    case 3: {
      // Scene 2a: Every student looking at the exact same photo of Ethan outside school
      location = 'hallway';
      showHallwayPhones = true;
      ethanPos = [-0.2, 0, -7.2];
      ethanPose = 'idle';
      ethanFace = 'confused';

      // Over-the-shoulder angle past Student 1 (-3.0, 0, -4.5) looking at their phone
      cam = {
        pos: [lerp(-1.9, -2.15, p), 2.55, lerp(-2.6, -3.15, p)],
        lookAt: [-2.85, 2.15, -4.15],
        fov: 38,
      };
      break;
    }

    case 4: {
      // Scene 2b: Ethan active-speaker: "Wait... why does everyone in school have a picture of me?"
      location = 'hallway';
      showHallwayPhones = true;
      ethanPos = [0.1, 0, -6.5];
      ethanRotY = -0.35;
      ethanPose = 'talk';
      ethanFace = 'confused';

      cam = composeCharacterShot(ethanPos, ethanRotY, 'medium', {
        angleOffsetRad: 0.3,
        distanceScale: 0.95,
      });
      break;
    }

    case 5: {
      // Scene 2c: Student 1 active-speaker: "Wait... you seriously don't know where this came from?"
      location = 'hallway';
      showHallwayPhones = true;
      ethanPos = [0.1, 0, -6.5];
      ethanRotY = -0.35;
      ethanPose = 'idle';
      ethanFace = 'confused';

      cam = composeCharacterShot([-3.0, 0, -4.5], 0.45, 'medium', {
        angleOffsetRad: -0.25,
        distanceScale: 0.95,
      });
      break;
    }

    case 6: {
      // Scene 2d: Students back away and whisper; Ethan stands confused in hallway
      location = 'hallway';
      hallwayTense = true;
      showHallwayPhones = true;
      ethanPos = [0, 0, -5.5];
      ethanRotY = 0;
      ethanPose = 'think';
      ethanFace = 'hmph';
      studentsTurnTowardEthan = 0.8;

      cam = composeCharacterShot(ethanPos, ethanRotY, 'fullBody', {
        angleOffsetRad: 0.1,
        distanceScale: 1.0,
      });
      break;
    }

    case 7: {
      // Scene 3a: Ethan spots Ryan near the lockers and walks over
      location = 'hallway';
      showRyan = true;
      const walk = evaluateWalkPath([0.2, 0, -1.0], [1.6, 0, 6.0], p);
      ethanPos = walk.position;
      ethanRotY = walk.rotY;
      ethanPose = walk.isMoving ? 'walk' : 'idle';
      ethanFace = 'confused';

      ryanPos = [-2.8, 0, 6.8];
      ryanRotY = 1.35;
      ryanPose = 'idle';
      ryanFace = 'neutral';
      ryanHeadRot = [0, -0.25, 0];

      cam = interpolateShot(
        {pos: [2.2, 3.6, 11.5], lookAt: [-0.8, 2.1, 4.5], fov: 46},
        {pos: [1.6, 3.2, 10.6], lookAt: [-0.8, 2.1, 6.2], fov: 44},
        p,
      );
      break;
    }

    case 8: {
      // Scene 3b: Ethan: "Did you send everyone that picture?"
      location = 'hallway';
      showRyan = true;
      ethanPos = [1.6, 0, 6.0];
      ethanRotY = -1.35;
      ethanPose = 'talk';
      ethanFace = 'confused';

      ryanPos = [-2.8, 0, 6.8];
      ryanRotY = 1.35;
      ryanPose = 'idle';
      ryanFace = 'confused';

      cam = {
        pos: [lerp(-1.6, -1.4, p), 2.75, lerp(13.2, 12.6, p)],
        lookAt: [1.4, 2.25, 6.0],
        fov: 42,
      };
      break;
    }

    case 9: {
      // Scene 3c: Ryan: "Dude, you sent it to the entire school last night."
      location = 'hallway';
      showRyan = true;
      ethanPos = [1.6, 0, 6.0];
      ethanRotY = -1.35;
      ethanPose = 'idle';
      ethanFace = 'confused';

      ryanPos = [-2.8, 0, 6.8];
      ryanRotY = 1.35;
      ryanPose = 'talk';
      ryanFace = 'hmph';
      ryanHeadRot = [0, -0.15, 0];

      cam = {
        pos: [lerp(0.6, 0.4, p), 2.75, lerp(13.4, 12.8, p)],
        lookAt: [-2.6, 2.25, 6.8],
        fov: 42,
      };
      break;
    }

    case 10: {
      // Scene 3d: Ethan: "What? I didn't send anything."
      location = 'hallway';
      showRyan = true;
      ethanPos = [1.6, 0, 6.0];
      ethanRotY = -1.35;
      ethanPose = p < 0.35 ? 'shocked' : 'talk';
      ethanFace = 'shocked';

      ryanPos = [-2.8, 0, 6.8];
      ryanRotY = 1.35;
      ryanPose = 'crossedArms';
      ryanFace = 'confused';

      cam = {
        pos: [lerp(-1.6, -1.4, p), 2.75, lerp(13.2, 12.6, p)],
        lookAt: [1.4, 2.25, 6.0],
        fov: 42,
      };
      break;
    }

    case 11: {
      // Scene 4a: Ethan pulls out his own phone
      location = 'hallway';
      hallwayTense = true;
      ethanPos = [0, 0, 6.8];
      ethanRotY = Math.PI; // facing -Z (camera)
      ethanPose = 'think';
      ethanFace = 'scared';
      ethanHeadRot = [0.22, 0, 0];

      showEthanPhone = true;
      ethanPhonePos = [0.42, 2.25, 5.65];
      ethanPhoneRot = [-0.15, Math.PI, 0];
      ethanPhoneScale = 1.05;
      ethanPhoneMode = 'entrance';

      cam = {
        pos: [lerp(1.3, 1.0, p), 2.65, lerp(3.4, 3.8, p)],
        lookAt: [0.2, 2.25, 5.9],
        fov: 40,
      };
      break;
    }

    case 12: {
      // Scene 4b: Photo looks normal at first (Ethan outside school)
      location = 'hallway';
      hallwayTense = true;
      ethanPos = [0, 0, 6.8];
      ethanRotY = Math.PI;
      ethanPose = 'idle';
      ethanFace = 'confused';

      showEthanPhone = true;
      ethanPhonePos = [0.42, 2.35, 5.65];
      ethanPhoneRot = [-0.08, Math.PI, 0];
      ethanPhoneScale = 1.35;
      ethanPhoneMode = 'entrance';

      cam = {
        pos: [0.42, 2.38, lerp(3.45, 3.75, p)],
        lookAt: [0.42, 2.35, 5.65],
        fov: 38,
      };
      break;
    }

    case 13: {
      // Scene 4c: Camera frames the top date/time stamp ("TOMORROW • 08:15 AM")
      location = 'hallway';
      hallwayTense = true;
      ethanPos = [0, 0, 6.8];
      ethanRotY = Math.PI;
      ethanPose = 'idle';
      ethanFace = 'shocked';

      showEthanPhone = true;
      ethanPhonePos = [0.42, 2.35, 5.65];
      ethanPhoneRot = [-0.05, Math.PI, 0];
      ethanPhoneScale = 1.45;
      ethanPhoneMode = 'entrance_date_focus';

      cam = {
        pos: [0.42, lerp(2.45, 2.68, p), lerp(3.75, 3.95, p)],
        lookAt: [0.42, lerp(2.45, 2.72, p), 5.65],
        fov: 36,
      };
      break;
    }

    case 14: {
      // Scene 4d: Ethan: "Wait... this says TOMORROW."
      location = 'hallway';
      hallwayTense = true;
      ethanPos = [0, 0, 6.8];
      ethanRotY = Math.PI;
      ethanPose = 'scared';
      ethanFace = 'shocked';
      ethanHeadRot = [0.15, 0, 0];

      showEthanPhone = true;
      ethanPhonePos = [0.42, 2.2, 5.65];
      ethanPhoneRot = [-0.2, Math.PI, 0];
      ethanPhoneScale = 1.0;
      ethanPhoneMode = 'entrance_date_focus';

      cam = {
        pos: [lerp(-1.2, -1.0, p), 2.75, lerp(2.6, 2.9, p)],
        lookAt: [0, 2.35, 6.8],
        fov: 40,
      };
      break;
    }

    case 15: {
      // Scene 5a: Ethan enters the classroom
      location = 'classroom';
      showTeacher = true;
      const walk = evaluateWalkPath([8.0, 0, 4.2], [3.6, 0, 5.4], p);
      ethanPos = walk.position;
      ethanRotY = walk.rotY;
      ethanPose = walk.isMoving ? 'walk' : 'idle';
      ethanFace = 'confused';

      teacherPos = [-1.0, 0, -8.2];
      teacherRotY = 0.28;
      teacherPose = 'idle';
      teacherFace = 'hmph';

      cam = interpolateShot(
        {pos: [-7.5, 4.8, -8.5], lookAt: [1.5, 2.0, 2.0], fov: 50},
        {pos: [-6.8, 4.4, -7.2], lookAt: [1.2, 2.0, 2.5], fov: 48},
        p,
      );
      break;
    }

    case 16: {
      // Scene 5b: Teacher: "Ethan. Stop right there. You need to leave."
      location = 'classroom';
      showTeacher = true;
      ethanPos = [3.6, 0, 5.4];
      ethanRotY = -2.6;
      ethanPose = 'idle';
      ethanFace = 'confused';

      teacherPos = [-1.0, 0, -8.2];
      teacherRotY = 0.35;
      teacherPose = 'point';
      teacherFace = 'scared';

      cam = composeCharacterShot(teacherPos, teacherRotY, 'fullBody', {
        angleOffsetRad: -0.25,
        distanceScale: 0.92,
      });
      break;
    }

    case 17: {
      // Scene 5c: Ethan: "Why? What's going on? Why is everyone acting like this?"
      location = 'classroom';
      showTeacher = true;
      ethanPos = [3.6, 0, 5.4];
      ethanRotY = -2.6;
      ethanPose = 'talk';
      ethanFace = 'scared';

      teacherPos = [-1.0, 0, -8.2];
      teacherRotY = 0.35;
      teacherPose = 'idle';
      teacherFace = 'hmph';

      cam = composeCharacterShot(ethanPos, ethanRotY, 'medium', {
        angleOffsetRad: 0.28,
        distanceScale: 0.95,
      });
      break;
    }

    case 18: {
      // Scene 5d: Wide classroom shot — every seated student slowly turns toward Ethan
      location = 'classroom';
      classroomDimmed = true;
      showTeacher = true;
      ethanPos = [3.6, 0, 5.4];
      ethanRotY = -2.6;
      ethanPose = 'scared';
      ethanFace = 'scared';
      studentsTurnTowardEthan = p;

      teacherPos = [-1.0, 0, -8.2];
      teacherRotY = 0.35;
      teacherPose = 'idle';
      teacherFace = 'hmph';

      cam = interpolateShot(
        {pos: [-7.2, 4.6, -7.8], lookAt: [1.5, 2.0, 2.2], fov: 50},
        {pos: [-6.4, 4.1, -6.6], lookAt: [1.8, 2.0, 2.8], fov: 48},
        p,
      );
      break;
    }

    case 19: {
      // Scene 6a: Ethan looks closely at the photo one more time
      location = 'classroom';
      classroomDimmed = true;
      showTeacher = true;
      ethanPos = [3.6, 0, 5.4];
      ethanRotY = -2.2;
      ethanPose = 'think';
      ethanFace = 'scared';
      ethanHeadRot = [0.25, 0, 0];
      studentsTurnTowardEthan = 1;

      showEthanPhone = true;
      ethanPhonePos = [3.1, 2.25, 4.85];
      ethanPhoneRot = [-0.15, -2.38, 0];
      ethanPhoneScale = 1.1;
      ethanPhoneMode = 'entrance_figure';

      cam = {
        pos: [1.8, 2.6, 3.5],
        lookAt: [3.2, 2.25, 4.95],
        fov: 40,
      };
      break;
    }

    case 20: {
      // Scene 6b: Closer look at the phone revealing the dark figure behind Ethan
      location = 'classroom';
      classroomDimmed = true;
      ethanPos = [3.6, 0, 5.4];
      ethanRotY = -2.2;
      ethanPose = 'idle';
      ethanFace = 'shocked';

      showEthanPhone = true;
      ethanPhonePos = [3.1, 2.35, 4.85];
      ethanPhoneRot = [-0.08, -2.38, 0];
      ethanPhoneScale = 1.45;
      ethanPhoneMode = 'entrance_figure';

      cam = {
        pos: [lerp(1.95, 2.15, p), 2.38, lerp(3.65, 3.88, p)],
        lookAt: [3.1, 2.35, 4.85],
        fov: 32,
      };
      break;
    }

    case 21: {
      // Scene 6c: Ethan slowly looks toward the classroom door — the same figure is standing there
      location = 'classroom';
      classroomDimmed = true;
      showTeacher = true;
      showMysteryFigure = true;
      studentsTurnTowardEthan = 1;

      ethanPos = [3.2, 0, 5.8];
      ethanRotY = lerp(-2.2, 1.35, Math.min(1, p * 1.4));
      ethanPose = 'scared';
      ethanFace = 'shocked';

      cam = interpolateShot(
        {pos: [4.2, 2.95, 8.2], lookAt: [8.8, 2.3, 4.4], fov: 46},
        {pos: [4.6, 2.85, 7.6], lookAt: [9.6, 2.35, 4.2], fov: 42},
        p,
      );
      break;
    }

    case 22: {
      // Scene 7a: Ethan's phone buzzes with a brand new photo from above
      location = 'classroom';
      classroomDimmed = true;
      showMysteryFigure = true;
      studentsTurnTowardEthan = 1;

      ethanPos = [3.6, 0, 5.4];
      ethanRotY = -2.2;
      ethanPose = 'shocked';
      ethanFace = 'shocked';

      showEthanPhone = true;
      ethanPhonePos = [3.1, 2.35, 4.85];
      ethanPhoneRot = [-0.1, -2.38, 0];
      ethanPhoneScale = 1.4;
      ethanPhoneMode = 'classroom_overhead';
      ethanPhoneVibrating = p < 0.45;

      cam = {
        pos: [lerp(1.9, 2.1, p), 2.4, lerp(3.6, 3.82, p)],
        lookAt: [3.1, 2.35, 4.85],
        fov: 34,
      };
      break;
    }

    case 23:
    default: {
      // Scene 7b: Elevated overhead shot — every student staring at Ethan, Ethan slowly looks up
      location = 'classroom';
      classroomDimmed = true;
      showTeacher = true;
      showMysteryFigure = true;
      studentsTurnTowardEthan = 1;

      ethanPos = [3.6, 0, 5.4];
      ethanRotY = -2.2;
      ethanPose = 'scared';
      ethanFace = 'scared';
      ethanHeadRot = [-0.72 * Math.min(1, p * 1.25), 0.15, 0];

      cam = interpolateShot(
        {pos: [-7.5, 6.2, -8.2], lookAt: [2.2, 1.8, 3.2], fov: 50},
        {pos: [-6.8, 6.6, -7.2], lookAt: [3.2, 2.1, 4.6], fov: 46},
        p,
      );
      break;
    }
  }

  return (
    <AbsoluteFill style={{backgroundColor: '#000000'}}>
      <Audio src={staticFile('audio/same-picture.wav')} />

      <ThreeCanvas width={width} height={height} shadows dpr={[1, 2]}>
        <CinematicCamera {...cam} />

        {/* === LOCATION === */}
        {location === 'exterior' && <SchoolExterior mood="day" />}
        {location === 'hallway' && <SchoolHallway tense={hallwayTense} />}
        {location === 'classroom' && <SchoolClassroom dimmed={classroomDimmed} />}

        {/* === EXTERIOR BACKGROUND STUDENTS === */}
        {location === 'exterior' && (
          <>
            <RobloxSeedCharacter
              {...STUDENT_1}
              pose="talk"
              face="calmSmile"
              position={[-3.4, 0.16, 1.8]}
              rotation={[0, 0.85, 0]}
            />
            <RobloxSeedCharacter
              {...STUDENT_2}
              pose="idle"
              face="happy"
              position={[3.6, 0.16, 1.2]}
              rotation={[0, -0.9, 0]}
            />
            <RobloxSeedCharacter
              {...STUDENT_4}
              pose="walk"
              face="simple"
              position={[lerp(-8.0, -3.5, p), 0.16, 6.2]}
              rotation={[0, Math.PI / 2, 0]}
            />
          </>
        )}

        {/* === HALLWAY BACKGROUND STUDENTS === */}
        {location === 'hallway' && (
          <>
            <RobloxSeedCharacter
              {...STUDENT_1}
              pose={beatIdx === 5 ? 'talk' : 'idle'}
              face={beatIdx >= 2 ? 'shocked' : 'calmSmile'}
              position={[-3.0, 0, -4.5]}
              rotation={[0, 0.45 + studentsTurnTowardEthan * 0.4, 0]}
              headRotOffset={[0, studentsTurnTowardEthan * -0.45, 0]}
            />
            <RobloxSeedCharacter
              {...STUDENT_2}
              pose="idle"
              face={beatIdx >= 2 ? 'confused' : 'happy'}
              position={[3.1, 0, -5.2]}
              rotation={[0, -0.6 - studentsTurnTowardEthan * 0.3, 0]}
              headRotOffset={[0, studentsTurnTowardEthan * 0.45, 0]}
            />
            <RobloxSeedCharacter
              {...STUDENT_3}
              pose="idle"
              face={beatIdx >= 2 ? 'scared' : 'neutral'}
              position={[-2.8, 0, -0.5]}
              rotation={[0, 0.9, 0]}
              headRotOffset={[0, studentsTurnTowardEthan * -0.6, 0]}
            />
            <RobloxSeedCharacter
              {...STUDENT_4}
              pose={beatIdx === 1 ? 'walk' : 'idle'}
              face="confused"
              position={[3.2, 0, beatIdx === 1 ? lerp(2.0, -1.0, p) : -1.0]}
              rotation={[0, -1.1, 0]}
            />
            <RobloxSeedCharacter
              {...STUDENT_5}
              pose="idle"
              face="confused"
              position={[-3.3, 0, -13.8]}
              rotation={[0, 1.3, 0]}
            />
            <RobloxSeedCharacter
              {...STUDENT_6}
              pose="idle"
              face="neutral"
              position={[3.3, 0, 8.2]}
              rotation={[0, -1.2, 0]}
            />

            {showHallwayPhones && (
              <>
                <SchoolPhoneProp
                  position={[-2.65, 1.88, -3.95]}
                  rotation={[-0.35, -0.35, 0]}
                  scale={0.85}
                  mode="entrance"
                />
                <SchoolPhoneProp
                  position={[2.7, 1.88, -4.75]}
                  rotation={[-0.35, 0.45, 0]}
                  scale={0.85}
                  mode="entrance"
                />
                <SchoolPhoneProp
                  position={[-2.4, 1.88, -0.25]}
                  rotation={[-0.35, -0.7, 0]}
                  scale={0.85}
                  mode="entrance"
                />
              </>
            )}
          </>
        )}

        {/* === CLASSROOM SEATED STUDENTS === */}
        {location === 'classroom' && (
          <>
            {[
              {cfg: STUDENT_1, pos: [-5.2, 0.22, -1.45] as [number, number, number]},
              {cfg: STUDENT_2, pos: [0, 0.22, -1.45] as [number, number, number]},
              {cfg: STUDENT_3, pos: [5.2, 0.22, -1.45] as [number, number, number]},
              {cfg: STUDENT_4, pos: [-5.2, 0.22, 3.85] as [number, number, number]},
              {cfg: STUDENT_5, pos: [0, 0.22, 3.85] as [number, number, number]},
              {cfg: STUDENT_6, pos: [5.2, 0.22, 3.85] as [number, number, number]},
            ].map((s, idx) => {
              const dx = ethanPos[0] - s.pos[0];
              const dz = ethanPos[2] - s.pos[2];
              const targetYaw = Math.atan2(dx, dz) - Math.PI;
              const clampedYaw = Math.max(-1.1, Math.min(1.1, targetYaw));
              return (
                <RobloxSeedCharacter
                  key={idx}
                  {...s.cfg}
                  pose="sit"
                  face={studentsTurnTowardEthan > 0.3 ? 'scared' : 'neutral'}
                  position={s.pos}
                  rotation={[0, Math.PI, 0]}
                  headRotOffset={[0, clampedYaw * studentsTurnTowardEthan, 0]}
                />
              );
            })}
          </>
        )}

        {/* === RYAN (Best Friend) === */}
        {showRyan && (
          <RobloxSeedCharacter
            {...RYAN_APPEARANCE}
            pose={ryanPose}
            face={ryanFace}
            position={ryanPos}
            rotation={[0, ryanRotY, 0]}
            headRotOffset={ryanHeadRot}
            rimLight
          />
        )}

        {/* === TEACHER === */}
        {showTeacher && (
          <RobloxSeedCharacter
            {...TEACHER_APPEARANCE}
            pose={teacherPose}
            face={teacherFace}
            position={teacherPos}
            rotation={[0, teacherRotY, 0]}
            rimLight
          />
        )}

        {/* === PROTAGONIST: ETHAN === */}
        <RobloxSeedCharacter
          {...ETHAN_APPEARANCE}
          pose={ethanPose}
          face={ethanFace}
          expressions={ethanExpressions}
          position={ethanPos}
          rotation={[0, ethanRotY, 0]}
          headRotOffset={ethanHeadRot}
          rimLight
        />

        {/* === ETHAN'S PHONE PROP === */}
        {showEthanPhone && (
          <SchoolPhoneProp
            position={ethanPhonePos}
            rotation={ethanPhoneRot}
            scale={ethanPhoneScale}
            mode={ethanPhoneMode}
            vibrating={ethanPhoneVibrating}
          />
        )}

        {/* === MYSTERIOUS FIGURE IN CLASSROOM DOORWAY (Motionless, unlit silhouette) === */}
        {showMysteryFigure && (
          <RobloxSeedCharacter
            {...MYSTERY_FIGURE_APPEARANCE}
            pose="idle"
            face="neutral"
            position={[10.1, 0, 4.2]}
            rotation={[0, -Math.PI / 2, 0]}
            phaseOffset={0}
            rimLight={false}
          />
        )}
      </ThreeCanvas>

      {/* Clean word-by-word captions ONLY */}
      <ShortsHUD captions={CAPTIONS} />
    </AbsoluteFill>
  );
};

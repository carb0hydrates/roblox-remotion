import React from 'react';
import {
  AbsoluteFill,
  Audio,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import cuesData from '../data/secret-wifi-prank-cues.json';
import {SchoolExterior, SchoolHallway, SchoolClassroom} from '../locations';
import {RobloxSeedCharacter} from '../components/RobloxSeedCharacter';
import {ShortsHUD, type CaptionCue} from '../components/ShortsHUD';
import {createCharacterFromSeed, type FaceId} from '../assets/catalog';
import {evaluateWalkPath, type PoseName} from '../animation/poses';
import {
  CinematicCamera,
  composeCharacterShot,
  interpolateShot,
  type CameraShot,
} from '../camera/shotSystem';

const HOLD_END_FRAMES = 18;
export const SECRET_WIFI_PRANK_DURATION =
  cuesData.durationInFrames + HOLD_END_FRAMES;
const CAPTIONS = cuesData.captions as CaptionCue[];

const LEO_APPEARANCE = {
  outfit: 'Street_Hoodie_Green' as const,
  hair: 'Black_Messy_Anime' as const,
  skinColor: '#F2CCA8',
};

const PRINCIPAL_APPEARANCE = {
  outfit: 'Businessman_Suit' as const,
  hair: 'Brown_Floof' as const,
  skinColor: '#E8B892',
};

const TEACHER_APPEARANCE = {
  outfit: 'School_Cardigan' as const,
  hair: 'Blonde_Bob' as const,
  skinColor: '#F5DEC9',
};

const STUDENT_1 = createCharacterFromSeed(6101, {
  outfit: 'School_Blazer_Girl',
  hair: 'Blonde',
  face: 'neutral',
});
const STUDENT_2 = createCharacterFromSeed(6102, {
  outfit: 'Street_Hoodie_Green',
  hair: 'Bacon_Brown',
  face: 'confused',
});
const STUDENT_3 = createCharacterFromSeed(6103, {
  outfit: 'School_Cardigan',
  hair: 'Brown_Floof',
  face: 'happy',
});

function lerp(a: number, b: number, t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return a + (b - a) * c;
}

function getBeatIndex(frame: number): number {
  const timings = cuesData.beatTimings;
  for (let i = 0; i < timings.length; i++) {
    const nextStart =
      i + 1 < timings.length
        ? timings[i + 1].startFrame
        : SECRET_WIFI_PRANK_DURATION;
    if (frame < nextStart) {
      return i;
    }
  }
  return timings.length - 1;
}

type SceneLocation = 'exterior' | 'hallway' | 'classroom';

/**
 * "I Changed the School Wi-Fi Password... and Chaos Broke Out"
 * 9:16 3D Roblox comedy-mischief Short (1080x1920 @ 30fps).
 */
export const SecretWifiPrankShort: React.FC = () => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();

  const beatIdx = getBeatIndex(frame);
  const bt = cuesData.beatTimings[beatIdx];
  const nextStart =
    beatIdx + 1 < cuesData.beatTimings.length
      ? cuesData.beatTimings[beatIdx + 1].startFrame
      : SECRET_WIFI_PRANK_DURATION;
  const shotDur = Math.max(1, nextStart - bt.startFrame);
  const p = Math.max(0, Math.min(1, (frame - bt.startFrame) / shotDur));

  // Final punchline beat ("WORTH IT!") cuts to clean black with ShortsHUD caption
  if (beatIdx >= 13) {
    return (
      <AbsoluteFill style={{backgroundColor: '#000000'}}>
        <Audio src={staticFile('audio/secret-wifi-prank.wav')} />
        <ShortsHUD captions={CAPTIONS} />
      </AbsoluteFill>
    );
  }

  let location: SceneLocation = 'hallway';
  let hallwayTense = false;
  let classroomDimmed = false;

  let cam: CameraShot = {pos: [0, 5.2, 12], lookAt: [0, 2.2, -4], fov: 48};

  // Leo (protagonist)
  let leoPos: [number, number, number] = [0, 0, -4];
  let leoRotY = 0;
  let leoPose: PoseName = 'idle';
  let leoFace: FaceId = 'smug';
  let leoHeadRot: [number, number, number] = [0, 0, 0];

  // Principal
  let showPrincipal = false;
  let principalPos: [number, number, number] = [0, 0, -9];
  let principalRotY = 0;
  let principalPose: PoseName = 'idle';
  let principalFace: FaceId = 'angry';

  // Teacher & Classroom/Hallway students
  let showTeacher = false;
  let teacherPos: [number, number, number] = [-1.4, 0, -8.2];
  let teacherRotY = 0.2;
  let teacherPose: PoseName = 'idle';
  let teacherFace: FaceId = 'smug';

  let showClassroomGroup = false;
  let showHallwayRunners = false;

  switch (beatIdx) {
    case 0: {
      // Beat 0 (hook_1): Wide school exterior as Leo walks in with a mischievous plan
      location = 'exterior';
      const walk = evaluateWalkPath([0, 0.16, 6.0], [0, 0.16, -1.5], p);
      leoPos = walk.position;
      leoRotY = Math.PI;
      leoPose = walk.isMoving ? 'walk' : 'idle';
      leoFace = 'smug';
      cam = interpolateShot(
        {pos: [9.5, 6.2, 16.5], lookAt: [0, 2.8, 0], fov: 46},
        {pos: [6.8, 4.8, 12.2], lookAt: [0, 2.2, -1.5], fov: 45},
        p,
      );
      break;
    }

    case 1: {
      // Beat 1 (hook_2): Classroom - teacher scrolling smugly while students wait
      location = 'classroom';
      showTeacher = true;
      showClassroomGroup = true;
      teacherPos = [-1.5, 0, -8.2];
      teacherRotY = 0.25;
      teacherPose = 'talk';
      teacherFace = 'smug';
      leoPos = [2.8, 0, -2.5];
      leoRotY = Math.PI;
      leoPose = 'think';
      leoFace = 'hmph';
      cam = interpolateShot(
        {pos: [6.2, 5.2, 4.8], lookAt: [-0.2, 2.1, -5.8], fov: 46},
        {pos: [4.5, 4.4, 3.2], lookAt: [-0.5, 2.0, -6.2], fov: 45},
        p,
      );
      break;
    }

    case 2: {
      // Beat 2 (prank_1): Hallway - Leo sneaking down the corridor toward the office
      location = 'hallway';
      const walk = evaluateWalkPath([0.8, 0, 5.0], [-0.4, 0, -4.5], p);
      leoPos = walk.position;
      leoRotY = Math.PI;
      leoPose = walk.isMoving ? 'walk' : 'idle';
      leoFace = 'smug';
      cam = interpolateShot(
        {pos: [-3.2, 4.0, 9.2], lookAt: [0, 2.0, -2.5], fov: 46},
        {pos: [-2.4, 3.5, 4.2], lookAt: [-0.4, 2.0, -4.5], fov: 44},
        p,
      );
      break;
    }

    case 3: {
      // Beat 3 (prank_2): Active speaker Leo ("0420? Seriously?")
      location = 'hallway';
      leoPos = [-0.4, 0, -4.5];
      leoRotY = 0.25;
      leoPose = 'laugh';
      leoFace = 'yeah';
      cam = composeCharacterShot(leoPos, leoRotY, 'medium', {angleOffsetRad: 0.22});
      break;
    }

    case 4: {
      // Beat 4 (prank_3): Leo pointing excitedly as he changes the Wi-Fi name
      location = 'hallway';
      leoPos = [-0.4, 0, -4.5];
      leoRotY = -0.2;
      leoPose = 'point';
      leoFace = 'bigSmile';
      cam = interpolateShot(
        composeCharacterShot(leoPos, leoRotY, 'fullBody', {angleOffsetRad: -0.35}),
        composeCharacterShot(leoPos, leoRotY, 'medium', {angleOffsetRad: 0.15}),
        p,
      );
      break;
    }

    case 5: {
      // Beat 5 (chaos_1): Classroom - phones light up, students shocked
      location = 'classroom';
      showTeacher = true;
      showClassroomGroup = true;
      teacherPos = [-1.5, 0, -8.2];
      teacherRotY = 0.2;
      teacherPose = 'shocked';
      teacherFace = 'confused';
      leoPos = [2.8, 0, -2.5];
      leoRotY = Math.PI;
      leoPose = 'laugh';
      leoFace = 'smug';
      cam = interpolateShot(
        {pos: [-5.8, 4.8, 3.8], lookAt: [0.2, 2.0, -4.5], fov: 46},
        {pos: [-4.2, 4.0, 2.2], lookAt: [0.0, 1.9, -4.5], fov: 44},
        p,
      );
      break;
    }

    case 6: {
      // Beat 6 (chaos_2): Active speaker student shouting "FREE PIZZA in detention?!"
      location = 'classroom';
      showClassroomGroup = true;
      leoPos = [3.2, 0, -1.5];
      leoRotY = Math.PI;
      leoPose = 'idle';
      leoFace = 'smug';
      cam = composeCharacterShot([-2.6, 0, -4.6], 0.3, 'medium', {angleOffsetRad: 0.15});
      break;
    }

    case 7: {
      // Beat 7 (chaos_3): Hallway stampede! Students & teacher sprinting down the hall
      location = 'hallway';
      hallwayTense = true;
      showHallwayRunners = true;
      leoPos = [2.6, 0, -5.5];
      leoRotY = -0.6;
      leoPose = 'laugh';
      leoFace = 'bigSmile';
      cam = interpolateShot(
        {pos: [-2.8, 4.4, 7.5], lookAt: [0, 2.0, -3.0], fov: 48},
        {pos: [2.2, 3.8, 5.2], lookAt: [0, 1.9, -4.0], fov: 46},
        p,
      );
      break;
    }

    case 8: {
      // Beat 8 (climax_1): Principal storms out of his office, furious
      location = 'hallway';
      hallwayTense = true;
      showPrincipal = true;
      const walk = evaluateWalkPath([0, 0, -9.5], [0, 0, -4.2], p);
      principalPos = walk.position;
      principalRotY = 0;
      principalPose = 'run';
      principalFace = 'angry';
      leoPos = [3.0, 0, -0.5];
      leoRotY = Math.PI - 0.35;
      leoPose = 'idle';
      leoFace = 'smug';
      cam = interpolateShot(
        {pos: [2.8, 3.8, 3.5], lookAt: [0, 2.1, -6.0], fov: 46},
        {pos: [-2.4, 3.6, 2.2], lookAt: [0, 2.1, -4.2], fov: 45},
        p,
      );
      break;
    }

    case 9: {
      // Beat 9 (climax_2): Active speaker Principal yelling
      location = 'hallway';
      hallwayTense = true;
      showPrincipal = true;
      principalPos = [0, 0, -4.2];
      principalRotY = 0.1;
      principalPose = 'angry';
      principalFace = 'angry';
      leoPos = [3.0, 0, -0.5];
      leoRotY = Math.PI - 0.35;
      leoPose = 'idle';
      leoFace = 'smug';
      cam = composeCharacterShot(principalPos, principalRotY, 'medium', {angleOffsetRad: -0.15});
      break;
    }

    case 10: {
      // Beat 10 (twist_1): Active speaker Leo ("There actually IS free pizza...")
      location = 'hallway';
      showPrincipal = true;
      principalPos = [-1.4, 0, -4.4];
      principalRotY = 0.7;
      principalPose = 'crossedArms';
      principalFace = 'hmph';
      leoPos = [1.6, 0, -1.6];
      leoRotY = -2.4;
      leoPose = 'talk';
      leoFace = 'calmSmile';
      cam = composeCharacterShot(leoPos, leoRotY, 'medium', {angleOffsetRad: 0.25});
      break;
    }

    case 11: {
      // Beat 11 (twist_2): Leo reveals he used the principal's school credit card!
      location = 'hallway';
      showPrincipal = true;
      principalPos = [-1.4, 0, -4.4];
      principalRotY = 0.7;
      principalPose = 'shocked';
      principalFace = 'shocked';
      leoPos = [1.6, 0, -1.6];
      leoRotY = -2.4;
      leoPose = 'point';
      leoFace = 'yeah';
      cam = interpolateShot(
        composeCharacterShot(leoPos, leoRotY, 'fullBody', {angleOffsetRad: -0.25}),
        {pos: [4.2, 3.6, 2.8], lookAt: [0.1, 2.0, -3.0], fov: 46},
        p,
      );
      break;
    }

    case 12: {
      // Beat 12 (twist_3): Principal screams "YOU DID WHAT?!" while Leo bolts away
      location = 'hallway';
      hallwayTense = true;
      showPrincipal = true;
      principalPos = [-1.4, 0, -4.4];
      principalRotY = 0.2;
      principalPose = 'shocked';
      principalFace = 'ohMy';
      const runAway = evaluateWalkPath([1.6, 0, -1.6], [2.4, 0, 6.5], p);
      leoPos = runAway.position;
      leoRotY = 0;
      leoPose = 'run';
      leoFace = 'laugh';
      cam = composeCharacterShot(principalPos, principalRotY, 'medium', {angleOffsetRad: 0.15});
      break;
    }
  }

  return (
    <AbsoluteFill style={{backgroundColor: '#000000'}}>
      <Audio src={staticFile('audio/secret-wifi-prank.wav')} />

      <ThreeCanvas width={width} height={height} shadows dpr={[1, 2]}>
        <CinematicCamera {...cam} />

        {location === 'exterior' && <SchoolExterior mood="day" />}
        {location === 'hallway' && <SchoolHallway tense={hallwayTense} />}
        {location === 'classroom' && (
          <SchoolClassroom dimmed={classroomDimmed} />
        )}

        {/* Exterior background students */}
        {location === 'exterior' && (
          <>
            <RobloxSeedCharacter
              {...STUDENT_1}
              pose="talk"
              face="calmSmile"
              position={[-3.6, 0.16, 1.8]}
              rotation={[0, 0.8, 0]}
            />
            <RobloxSeedCharacter
              {...STUDENT_2}
              pose="idle"
              face="confused"
              position={[3.8, 0.16, 1.4]}
              rotation={[0, -0.8, 0]}
            />
          </>
        )}

        {/* Classroom teacher & students (spaced >= 2.8 units apart) */}
        {location === 'classroom' && showTeacher && (
          <RobloxSeedCharacter
            {...TEACHER_APPEARANCE}
            pose={teacherPose}
            face={teacherFace}
            position={teacherPos}
            rotation={[0, teacherRotY, 0]}
          />
        )}

        {location === 'classroom' && showClassroomGroup && (
          <>
            <RobloxSeedCharacter
              {...STUDENT_1}
              pose={beatIdx === 6 ? 'talk' : 'shocked'}
              face={beatIdx >= 5 ? 'shocked' : 'tired'}
              position={[-2.6, 0, -4.6]}
              rotation={[0, 0.3, 0]}
            />
            <RobloxSeedCharacter
              {...STUDENT_2}
              pose={beatIdx >= 5 ? 'wave' : 'sit'}
              face={beatIdx >= 5 ? 'bigSmile' : 'confused'}
              position={[0.2, 0, -5.2]}
              rotation={[0, Math.PI, 0]}
            />
            <RobloxSeedCharacter
              {...STUDENT_3}
              pose={beatIdx >= 5 ? 'point' : 'idle'}
              face={beatIdx >= 5 ? 'happy' : 'neutral'}
              position={[-2.4, 0, -1.4]}
              rotation={[0, 2.8, 0]}
            />
          </>
        )}

        {/* Hallway stampede runners */}
        {location === 'hallway' && showHallwayRunners && (
          <>
            <RobloxSeedCharacter
              {...STUDENT_1}
              pose="run"
              face="bigSmile"
              position={[-2.0, 0, lerp(-8.5, 5.5, p)]}
              rotation={[0, 0, 0]}
            />
            <RobloxSeedCharacter
              {...STUDENT_2}
              pose="run"
              face="happy"
              position={[0.6, 0, lerp(-6.5, 7.5, p)]}
              rotation={[0, 0, 0]}
            />
            <RobloxSeedCharacter
              {...TEACHER_APPEARANCE}
              pose="run"
              face="woah"
              position={[-0.8, 0, lerp(-10.0, 2.5, p)]}
              rotation={[0, 0, 0]}
            />
          </>
        )}

        {/* Principal */}
        {showPrincipal && (
          <RobloxSeedCharacter
            {...PRINCIPAL_APPEARANCE}
            pose={principalPose}
            face={principalFace}
            position={principalPos}
            rotation={[0, principalRotY, 0]}
          />
        )}

        {/* Leo (protagonist) */}
        <RobloxSeedCharacter
          {...LEO_APPEARANCE}
          pose={leoPose}
          face={leoFace}
          position={leoPos}
          rotation={[0, leoRotY, 0]}
          headRotOffset={leoHeadRot}
        />
      </ThreeCanvas>

      <ShortsHUD captions={CAPTIONS} />
    </AbsoluteFill>
  );
};

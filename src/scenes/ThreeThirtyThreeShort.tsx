import React from 'react';
import {
  AbsoluteFill,
  Audio,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import cuesData from '../data/three-thirty-three-cues.json';
import {RobloxTown} from '../scene/RobloxTown';
import {DanielBedroom, PhoneProp} from '../locations/DanielBedroom';
import {RobloxSeedCharacter, type FaceKeyframe} from '../components/RobloxSeedCharacter';
import {ShortsHUD, type CaptionCue} from '../components/ShortsHUD';
import {createCharacterFromSeed, type FaceId} from '../assets/catalog';
import type {PoseName} from '../animation/poses';
import {
  CinematicCamera,
  composeCharacterShot,
  interpolateShot,
  smoothstep,
  type CameraShot,
} from '../camera/shotSystem';

const HOLD_BEFORE_BLACK_FRAMES = 24;
export const THREE_THIRTY_THREE_DURATION = cuesData.durationInFrames + HOLD_BEFORE_BLACK_FRAMES;
const CAPTIONS = cuesData.captions as CaptionCue[];

const DANIEL_APPEARANCE = {
  outfit: 'Casual_GreyHoodie' as const,
  hair: 'Black_Messy_Anime' as const,
  skinColor: '#F5DEC9',
};

const RESIDENT_1 = createCharacterFromSeed(3331, {face: 'happy'});
const RESIDENT_2 = createCharacterFromSeed(3332, {face: 'calmSmile'});
const RESIDENT_3 = createCharacterFromSeed(3333, {face: 'neutral'});
const RESIDENT_4 = createCharacterFromSeed(3334, {face: 'simple'});

function lerp(a: number, b: number, t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return a + (b - a) * c;
}

function getBeatIndex(frame: number): number {
  const timings = cuesData.beatTimings;
  for (let i = 0; i < timings.length; i++) {
    const nextStart =
      i + 1 < timings.length ? timings[i + 1].startFrame : THREE_THIRTY_THREE_DURATION;
    if (frame < nextStart) {
      return i;
    }
  }
  return timings.length - 1;
}

/**
 * Part 1: "Everyone Disappears at 3:33 AM"
 * 9:16 3D Roblox horror-mystery Short (1080x1920 @ 30fps).
 */
export const ThreeThirtyThreeShort: React.FC = () => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();

  const beatIdx = getBeatIndex(frame);
  const bt = cuesData.beatTimings[beatIdx];
  const nextStart =
    beatIdx + 1 < cuesData.beatTimings.length
      ? cuesData.beatTimings[beatIdx + 1].startFrame
      : THREE_THIRTY_THREE_DURATION;
  const shotDur = Math.max(1, nextStart - bt.startFrame);
  const p = Math.max(0, Math.min(1, (frame - bt.startFrame) / shotDur));

  // Final beat ("PART 2?") cuts to pure black with clean ShortsHUD caption
  if (beatIdx >= 18) {
    return (
      <AbsoluteFill style={{backgroundColor: '#000000'}}>
        <Audio src={staticFile('audio/three-thirty-three.wav')} />
        <ShortsHUD captions={CAPTIONS} />
      </AbsoluteFill>
    );
  }

  // Environment state
  let isBedroom = false;
  let cam: CameraShot = {pos: [0, 12, 6], lookAt: [0, 5, -13], fov: 50};

  // Town props
  let streetLampFlicker = false;
  let blackoutHouses = 0;
  let openSouthHouseDoor = false;
  let townClockText: string | undefined = '3:30';

  // Bedroom props
  let clockTime: '3:32' | '3:33' = '3:32';
  let phoneLit = false;
  let phoneVibrating = false;
  let hideDeskPhone = false;
  let windowTownLightsOn = true;
  let flickerLights = false;
  let dimRoom = false;
  let doorOpen = false;

  // Characters
  let showMayor = false;
  let mayorPos: [number, number, number] = [0, 0.85, -9.8];
  let mayorPose: PoseName = 'idle';
  let mayorFace: FaceId = 'neutral';

  let showTownResidents = false;
  let showSquareGroup = false;
  let squareGroupReacting = false;
  let showHurryingResidents = false;

  let showDaniel = false;
  let danielPos: [number, number, number] = [-1.5, 0.2, -4.6];
  let danielRotY = 0.2;
  let danielFace: FaceId = 'neutral';
  let danielExpressions: FaceKeyframe[] | undefined;
  let danielPose: PoseName = 'idle';
  let danielHeadRot: [number, number, number] = [0, 0, 0];
  let showHeldPhone = false;
  let showDouble = false;

  switch (beatIdx) {
    case 0: {
      // SCENE 1 (0-5s): Wide diagonal establishing shot of Roblox town at night, residents walking, Mayor & clock visible
      showMayor = true;
      showTownResidents = true;
      townClockText = '3:30';
      cam = {
        pos: [lerp(-20.0, -14.5, p), lerp(14.0, 11.0, p), lerp(7.4, 6.2, p)],
        lookAt: [0, lerp(4.2, 4.8, p), -9.8],
        fov: 56,
      };
      break;
    }
    case 1: {
      // SCENE 1b: Focus on the City Hall clock tower & Mayor in town square below
      showMayor = true;
      showTownResidents = true;
      townClockText = '3:33';
      cam = {
        pos: [lerp(3.6, 1.4, p), lerp(9.2, 8.2, p), lerp(4.2, 2.2, p)],
        lookAt: [0, 8.8, -13.2],
        fov: 48,
      };
      break;
    }
    case 2: {
      // SCENE 2a: Mayor gathers residents in the square (Full-body group shot, camera safely on street z<=7.0)
      showMayor = true;
      showSquareGroup = true;
      mayorPos = [0, 0.85, -9.5];
      mayorPose = 'talk';
      mayorFace = 'scared';
      cam = {
        pos: [lerp(3.2, 1.8, p), 4.8, lerp(6.8, 5.6, p)],
        lookAt: [0, 3.2, -7.2],
        fov: 50,
      };
      break;
    }
    case 3: {
      // SCENE 2b: Mayor speaking — active-speaker medium shot
      showMayor = true;
      showSquareGroup = true;
      mayorPos = [0, 0.85, -9.5];
      mayorPose = 'talk';
      mayorFace = 'scared';
      cam = interpolateShot(
        composeCharacterShot(mayorPos, 0, 'medium', {
          angleOffsetRad: 0.22,
          distanceScale: 1.0,
        }),
        composeCharacterShot(mayorPos, 0, 'medium', {
          angleOffsetRad: 0.14,
          distanceScale: 0.94,
        }),
        p,
      );
      break;
    }
    case 4: {
      // SCENE 2c: Mayor's final warning + residents visibly reacting (over-the-shoulder two-shot)
      showMayor = true;
      showSquareGroup = true;
      squareGroupReacting = true;
      mayorPos = [0, 0.85, -9.5];
      mayorPose = 'point';
      mayorFace = 'angry';
      cam = {
        pos: [lerp(-5.8, -4.4, p), 4.6, lerp(-1.8, -1.2, p)],
        lookAt: [0.6, 3.6, -8.5],
        fov: 46,
      };
      break;
    }
    case 5: {
      // SCENE 3a: Residents hurry indoors; Daniel stands unbothered in town (Full-body)
      showHurryingResidents = true;
      showDaniel = true;
      danielPos = [0, 0.2, -5.8];
      danielRotY = 0.2;
      danielPose = 'idle';
      danielFace = 'neutral';
      danielHeadRot = [0, Math.sin(p * Math.PI) * 0.22, 0];
      cam = interpolateShot(
        composeCharacterShot(danielPos, danielRotY, 'fullBody', {
          angleOffsetRad: -0.24,
          distanceScale: 0.92,
        }),
        composeCharacterShot(danielPos, danielRotY, 'fullBody', {
          angleOffsetRad: -0.14,
          distanceScale: 0.88,
        }),
        p,
      );
      break;
    }
    case 6: {
      // SCENE 3b: Daniel skeptical dialogue — active-speaker medium shot
      showDaniel = true;
      danielPos = [0, 0.2, -5.8];
      danielRotY = 0.24;
      danielPose = 'talk';
      danielFace = 'smug';
      danielExpressions = [
        {atFrame: bt.startFrame, face: 'smug'},
        {atFrame: bt.startFrame + Math.floor(shotDur * 0.52), face: 'hmph'},
      ];
      cam = interpolateShot(
        composeCharacterShot(danielPos, danielRotY, 'medium', {
          angleOffsetRad: 0.24,
          distanceScale: 1.08,
        }),
        composeCharacterShot(danielPos, danielRotY, 'medium', {
          angleOffsetRad: 0.16,
          distanceScale: 1.02,
        }),
        p,
      );
      break;
    }
    case 7: {
      // SCENE 3c: Daniel walks off down the sidewalk to stay awake
      showDaniel = true;
      danielPos = [lerp(0, 3.4, p), 0.2, -5.8];
      danielRotY = Math.PI / 2;
      danielPose = 'walk';
      danielFace = 'smug';
      cam = {
        pos: [lerp(-1.2, 1.4, p), 3.9, 5.4],
        lookAt: [lerp(0, 3.2, p), 3.0, -5.8],
        fov: 46,
      };
      break;
    }
    case 8: {
      // SCENE 4a: Daniel in his detailed bedroom at night (Full-body establishing shot, clock unobstructed)
      isBedroom = true;
      clockTime = '3:32';
      windowTownLightsOn = true;
      showDaniel = true;
      danielPos = [-3.3, 0.2, -4.0];
      danielRotY = 0.65;
      danielPose = 'idle';
      danielFace = 'neutral';
      danielHeadRot = [0, -0.35, 0];
      danielExpressions = [
        {atFrame: bt.startFrame, face: 'neutral'},
        {atFrame: bt.startFrame + Math.floor(shotDur * 0.6), face: 'confused'},
      ];
      cam = {
        pos: [lerp(3.9, 3.0, p), 4.5, lerp(3.9, 3.0, p)],
        lookAt: [-2.4, 2.6, -5.0],
        fov: 52,
      };
      break;
    }
    case 9: {
      // SCENE 4b: Daniel says "Three thirty-two... let's see what happens." (Medium shot + visible clock)
      isBedroom = true;
      clockTime = '3:32';
      windowTownLightsOn = true;
      showDaniel = true;
      danielPos = [-1.4, 0.2, -4.6];
      danielRotY = 0.35;
      danielPose = 'talk';
      danielFace = 'confused';
      danielHeadRot = [0, -0.22, 0];
      cam = interpolateShot(
        composeCharacterShot(danielPos, danielRotY, 'medium', {
          angleOffsetRad: 0.2,
          distanceScale: 0.88,
        }),
        composeCharacterShot(danielPos, danielRotY, 'medium', {
          angleOffsetRad: 0.14,
          distanceScale: 0.84,
        }),
        p,
      );
      break;
    }
    case 10: {
      // SCENE 4c: Slow suspenseful push-in on clock (3:32 -> 3:33) & window
      isBedroom = true;
      clockTime = p < 0.82 ? '3:32' : '3:33';
      windowTownLightsOn = true;
      showDaniel = true;
      danielPos = [-3.1, 0.2, -5.1];
      danielRotY = Math.PI;
      danielPose = 'idle';
      danielFace = 'confused';
      cam = {
        pos: [lerp(0.6, -0.35, p), 3.5, lerp(-1.8, -3.25, p)],
        lookAt: [-1.75, 2.85, -7.2],
        fov: 46,
      };
      break;
    }
    case 11: {
      // SCENE 5a: Clock hits 3:33 — streetlights flicker and town goes dark
      isBedroom = false;
      townClockText = '3:33';
      streetLampFlicker = p < 0.38;
      blackoutHouses = p < 0.38 ? 2 : 6;
      cam = {
        pos: [lerp(-5.5, 4.0, p), 6.2, 5.2],
        lookAt: [0, 3.6, -11.5],
        fov: 50,
      };
      break;
    }
    case 12: {
      // SCENE 5b: Houses black, streets silent, every resident gone (wide diagonal down empty main street)
      isBedroom = false;
      townClockText = '3:33';
      blackoutHouses = 6;
      openSouthHouseDoor = true;
      cam = {
        pos: [lerp(-20.0, -13.0, p), 6.2, 4.8],
        lookAt: [2.0, 3.5, -4.0],
        fov: 54,
      };
      break;
    }
    case 13: {
      // SCENE 5c: Daniel by window — "Wait... where did everybody go?" (Medium shot)
      isBedroom = true;
      clockTime = '3:33';
      windowTownLightsOn = false;
      showDaniel = true;
      danielPos = [-2.2, 0.2, -5.0];
      danielRotY = 0.16;
      danielPose = 'talk';
      danielFace = 'ohMy';
      danielExpressions = [
        {atFrame: bt.startFrame, face: 'ohMy'},
        {atFrame: bt.startFrame + Math.floor(shotDur * 0.5), face: 'shocked'},
      ];
      cam = interpolateShot(
        composeCharacterShot(danielPos, danielRotY, 'medium', {
          angleOffsetRad: 0.2,
          distanceScale: 0.86,
        }),
        composeCharacterShot(danielPos, danielRotY, 'medium', {
          angleOffsetRad: 0.15,
          distanceScale: 0.82,
        }),
        p,
      );
      break;
    }
    case 14: {
      // SCENE 6a: Phone lights up & vibrates on desk; Daniel turns to grab it
      isBedroom = true;
      clockTime = '3:33';
      windowTownLightsOn = false;
      phoneLit = true;
      phoneVibrating = true;
      showDaniel = true;
      danielPos = [-1.4, 0.2, -4.6];
      danielRotY = lerp(0.2, 2.45, Math.min(1, p * 1.35));
      danielPose = 'idle';
      danielFace = 'confused';
      danielExpressions = [
        {atFrame: bt.startFrame, face: 'confused'},
        {atFrame: bt.startFrame + Math.floor(shotDur * 0.55), face: 'scared'},
      ];
      cam = {
        pos: [lerp(2.2, 1.2, p), 3.85, lerp(-1.4, -2.7, p)],
        lookAt: [-2.1, 2.45, -6.2],
        fov: 46,
      };
      break;
    }
    case 15: {
      // SCENE 6b: Daniel holding phone, reading "WHY ARE YOU STILL HERE?" (Medium shot)
      isBedroom = true;
      clockTime = '3:33';
      windowTownLightsOn = false;
      hideDeskPhone = true;
      flickerLights = true;
      showDaniel = true;
      showHeldPhone = true;
      danielPos = [-2.2, 0.2, -4.8];
      danielRotY = 0.15;
      danielPose = 'scared';
      danielFace = 'scared';
      cam = interpolateShot(
        composeCharacterShot(danielPos, danielRotY, 'medium', {
          angleOffsetRad: 0.22,
          distanceScale: 0.85,
        }),
        composeCharacterShot(danielPos, danielRotY, 'medium', {
          angleOffsetRad: 0.18,
          distanceScale: 0.81,
        }),
        p,
      );
      break;
    }
    case 16: {
      // SCENE 7a: Daniel slowly turns around in the dark bedroom, revealing his identical Double behind him
      isBedroom = true;
      clockTime = '3:33';
      windowTownLightsOn = false;
      hideDeskPhone = true;
      dimRoom = true;
      doorOpen = true;
      showDaniel = true;
      showDouble = true;
      danielPos = [-2.3, 0.2, -2.0];
      danielRotY = lerp(0.15, Math.PI - 0.45, smoothstep(p));
      danielPose = 'scared';
      danielFace = 'scared';
      danielExpressions = [
        {atFrame: bt.startFrame, face: 'scared'},
        {atFrame: bt.startFrame + Math.floor(shotDur * 0.6), face: 'woah'},
      ];
      cam = {
        pos: [lerp(-0.5, -0.3, p), 3.8, lerp(6.8, 6.2, p)],
        lookAt: [-0.65, 3.1, -3.8],
        fov: 50,
      };
      break;
    }
    case 17:
    default: {
      // SCENE 7b: Hold two-shot of Daniel & his identical Double ("Who... are you?")
      isBedroom = true;
      clockTime = '3:33';
      windowTownLightsOn = false;
      hideDeskPhone = true;
      dimRoom = true;
      doorOpen = true;
      showDaniel = true;
      showDouble = true;
      danielPos = [-2.3, 0.2, -2.0];
      danielRotY = Math.PI - 0.45;
      danielPose = 'scared';
      danielFace = 'woah';
      cam = {
        pos: [lerp(-0.3, -0.1, p), 3.7, lerp(6.4, 5.9, p)],
        lookAt: [-0.65, 3.1, -3.8],
        fov: 50,
      };
      break;
    }
  }

  return (
    <AbsoluteFill style={{backgroundColor: '#05070e'}}>
      <Audio src={staticFile('audio/three-thirty-three.wav')} />

      <ThreeCanvas
        width={width}
        height={height}
        shadows
        camera={{position: cam.pos, fov: cam.fov, near: 0.1, far: 300}}
      >
        <CinematicCamera pos={cam.pos} lookAt={cam.lookAt} fov={cam.fov} />

        {isBedroom ? (
          <DanielBedroom
            clockTime={clockTime}
            phoneLit={phoneLit}
            phoneVibrating={phoneVibrating}
            hideDeskPhone={hideDeskPhone}
            windowTownLightsOn={windowTownLightsOn}
            flickerLights={flickerLights}
            dimRoom={dimRoom}
            doorOpen={doorOpen}
          />
        ) : (
          <RobloxTown
            mood="night"
            hideSigns
            showLawBillboard={false}
            streetLampFlicker={streetLampFlicker}
            blackoutHouses={blackoutHouses}
            openSouthHouseDoor={openSouthHouseDoor}
            townClockText={townClockText}
          />
        )}

        {/* Normal evening town residents (Beat 0-1, spaced >= 3.4 units apart) */}
        {showTownResidents && (
          <>
            <RobloxSeedCharacter
              {...RESIDENT_1}
              pose="walk"
              position={[lerp(-8.0, -3.2, p), 0.2, -5.6]}
              rotation={[0, Math.PI / 2, 0]}
            />
            <RobloxSeedCharacter
              {...RESIDENT_2}
              pose="walk"
              position={[lerp(8.0, 3.2, p), 0.2, -5.6]}
              rotation={[0, -Math.PI / 2, 0]}
            />
            <RobloxSeedCharacter
              {...RESIDENT_3}
              pose="walk"
              position={[lerp(-5.5, 1.5, p), 0.2, 1.8]}
              rotation={[0, Math.PI / 2, 0]}
            />
            <RobloxSeedCharacter
              {...RESIDENT_4}
              pose="idle"
              position={[7.5, 0.2, -2.2]}
              rotation={[0, -0.4, 0]}
            />
          </>
        )}

        {/* Residents gathered in town square listening to Mayor (Beats 2-4, >= 3.4 units apart, clear center) */}
        {showSquareGroup && (
          <>
            <RobloxSeedCharacter
              {...RESIDENT_1}
              face={squareGroupReacting ? 'scared' : 'confused'}
              pose={squareGroupReacting ? 'scared' : 'idle'}
              position={[-3.4, 0.2, -5.2]}
              rotation={[0, Math.PI - 0.45, 0]}
            />
            <RobloxSeedCharacter
              {...RESIDENT_2}
              face={squareGroupReacting ? 'ohMy' : 'scared'}
              pose={squareGroupReacting ? 'shocked' : 'think'}
              position={[3.4, 0.2, -5.2]}
              rotation={[0, Math.PI + 0.45, 0]}
            />
            <RobloxSeedCharacter
              {...RESIDENT_3}
              face={squareGroupReacting ? 'scared' : 'confused'}
              pose={squareGroupReacting ? 'scared' : 'nod'}
              position={[-3.8, 0.2, -1.6]}
              rotation={[0, Math.PI - 0.35, 0]}
            />
          </>
        )}

        {/* Residents hurrying home in Beat 5 (spaced >= 3.4 units from Daniel) */}
        {showHurryingResidents && (
          <>
            <RobloxSeedCharacter
              {...RESIDENT_1}
              face="scared"
              pose="walk"
              position={[-6.0, 0.2, lerp(4.2, 8.6, p)]}
              rotation={[0, 0, 0]}
            />
            <RobloxSeedCharacter
              {...RESIDENT_2}
              face="tired"
              pose="walk"
              position={[6.0, 0.2, lerp(3.8, 8.2, p)]}
              rotation={[0, 0, 0]}
            />
          </>
        )}

        {/* Town Mayor */}
        {showMayor && (
          <RobloxSeedCharacter
            outfit="Mayor_Tuxedo"
            hair="Brown_Floof"
            face={mayorFace}
            skinColor="#F5DEC9"
            pose={mayorPose}
            position={mayorPos}
            rotation={[0, 0, 0]}
            rimLight
          />
        )}

        {/* Protagonist: Daniel */}
        {showDaniel && (
          <RobloxSeedCharacter
            {...DANIEL_APPEARANCE}
            face={danielFace}
            expressions={danielExpressions}
            pose={danielPose}
            position={danielPos}
            rotation={[0, danielRotY, 0]}
            headRotOffset={danielHeadRot}
            rimLight
          />
        )}

        {/* Daniel's lit smartphone when picked up in Beat 15 */}
        {showHeldPhone && (
          <PhoneProp
            position={[-2.42, 2.75, -3.72]}
            rotation={[1.05, 0.15, 0]}
            lit
          />
        )}

        {/* Daniel's Double: Visually identical, neutral face, completely motionless */}
        {showDouble && (
          <RobloxSeedCharacter
            {...DANIEL_APPEARANCE}
            face="neutral"
            pose="idle"
            position={[1.9, 0.2, -6.2]}
            rotation={[0, -0.28, 0]}
            phaseOffset={0}
            rimLight
          />
        )}
      </ThreeCanvas>

      {/* Clean word-by-word captions ONLY */}
      <ShortsHUD captions={CAPTIONS} />
    </AbsoluteFill>
  );
};

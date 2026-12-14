import React from 'react';
import {
  AbsoluteFill,
  Audio,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import cuesData from '../data/midnight-buns-cues.json';
import {
  BakeryInterior,
  CinnamonBunTrayProp,
  DanielBedroom,
  PhoneProp,
  RobloxTown,
} from '../locations';
import {RobloxSeedCharacter} from '../components/RobloxSeedCharacter';
import {ShortsHUD, type CaptionCue} from '../components/ShortsHUD';
import type {FaceId} from '../assets/catalog';
import {evaluateWalkPath, type PoseName} from '../animation/poses';
import {
  CinematicCamera,
  composeCharacterShot,
  composeGroupShot,
  composeTrackingShot,
  interpolateShot,
  type CameraShot,
} from '../camera/shotSystem';

const HOLD_END_FRAMES = 15;
export const MIDNIGHT_BUNS_DURATION = cuesData.durationInFrames + HOLD_END_FRAMES;
const CAPTIONS = cuesData.captions as CaptionCue[];

const LEO_APPEARANCE = {
  outfit: 'Street_Hoodie_Green' as const,
  hair: 'Black_Messy_Anime' as const,
  skinColor: '#F2CCA8',
};

const MAYA_APPEARANCE = {
  outfit: 'School_Blazer_Girl' as const,
  hair: 'Cute_Girl' as const,
  skinColor: '#F5DEC9',
};

const CHEF_APPEARANCE = {
  outfit: 'Chef_Checkered' as const,
  hair: 'Brown_Floof' as const,
  skinColor: '#D9A173',
};

function getBeatIndex(frame: number): number {
  const timings = cuesData.beatTimings;
  for (let i = 0; i < timings.length; i++) {
    const nextStart =
      i + 1 < timings.length
        ? timings[i + 1].startFrame
        : MIDNIGHT_BUNS_DURATION;
    if (frame < nextStart) {
      return i;
    }
  }
  return timings.length - 1;
}

type SceneLocation = 'bedroom' | 'town' | 'bakery';

/**
 * "She Caught My Midnight Text... About Those Buns"
 * 9:16 3D Roblox comedy-misunderstanding Short (1080x1920 @ 30fps).
 */
export const MidnightBunsShort: React.FC = () => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();

  const beatIdx = getBeatIndex(frame);
  const bt = cuesData.beatTimings[beatIdx];
  const nextStart =
    beatIdx + 1 < cuesData.beatTimings.length
      ? cuesData.beatTimings[beatIdx + 1].startFrame
      : MIDNIGHT_BUNS_DURATION;
  const shotDur = Math.max(1, nextStart - bt.startFrame);
  const p = Math.max(0, Math.min(1, (frame - bt.startFrame) / shotDur));

  let location: SceneLocation = 'bedroom';
  let bedroomDoorOpen = false;
  let cam: CameraShot = {pos: [4.5, 4.2, 5.0], lookAt: [0, 2.0, -3.0], fov: 46};

  // Leo (protagonist)
  let leoPos: [number, number, number] = [0, 0, -2];
  let leoRotY = 0;
  let leoPose: PoseName = 'idle';
  let leoFace: FaceId = 'scared';
  let leoHeadRot: [number, number, number] = [0, 0, 0];

  // Maya (girlfriend)
  let mayaPos: [number, number, number] = [-2.5, 0, -1];
  let mayaRotY = 0.8;
  let mayaPose: PoseName = 'angry';
  let mayaFace: FaceId = 'angry';
  let mayaHeadRot: [number, number, number] = [0, 0, 0];

  // Chef Tony
  let showChef = false;
  let chefPos: [number, number, number] = [2.2, 0, -3.6];
  let chefRotY = -0.45;
  let chefPose: PoseName = 'idle';
  let chefFace: FaceId = 'bigSmile';

  // Props
  let showMayaPhone = false;
  let showChefTray = false;
  let showLeoTray = false;

  switch (beatIdx) {
    case 0: {
      // Beat 0 (hook_1): Bedroom midnight - Maya reading Leo's phone, Leo sneaking
      location = 'bedroom';
      showMayaPhone = true;
      const sneak = evaluateWalkPath([0.8, 0, -2.2], [2.2, 0, -4.4], p);
      leoPos = sneak.position;
      leoRotY = 2.45;
      leoPose = sneak.isMoving ? 'walk' : 'idle';
      leoFace = 'scared';
      leoHeadRot = [0, -0.75, 0];
      mayaPos = [-1.8, 0, -1.0];
      mayaRotY = 1.05;
      mayaPose = 'angry';
      mayaFace = 'angry';
      cam = interpolateShot(
        {pos: [5.2, 4.4, 6.6], lookAt: [-0.8, 2.0, -2.2], fov: 46},
        {pos: [4.4, 4.1, 5.8], lookAt: [-0.6, 2.0, -2.4], fov: 45},
        p,
      );
      break;
    }

    case 1: {
      // Beat 1 (hook_2): Door kicks open, Maya storms toward Leo
      location = 'bedroom';
      bedroomDoorOpen = true;
      const storm = evaluateWalkPath([3.2, 0, -6.4], [2.0, 0, -4.4], p);
      mayaPos = storm.position;
      mayaRotY = -0.55;
      mayaPose = storm.isMoving ? 'run' : 'angry';
      mayaFace = 'angry';
      leoPos = [-1.2, 0, -1.2];
      leoRotY = 2.45;
      leoPose = 'shocked';
      leoFace = 'shocked';
      cam = interpolateShot(
        {pos: [-3.0, 4.3, 4.6], lookAt: [0.6, 2.1, -3.6], fov: 46},
        {pos: [-2.2, 3.7, 3.4], lookAt: [0.4, 2.0, -3.2], fov: 44},
        p,
      );
      break;
    }

    case 2: {
      // Beat 2 (confront_1): Active speaker Maya ("WHO IS SHE?!")
      location = 'bedroom';
      bedroomDoorOpen = true;
      mayaPos = [2.0, 0, -4.4];
      mayaRotY = -0.55;
      mayaPose = 'angry';
      mayaFace = 'angry';
      leoPos = [-3.2, 0, -1.8];
      leoRotY = 2.15;
      leoPose = 'scared';
      leoFace = 'scared';
      cam = interpolateShot(
        composeCharacterShot(mayaPos, mayaRotY, 'medium', {
          angleOffsetRad: 0.35,
        }),
        composeCharacterShot(mayaPos, mayaRotY, 'medium', {
          angleOffsetRad: 0.25,
          distanceScale: 0.93,
        }),
        p,
      );
      break;
    }

    case 3: {
      // Beat 3 (confront_2): Active speaker Leo ("Babe, wait! It's NOT what you think!")
      location = 'bedroom';
      bedroomDoorOpen = true;
      mayaPos = [2.0, 0, -4.4];
      mayaRotY = -0.55;
      mayaPose = 'crossedArms';
      mayaFace = 'hmph';
      leoPos = [-1.2, 0, -1.2];
      leoRotY = 2.45;
      leoPose = 'talk';
      leoFace = 'ohMy';
      cam = interpolateShot(
        composeCharacterShot(leoPos, leoRotY, 'medium', {
          angleOffsetRad: -0.25,
        }),
        composeCharacterShot(leoPos, leoRotY, 'medium', {
          angleOffsetRad: -0.1,
          distanceScale: 0.94,
        }),
        p,
      );
      break;
    }

    case 4: {
      // Beat 4 (chase_1): Night street chase in RobloxTown
      location = 'town';
      const leoRun = evaluateWalkPath([-3.5, 0.2, 6.0], [8.5, 0.2, 6.0], p);
      const mayaRun = evaluateWalkPath([-7.8, 0.2, 6.0], [4.2, 0.2, 6.0], p);
      leoPos = leoRun.position;
      leoRotY = Math.PI / 2;
      leoPose = 'run';
      leoFace = 'scared';
      leoHeadRot = [0, -0.45, 0];
      mayaPos = mayaRun.position;
      mayaRotY = Math.PI / 2;
      mayaPose = 'run';
      mayaFace = 'angry';
      const midPos: [number, number, number] = [
        (leoPos[0] + mayaPos[0]) * 0.5,
        0.2,
        6.0,
      ];
      cam = composeTrackingShot(midPos, [-1.5, 5.2, -13.8], [0.4, 2.1, 0], 48);
      break;
    }

    case 5: {
      // Beat 5 (chase_2): Active speaker Maya ("Stop running! Show me where you're going!")
      location = 'town';
      const mayaRun = evaluateWalkPath([4.2, 0.2, 6.0], [8.2, 0.2, 6.0], p);
      const leoRun = evaluateWalkPath([9.2, 0.2, 6.0], [13.5, 0.2, 6.0], p);
      mayaPos = mayaRun.position;
      mayaRotY = Math.PI / 2;
      mayaPose = 'point';
      mayaFace = 'angry';
      leoPos = leoRun.position;
      leoRotY = Math.PI / 2;
      leoPose = 'run';
      leoFace = 'scared';
      cam = composeCharacterShot(mayaPos, mayaRotY, 'fullBody', {
        angleOffsetRad: 0.72,
        distanceScale: 0.9,
      });
      break;
    }

    case 6: {
      // Beat 6 (arrival_1): Skidding to a stop outside the glowing Town Bakery
      location = 'town';
      const leoStop = evaluateWalkPath([14.2, 0.2, 6.2], [17.8, 0.2, 8.6], p);
      const mayaStop = evaluateWalkPath([10.4, 0.2, 6.0], [13.8, 0.2, 7.2], p);
      leoPos = leoStop.position;
      leoRotY = 0.25;
      leoPose = leoStop.isMoving ? 'walk' : 'idle';
      leoFace = 'woah';
      mayaPos = mayaStop.position;
      mayaRotY = 0.55;
      mayaPose = mayaStop.isMoving ? 'walk' : 'idle';
      mayaFace = 'confused';
      cam = interpolateShot(
        {pos: [9.5, 4.8, -3.5], lookAt: [16.2, 2.8, 10.5], fov: 46},
        {pos: [10.8, 4.2, -1.2], lookAt: [16.5, 2.6, 10.2], fov: 45},
        p,
      );
      break;
    }

    case 7: {
      // Beat 7 (arrival_2): Bakery interior - Chef Tony steps out with steaming tray
      location = 'bakery';
      showChef = true;
      showChefTray = true;
      const chefWalk = evaluateWalkPath([3.4, 0, -5.8], [2.2, 0, -3.6], p);
      chefPos = chefWalk.position;
      chefRotY = -0.45;
      chefPose = chefWalk.isMoving ? 'walk' : 'idle';
      chefFace = 'bigSmile';
      leoPos = [-3.4, 0, -2.4];
      leoRotY = 0.85;
      leoPose = 'wave';
      leoFace = 'happy';
      mayaPos = [-0.6, 0, -0.8];
      mayaRotY = 2.35;
      mayaPose = 'shocked';
      mayaFace = 'confused';
      cam = interpolateShot(
        {pos: [-3.4, 4.5, 5.2], lookAt: [0.6, 2.2, -4.0], fov: 46},
        {pos: [-2.4, 3.9, 4.0], lookAt: [0.9, 2.1, -3.8], fov: 44},
        p,
      );
      break;
    }

    case 8: {
      // Beat 8 (reveal_1): Active speaker Chef Tony ("Hot, glazed, and extra thick!")
      location = 'bakery';
      showChef = true;
      showChefTray = true;
      chefPos = [2.2, 0, -3.6];
      chefRotY = -0.35;
      chefPose = 'talk';
      chefFace = 'laugh';
      leoPos = [-3.6, 0, -2.4];
      leoRotY = 0.85;
      leoPose = 'laugh';
      leoFace = 'bigSmile';
      mayaPos = [-1.6, 0, -0.6];
      mayaRotY = 2.35;
      mayaPose = 'shocked';
      mayaFace = 'woah';
      cam = interpolateShot(
        composeCharacterShot(chefPos, chefRotY, 'medium', {
          angleOffsetRad: 0.38,
        }),
        composeCharacterShot(chefPos, chefRotY, 'medium', {
          angleOffsetRad: 0.28,
          distanceScale: 0.94,
        }),
        p,
      );
      break;
    }

    case 9: {
      // Beat 9 (reveal_2): Maya frozen in shock staring at the giant steaming tray
      location = 'bakery';
      showChef = true;
      showChefTray = true;
      chefPos = [2.6, 0, -3.8];
      chefRotY = -0.45;
      chefPose = 'idle';
      chefFace = 'bigSmile';
      mayaPos = [-0.4, 0, -0.8];
      mayaRotY = 2.45;
      mayaPose = 'shocked';
      mayaFace = 'shocked';
      leoPos = [-4.0, 0, -2.8];
      leoRotY = 0.95;
      leoPose = 'laugh';
      leoFace = 'smug';
      cam = interpolateShot(
        composeGroupShot([leoPos, mayaPos, chefPos], 'fullBody', 0.14, 0.98),
        composeGroupShot([leoPos, mayaPos, chefPos], 'fullBody', 0.06, 0.9),
        p,
      );
      break;
    }

    case 10: {
      // Beat 10 (twist_1): Active speaker Leo ("Surprise! Happy anniversary!")
      location = 'bakery';
      showChef = true;
      showLeoTray = true;
      leoPos = [-2.6, 0, -2.8];
      leoRotY = 0.55;
      leoPose = 'talk';
      leoFace = 'bigSmile';
      mayaPos = [0.6, 0, -0.8];
      mayaRotY = -2.2;
      mayaPose = 'idle';
      mayaFace = 'woah';
      chefPos = [2.8, 0, -4.4];
      chefRotY = -0.5;
      chefPose = 'nod';
      chefFace = 'closedSmile';
      cam = interpolateShot(
        composeCharacterShot(leoPos, leoRotY, 'medium', {
          angleOffsetRad: -0.22,
        }),
        composeCharacterShot(leoPos, leoRotY, 'medium', {
          angleOffsetRad: -0.08,
          distanceScale: 0.94,
        }),
        p,
      );
      break;
    }

    case 11: {
      // Beat 11 (twist_2): Active speaker Maya ("Wait... ACTUAL cinnamon rolls?!")
      location = 'bakery';
      showChef = true;
      showLeoTray = true;
      leoPos = [-2.6, 0, -2.8];
      leoRotY = 0.55;
      leoPose = 'laugh';
      leoFace = 'yeah';
      mayaPos = [0.6, 0, -0.8];
      mayaRotY = -0.35;
      mayaPose = p < 0.45 ? 'shocked' : 'laugh';
      mayaFace = p < 0.45 ? 'woah' : 'happy';
      chefPos = [2.8, 0, -4.4];
      chefRotY = -0.5;
      chefPose = 'laugh';
      chefFace = 'bigSmile';
      cam = interpolateShot(
        composeCharacterShot(mayaPos, mayaRotY, 'medium', {
          angleOffsetRad: 0.24,
        }),
        composeCharacterShot(mayaPos, mayaRotY, 'medium', {
          angleOffsetRad: 0.1,
          distanceScale: 0.94,
        }),
        p,
      );
      break;
    }

    case 12: {
      // Beat 12 (twist_3): Active speaker Chef Tony ("Leo orders extra glaze EVERY Friday!")
      location = 'bakery';
      showChef = true;
      showChefTray = true;
      chefPos = [2.5, 0, -3.8];
      chefRotY = -0.45;
      chefPose = 'laugh';
      chefFace = 'yeah';
      leoPos = [-2.6, 0, -2.8];
      leoRotY = 1.1;
      leoPose = 'scared';
      leoFace = 'scared';
      mayaPos = [0.5, 0, -0.8];
      mayaRotY = 2.6;
      mayaPose = 'idle';
      mayaFace = 'confused';
      cam = interpolateShot(
        composeCharacterShot(chefPos, chefRotY, 'medium', {
          angleOffsetRad: 0.2,
        }),
        composeCharacterShot(chefPos, chefRotY, 'medium', {
          angleOffsetRad: 0.08,
          distanceScale: 0.92,
        }),
        p,
      );
      break;
    }

    case 13:
    default: {
      // Beat 13 (ending_1): Active speaker Maya ("WAIT... EVERY FRIDAY?!")
      location = 'bakery';
      showChef = true;
      showChefTray = true;
      chefPos = [2.6, 0, -4.0];
      chefRotY = -0.45;
      chefPose = 'laugh';
      chefFace = 'bigSmile';
      leoPos = [-2.2, 0, -2.8];
      leoRotY = 0.8;
      leoPose = 'scared';
      leoFace = 'ohMy';
      mayaPos = [0.5, 0, -0.8];
      mayaRotY = -0.15;
      mayaPose = 'shocked';
      mayaFace = 'ohMy';
      mayaHeadRot = [0, -0.35, 0];
      cam = interpolateShot(
        composeCharacterShot(mayaPos, mayaRotY, 'medium', {
          angleOffsetRad: 0.16,
          distanceScale: 1.04,
        }),
        composeCharacterShot(mayaPos, mayaRotY, 'medium', {
          angleOffsetRad: 0.06,
          distanceScale: 0.96,
        }),
        p,
      );
      break;
    }
  }

  return (
    <AbsoluteFill style={{backgroundColor: '#000000'}}>
      <Audio src={staticFile('audio/midnight-buns.wav')} />

      <ThreeCanvas width={width} height={height} shadows dpr={[1, 2]}>
        <CinematicCamera {...cam} />

        {location === 'bedroom' && (
          <DanielBedroom
            clockTime="12:04"
            phoneLit={false}
            hideDeskPhone={true}
            doorOpen={bedroomDoorOpen}
            windowTownLightsOn={true}
          />
        )}

        {location === 'town' && (
          <>
            <RobloxTown
              mood="night"
              showLawBillboard={false}
              hideSigns={false}
              townClockText="12:04"
            />
            {/* Warm golden bakery glow spilling from the Town Bakery at [18, 0, 15] */}
            <pointLight
              position={[18.0, 3.6, 10.2]}
              color="#ffb74d"
              intensity={22}
              distance={16}
            />
          </>
        )}

        {location === 'bakery' && (
          <BakeryInterior backDoorOpen={true} showTableTray={true} />
        )}

        {/* Glowing Phone held in front of Maya during Beat 0 */}
        {location === 'bedroom' && showMayaPhone && (
          <PhoneProp
            position={[mayaPos[0] + 0.68, 2.05, mayaPos[2] - 0.18]}
            rotation={[0.45, mayaRotY, 0]}
            lit={true}
            vibrating={true}
          />
        )}

        {/* Steaming Cinnamon Bun Tray held by Chef Tony */}
        {location === 'bakery' && showChef && showChefTray && (
          <CinnamonBunTrayProp
            position={[
              chefPos[0] + Math.sin(chefRotY) * 0.95,
              2.05,
              chefPos[2] + Math.cos(chefRotY) * 0.95,
            ]}
            rotation={[0, chefRotY, 0]}
            steaming={true}
          />
        )}

        {/* Steaming Cinnamon Bun Tray presented by Leo */}
        {location === 'bakery' && showLeoTray && (
          <CinnamonBunTrayProp
            position={[
              leoPos[0] + Math.sin(leoRotY) * 0.95,
              2.05,
              leoPos[2] + Math.cos(leoRotY) * 0.95,
            ]}
            rotation={[0, leoRotY, 0]}
            steaming={true}
          />
        )}

        {/* Chef Tony */}
        {showChef && (
          <RobloxSeedCharacter
            {...CHEF_APPEARANCE}
            pose={chefPose}
            face={chefFace}
            position={chefPos}
            rotation={[0, chefRotY, 0]}
          />
        )}

        {/* Maya (Girlfriend) */}
        <RobloxSeedCharacter
          {...MAYA_APPEARANCE}
          pose={mayaPose}
          face={mayaFace}
          position={mayaPos}
          rotation={[0, mayaRotY, 0]}
          headRotOffset={mayaHeadRot}
        />

        {/* Leo (Protagonist) */}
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

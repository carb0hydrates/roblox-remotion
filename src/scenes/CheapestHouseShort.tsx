import React from 'react';
import {
  AbsoluteFill,
  Audio,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import cuesData from '../data/cheapest-house-cues.json';
import {MansionNeighborhood} from '../locations/MansionNeighborhood';
import {MansionInterior} from '../locations/MansionInterior';
import {RobloxSeedCharacter, type FaceKeyframe} from '../components/RobloxSeedCharacter';
import {ShortsHUD, type CaptionCue} from '../components/ShortsHUD';
import {createCharacterFromSeed, type FaceId} from '../assets/catalog';
import {evaluateWalkPath, type PoseName} from '../animation/poses';
import {
  CinematicCamera,
  composeCharacterShot,
  smoothstep,
  type CameraShot,
} from '../camera/shotSystem';

const HOLD_BEFORE_BLACK_FRAMES = 22;
export const CHEAPEST_HOUSE_DURATION = cuesData.durationInFrames + HOLD_BEFORE_BLACK_FRAMES;
const CAPTIONS = cuesData.captions as CaptionCue[];

const ALEX_APPEARANCE = {
  outfit: 'Street_Hoodie_Green' as const,
  hair: 'Brown_Floof' as const,
  skinColor: '#F5DEC9',
};

const AGENT_APPEARANCE = {
  outfit: 'Businessman_Suit' as const,
  hair: 'Blonde' as const,
  skinColor: '#F2CCA8',
};

const OWNER_APPEARANCE = {
  outfit: 'Dark_Suit_Jacket' as const,
  hair: 'Black_Messy_Anime' as const,
  skinColor: '#D9A173',
};

const RESIDENT_1 = createCharacterFromSeed(4101, {face: 'happy'});
const RESIDENT_2 = createCharacterFromSeed(4102, {face: 'calmSmile'});

function lerp(a: number, b: number, t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return a + (b - a) * c;
}

function getBeatIndex(frame: number): number {
  const timings = cuesData.beatTimings;
  for (let i = 0; i < timings.length; i++) {
    const nextStart =
      i + 1 < timings.length ? timings[i + 1].startFrame : CHEAPEST_HOUSE_DURATION;
    if (frame < nextStart) {
      return i;
    }
  }
  return timings.length - 1;
}

/**
 * "I Bought the Cheapest House in Roblox... But Someone Was Already Living There"
 * 9:16 3D Roblox mystery-suspense Short (1080x1920 @ 30fps).
 */
export const CheapestHouseShort: React.FC = () => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();

  const beatIdx = getBeatIndex(frame);
  const bt = cuesData.beatTimings[beatIdx];
  const nextStart =
    beatIdx + 1 < cuesData.beatTimings.length
      ? cuesData.beatTimings[beatIdx + 1].startFrame
      : CHEAPEST_HOUSE_DURATION;
  const shotDur = Math.max(1, nextStart - bt.startFrame);
  const p = Math.max(0, Math.min(1, (frame - bt.startFrame) / shotDur));

  // Final beat ("PART 2?") cuts to pure black with clean ShortsHUD caption
  if (beatIdx >= 19) {
    return (
      <AbsoluteFill style={{backgroundColor: '#000000'}}>
        <Audio src={staticFile('audio/cheapest-house.wav')} />
        <ShortsHUD captions={CAPTIONS} />
      </AbsoluteFill>
    );
  }

  let isInterior = false;
  let cam: CameraShot = {pos: [8, 14, 20], lookAt: [0, 4, -22], fov: 50};

  // Interior props
  let lightsOn = true;
  let hallDoorCloseProgress = 0;
  let showHallShadow = false;

  // Characters
  let showResidents = false;
  let showAgent = false;
  let agentPos: [number, number, number] = [1.6, 0.25, -20.8];
  let agentRotY = -1.35;
  let agentPose: PoseName = 'idle';
  let agentFace: FaceId = 'smug';

  let showAlex = false;
  let alexPos: [number, number, number] = [-1.8, 0.25, -20.5];
  let alexRotY = 1.25;
  let alexPose: PoseName = 'idle';
  let alexFace: FaceId = 'happy';
  let alexExpressions: FaceKeyframe[] | undefined;
  let alexHeadRot: [number, number, number] = [0, 0, 0];

  let showOwner = false;

  switch (beatIdx) {
    case 0: {
      // Scene 1a: Elevated neighborhood wide establishing shot
      showResidents = true;
      cam = {
        pos: [lerp(13.5, 9.0, p), lerp(18.0, 14.5, p), lerp(28.0, 20.0, p)],
        lookAt: [0, 3.8, -16.0],
        fov: 54,
      };
      break;
    }
    case 1: {
      // Scene 1b: Full mansion exterior push-in through gate & trees
      showResidents = true;
      cam = {
        pos: [lerp(-7.0, -3.5, p), lerp(6.8, 5.2, p), lerp(-3.5, -8.5, p)],
        lookAt: [0, 4.8, -28.0],
        fov: 48,
      };
      break;
    }
    case 2: {
      // Scene 2a: Wide composition of Alex & Agent outside the neglected mansion
      showAlex = true;
      showAgent = true;
      alexPos = [-1.8, 0.25, -21.2];
      alexRotY = 1.25;
      alexPose = 'idle';
      alexFace = 'happy';
      agentPos = [1.6, 0.25, -21.5];
      agentRotY = -1.35;
      agentPose = 'talk';
      agentFace = 'smug';
      cam = {
        pos: [lerp(-5.8, -4.2, p), lerp(6.0, 5.2, p), lerp(-6.5, -8.8, p)],
        lookAt: [0, 4.6, -26.0],
        fov: 50,
      };
      break;
    }
    case 3: {
      // Scene 2b: Active-speaker Agent ("Congratulations. It's all yours.")
      showAlex = true;
      showAgent = true;
      alexPos = [-1.8, 0.25, -21.2];
      alexRotY = 1.25;
      alexPose = 'idle';
      alexFace = 'bigSmile';
      agentPos = [1.6, 0.25, -21.5];
      agentRotY = -1.35;
      agentPose = 'wave';
      agentFace = 'smug';
      cam = composeCharacterShot(agentPos, agentRotY, 'fullBody', {
        angleOffsetRad: -0.45,
        distanceScale: 1.15,
        cameraYAdjust: 0.4,
      });
      break;
    }
    case 4: {
      // Scene 2c: Active-speaker Alex ("Seriously? This place costs less than a tiny apartment?")
      showAlex = true;
      showAgent = true;
      alexPos = [-1.8, 0.25, -21.2];
      alexRotY = 1.25;
      alexPose = 'talk';
      alexFace = 'bigSmile';
      agentPos = [1.6, 0.25, -21.5];
      agentRotY = -1.35;
      agentPose = 'idle';
      agentFace = 'closedSmile';
      cam = composeCharacterShot(alexPos, alexRotY, 'fullBody', {
        angleOffsetRad: 0.45,
        distanceScale: 1.15,
        cameraYAdjust: 0.4,
      });
      break;
    }
    case 5: {
      // Scene 3a: Mansion Entrance Hall wide reveal — Alex walks in looking around
      isInterior = true;
      showAlex = true;
      const walk = evaluateWalkPath([0, 0, 5.2], [0, 0, 2.2], p);
      alexPos = walk.position;
      alexRotY = walk.rotY;
      alexPose = walk.isMoving ? 'walk' : 'idle';
      alexFace = 'calmSmile';
      alexHeadRot = [0.05, Math.sin(p * Math.PI * 2) * 0.35, 0];
      cam = {
        pos: [lerp(-5.5, -3.5, p), lerp(5.2, 4.6, p), lerp(9.4, 8.4, p)],
        lookAt: [0, 3.2, -4.0],
        fov: 56,
      };
      break;
    }
    case 6: {
      // Scene 3b: Alex explores deeper toward the grand staircase
      isInterior = true;
      showAlex = true;
      const walk = evaluateWalkPath([0, 0, 2.2], [2.2, 0, -0.4], p);
      alexPos = walk.position;
      alexRotY = walk.rotY;
      alexPose = walk.isMoving ? 'walk' : 'think';
      alexFace = 'confused';
      cam = {
        pos: [lerp(5.8, 6.4, p), 3.8, lerp(8.2, 7.2, p)],
        lookAt: [0.5, 2.8, -2.0],
        fov: 52,
      };
      break;
    }
    case 7: {
      // Scene 3c: Sheet-covered furniture & crooked paintings in the hall
      isInterior = true;
      showAlex = true;
      alexPos = [-2.5, 0, 1.5];
      alexRotY = -1.1;
      alexPose = 'think';
      alexFace = 'confused';
      alexHeadRot = [-0.08, Math.sin(p * Math.PI) * 0.25, 0];
      cam = {
        pos: [lerp(1.5, 2.8, p), 2.8, lerp(6.2, 5.5, p)],
        lookAt: [-4.5, 2.4, 0.2],
        fov: 46,
      };
      break;
    }
    case 8: {
      // Scene 4a: Alex enters the kitchen and stops dead in his tracks
      isInterior = true;
      showAlex = true;
      const walk = evaluateWalkPath([10.5, 0, -1.5], [13.8, 0, -0.8], p);
      alexPos = walk.position;
      alexRotY = walk.rotY;
      alexPose = walk.isMoving ? 'walk' : 'idle';
      alexFace = 'neutral';
      alexExpressions = [
        {atFrame: bt.startFrame, face: 'neutral'},
        {atFrame: bt.startFrame + Math.floor(shotDur * 0.6), face: 'woah'},
      ];
      cam = {
        pos: [lerp(19.5, 18.8, p), 3.6, lerp(5.4, 4.8, p)],
        lookAt: [15.8, 1.8, -1.2],
        fov: 48,
      };
      break;
    }
    case 9: {
      // Scene 4b: Steaming coffee cup on the dining table with Alex reacting
      isInterior = true;
      showAlex = true;
      alexPos = [14.6, 0, -0.4];
      alexRotY = 1.2;
      alexPose = 'think';
      alexFace = 'confused';
      cam = {
        pos: [lerp(12.2, 12.8, p), 3.1, lerp(5.4, 4.6, p)],
        lookAt: [15.8, 1.6, -0.2],
        fov: 50,
      };
      break;
    }
    case 10: {
      // Scene 4c: Active-speaker Alex ("Wait... I just got here. Who made this?")
      isInterior = true;
      showAlex = true;
      alexPos = [14.6, 0, -0.4];
      alexRotY = 1.2;
      alexPose = 'talk';
      alexFace = 'confused';
      alexHeadRot = [0, Math.sin(p * Math.PI * 2) * 0.28, 0];
      cam = composeCharacterShot(alexPos, alexRotY, 'medium', {
        angleOffsetRad: -0.55,
      });
      break;
    }
    case 11: {
      // Scene 4d: West Hallway — far wooden door slowly clicks shut
      isInterior = true;
      hallDoorCloseProgress = smoothstep(p);
      showHallShadow = p < 0.65;
      cam = {
        pos: [lerp(-11.0, -13.4, p), 2.6, -2.5],
        lookAt: [-23.5, 2.2, -2.5],
        fov: 46,
      };
      break;
    }
    case 12: {
      // Scene 5a: Folded note resting beside the coffee mug
      isInterior = true;
      showAlex = true;
      alexPos = [15.2, 0, -0.2];
      alexRotY = 1.1;
      alexPose = 'think';
      alexFace = 'scared';
      cam = {
        pos: [lerp(14.0, 14.5, p), 3.1, lerp(2.8, 2.2, p)],
        lookAt: [17.1, 1.55, 0.35],
        fov: 44,
      };
      break;
    }
    case 13: {
      // Scene 5b: "YOU SHOULDN'T HAVE BOUGHT THIS HOUSE."
      isInterior = true;
      showAlex = true;
      alexPos = [15.2, 0, -0.2];
      alexRotY = 1.1;
      alexPose = 'shocked';
      alexFace = 'shocked';
      cam = {
        pos: [lerp(17.8, 17.4, p), lerp(2.7, 2.35, p), lerp(2.6, 2.0, p)],
        lookAt: [16.9, 1.55, 0.2],
        fov: 40,
      };
      break;
    }
    case 14: {
      // Scene 5c: Active-speaker Alex ("Okay... who's messing with me?")
      isInterior = true;
      showAlex = true;
      alexPos = [11.2, 0, -1.2];
      alexRotY = -1.4;
      alexPose = 'scared';
      alexFace = 'scared';
      cam = composeCharacterShot(alexPos, alexRotY, 'fullBody', {
        angleOffsetRad: 0.4,
      });
      break;
    }
    case 15: {
      // Scene 6a: Wide shot of staircase & upper hallway — Alex at bottom, dark figure at top
      isInterior = true;
      showAlex = true;
      showOwner = true;
      alexPos = [0.6, 0, 1.4];
      alexRotY = Math.PI;
      alexPose = 'scared';
      alexFace = 'shocked';
      cam = {
        pos: [lerp(-3.8, -2.4, p), lerp(3.4, 3.8, p), lerp(9.2, 8.2, p)],
        lookAt: [0, 3.6, -5.5],
        fov: 54,
      };
      break;
    }
    case 16: {
      // Scene 6b: Slow push-in looking up the stairs at the motionless figure in shadow
      isInterior = true;
      showAlex = true;
      showOwner = true;
      alexPos = [0.6, 0, 1.4];
      alexRotY = Math.PI;
      alexPose = 'scared';
      alexFace = 'scared';
      cam = {
        pos: [lerp(1.8, 1.1, p), lerp(2.4, 3.5, p), lerp(4.2, 0.8, p)],
        lookAt: [0, 5.8, -10.5],
        fov: 44,
      };
      break;
    }
    case 17: {
      // Scene 6c: Active-speaker Previous Owner ("You're in my room.")
      isInterior = true;
      showOwner = true;
      cam = {
        pos: [0.8, 5.4, lerp(-3.2, -4.2, p)],
        lookAt: [0, 6.3, -10.8],
        fov: 40,
      };
      break;
    }
    case 18:
    default: {
      // Scene 6d: Alex freezes at the bottom, lights snap off
      isInterior = true;
      showAlex = true;
      showOwner = true;
      lightsOn = p < 0.45;
      alexPos = [0.6, 0, 1.4];
      alexRotY = Math.PI;
      alexPose = 'scared';
      alexFace = 'shocked';
      cam = {
        pos: [-2.6, 3.2, lerp(7.8, 7.0, p)],
        lookAt: [0, 3.4, -5.0],
        fov: 52,
      };
      break;
    }
  }

  return (
    <AbsoluteFill style={{backgroundColor: '#05070e'}}>
      <Audio src={staticFile('audio/cheapest-house.wav')} />

      <ThreeCanvas
        width={width}
        height={height}
        shadows
        camera={{fov: cam.fov, near: 0.1, far: 250, position: cam.pos}}
      >
        <CinematicCamera {...cam} />

        {!isInterior ? (
          <MansionNeighborhood gateOpen mansionLightsOn />
        ) : (
          <MansionInterior
            lightsOn={lightsOn}
            hallDoorCloseProgress={hallDoorCloseProgress}
            showHallShadow={showHallShadow}
            showNoteOnTable
          />
        )}

        {/* Background Suburban Residents (Scene 1) */}
        {showResidents && (
          <>
            <RobloxSeedCharacter
              {...RESIDENT_1}
              pose="walk"
              position={[-5.2, 0.16, lerp(16.0, 10.0, p)]}
              rotation={[0, Math.PI, 0]}
            />
            <RobloxSeedCharacter
              {...RESIDENT_2}
              pose="walk"
              position={[5.2, 0.16, lerp(6.0, 12.0, p)]}
              rotation={[0, 0, 0]}
            />
          </>
        )}

        {/* Real Estate Agent (Scene 2) */}
        {showAgent && (
          <RobloxSeedCharacter
            {...AGENT_APPEARANCE}
            pose={agentPose}
            face={agentFace}
            position={agentPos}
            rotation={[0, agentRotY, 0]}
            rimLight
          />
        )}

        {/* Protagonist: Alex */}
        {showAlex && (
          <RobloxSeedCharacter
            {...ALEX_APPEARANCE}
            pose={alexPose}
            face={alexFace}
            expressions={alexExpressions}
            position={alexPos}
            rotation={[0, alexRotY, 0]}
            headRotOffset={alexHeadRot}
            rimLight={lightsOn}
          />
        )}

        {/* Mysterious Previous Owner (Motionless at top of stairs, partially concealed in darkness) */}
        {showOwner && (
          <RobloxSeedCharacter
            {...OWNER_APPEARANCE}
            hatPath="assets/accessories/hats/Fedora_Of_A_Peacock_s_Tail_27.glb"
            face="neutral"
            pose="idle"
            position={[0, 4.5, -10.8]}
            rotation={[0, 0, 0]}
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

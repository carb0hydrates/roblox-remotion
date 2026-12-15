import React, {useMemo} from 'react';
import {
  AbsoluteFill,
  Audio,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import storyboardData from '../data/dynamic-storyboard.json';
import cuesData from '../data/dynamic-cues.json';
import {
  DanielBedroom,
  MansionInterior,
  MayorsVault,
  RobloxTown,
  SchoolClassroom,
  SchoolExterior,
  SchoolHallway,
  VIPLounge,
} from '../locations';
import {
  RobloxSeedCharacter,
  type CharacterArchetype,
} from '../components/RobloxSeedCharacter';
import {ShortsHUD, type CaptionCue} from '../components/ShortsHUD';
import {IS_FAST_RENDER} from '../config/renderMode';
import {
  FACE_EMOTIONS,
  HAIRSTYLES,
  OUTFITS,
  createCharacterFromSeed,
  type FaceId,
  type HairId,
  type OutfitId,
} from '../assets/catalog';
import {type PoseKeyframeSpec, type PoseName} from '../animation/poses';
import {
  CinematicCamera,
  ROOM_CAMERA_BOUNDS,
  clampCameraShot,
  interpolateShot,
  type CameraShot,
  type RoomCameraId,
} from '../camera/shotSystem';

const HOLD_END_FRAMES = 15;
const rawDuration = Number(cuesData?.durationInFrames);
export const DYNAMIC_STORY_DURATION =
  (Number.isFinite(rawDuration) && rawDuration > 0 ? rawDuration : 540) +
  HOLD_END_FRAMES;

const CAPTIONS = (Array.isArray(cuesData?.captions) ? cuesData.captions : []) as CaptionCue[];
const TIMINGS = Array.isArray(cuesData?.beatTimings) ? cuesData.beatTimings : [];

const SUPPORTED_LOCATIONS = new Set([
  'RobloxTown',
  'SchoolExterior',
  'SchoolHallway',
  'SchoolClassroom',
  'DanielBedroom',
  'MansionInterior',
  'VIPLounge',
  'MayorsVault',
]);

const VALID_POSES = new Set<PoseName>([
  'idle',
  'walk',
  'run',
  'talk',
  'wave',
  'shocked',
  'point',
  'sit',
  'think',
  'scared',
  'laugh',
  'angry',
  'sad',
  'nod',
  'crossedArms',
]);

const DEFAULT_CAMERA_SHOT: CameraShot = {
  pos: [0.8, 4.2, 7.6],
  lookAt: [0, 2.0, -2.0],
  fov: 54,
};

function sanitizeVec3(
  v: unknown,
  fallback: [number, number, number],
): [number, number, number] {
  if (
    Array.isArray(v) &&
    v.length === 3 &&
    v.every((n) => typeof n === 'number' && Number.isFinite(n))
  ) {
    return [v[0], v[1], v[2]];
  }
  return fallback;
}

function sanitizeCameraShot(shot: unknown, fallback: CameraShot): CameraShot {
  if (!shot || typeof shot !== 'object') return fallback;
  const s = shot as Partial<CameraShot>;
  return {
    pos: sanitizeVec3(s.pos, fallback.pos),
    lookAt: sanitizeVec3(s.lookAt, fallback.lookAt),
    fov:
      typeof s.fov === 'number' && Number.isFinite(s.fov) && s.fov > 10 && s.fov < 120
        ? s.fov
        : fallback.fov,
  };
}

function sanitizePose(pose: unknown): PoseName {
  return typeof pose === 'string' && VALID_POSES.has(pose as PoseName)
    ? (pose as PoseName)
    : 'idle';
}

function sanitizeFace(face: unknown): FaceId {
  return typeof face === 'string' && face in FACE_EMOTIONS
    ? (face as FaceId)
    : 'neutral';
}

function sanitizeOutfit(outfit: unknown): OutfitId {
  return typeof outfit === 'string' && outfit in OUTFITS
    ? (outfit as OutfitId)
    : 'Street_Hoodie_Green';
}

function sanitizeHair(hair: unknown): HairId {
  return typeof hair === 'string' && hair in HAIRSTYLES
    ? (hair as HairId)
    : 'Bacon_Brown';
}

interface CharacterDef {
  id: string;
  name: string;
  outfit: OutfitId;
  hair: HairId;
  skinColor?: string;
  archetype?: CharacterArchetype;
  wearingShades?: boolean;
  outfitTrim?: {
    collar?: boolean;
    belt?: boolean;
    cuffs?: boolean;
    scarf?: boolean;
    accentColor?: string;
  };
  details?: {
    watch?: boolean;
    pocketSquare?: boolean;
    headphones?: boolean;
  };
}

interface ActorBeatState {
  pos: [number, number, number];
  rotY: number;
  pose: PoseName;
  face: FaceId;
}

interface BeatSpec {
  id: string;
  location: string;
  mood?: 'day' | 'night' | 'sunset' | 'alert';
  camera: {
    start: CameraShot;
    end: CameraShot;
  };
  actors: Record<string, ActorBeatState>;
}

const STORYBOARD = storyboardData as unknown as {
  title: string;
  description?: string;
  characters: CharacterDef[];
  beats: BeatSpec[];
};

const BG_SLOTS_BY_LOCATION: Record<
  string,
  Array<{pos: [number, number, number]; rotY: number; pose: PoseName; face: FaceId}>
> = {
  RobloxTown: [
    {pos: [-6.4, 0.02, -2.0], rotY: 0.5, pose: 'crossedArms', face: 'neutral'},
    {pos: [6.4, 0.02, -2.2], rotY: -0.6, pose: 'talk', face: 'happy'},
    {pos: [-4.6, 0.18, -6.4], rotY: 0.3, pose: 'idle', face: 'closedSmile'},
    {pos: [5.2, 0.18, -6.2], rotY: -0.3, pose: 'wave', face: 'happy'},
  ],
  SchoolExterior: [
    {pos: [-6.5, 0.02, -1.5], rotY: 0.5, pose: 'talk', face: 'happy'},
    {pos: [6.5, 0.02, -1.2], rotY: -0.5, pose: 'crossedArms', face: 'hmph'},
    {pos: [-4.5, 0.02, -5.0], rotY: 0.2, pose: 'idle', face: 'neutral'},
    {pos: [4.8, 0.02, -5.0], rotY: -0.2, pose: 'wave', face: 'closedSmile'},
  ],
  SchoolHallway: [
    {pos: [-2.8, 0, -10.5], rotY: 0.4, pose: 'talk', face: 'neutral'},
    {pos: [2.8, 0, -11.5], rotY: -0.4, pose: 'crossedArms', face: 'hmph'},
    {pos: [-2.6, 0, -16.5], rotY: 0.2, pose: 'idle', face: 'happy'},
    {pos: [2.4, 0, -17.5], rotY: -0.2, pose: 'wave', face: 'closedSmile'},
  ],
  SchoolClassroom: [
    {pos: [-5.8, 0, 2.2], rotY: 0.2, pose: 'sit', face: 'neutral'},
    {pos: [5.8, 0, 2.2], rotY: -0.2, pose: 'sit', face: 'ohMy'},
    {pos: [-5.8, 0, 5.8], rotY: 0.1, pose: 'sit', face: 'happy'},
    {pos: [5.8, 0, 5.8], rotY: -0.1, pose: 'sit', face: 'closedSmile'},
  ],
  DanielBedroom: [
    {pos: [-4.6, 0, -5.8], rotY: 0.4, pose: 'crossedArms', face: 'neutral'},
    {pos: [4.6, 0, -5.8], rotY: -0.5, pose: 'idle', face: 'hmph'},
    {pos: [4.2, 0, 1.8], rotY: -2.2, pose: 'shocked', face: 'ohMy'},
  ],
  MansionInterior: [
    {pos: [-6.5, 0, -4.5], rotY: 0.6, pose: 'crossedArms', face: 'neutral'},
    {pos: [6.5, 0, -4.5], rotY: -0.6, pose: 'idle', face: 'hmph'},
    {pos: [-6.8, 0, 2.0], rotY: 1.1, pose: 'talk', face: 'happy'},
    {pos: [6.8, 0, 2.0], rotY: -1.1, pose: 'wave', face: 'closedSmile'},
  ],
  VIPLounge: [
    {pos: [-6.5, 0, -3.5], rotY: 0.6, pose: 'wave', face: 'happy'},
    {pos: [6.5, 0, -3.5], rotY: -0.6, pose: 'laugh', face: 'bigSmile'},
    {pos: [-6.2, 0, 2.4], rotY: 1.0, pose: 'crossedArms', face: 'smug'},
    {pos: [6.2, 0, 2.4], rotY: -1.0, pose: 'idle', face: 'closedSmile'},
  ],
  MayorsVault: [
    {pos: [-6.4, 0, -3.5], rotY: 0.5, pose: 'crossedArms', face: 'neutral'},
    {pos: [6.4, 0, -3.5], rotY: -0.5, pose: 'crossedArms', face: 'hmph'},
    {pos: [-6.2, 0, 2.8], rotY: 0.9, pose: 'shocked', face: 'woah'},
  ],
};

const BG_PEERS = [
  createCharacterFromSeed(7001),
  createCharacterFromSeed(7002),
  createCharacterFromSeed(7003),
  createCharacterFromSeed(7004),
];

const INTERIOR_BOUNDS_KEYS: Record<string, RoomCameraId> = {
  SchoolHallway: 'SchoolHallway',
  SchoolClassroom: 'SchoolClassroom',
  DanielBedroom: 'DanielBedroom',
  MansionInterior: 'MansionInterior',
  VIPLounge: 'VIPLounge',
  MayorsVault: 'MayorsVault',
};

export const DynamicStoryShort: React.FC = () => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();

  const beats = Array.isArray(STORYBOARD?.beats) ? STORYBOARD.beats : [];
  const characters = Array.isArray(STORYBOARD?.characters) ? STORYBOARD.characters : [];

  // Build smooth pose timelines per character across all beats
  const poseTimelines = useMemo(() => {
    const map: Record<string, PoseKeyframeSpec[]> = {};
    for (const char of characters) {
      if (!char?.id) continue;
      const keyframes: PoseKeyframeSpec[] = [];
      beats.forEach((b, idx) => {
        const actor = b?.actors?.[char.id];
        if (!actor) return;
        const rawStart = TIMINGS[idx]?.startFrame;
        const startFrame =
          typeof rawStart === 'number' && Number.isFinite(rawStart) ? rawStart : idx * 90;
        keyframes.push({
          atFrame: idx === 0 ? 0 : startFrame,
          pose: sanitizePose(actor.pose),
          blendFrames: idx === 0 ? 0 : 12,
        });
      });
      map[char.id] = keyframes.length > 0 ? keyframes : [{atFrame: 0, pose: 'idle', blendFrames: 0}];
    }
    return map;
  }, [beats, characters]);

  if (beats.length === 0) {
    return (
      <AbsoluteFill style={{backgroundColor: '#000000'}}>
        <Audio src={staticFile('audio/dynamic-story.wav')} />
        <ShortsHUD captions={CAPTIONS} />
      </AbsoluteFill>
    );
  }

  // Determine active beat index from audio beatTimings
  let beatIdx = 0;
  for (let i = 0; i < TIMINGS.length; i++) {
    const t = TIMINGS[i];
    if (t && typeof t.startFrame === 'number' && Number.isFinite(t.startFrame) && frame >= t.startFrame) {
      beatIdx = i;
    }
  }
  const safeBeatIdx = Math.max(0, Math.min(beatIdx, beats.length - 1));
  const beat = beats[safeBeatIdx] ?? beats[0];
  const timing = TIMINGS[safeBeatIdx];
  const startFrame =
    timing && typeof timing.startFrame === 'number' && Number.isFinite(timing.startFrame)
      ? timing.startFrame
      : safeBeatIdx * 90;
  const endFrame =
    timing && typeof timing.endFrame === 'number' && Number.isFinite(timing.endFrame)
      ? timing.endFrame
      : startFrame + 90;
  const beatDuration = Math.max(1, endFrame - startFrame);
  const progress = Math.max(0, Math.min(1, (frame - startFrame) / beatDuration));

  // Smoothly interpolate camera & clamp interior rooms to prevent wall occlusion
  const camStart = sanitizeCameraShot(beat.camera?.start, DEFAULT_CAMERA_SHOT);
  const camEnd = sanitizeCameraShot(beat.camera?.end, camStart);
  let cam = interpolateShot(camStart, camEnd, progress, {
    easing: 'smootherstep',
  });
  const location = SUPPORTED_LOCATIONS.has(beat.location) ? beat.location : 'RobloxTown';
  const boundsKey = INTERIOR_BOUNDS_KEYS[location];
  if (boundsKey) {
    cam = clampCameraShot(cam, {...ROOM_CAMERA_BOUNDS[boundsKey], margin: 0.45});
  }

  const rawBgSlots = BG_SLOTS_BY_LOCATION[location] ?? BG_SLOTS_BY_LOCATION.RobloxTown;
  const bgSlots = IS_FAST_RENDER ? rawBgSlots.slice(0, 2) : rawBgSlots;
  const mood = beat.mood ?? 'day';

  return (
    <AbsoluteFill style={{backgroundColor: '#000000'}}>
      <Audio src={staticFile('audio/dynamic-story.wav')} />

      <ThreeCanvas
        width={width}
        height={height}
        dpr={1}
        shadows={false}
        gl={{antialias: false, powerPreference: 'high-performance'}}
      >
        <CinematicCamera {...cam} />

        {/* === ACTIVE 3D LOCATION === */}
        {location === 'RobloxTown' && <RobloxTown mood={mood === 'night' ? 'night' : mood === 'sunset' ? 'golden' : mood === 'alert' ? 'alert' : 'day'} hideSigns />}
        {location === 'SchoolExterior' && <SchoolExterior mood={mood === 'sunset' ? 'sunset' : 'day'} />}
        {location === 'SchoolHallway' && <SchoolHallway tense={mood === 'alert'} />}
        {location === 'SchoolClassroom' && <SchoolClassroom dimmed={mood === 'night'} />}
        {location === 'DanielBedroom' && <DanielBedroom clockTime="12:04" phoneLit />}
        {location === 'MansionInterior' && <MansionInterior lightsOn showNoteOnTable />}
        {location === 'VIPLounge' && <VIPLounge alertLights={mood === 'alert'} />}
        {location === 'MayorsVault' && <MayorsVault alertLights={mood === 'alert'} />}

        {/* === SEEDED BACKGROUND CHARACTERS (3-4 per scene) === */}
        {bgSlots.map((slot, idx) => {
          const peer = BG_PEERS[idx % BG_PEERS.length];
          return (
            <RobloxSeedCharacter
              key={`bg-${location}-${idx}`}
              {...peer}
              poses={[{atFrame: 0, pose: slot.pose, blendFrames: 0}]}
              face={slot.face}
              position={slot.pos}
              rotation={[0, slot.rotY, 0]}
              rimLight
            />
          );
        })}

        {/* === MAIN CAST === */}
        {characters.map((char) => {
          if (!char?.id) return null;
          const actor = beat.actors?.[char.id];
          if (!actor) return null;
          const safePos = sanitizeVec3(actor.pos, [0, 0, 0]);
          const safeRotY =
            typeof actor.rotY === 'number' && Number.isFinite(actor.rotY) ? actor.rotY : 0;
          return (
            <RobloxSeedCharacter
              key={char.id}
              outfit={sanitizeOutfit(char.outfit)}
              hair={sanitizeHair(char.hair)}
              skinColor={char.skinColor ?? '#F5DEC9'}
              archetype={char.archetype ?? 'human'}
              wearingShades={char.wearingShades ?? false}
              outfitTrim={char.outfitTrim}
              details={char.details}
              poses={poseTimelines[char.id]}
              face={sanitizeFace(actor.face)}
              position={safePos}
              rotation={[0, safeRotY, 0]}
              rimLight
            />
          );
        })}
      </ThreeCanvas>

      <ShortsHUD captions={CAPTIONS} />
    </AbsoluteFill>
  );
};

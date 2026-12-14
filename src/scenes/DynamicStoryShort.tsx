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
import {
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
export const DYNAMIC_STORY_DURATION =
  (cuesData.durationInFrames || 540) + HOLD_END_FRAMES;

const CAPTIONS = (cuesData.captions ?? []) as CaptionCue[];
const TIMINGS = cuesData.beatTimings ?? [];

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

  // Determine active beat index from audio beatTimings
  let beatIdx = 0;
  for (let i = 0; i < TIMINGS.length; i++) {
    if (frame >= TIMINGS[i].startFrame) {
      beatIdx = i;
    }
  }
  const safeBeatIdx = Math.min(beatIdx, STORYBOARD.beats.length - 1);
  const beat = STORYBOARD.beats[safeBeatIdx] ?? STORYBOARD.beats[0];
  const timing = TIMINGS[safeBeatIdx] ?? {startFrame: 0, endFrame: 90};
  const beatDuration = Math.max(1, timing.endFrame - timing.startFrame);
  const progress = Math.max(0, Math.min(1, (frame - timing.startFrame) / beatDuration));

  // Build smooth pose timelines per character across all beats
  const poseTimelines = useMemo(() => {
    const map: Record<string, PoseKeyframeSpec[]> = {};
    for (const char of STORYBOARD.characters) {
      const keyframes: PoseKeyframeSpec[] = [];
      STORYBOARD.beats.forEach((b, idx) => {
        const actor = b.actors[char.id];
        if (!actor) return;
        const startFrame = TIMINGS[idx]?.startFrame ?? idx * 90;
        keyframes.push({
          atFrame: idx === 0 ? 0 : startFrame,
          pose: actor.pose,
          blendFrames: idx === 0 ? 0 : 12,
        });
      });
      map[char.id] = keyframes.length > 0 ? keyframes : [{atFrame: 0, pose: 'idle', blendFrames: 0}];
    }
    return map;
  }, []);

  // Smoothly interpolate camera & clamp interior rooms to prevent wall occlusion
  let cam = interpolateShot(beat.camera.start, beat.camera.end, progress, {
    easing: 'smootherstep',
  });
  const boundsKey = INTERIOR_BOUNDS_KEYS[beat.location];
  if (boundsKey) {
    cam = clampCameraShot(cam, {...ROOM_CAMERA_BOUNDS[boundsKey], margin: 0.45});
  }

  const bgSlots = BG_SLOTS_BY_LOCATION[beat.location] ?? BG_SLOTS_BY_LOCATION.RobloxTown;
  const mood = beat.mood ?? 'day';

  return (
    <AbsoluteFill style={{backgroundColor: '#000000'}}>
      <Audio src={staticFile('audio/dynamic-story.wav')} />

      <ThreeCanvas width={width} height={height} shadows dpr={[1, 2]}>
        <CinematicCamera {...cam} />

        {/* === ACTIVE 3D LOCATION === */}
        {beat.location === 'RobloxTown' && <RobloxTown mood={mood === 'night' ? 'night' : mood === 'sunset' ? 'golden' : mood === 'alert' ? 'alert' : 'day'} hideSigns />}
        {beat.location === 'SchoolExterior' && <SchoolExterior mood={mood === 'sunset' ? 'sunset' : 'day'} />}
        {beat.location === 'SchoolHallway' && <SchoolHallway tense={mood === 'alert'} />}
        {beat.location === 'SchoolClassroom' && <SchoolClassroom dimmed={mood === 'night'} />}
        {beat.location === 'DanielBedroom' && <DanielBedroom clockTime="12:04" phoneLit />}
        {beat.location === 'MansionInterior' && <MansionInterior lightsOn showNoteOnTable />}
        {beat.location === 'VIPLounge' && <VIPLounge alertLights={mood === 'alert'} />}
        {beat.location === 'MayorsVault' && <MayorsVault alertLights={mood === 'alert'} />}

        {/* === SEEDED BACKGROUND CHARACTERS (3-4 per scene) === */}
        {bgSlots.map((slot, idx) => {
          const peer = BG_PEERS[idx % BG_PEERS.length];
          return (
            <RobloxSeedCharacter
              key={`bg-${beat.location}-${idx}`}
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
        {STORYBOARD.characters.map((char) => {
          const actor = beat.actors[char.id];
          if (!actor) return null;
          return (
            <RobloxSeedCharacter
              key={char.id}
              outfit={char.outfit}
              hair={char.hair}
              skinColor={char.skinColor ?? '#F5DEC9'}
              archetype={char.archetype ?? 'human'}
              wearingShades={char.wearingShades ?? false}
              outfitTrim={char.outfitTrim}
              details={char.details}
              poses={poseTimelines[char.id]}
              face={actor.face}
              position={actor.pos}
              rotation={[0, actor.rotY, 0]}
              rimLight
            />
          );
        })}
      </ThreeCanvas>

      <ShortsHUD captions={CAPTIONS} />
    </AbsoluteFill>
  );
};

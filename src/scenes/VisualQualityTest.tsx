import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {RobloxTown} from '../scene/RobloxTown';
import {DanielBedroom} from '../locations/DanielBedroom';
import {RobloxSeedCharacter} from '../components/RobloxSeedCharacter';
import {CinematicPostProcessing} from '../components/CinematicPostProcessing';
import {
  CinematicCamera,
  composeCharacterShot,
  composeGroupShot,
  composeTrackingShot,
  interpolateShot,
  type CameraShot,
} from '../camera/shotSystem';
import {evaluateWalkPath} from '../animation/poses';

export const VISUAL_QUALITY_TEST_DURATION = 315;

const MAYOR_POS: [number, number, number] = [-4.0, 0.2, -6.2];
const CITIZEN_POS: [number, number, number] = [0.4, 0.2, -6.0];
const OFFICER_POS: [number, number, number] = [4.8, 0.2, -6.4];
const BYSTANDER_POS: [number, number, number] = [-11.5, 0.2, 6.2];

/**
 * 7-Shot Visual Regression Test (`src/scenes/VisualQualityTest.tsx`)
 * Verifies every permanent cinematic standard:
 * 1. (0..44)   Detailed town with several small characters (very wide establishing, 8-15% height)
 * 2. (45..89)  Wide shot showing multiple buildings, roads, vegetation & streetlights
 * 3. (90..134) Character walking naturally through the environment (eased walk + tracking cam)
 * 4. (135..179) Two characters interacting with smooth movements & pose blending
 * 5. (180..224) Detailed interior room (DanielBedroom)
 * 6. (225..269) Nighttime environment with cinematic lighting
 * 7. (270..314) Medium shot demonstrating smooth, bevelled character appearance
 */
export const VisualQualityTest: React.FC = () => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();

  // Shot 3 walking character path
  const walkProgress = frame >= 90 && frame < 135 ? (frame - 90) / 44 : 0;
  const walker = evaluateWalkPath([-8.5, 0.2, -5.8], [3.5, 0.2, -5.8], walkProgress);

  let cam: CameraShot;

  if (frame < 45) {
    // 1. Very Wide Establishing: town with several small characters (8-15% height)
    const p = frame / 44;
    cam = interpolateShot(
      {pos: [-26.5, 14.5, 19.0], lookAt: [0, 4.5, -8.0], fov: 50},
      {pos: [-22.5, 13.0, 16.5], lookAt: [0, 4.2, -7.5], fov: 49},
      p,
    );
  } else if (frame < 90) {
    // 2. Wide Environmental Shot: multiple pitched-roof houses, roads, vegetation, streetlights, cars
    const p = (frame - 45) / 44;
    cam = interpolateShot(
      {pos: [24.0, 10.5, 8.0], lookAt: [-6.0, 3.8, -5.0], fov: 48},
      {pos: [20.5, 9.8, 7.2], lookAt: [-5.0, 3.8, -5.5], fov: 47},
      p,
    );
  } else if (frame < 135) {
    // 3. Natural walking character with smooth tracking camera
    cam = composeTrackingShot(walker.position, [4.5, 3.8, 12.2], [0.5, 2.0, -0.5], 44);
  } else if (frame < 180) {
    // 4. Two characters interacting with smooth movements
    const p = (frame - 135) / 44;
    cam = interpolateShot(
      composeGroupShot([MAYOR_POS, CITIZEN_POS], 'fullBody', 0.22, 1.0),
      composeGroupShot([MAYOR_POS, CITIZEN_POS], 'fullBody', -0.1, 0.96),
      p,
    );
  } else if (frame < 225) {
    // 5. Detailed Interior Room (DanielBedroom)
    const p = (frame - 180) / 44;
    cam = interpolateShot(
      {pos: [4.8, 5.0, 6.2], lookAt: [-2.2, 2.1, -4.5], fov: 48},
      {pos: [3.6, 4.4, 5.2], lookAt: [-2.0, 2.1, -4.8], fov: 46},
      p,
    );
  } else if (frame < 270) {
    // 6. Nighttime Environment with cinematic lighting
    const p = (frame - 225) / 44;
    cam = interpolateShot(
      {pos: [-22.5, 11.8, 12.5], lookAt: [1.0, 4.5, -7.5], fov: 49},
      {pos: [-19.5, 10.8, 11.0], lookAt: [0.5, 4.2, -7.0], fov: 48},
      p,
    );
  } else {
    // 7. Medium Shot demonstrating improved smooth, bevelled character appearance
    const p = (frame - 270) / 44;
    cam = interpolateShot(
      composeCharacterShot(CITIZEN_POS, -0.15, 'medium', {angleOffsetRad: 0.26}),
      composeCharacterShot(CITIZEN_POS, -0.15, 'medium', {angleOffsetRad: 0.14, distanceScale: 0.95}),
      p,
    );
  }

  const isInterior = frame >= 180 && frame < 225;
  const isNight = frame >= 225 && frame < 270;

  return (
    <AbsoluteFill style={{backgroundColor: '#0f172a'}}>
      <ThreeCanvas width={width} height={height} shadows camera={{fov: cam.fov, near: 0.2, far: 250}}>
        <CinematicCamera pos={cam.pos} lookAt={cam.lookAt} fov={cam.fov} />

        {isInterior ? (
          <>
            <DanielBedroom clockTime="3:32" phoneLit={true} windowTownLightsOn={true} />
            <RobloxSeedCharacter
              outfit="Dark_Suit_Jacket"
              hair="Black_Messy_Anime"
              face="tired"
              outfitTrim={{collar: true, belt: true, cuffs: true}}
              details={{watch: true, pocketSquare: true}}
              poses={[{atFrame: 180, pose: 'think'}, {atFrame: 202, pose: 'idle', blendFrames: 12}]}
              position={[0.6, 0, -3.2]}
              rotation={[0, -0.75, 0]}
              rimLight={true}
            />
          </>
        ) : (
          <>
            <RobloxTown
              mood={isNight ? 'night' : 'golden'}
              showLawBillboard={false}
              hideSigns={false}
            />

            {frame >= 90 && frame < 135 ? (
              <RobloxSeedCharacter
                outfit="Casual_Bacon_Jacket"
                hair="Brown_Floof"
                face="calmSmile"
                pose={walker.isMoving ? 'walk' : 'idle'}
                position={walker.position}
                rotation={[0, walker.rotY, 0]}
                rimLight={true}
              />
            ) : (
              <>
                {/* Mayor */}
                <RobloxSeedCharacter
                  outfit="Mayor_Tuxedo"
                  hair="Brown_Floof"
                  face={frame >= 135 && frame < 180 ? 'happy' : 'calmSmile'}
                  poses={[
                    {atFrame: 0, pose: 'idle'},
                    {atFrame: 135, pose: 'talk', blendFrames: 10},
                    {atFrame: 162, pose: 'point', blendFrames: 10},
                    {atFrame: 180, pose: 'idle', blendFrames: 10},
                  ]}
                  position={MAYOR_POS}
                  rotation={[0, frame >= 135 && frame < 180 ? 0.72 : 0.45, 0]}
                  outfitTrim={{collar: true, belt: true, cuffs: true}}
                  details={{watch: true}}
                  rimLight={isNight}
                />

                {/* Citizen */}
                <RobloxSeedCharacter
                  outfit="Dark_Suit_Jacket"
                  hair="Black_Messy_Anime"
                  face={frame >= 270 ? 'happy' : frame >= 135 ? 'calmSmile' : 'simple'}
                  emissiveEyes={frame >= 270 ? '#38bdf8' : undefined}
                  outfitTrim={{collar: true, belt: true, cuffs: true}}
                  details={{watch: true, pocketSquare: true}}
                  poses={[
                    {atFrame: 0, pose: 'idle'},
                    {atFrame: 135, pose: 'nod', blendFrames: 10},
                    {atFrame: 158, pose: 'talk', blendFrames: 10},
                    {atFrame: 270, pose: 'talk', blendFrames: 10},
                  ]}
                  position={CITIZEN_POS}
                  rotation={[0, frame >= 270 ? -0.15 : -0.65, 0]}
                  rimLight={true}
                />

                {/* Police Officer (transforms to demon archetype in night shot showcase) */}
                <RobloxSeedCharacter
                  outfit="Police_Blue"
                  hatPath={isNight ? null : 'assets/accessories/hats/Police_Hat_14.glb'}
                  face="neutral"
                  archetype={isNight ? 'demon' : 'human'}
                  emissiveEyes={isNight ? '#38bdf8' : undefined}
                  outfitTrim={{collar: true, belt: true, cuffs: true}}
                  pose="crossedArms"
                  position={OFFICER_POS}
                  rotation={[0, -0.45, 0]}
                  rimLight={isNight}
                />

                {/* South-side Bystander for town scale */}
                <RobloxSeedCharacter
                  outfit="School_Blazer_Girl"
                  hair="Cute_Girl"
                  face="calmSmile"
                  pose="idle"
                  position={BYSTANDER_POS}
                  rotation={[0, 2.8, 0]}
                />
              </>
            )}
          </>
        )}
        <CinematicPostProcessing focusTarget={cam.lookAt} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};

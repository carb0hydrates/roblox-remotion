import React from 'react';
import {Composition} from 'remotion';
import {AuraLawShort, AURA_LAW_DURATION} from './scenes/AuraLawShort';
import {PartyLawShort, PARTY_LAW_DURATION} from './scenes/PartyLawShort';
import {SmileLawShort, SMILE_LAW_DURATION} from './scenes/SmileLawShort';
import {OneDollarLawShort, ONE_DOLLAR_LAW_DURATION} from './scenes/OneDollarLawShort';
import {
  ThreeThirtyThreeShort,
  THREE_THIRTY_THREE_DURATION,
} from './scenes/ThreeThirtyThreeShort';
import {
  CheapestHouseShort,
  CHEAPEST_HOUSE_DURATION,
} from './scenes/CheapestHouseShort';
import {
  SamePictureShort,
  SAME_PICTURE_DURATION,
} from './scenes/SamePictureShort';
import {
  SecretWifiPrankShort,
  SECRET_WIFI_PRANK_DURATION,
} from './scenes/SecretWifiPrankShort';
import {
  MidnightBunsShort,
  MIDNIGHT_BUNS_DURATION,
} from './scenes/MidnightBunsShort';
import {
  SmartboardReceiptsShort,
  SMARTBOARD_RECEIPTS_DURATION,
} from './scenes/SmartboardReceiptsShort';
import {
  BasementDemonShort,
  BASEMENT_DEMON_DURATION,
} from './scenes/BasementDemonShort';
import {
  VipDoorTrapShort,
  VIP_DOOR_TRAP_DURATION,
} from './scenes/VipDoorTrapShort';
import {
  MidnightBedroomTrapShort,
  MIDNIGHT_BEDROOM_TRAP_DURATION,
} from './scenes/MidnightBedroomTrapShort';
import {RobloxShowcase} from './scenes/RobloxShowcase';
import {ShowcaseOutfitsWide, ShowcaseStillsPortrait} from './scenes/ShowcaseStills';
import {
  VisualQualityTest,
  VISUAL_QUALITY_TEST_DURATION,
} from './scenes/VisualQualityTest';
import {
  DynamicStoryShort,
  DYNAMIC_STORY_DURATION,
} from './scenes/DynamicStoryShort';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="AuraLawShort"
        component={AuraLawShort}
        durationInFrames={AURA_LAW_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="PartyLawShort"
        component={PartyLawShort}
        durationInFrames={PARTY_LAW_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="OneDollarLawShort"
        component={OneDollarLawShort}
        durationInFrames={ONE_DOLLAR_LAW_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="SmileLawShort"
        component={SmileLawShort}
        durationInFrames={SMILE_LAW_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="ThreeThirtyThreeShort"
        component={ThreeThirtyThreeShort}
        durationInFrames={THREE_THIRTY_THREE_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="CheapestHouseShort"
        component={CheapestHouseShort}
        durationInFrames={CHEAPEST_HOUSE_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="SamePictureShort"
        component={SamePictureShort}
        durationInFrames={SAME_PICTURE_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="SecretWifiPrankShort"
        component={SecretWifiPrankShort}
        durationInFrames={SECRET_WIFI_PRANK_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="MidnightBunsShort"
        component={MidnightBunsShort}
        durationInFrames={MIDNIGHT_BUNS_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="SmartboardReceiptsShort"
        component={SmartboardReceiptsShort}
        durationInFrames={SMARTBOARD_RECEIPTS_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="BasementDemonShort"
        component={BasementDemonShort}
        durationInFrames={BASEMENT_DEMON_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="VipDoorTrapShort"
        component={VipDoorTrapShort}
        durationInFrames={VIP_DOOR_TRAP_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="MidnightBedroomTrapShort"
        component={MidnightBedroomTrapShort}
        durationInFrames={MIDNIGHT_BEDROOM_TRAP_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="RobloxShowcase"
        component={RobloxShowcase}
        durationInFrames={180}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="ShowcaseOutfitsWide"
        component={ShowcaseOutfitsWide}
        durationInFrames={1}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="ShowcaseStillsPortrait"
        component={ShowcaseStillsPortrait}
        durationInFrames={4}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="VisualQualityTest"
        component={VisualQualityTest}
        durationInFrames={VISUAL_QUALITY_TEST_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="DynamicStoryShort"
        component={DynamicStoryShort}
        durationInFrames={DYNAMIC_STORY_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
    </>
  );
};

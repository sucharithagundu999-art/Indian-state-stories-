import React from 'react';
import {Composition} from 'remotion';
import {Demo} from './Demo';
import {Monument3D} from './Monument3D';
import {Avatar} from './Avatar';
import {GiTags, GI_FRAMES, GI_FPS} from './gi/GiTags';
import {Intro, INTRO_FRAMES, INTRO_FPS} from './intro/Intro';
import {Crafts, CRAFTS_FRAMES, CRAFTS_FPS} from './crafts/Crafts';
import {Food, FOOD_FRAMES, FOOD_FPS} from './food/Food';
import {More, MORE_FRAMES, MORE_FPS} from './crafts4/More';
import {All18, ALL18_FRAMES, ALL18_FPS} from './all18/All18';
import {Nasha, NASHA_FRAMES, NASHA_FPS} from './nasha/Nasha';
import {Godavari, GODAVARI_FRAMES, GODAVARI_FPS} from './godavari/Godavari';
import {GodavariEarth, GE_FRAMES, GE_FPS} from './godavari3d/GodavariEarth';
import {Tank, TANK_FRAMES, TANK_FPS} from './tank/Tank';
import {Bhagiratha, BH_FRAMES, BH_FPS} from './bhagiratha/Bhagiratha';
import {KrishnaEarth, KR_FRAMES, KR_FPS} from './krishna/KrishnaEarth';
import {IntroPost} from './post/IntroPost';
import {SangamEarth, SG_FRAMES, SG_FPS} from './sangam/SangamEarth';
import {HydWater, HW_FRAMES, HW_FPS} from './hydwater/HydWater';
import {Ramappa, RM_FRAMES, RM_FPS} from './ramappa/Ramappa';
import {ThousandPillars, TP_FRAMES, TP_FPS} from './thousand/Thousand';
import {Rudrama, RD_FRAMES, RD_FPS} from './rudrama/Rudrama';
export const Root: React.FC = () => (
  <>
    <Composition id="BrandDemo" component={Demo} durationInFrames={210} fps={30} width={1080} height={1920} />
    <Composition id="Intro" component={Intro} durationInFrames={INTRO_FRAMES} fps={INTRO_FPS} width={1080} height={1920} defaultProps={{theme: "night"}} />
    <Composition id="Crafts" component={Crafts} durationInFrames={CRAFTS_FRAMES} fps={CRAFTS_FPS} width={1080} height={1920} />
    <Composition id="Food" component={Food} durationInFrames={FOOD_FRAMES} fps={FOOD_FPS} width={1080} height={1920} />
    <Composition id="More" component={More} durationInFrames={MORE_FRAMES} fps={MORE_FPS} width={1080} height={1920} />
    <Composition id="All18" component={All18} durationInFrames={ALL18_FRAMES} fps={ALL18_FPS} width={1080} height={1920} />
    <Composition id="Nasha" component={Nasha} durationInFrames={NASHA_FRAMES} fps={NASHA_FPS} width={1080} height={1920} />
    <Composition id="Godavari" component={Godavari} durationInFrames={GODAVARI_FRAMES} fps={GODAVARI_FPS} width={1080} height={1920} />
    <Composition id="Tank" component={Tank} durationInFrames={TANK_FRAMES} fps={TANK_FPS} width={1080} height={1920} />
    <Composition id="Bhagiratha" component={Bhagiratha} durationInFrames={BH_FRAMES} fps={BH_FPS} width={1080} height={1920} />
    <Composition id="GodavariEarth" component={GodavariEarth} durationInFrames={GE_FRAMES} fps={GE_FPS} width={1080} height={1920} />
    <Composition id="GiTags" component={GiTags} durationInFrames={GI_FRAMES} fps={GI_FPS} width={1080} height={1920} />
    <Composition id="Avatar" component={Avatar} durationInFrames={1} fps={30} width={1080} height={1080} defaultProps={{variant: 'tag' as const}} />
    <Composition id="Monument3D" component={Monument3D} durationInFrames={240} fps={30} width={1080} height={1920} />
    <Composition id="KrishnaEarth" component={KrishnaEarth} durationInFrames={KR_FRAMES} fps={KR_FPS} width={1080} height={1920} />
    <Composition id="SangamEarth" component={SangamEarth} durationInFrames={SG_FRAMES} fps={SG_FPS} width={1080} height={1920} />
    <Composition id="HydWater" component={HydWater} durationInFrames={HW_FRAMES} fps={HW_FPS} width={1080} height={1920} />
    <Composition id="Rudrama" component={Rudrama} durationInFrames={RD_FRAMES} fps={RD_FPS} width={1080} height={1920} />
      <Composition id="ThousandPillars" component={ThousandPillars} durationInFrames={TP_FRAMES} fps={TP_FPS} width={1080} height={1920} />
      <Composition id="Ramappa" component={Ramappa} durationInFrames={RM_FRAMES} fps={RM_FPS} width={1080} height={1920} />
    <Composition id="IntroPost" component={IntroPost} durationInFrames={1} fps={30} width={1080} height={1350} />
  </>
);

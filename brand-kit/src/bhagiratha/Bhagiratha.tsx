import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig, interpolate} from 'remotion';
import {Handle} from '../Handle';
import {e01, useTeluguFont} from '../godavari/paint';
import {TankScene, Pose, ROOF} from '../tank/Tank3D';
import {Bath, Washing} from '../tank/Painted';
import {RaviFace} from './Face';
import {MapHyd, ColonyKite, RoofFall, ColonyPipes, Kitchen, PipeTrace, MissionMap, Formation, Blueprint, Village100, Myth, GangaToHomes, Launch, Cost, FlowJourney} from './Scenes';

// "Ravi and Mission Bhagiratha" — Ravi falls into the colony tank; where does the water come from?
// 128 s, synced to the user's narration (public/bhagiratha/narration.m4a = raw voice from 2.4 s). Script: videos/08-mission-bhagiratha/script.md
export const BH_FPS = 30;
export const BH_FRAMES = 128 * BH_FPS;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

const LOW = 3.0, TOP = 8.7;
const tread = (t: number, speed = 1, fear = 0.8): Pose => {
  const s = Math.sin(t * 5 * speed), c = Math.cos(t * 5 * speed);
  return {aL: [-0.6 + 0.5 * s, 1.0 + 0.3 * c], aR: [-0.6 - 0.5 * s, 1.0 - 0.3 * c], eL: 0.4, eR: 0.4,
    lL: [0.4 * s, 0.15], lR: [-0.4 * s, 0.15], kL: 0.6 + 0.3 * c, kR: 0.6 - 0.3 * c, head: 0.25, fear};
};
const floatPose = (fear = 0.4): Pose => ({aL: [0, 1.3], aR: [0, 1.3], eL: 0.1, eR: 0.1, lL: [0, 0.3], lR: [0, 0.3], kL: 0.05, kR: 0.05, head: 0, fear});
const treadY = (level: number, t: number) => level - 0.78 + 0.05 * Math.sin(t * 5);

type Ctx = {t: number; lt: number};
type ShotDef = {from: number; to: number; render: (c: Ctx) => React.ReactNode; flash?: boolean};

const SHOTS: ShotDef[] = [
  // హైదరాబాద్‌లోని ఒక కాలనీలో రవి అనే అబ్బాయి ఉన్నాడు.
  {from: 0, to: 3.0, render: (c) => <MapHyd {...c} />},
  {from: 3.0, to: 4.6, render: (c) => <ColonyKite {...c} />},
  // ఒకరోజు ఆడుకుంటూ వెళ్లి, అందరికీ నీళ్లు సరఫరా చేసే పెద్ద ట్యాంక్‌లో పడిపోయాడు!
  {from: 4.6, to: 7.2, render: (c) => <RoofFall {...c} />},
  {from: 7.2, to: 9.6, render: ({t, lt}) => {
    const fall = e01(lt / 0.8), y = lerp(ROOF + 0.4, LOW - 1.1, fall * fall);
    return (
      <TankScene t={t} level={LOW} tod="day" splash={lt > 0.78 ? Math.min(1, (lt - 0.78) / 1.1) : 0}
        cam={{pos: [2.4, LOW + 0.6, 2.8], look: [0, lerp(LOW + 2.5, LOW + 0.3, e01(lt / 1.2)), 0], fov: 64}}
        ravi={{pos: [0, lt < 0.8 ? y : lerp(LOW - 1.1, treadY(LOW, t), e01((lt - 0.8) / 1.0)), 0], rot: [0.4 * Math.sin(lt * 4) * (1 - fall), lt * 2 * (1 - fall), 0.3 * (1 - fall)],
          pose: lt < 0.8 ? {aL: [-2.6, 0.4], aR: [-2.4, 0.5], lL: [0.4, 0.1], lR: [-0.2, 0.1], kL: 0.5, kR: 0.3, head: 0.4, fear: 1} : tread(t, 1.4, 1)}} />
    );
  }},
  // పైకి చూస్తే మూత కనిపిస్తోంది...
  {from: 9.6, to: 11.4, render: ({t, lt}) => (
    <TankScene t={t} level={LOW} tod="day"
      cam={{pos: [0.25, LOW + 0.55, 0.35], look: [0.05 * Math.sin(t), ROOF, -0.2], fov: lerp(70, 46, e01(lt / 2.2))}} ravi={null} />
  )},
  // …కానీ ఎలా బయటపడాలో అర్థం కావట్లేదు!
  {from: 11.4, to: 14.0, flash: true, render: ({t, lt}) => <RaviFace t={t} e={{fear: 1, lookY: lt < 1.2 ? -1 : 0, lookX: lt < 1.2 ? 0 : Math.sign(Math.sin(lt * 3.2)) * 0.8, shout: 0.2}} />},
  // అదే సమయంలో కాలనీలో ఎవరి పనుల్లో వాళ్లున్నారు.
  {from: 14.0, to: 17.4, render: (c) => <ColonyPipes {...c} />},
  // ఒక ఇంట్లో వంట, ఇంకో ఇంట్లో స్నానం, మరొక ఇంట్లో బట్టలు ఉతకడం.
  {from: 17.4, to: 18.9, render: (c) => <Kitchen {...c} />},
  {from: 18.9, to: 20.3, render: (c) => <Bath {...c} />},
  {from: 20.3, to: 21.9, render: (c) => <Washing {...c} />},
  // కానీ రవికి ఒకటే ప్రశ్న..
  {from: 21.9, to: 23.9, flash: true, render: ({t, lt}) => <RaviFace t={t} e={{fear: lerp(0.6, 0.25, e01(lt / 1.2)), think: e01((lt - 0.4) / 0.8), lookX: -0.4}} />},
  // ఇంతమంది ఇళ్లకు ప్రతిరోజూ వచ్చే ఈ నీళ్లన్నీ అసలు ఎక్కడి నుంచి వస్తున్నాయి?
  {from: 23.9, to: 28.4, render: (c) => <PipeTrace {...c} />},
  // దీని వెనుక తెలంగాణ ప్రభుత్వం ప్రారంభించిన ఒక భారీ పథకం ఉంది. అదే... మిషన్ భగీరథ!
  {from: 28.4, to: 35.4, render: (c) => <MissionMap {...c} />},
  // తెలంగాణ ఏర్పడిన తర్వాత
  {from: 35.4, to: 37.8, flash: true, render: (c) => <Formation {...c} />},
  // …సురక్షితమైన తాగునీటిని ప్రతి ఇంటికీ… కె. చంద్రశేఖర్ రావు ఈ పథకానికి రూపకల్పన చేశారు.
  {from: 37.8, to: 48.2, render: (c) => <Blueprint {...c} />},
  // 2016 ఆగస్టు 7 గజ్వేల్‌లోని కోమటిబండ గ్రామంలో ప్రధానమంత్రి నరేంద్ర మోదీ ఈ పథకాన్ని అధికారికంగా ప్రారంభించారు.
  {from: 48.2, to: 57.0, flash: true, render: (c) => <Launch {...c} />},
  // దాదాపు 42,000 కోట్ల అంచనా వ్యయంతో… అతిపెద్ద తాగునీటి సరఫరా కార్యక్రమాల్లో ఒకటి.
  {from: 57.0, to: 66.5, render: (c) => <Cost {...c} />},
  // అసలు ఈ నీళ్లు ఎక్కడి నుంచి వస్తున్నాయి?
  {from: 66.5, to: 68.0, flash: true, render: ({t}) => <RaviFace t={t} e={{fear: 0.3, think: 1, lookX: -0.3}} />},
  // గోదావరి, కృష్ణా నదుల ఆధారంగా ఉన్న జలాశయాల నుంచి నీటిని సేకరిస్తారు.
  {from: 68.0, to: 74.6, render: (c) => <MissionMap {...c} sources />},
  // పెద్ద పైపుల ద్వారా శుద్ధి కేంద్రాలకు… శుద్ధి చేసి భారీ పైప్‌లైన్ నెట్‌వర్క్ ద్వారా… ఓవర్‌హెడ్ ట్యాంకులు… ఇంటి కుళాయిలకే
  {from: 74.6, to: 91.6, render: (c) => <FlowJourney {...c} keys={[[0, 300], [0.6, 560], [4.8, 2500], [7.2, 2500], [10.0, 3550], [11.0, 3550], [13.6, 5350], [15.0, 6100], [17.0, 6500]]} />},
  // గ్రామీణ ప్రాంతాల్లో ఒక్కొక్కరికి రోజుకు 100 లీటర్ల శుద్ధి చేసిన నీటిని…
  {from: 91.6, to: 99.8, render: (c) => <Village100 {...c} />},
  // మరి ఈ పథకానికి భగీరథ అనే పేరు ఎందుకు పెట్టారు?
  {from: 99.8, to: 103.3, flash: true, render: ({t}) => <RaviFace t={t} e={{fear: 0.3, think: 1, lookX: 0.3}} />},
  // పురాణాల ప్రకారం, భగీరథుడు తన కఠోర ప్రయత్నంతో గంగను భూమికి తీసుకొచ్చాడు.
  {from: 103.3, to: 109.4, render: (c) => <Myth {...c} />},
  // అదే స్ఫూర్తితో ప్రతి ఇంటికీ తాగునీరు అందించాలనే లక్ష్యంతో…
  {from: 109.4, to: 116.4, render: (c) => <GangaToHomes {...c} />},
  // ఇంతలో రవి ఉన్న ట్యాంక్‌లోకి నీళ్లు రావడం మొదలైంది!
  {from: 116.4, to: 118.6, flash: true, render: ({t, lt}) => (
    <TankScene t={t} level={LOW + 0.15 * lt} tod="day" inflow={e01(lt / 0.4)}
      cam={{pos: [-1.6, LOW + 1.0, 2.2], look: [4.6, LOW + 2.4, -1.5], fov: 62}}
      ravi={{pos: [0.6, treadY(LOW + 0.15 * lt, t), 0.6], rot: [0, 1.75, 0], pose: {...tread(t, 0.8, 0.9), head: 0.5}}} />
  )},
  {from: 118.6, to: 120.2, render: ({t}) => <RaviFace t={t} e={{fear: 0.75, lookX: 0.9, lookY: -0.3, shout: 0.35}} />},
  // నీటి మట్టం పెరుగుతోంది... రవి పైకి తేలుతున్నాడు...
  {from: 120.2, to: 123.3, render: ({t, lt}) => {
    const level = lerp(LOW + 0.6, 7.6, e01(lt / 3.1));
    return (
      <TankScene t={t} level={level} tod="day" inflow={1}
        cam={{pos: [0, ROOF + 0.25, 0.01], look: [0, 0, 0], fov: 58, roll: 0.1 * lt}}
        ravi={{pos: [0, level - 0.08, 0.5], rot: [-Math.PI / 2, 0, 0], pose: floatPose(0.5)}} />
    );
  }},
  // చివరికి ట్యాంక్ మూత దగ్గరికి చేరుకున్నాడు!
  {from: 123.3, to: 125.4, render: ({t, lt}) => {
    const level = lerp(7.6, TOP, e01(lt / 2.0));
    return (
      <TankScene t={t} level={level} tod="day" inflow={0.6}
        cam={{pos: [0.05, ROOF + 0.22, 0.06], look: [0, level, 0], fov: lerp(70, 52, e01(lt / 2.0))}}
        ravi={{pos: [0, treadY(level, t), 0], pose: {...tread(t, 0.6, 0.45), aR: [-2.9, 0.15], eR: 0.05, head: 1.1}}} />
    );
  }},
  {from: 125.4, to: 128.1, render: ({t, lt}) => <RaviFace t={t} e={{fear: lerp(0.6, 0.35, e01(lt / 1.5)), lookY: -1}} light={1.6} />},
];

const XF = 0.3;
export const Bhagiratha: React.FC = () => {
  useTeluguFont();
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const black = e01((t - 127.3) / 0.6);
  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      <Audio src={staticFile('bhagiratha/narration.m4a')} />
      {SHOTS.map((s, i) => {
        if (t < s.from - XF || t >= s.to) return null;
        const o = i === 0 ? 1 : interpolate(t, [s.from - XF, s.from], [0, 1], clamp);
        return <AbsoluteFill key={i} style={{opacity: o}}>{s.render({t, lt: t - s.from})}</AbsoluteFill>;
      })}
      {SHOTS.filter((s) => s.flash).map((s, i) => {
        const k = Math.sin(Math.PI * e01((t - (s.from - 0.35)) / 0.7));
        return k > 0 ? <AbsoluteFill key={`f${i}`} style={{background: 'rgba(255,250,235,1)', opacity: 0.4 * k}} /> : null;
      })}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,.35) 100%)'}} />
      <AbsoluteFill style={{background: '#000', opacity: black}} />
      <Handle from={0.3} outroSeconds={0.6} />
    </AbsoluteFill>
  );
};

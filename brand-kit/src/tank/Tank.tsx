import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate} from 'remotion';
import {Handle} from '../Handle';
import {e01, useTeluguFont} from '../godavari/paint';
import {TankScene, Pose, ROOF, WET} from './Tank3D';
import {Exterior, Bath, Washing, BikeWash, CrossSection, Night, TankTop} from './Painted';

// "ట్యాంక్‌లో రవి" — Ravi falls into Kukatpally's drinking-water tank. ~60 s, no captions, silent until the voice.
// Script: videos/07-ravi-tank/script.md
export const TANK_FPS = 30;
export const TANK_FRAMES = 60 * TANK_FPS;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
type V3 = [number, number, number];
const mix3 = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];

const FULL = 7.6, EVE = 2.5, NIGHT_TOP = 8.75;
// treading water: head just above the surface
const tread = (t: number, speed = 1, tired = 0): Pose => {
  const s = Math.sin(t * 5 * speed), c = Math.cos(t * 5 * speed);
  return {aL: [-0.6 + 0.5 * s, 1.0 + 0.3 * c * (1 - tired)], aR: [-0.6 - 0.5 * s, 1.0 - 0.3 * c * (1 - tired)], eL: 0.4, eR: 0.4,
    lL: [0.4 * s * (1 - tired * 0.6), 0.15], lR: [-0.4 * s * (1 - tired * 0.6), 0.15], kL: 0.6 + 0.3 * c, kR: 0.6 - 0.3 * c, head: 0.25};
};
const floatPose = (k: number): Pose => ({aL: [0, lerp(0.3, 1.35, k)], aR: [0, lerp(0.3, 1.35, k)], eL: 0.1, eR: 0.1, lL: [0, lerp(0.05, 0.35, k)], lR: [0, lerp(0.05, 0.35, k)], kL: 0.05, kR: 0.05, head: 0});
const treadY = (level: number, t: number) => level - 0.78 + 0.05 * Math.sin(t * 5);

type Ctx = {t: number; lt: number};
type ShotDef = {from: number; to: number; render: (c: Ctx) => React.ReactNode; flash?: boolean};

const SHOTS: ShotDef[] = [
  // రవి ఇప్పుడే కూకట్‌పల్లి మొత్తం తాగే నీళ్ల ట్యాంక్‌లో పడిపోయాడు!
  {from: 0, to: 3.4, render: ({t, lt}) => <Exterior t={t} lt={lt} mode="fall" />},
  {from: 3.4, to: 5.6, render: ({t, lt}) => {
    const fall = e01(lt / 0.75), y = lerp(ROOF + 0.4, FULL - 1.1, fall * fall);
    const under = lt > 0.75 ? Math.max(0, 1 - (lt - 0.75) / 1.2) : 0;
    return (
      <TankScene t={t} level={FULL} tod="day" splash={lt > 0.72 ? Math.min(1, (lt - 0.72) / 1.1) : 0}
        cam={{pos: [2.2, FULL + 0.35, 2.6], look: [0, lerp(FULL + 1.2, FULL + 0.2, e01(lt / 1.2)), 0], fov: 62}}
        ravi={{pos: [0, lt < 0.75 ? y : lerp(FULL - 1.1, treadY(FULL, t), 1 - under), 0], rot: [0.5 * Math.sin(lt * 4) * (1 - fall), lt * 2 * (1 - fall), 0.3 * (1 - fall)], pose: lt < 0.75 ? {aL: [-2.6, 0.4], aR: [-2.4, 0.5], lL: [0.4, 0.1], lR: [-0.2, 0.1], kL: 0.5, kR: 0.3, head: 0.4} : tread(t, 1.3)}} />
    );
  }},
  // బయటపడాలంటే ఒక్కటే దారి, పైన ఉన్న చిన్న మూత. కానీ అది చేతికి అందదు.
  {from: 5.6, to: 10.2, render: ({t, lt}) => {
    const reach = 0.5 + 0.5 * Math.sin(lt * 2.2);
    return (
      <TankScene t={t} level={FULL} tod="day"
        cam={{pos: [0.7, FULL - 0.05 + 0.08 * lt, 2.4], look: [0, ROOF - 0.2, -0.5], fov: 70}}
        ravi={{pos: [0, treadY(FULL, t) + 0.12 * reach, 0], pose: {...tread(t, 0.7), aR: [-2.9, 0.15], eR: 0.05, head: 0.9}}} />
    );
  }},
  // లోపల ఉన్నాడని ఎవరికీ తెలియదు. పట్టుకోవడానికి ఏమీ లేదు. ఉన్న ఒక్క ఇనుప నిచ్చెన కూడా తుప్పు పట్టి విరిగిపోయింది.
  {from: 10.2, to: 16.4, render: ({t, lt}) => {
    const k = e01((lt - 2.6) / 2.6);
    return (
      <TankScene t={t} level={FULL} tod="day"
        cam={{pos: mix3([4.2, 8.7, 3.2], [-1.6, 8.3, 0.4], k), look: mix3([0, FULL, 0], [-5.2, ROOF - 0.9, -2.6], k), fov: 60}}
        ravi={{pos: [0, treadY(FULL, t), 0], pose: tread(t, 0.9)}} />
    );
  }},
  // ఇంతలో నీళ్లు తగ్గడం మొదలైంది.
  {from: 16.4, to: 18.6, render: ({t, lt}) => {
    const level = lerp(FULL, FULL - 0.7, e01(lt / 2.2));
    return <TankScene t={t} level={level} tod="day" wetFrom={FULL} cam={{pos: [-1.6, FULL + 0.35, -1.8], look: [3.8, FULL - 0.5, 3.8], fov: 58}} ravi={{pos: [0.6, treadY(level, t), 0.6], rot: [0, 0.8, 0], pose: tread(t, 0.9)}} />;
  }},
  // కింద కాలనీలో… స్నానం… బట్టలు… బైక్
  {from: 18.6, to: 21.2, flash: true, render: ({t, lt}) => <Bath t={t} lt={lt} />},
  {from: 21.2, to: 23.8, render: ({t, lt}) => <Washing t={t} lt={lt} />},
  {from: 23.8, to: 26.4, render: ({t, lt}) => <BikeWash t={t} lt={lt} />},
  // ఒక్కో బకెట్‌తో ఆ మూత ఇంకా దూరమవుతోంది.
  {from: 26.4, to: 30.4, flash: true, render: ({t, lt}) => {
    const steps = Math.min(4, lt / 0.95), st = Math.floor(steps) + e01((steps % 1) / 0.35);
    const level = lerp(FULL - 0.7, 3.2, Math.min(4, st) / 4);
    return (
      <TankScene t={t} level={level} tod="day" wetFrom={FULL} cam={{pos: [0.7, level + 0.2, 2.2], look: [0, ROOF, -0.4], fov: 66}}
        ravi={{pos: [0, treadY(level, t), 0], pose: {...tread(t, 0.8), head: 1.0}}} />
    );
  }},
  // సాయంత్రానికి అది రెండంతస్తుల ఎత్తులో ఉంది.
  {from: 30.4, to: 33.6, render: ({t, lt}) => <CrossSection t={t} lt={lt} />},
  // అప్పుడే రవికి గోడ మీద ఒక తడి గీత కనిపించింది… అప్పటిదాకా బతికుంటే చాలు.
  {from: 33.6, to: 39.6, flash: true, render: ({t, lt}) => {
    const k = e01((lt - 0.8) / 2.6);
    return (
      <TankScene t={t} level={EVE} tod="evening" showWet={0.3 + 0.7 * e01((lt - 2.2) / 1)}
        cam={{pos: mix3([-1.0, EVE + 0.45, 1.1], [-1.1, EVE + 0.35, 1.2], k), look: mix3([2.6, EVE + 0.9, -2.6], [4.1, WET - 0.2, -4.1], k), fov: 62}}
        ravi={{pos: [0, treadY(EVE, t), 0], rot: [0, -0.8, 0], pose: {...tread(t, 0.7), head: 0.3 + 0.6 * k}}} />
    );
  }},
  // తేలడానికి కాళ్లూ చేతులూ కొట్టీ కొట్టీ అలిసిపోయాడు.
  {from: 39.6, to: 43.6, render: ({t, lt}) => {
    const tired = e01((lt - 1.6) / 2.2), sp = lerp(2.2, 0.6, tired);
    return (
      <TankScene t={t} level={EVE} tod="evening" splash={((t * sp * 0.8) % 1) * (1 - tired)}
        cam={{pos: [2.4, EVE + 0.6, 2.8], look: [0, EVE + 0.1, 0], fov: 52}}
        ravi={{pos: [0, treadY(EVE, t) - 0.15 * tired, 0], rot: [0, 0.5, 0], pose: {...tread(t, sp, tired), head: 0.3 - 0.4 * tired}}} />
    );
  }},
  // అప్పుడు భయానికి పూర్తి వ్యతిరేకమైన పని చేశాడు… వెల్లకిలా పడుకుని, నీళ్ల మీద తేలాడు.
  {from: 43.6, to: 48.6, render: ({t, lt}) => {
    const k = e01((lt - 0.3) / 1.6);
    return (
      <TankScene t={t} level={EVE} tod={lt < 2.5 ? 'evening' : 'night'} wetFrom={FULL}
        cam={{pos: [0, ROOF - 0.4 - 0.6 * e01(lt / 5), 0.01], look: [0, 0, 0], fov: 48, roll: 0.15 * lt}}
        ravi={{pos: [0, lerp(treadY(EVE, t), EVE - 0.08, k), lerp(0, 0.5, k)], rot: [-Math.PI / 2 * k, 0, 0], pose: k < 0.5 ? tread(t, 0.6, 1) : floatPose(e01((k - 0.5) / 0.5))}} />
    );
  }},
  // అర్ధరాత్రి హైదరాబాద్ నిద్రపోయింది. పంపులు ఆన్ అయ్యాయి. నీళ్లు మళ్లీ పైకి లేచాయి.
  {from: 48.6, to: 53.2, flash: true, render: ({t, lt}) => <Night t={t} lt={lt} />},
  // అతన్ని కిందికి దించిన నగరమే, మళ్లీ పైకి ఎత్తింది.
  {from: 53.2, to: 56.6, render: ({t, lt}) => {
    const level = lerp(EVE, NIGHT_TOP, e01(lt / 3.2));
    return (
      <TankScene t={t} level={level} tod="night"
        cam={{pos: [0, ROOF + 0.25, 0.01], look: [0, 0, 0], fov: 56}}
        ravi={{pos: [0, level - 0.08, 0.5], rot: [-Math.PI / 2, 0, 0], pose: floatPose(1)}} />
    );
  }},
  // మూత అందింది, రవి బయటికొచ్చాడు. ఫోన్ తీద్దామని వంగాడు, అంతే...
  {from: 56.6, to: 60.1, flash: true, render: ({t, lt}) => <TankTop t={t} lt={lt} />},
];

const XF = 0.3;
export const Tank: React.FC = () => {
  useTeluguFont();
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const black = e01((t - 59.55) / 0.3);
  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      {SHOTS.map((s, i) => {
        if (t < s.from - XF || t >= s.to) return null;
        const o = i === 0 ? 1 : interpolate(t, [s.from - XF, s.from], [0, 1], clamp);
        return <AbsoluteFill key={i} style={{opacity: o}}>{s.render({t, lt: t - s.from})}</AbsoluteFill>;
      })}
      {SHOTS.filter((s) => s.flash).map((s, i) => {
        const k = Math.sin(Math.PI * e01((t - (s.from - 0.35)) / 0.7));
        return k > 0 ? <AbsoluteFill key={`f${i}`} style={{background: 'rgba(255,250,235,1)', opacity: 0.45 * k}} /> : null;
      })}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,.4) 100%)'}} />
      <AbsoluteFill style={{background: '#000', opacity: black}} />
      <Handle from={0.3} outroSeconds={0.5} />
    </AbsoluteFill>
  );
};

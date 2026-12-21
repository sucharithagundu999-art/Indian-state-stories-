import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig, interpolate} from 'remotion';
import * as THREE from 'three';
import {brand} from '../brand';
import {Handle} from '../Handle';
import {TE, e01, useTeluguFont} from '../godavari/paint';
import {Shot, Proj} from '../godavari3d/Earth';
import {lerp, orbitAt, shadow, Box, Pin, Tag, Counter, TopTag, win, Drop, onScreen} from '../godavari3d/GodavariEarth';
import {KL} from '../krishna/data';
import {ACC, K, U_IN, IN_PART, States, Big, Chip, RiverLabel, kline, MAHAB, SRIS, ALAM} from '../krishna/KrishnaEarth';
import {KrishnaSpring, springPoint, Srisailam, gorgePoint} from '../krishna/Story';
import {GreenAerial, riverAerialPoint} from '../krishna/Village';
import {SunkTemple, Legend, Underwater, Dam, TwoBanks, twoBankPt} from './Scenes';

// Video 10: Sangameswaram, the temple the Krishna hides. One narrator (user's script, videos/10-sangameswaram/script.md).
// Synced to the user's voice (public/sangam/narration.m4a, 163.4 s).
export const SG_FPS = 30;
export const SG_FRAMES = 164 * SG_FPS;
const TRIB = '#7CCBFF', RES = '#4FC3F7';

// places (snapped to the drawn river where they sit on it)
const snap = (lon: number, lat: number) => { const u = K.uNear(lon, lat); return {u, p: K.at(u)}; };
const CONF = KL.tungabhadra[KL.tungabhadra.length - 1];
const U_CONF = K.uNear(CONF[0], CONF[1]);
const DAM = snap(78.897, 16.087), JUR = snap(77.708, 16.338), NSG = snap(79.312, 16.575), VJA = snap(80.606, 16.507);
const U_END = 1, SEA = K.at(1);
const SANGAM: [number, number] = [CONF[0] + 0.02, CONF[1] + 0.005];

const T = {
  hook: 0, hookU: 8.45, hookUp: 12.85, title: 15.6, srcMap: 20.15, spring: 26.05, states: 28.55, second: 34.8, enter: 39.85, jurala: 44.3, fields: 47.05,
  tunga: 48.8, sangam: 54.95, ivatala: 58.3, avatala: 61.5, sapta: 64.85, legend: 72.1, neem: 78.0, belief: 83.4, how: 89.4, nalla: 92.85, dam: 97.8, fill: 102.25,
  under: 110.25, summer: 117.95, pilgrims: 126.0, sea: 133.3, wide: 145.55, end: 151.45, out: 164,
};
type Ctx = {t: number; lt: number};
type ShotDef = {from: number; to: number; flash?: boolean; render: (c: Ctx) => React.ReactNode};

// the 7 rivers said to meet here (tradition), drawn as a diagram around the meeting point
const SEVEN: [string, string][] = [['కృష్ణ', 'KRISHNA'], ['తుంగ', 'TUNGA'], ['భద్ర', 'BHADRA'], ['వేణి', 'VENI'], ['భీమ', 'BHIMA'], ['భవనాసి', 'BHAVANASI'], ['మలాపహారిణి', 'MALAPAHARINI']];
const Seven: React.FC<{x: number; y: number; lt: number; t: number}> = ({x, y, lt, t}) => (
  <>
    <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
      {SEVEN.map((_, i) => {
        const ang = -Math.PI + (i / 6) * Math.PI * 1.0 + (i % 2 ? 0.12 : -0.12);
        const R = 400, sx = x + R * Math.cos(ang) * 1.05, sy = y + R * Math.sin(ang) * 0.95 - 40;
        const p = e01((lt - 0.3 - i * 0.45) / 0.8);
        const d = `M${sx} ${sy} Q${(sx + x) / 2 + 60 * Math.sin(i)} ${(sy + y) / 2 - 60} ${x} ${y}`;
        return (
          <g key={i}>
            <path d={d} stroke={i === 0 ? '#2E9BFF' : TRIB} strokeWidth={16} fill="none" opacity={0.35 * p} pathLength={1} strokeDasharray={`${p} 1`} />
            <path d={d} stroke="#E8FBFF" strokeWidth={6} fill="none" opacity={p} pathLength={1} strokeDasharray={`${p} 1`} />
          </g>
        );
      })}
      {[0, 1, 2].map((k) => { const ph = ((lt - 3.4) * 0.8 + k / 3) % 1; return lt > 3.4 ? <circle key={k} cx={x} cy={y} r={30 + 200 * ph} fill="none" stroke={ACC} strokeWidth={6} opacity={(1 - ph) * e01((lt - 3.4) / 0.4)} /> : null; })}
      <circle cx={x} cy={y} r={40 + 160 * Math.max(0, 1 - (lt - 3.4) / 0.6)} fill="#FFF6D0" opacity={lt > 3.4 ? 0.8 * Math.max(0, 1 - (lt - 3.4) / 0.6) : 0} />
      <circle cx={x} cy={y} r={26 + 8 * Math.sin(t * 5)} fill={ACC} opacity={e01((lt - 3.4) / 0.5)} />
    </svg>
    {SEVEN.map(([te, en], i) => {
      const ang = -Math.PI + (i / 6) * Math.PI + (i % 2 ? 0.12 : -0.12), R = 400;
      const sx = x + R * Math.cos(ang) * 1.05, sy = y + R * Math.sin(ang) * 0.95 - 40, o = e01((lt - 0.5 - i * 0.45) / 0.4);
      return (
        <div key={en} style={{position: 'absolute', left: Math.min(940, Math.max(140, sx)), top: sy - 40, transform: 'translate(-50%,-100%)', opacity: o, textAlign: 'center', whiteSpace: 'nowrap'}}>
          <Box style={{padding: '6px 16px', borderBottom: `4px solid ${i === 0 ? ACC : TRIB}`}}>
            <div style={{fontFamily: TE, fontWeight: 800, fontSize: 34, color: i === 0 ? ACC : '#fff', lineHeight: 1.15}}>{te}</div>
            <div style={{fontFamily: brand.font, fontWeight: 800, fontSize: 18, color: TRIB, letterSpacing: 2}}>{en}</div>
          </Box>
        </div>
      );
    })}
  </>
);

// Srisailam reservoir backing up from the dam to the confluence (and up the Tungabhadra)
const Reservoir: React.FC<{cam: THREE.PerspectiveCamera; proj: Proj; fill: number; w: number}> = ({cam, proj, fill, w}) => {
  if (fill <= 0) return null;
  const u0 = lerp(DAM.u, U_CONF - 0.012, fill), N = 60;
  const pts = Array.from({length: N + 1}).map((_, i) => { const [lo, la] = K.at(lerp(DAM.u, u0, i / N)); const q = onScreen(cam, proj, lo, la); return `${i ? 'L' : 'M'}${q.x.toFixed(1)} ${q.y.toFixed(1)}`; }).join(' ');
  const tb = KL.tungabhadra, k = Math.max(0, (fill - 0.85) / 0.15), tpts = tb.slice(Math.max(0, tb.length - 1 - Math.round(k * 6))).map(([lo, la], i) => { const q = onScreen(cam, proj, lo, la); return `${i ? 'L' : 'M'}${q.x.toFixed(1)} ${q.y.toFixed(1)}`; }).join(' ');
  return (
    <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
      <path d={pts} stroke="#0E3A4A" strokeWidth={w + 10} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={0.5} />
      <path d={pts} stroke={RES} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={0.85} />
      {k > 0 && <path d={tpts} stroke={RES} strokeWidth={w * 0.7} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={0.85} />}
    </svg>
  );
};


// a km readout that rides next to the drop as the river draws (approximate, scaled to ~1,400 km)
const KmTag: React.FC<{x: number; y: number; p: number; o?: number}> = ({x, y, p, o = 1}) => (
  <div style={{position: 'absolute', left: Math.min(900, Math.max(180, x)), top: y + 60, transform: 'translate(-50%, 0)', opacity: o, whiteSpace: 'nowrap'}}>
    <Box style={{padding: '8px 20px', borderBottom: `5px solid ${ACC}`, textAlign: 'center'}}>
      <div style={{fontFamily: brand.font, fontWeight: 900, fontSize: 46, color: '#fff', fontVariantNumeric: 'tabular-nums', lineHeight: 1}}>{p >= 0.999 ? '≈ 1,400' : Math.round(1400 * p).toLocaleString('en-IN')}<span style={{fontSize: 26, color: ACC, marginLeft: 6}}>km</span></div>
      {p >= 0.999 && <div style={{fontFamily: TE, fontWeight: 800, fontSize: 26, color: ACC, marginTop: 4}}>కృష్ణా నది పొడవు</div>}
    </Box>
  </div>
);

// river pieces for the "two rivers meet" shot
const KR_UP = K.part(Math.max(0, U_CONF - 0.05), U_CONF), KR_DOWN = K.part(U_CONF, Math.min(1, U_CONF + 0.03)), TB_UP = KL.tungabhadra.slice(-18);
// a pin and a tag placed in screen space (for painted scenes)
const ScreenPin: React.FC<{x: number; y: number; te: string; title: string; sub?: string; o: number; stem?: number}> = ({x, y, te, title, sub, o, stem = 170}) => (
  o <= 0 ? null : (
    <div style={{position: 'absolute', left: x, top: y, opacity: o}}>
      <div style={{position: 'absolute', left: -14, top: -14, width: 28, height: 28, borderRadius: 14, background: ACC, border: '5px solid #1a1a1a', transform: `scale(${0.6 + 0.4 * o})`}} />
      <div style={{position: 'absolute', left: -2, top: -stem, width: 4, height: stem - 14, background: '#fff', boxShadow: '0 0 6px rgba(0,0,0,.6)'}} />
      <Box style={{position: 'absolute', top: -stem, left: Math.min(860, Math.max(220, x)) - x, transform: `translate(-50%, -100%) scale(${0.85 + 0.15 * o})`, transformOrigin: '50% 100%', whiteSpace: 'nowrap', borderLeft: `8px solid ${ACC}`, padding: '10px 22px'}}>
        <div style={{fontFamily: TE, fontWeight: 800, fontSize: 44, color: ACC, lineHeight: 1.15}}>{te}</div>
        <div style={{fontFamily: brand.font, fontWeight: 900, fontSize: 28, color: '#fff', letterSpacing: 2}}>{title}</div>
        {sub && <div style={{fontFamily: TE, fontWeight: 700, fontSize: 24, color: 'rgba(255,255,255,.88)'}}>{sub}</div>}
      </Box>
    </div>
  )
);
const ScreenTag: React.FC<{x: number; y: number; te: string; en: string; o: number}> = ({x, y, te, en, o}) => (
  <div style={{position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)', opacity: o, textAlign: 'center', whiteSpace: 'nowrap'}}>
    <div style={{fontFamily: TE, fontWeight: 800, fontSize: 40, color: '#fff', textShadow: '0 3px 10px rgba(0,0,0,.8)'}}>{te}</div>
    <div style={{fontFamily: brand.font, fontWeight: 800, fontSize: 22, color: '#E8FBFF', letterSpacing: 3, textShadow: '0 2px 8px rgba(0,0,0,.8)'}}>{en}</div>
  </div>
);

const Under: React.FC<{te: string; en: string; o: number; y?: number}> = ({te, en, o, y = 1460}) => <Chip te={te} en={en} o={o} y={y} />;

const SHOTS: ShotDef[] = [
  // "1,400 కిలోమీటర్లు ప్రవహించే కృష్ణమ్మ… తన ఒడిలో ఒక గుడిని దాచుకుంటుంది."
  {from: T.hook, to: T.hookU, render: ({t, lt}) => (
    <AbsoluteFill>
      {/* the water rises slowly and steadily: steps, doors, mandapam, tower, flag */}
      <SunkTemple t={t} lt={lt} level={(() => { const k = Math.max(0, Math.min(1, (lt - 0.3) / 7.9)); return 0.6 * k + 0.4 * e01(k); })()} zoom={0.14 * e01(lt / 6)} zy={1300} flagOn ripples />
      <Chip te="మీకు ఇది తెలుసా?" en="DID YOU KNOW?" o={win(lt, 0.9, 2.5, 0.3, 0.3)} y={560} />
      <Chip te="1,400 కి.మీ. కృష్ణమ్మ" en="THE 1,400 KM KRISHNA" o={win(lt, 2.4, 6.5, 0.3, 0.3)} y={560} />
      <Chip te="ఒడిలో దాక్కునే గుడి" en="HIDES A TEMPLE" o={e01((lt - 6.5) / 0.4)} y={560} />
    </AbsoluteFill>
  )},
  // "సంవత్సరంలో చాలా నెలలు ఆ గుడి నీళ్ల కిందే ఉంటుంది…"
  {from: T.hookU, to: T.hookUp, render: ({t, lt}) => (
    <AbsoluteFill>
      <Underwater t={t} lt={lt} zoom={0.1 * e01(lt / 3)} />
      <Under te="చాలా నెలలు నీళ్ల కిందే" en="UNDER WATER FOR MONTHS" o={e01((lt - 0.2) / 0.4)} y={300} />
    </AbsoluteFill>
  )},
  // "…ఎండాకాలంలో మాత్రమే బయటకు వస్తుంది!"
  {from: T.hookUp, to: T.title, render: ({t, lt}) => (
    <AbsoluteFill>
      <SunkTemple t={t} lt={lt} level={1 - e01((lt - 0.1) / 2.4)} />
      <Chip te="ఎండాకాలంలో మాత్రమే బయటకు!" en="IT COMES OUT ONLY IN SUMMER" o={e01((lt - 0.8) / 0.4)} />
    </AbsoluteFill>
  )},
  // "ఆ గుడి కథ తెలియాలంటే… ముందు కృష్ణమ్మ కథ తెలియాలి."
  {from: T.title, to: T.srcMap, flash: true, render: ({t, lt}) => (
    <Shot region="basin" haze="#DCE3E2" orbit={orbitAt([[0, {lon: 77.4, lat: 16.9, range: 2300, heading: 0, tilt: 10}], [4, {lon: 77.0, lat: 17.3, range: 2100, heading: 0, tilt: 12}]], lt)}
      lines={[kline(e01((lt - 0.2) / 2.8), {r: 5, glow: 0.45 + 0.15 * Math.sin(t * 5)})]}
      overlay={(cam, proj) => {
        const [dl, dt] = K.at(e01((lt - 0.2) / 2.8)), d = onScreen(cam, proj, dl, dt);
        return (
          <>
            <States cam={cam} proj={proj} o={0.8} names={['Maharashtra', 'Karnataka', 'Andhra Pradesh', 'Telangana']} />
            <Big te="కృష్ణమ్మ కథ" en="FIRST, THE RIVER'S STORY" o={e01((lt - 0.4) / 0.5)} y={300} size={150} />
            <KmTag x={d.x} y={d.y} p={e01((lt - 0.2) / 2.8)} o={e01((lt - 0.2) / 0.3)} />
            <Drop t={t} x={d.x} y={d.y} s={0.6} />
          </>
        );
      }} />
  )},
  // "కృష్ణా నది మహారాష్ట్రలోని మహాబలేశ్వర్ దగ్గర, పడమటి కనుమల్లో పుడుతుంది."
  {from: T.srcMap, to: T.spring, flash: true, render: ({t, lt}) => (
    <Shot region="basin" haze="#DCE3E2" orbit={orbitAt([[0, {lon: 77.0, lat: 18.4, range: 2400, heading: 0, tilt: 8}], [1.4, {lon: 75.8, lat: 18.3, range: 1900, heading: 0, tilt: 10}], [5, {lon: 74.0, lat: 17.9, range: 650, heading: 20, tilt: 32}]], lt)}
      lines={[kline(1, {r: 3.2, glow: 0.35, o: 0.8})]}
      overlay={(cam, proj) => {
        const d = onScreen(cam, proj, MAHAB[0], MAHAB[1]);
        return (
          <>
            <States cam={cam} proj={proj} o={1} names={['Karnataka', 'Telangana', 'Andhra Pradesh', 'Maharashtra']} hot="Maharashtra" />
            <Tag cam={cam} proj={proj} lon={76.4} lat={19.4} text="MAHARASHTRA" te="మహారాష్ట్ర" o={win(lt, 0.2, 3.0, 0.4, 0.4)} size={34} color={ACC} />
            <TopTag te="పడమటి కనుమలు" title="WESTERN GHATS" o={e01((lt - 2.6) / 0.5)} />
            <Pin cam={cam} proj={proj} lon={MAHAB[0]} lat={MAHAB[1]} te="మహాబలేశ్వర్" title="MAHABALESHWAR" sub="Satara, Maharashtra" o={e01((lt - 1.6) / 0.5)} stem={200} />
            <Drop t={t} x={d.x} y={d.y} s={0.45 + 0.25 * e01((lt - 2) / 2)} o={e01((lt - 2.0) / 0.5)} />
          </>
        );
      }} />
  )},
  // "అక్కడ ఒక చిన్న ధారగా మొదలై…"
  {from: T.spring, to: T.states, flash: true, render: ({t, lt}) => {
    const [x, y] = springPoint(lt + 1, 0.04 + 0.2 * lt);
    return (
      <AbsoluteFill>
        <KrishnaSpring t={t} lt={lt + 1} />
        <Chip te="ఒక చిన్న ధారగా…" en="IT STARTS AS A TRICKLE" o={e01((lt - 0.2) / 0.4)} />
        <Drop t={t} x={x} y={y} s={0.7 + 0.15 * lt} />
      </AbsoluteFill>
    );
  }},
  // "మహారాష్ట్ర, కర్ణాటక, తెలంగాణ, ఆంధ్రప్రదేశ్… నాలుగు రాష్ట్రాలు దాటుతుంది." + "గోదావరి తర్వాత … రెండో పెద్ద నది."
  {from: T.states, to: T.enter, flash: true, render: ({t, lt}) => {
    const p = e01((lt - 0.4) / 5.2), sec = T.second - T.states, g = e01((lt - sec - 0.2) / 1.4);
    return (
      <Shot region="basin" haze="#DCE3E2" orbit={orbitAt([[0, {lon: 76.4, lat: 17.0, range: 2200, heading: 0, tilt: 12}], [sec, {lon: 77.8, lat: 16.9, range: 2250, heading: 0, tilt: 12}], [sec + 3, {lon: 78.6, lat: 17.6, range: 2600, heading: 0, tilt: 10}]], lt)}
        lines={[kline(p, {r: 5, glow: 0.4}), {name: 'godavari', p: g, color: '#9FD8FF', r: 4, glow: 0.3, o: 0.75}]}
        overlay={(cam, proj) => {
          const [dl, dt] = K.at(p), d = onScreen(cam, proj, dl, dt);
          return (
            <>
              <States cam={cam} proj={proj} o={e01((lt - 0.1) / 0.5)} names={['Maharashtra', 'Karnataka', 'Andhra Pradesh', 'Telangana']} />
              <Counter value={1400 * e01((lt - 0.2) / 2)} unit="km" sub="ABOUT 1,400 KM · 4 STATES" o={win(lt, 0, sec, 0.4, 0.4)} />
              <Tag cam={cam} proj={proj} lon={75.2} lat={18.9} text="MAHARASHTRA" te="మహారాష్ట్ర" o={e01((lt - 0.1) / 0.5)} size={28} color={lt > 0.1 && lt < 2.1 ? ACC : '#fff'} />
              <Tag cam={cam} proj={proj} lon={76.0} lat={14.8} text="KARNATAKA" te="కర్ణాటక" o={e01((lt - 2.1) / 0.5)} size={28} color={lt > 2.1 && lt < 3.1 ? ACC : '#fff'} />
              <Tag cam={cam} proj={proj} lon={79.0} lat={17.9} text="TELANGANA" te="తెలంగాణ" o={e01((lt - 3.1) / 0.5)} size={30} color={ACC} />
              <Tag cam={cam} proj={proj} lon={79.3} lat={15.0} text="ANDHRA PRADESH" te="ఆంధ్రప్రదేశ్" o={e01((lt - 4.2) / 0.5)} size={26} color={lt > 4.2 && lt < 5.6 ? ACC : '#fff'} />
              <RiverLabel cam={cam} proj={proj} lon={81.7} lat={18.7} te="గోదావరి · 1" en="GODAVARI" o={g} />
              <RiverLabel cam={cam} proj={proj} lon={77.1} lat={16.1} te="కృష్ణా · 2" en="KRISHNA" o={g} hot />
              <TopTag te="దక్షిణ భారతంలో రెండో పెద్ద నది" title="SOUTH INDIA'S 2ND BIGGEST" o={e01((lt - sec - 0.3) / 0.5)} />
              <Drop t={t} x={d.x} y={d.y} s={0.6} o={1 - g} />
            </>
          );
        }} />
    );
  }},
  // "కర్ణాటక దాటి, కృష్ణమ్మ మన తెలంగాణలోకి అడుగుపెడుతుంది."
  {from: T.enter, to: T.jurala, flash: true, render: ({t, lt}) => {
    const u = lerp(U_IN - 0.05, U_IN, e01((lt - 0.4) / 3));
    return (
      <Shot region="kr_tgs" haze="#DCE3E2" orbit={orbitAt([[0, {lon: 77.1, lat: 16.35, range: 560, heading: 20, tilt: 30}], [4, {lon: 77.35, lat: 16.35, range: 340, heading: 40, tilt: 42}]], lt)}
        lines={[kline(1, {r: 1.6, glow: 0.3, o: 0.7}), {name: 'kr-in', pts: IN_PART, p: (u - (U_IN - 0.05)) / 0.05, color: ACC, r: 2.2, glow: 0.6}]}
        overlay={(cam, proj) => {
          const [dl, dt] = K.at(u), d = onScreen(cam, proj, dl, dt);
          return (
            <>
              <States cam={cam} proj={proj} o={1} names={['Karnataka', 'Telangana']} />
              <Tag cam={cam} proj={proj} lon={76.95} lat={16.05} text="KARNATAKA" te="కర్ణాటక" o={e01((lt - 0.3) / 0.5)} size={30} />
              <Tag cam={cam} proj={proj} lon={77.6} lat={16.65} text="TELANGANA" te="తెలంగాణ" o={e01((lt - 1.6) / 0.5)} size={34} color={ACC} />
              <Drop t={t} x={d.x} y={d.y} s={0.7} />
            </>
          );
        }} />
    );
  }},
  // "మొదట జూరాల ప్రాజెక్ట్ దగ్గర ఆగి…"
  {from: T.jurala, to: T.fields, flash: true, render: ({t, lt}) => (
    <Shot region="kr_tgs" haze="#DCE3E2" orbit={orbitAt([[0, {lon: 77.5, lat: 16.3, range: 320, heading: 30, tilt: 42}], [2.4, {lon: 77.68, lat: 16.33, range: 200, heading: 40, tilt: 48}]], lt)}
      lines={[kline(1, {r: 1.3, glow: 0.45})]}
      overlay={(cam, proj) => {
        const d = onScreen(cam, proj, JUR.p[0], JUR.p[1]);
        return (
          <>
            <States cam={cam} proj={proj} o={0.8} names={['Telangana']} />
            <Pin cam={cam} proj={proj} lon={JUR.p[0]} lat={JUR.p[1]} te="జూరాల ప్రాజెక్ట్" title="JURALA PROJECT" sub="Jogulamba Gadwal district" o={e01((lt - 0.2) / 0.4)} stem={210} />
            <Drop t={t} x={d.x} y={d.y} s={0.7} />
          </>
        );
      }} />
  )},
  // "…పొలాలకు నీళ్లు ఇస్తుంది."
  {from: T.fields, to: T.tunga, flash: true, render: ({t, lt}) => {
    const al = lt * 0.6 + 1, [x, y] = riverAerialPoint(al, 0.2 + 0.1 * lt);
    return (
      <AbsoluteFill>
        <GreenAerial t={t} lt={al} />
        <Chip te="పొలాలకు నీళ్లు" en="WATER FOR THE FIELDS" o={e01((lt - 0.2) / 0.4)} />
        <Drop t={t} x={x} y={y} s={0.8} />
      </AbsoluteFill>
    );
  }},
  // "ఇంకాస్త ముందుకు వెళ్తే… తుంగభద్ర నది వచ్చి కృష్ణమ్మలో కలుస్తుంది."
  {from: T.tunga, to: T.sangam, flash: true, render: ({t, lt}) => {
    const u = lerp(JUR.u, U_CONF, e01((lt - 0.2) / 2.4));
    return (
      <Shot region="kr_tgs" haze="#DCE3E2" orbit={orbitAt([[0, {lon: 77.6, lat: 15.9, range: 700, heading: 0, tilt: 26}], [5, {lon: 77.9, lat: 15.9, range: 560, heading: 0, tilt: 30}]], lt)}
        lines={[kline(1, {r: 2, glow: 0.4}), {name: 'tungabhadra', pts: KL.tungabhadra, p: e01((lt - 1.8) / 2.6), color: TRIB, r: 1.8, glow: 0.45 + 0.2 * Math.sin(t * 5)}]}
        overlay={(cam, proj) => {
          const [dl, dt] = K.at(u), d = onScreen(cam, proj, dl, dt), c = onScreen(cam, proj, CONF[0], CONF[1]);
          return (
            <>
              <States cam={cam} proj={proj} o={0.85} names={['Telangana', 'Andhra Pradesh', 'Karnataka']} />
              <RiverLabel cam={cam} proj={proj} lon={78.0} lat={16.45} te="కృష్ణా" en="KRISHNA" o={e01((lt - 0.3) / 0.4)} hot />
              <RiverLabel cam={cam} proj={proj} lon={76.9} lat={15.35} te="తుంగభద్ర" en="TUNGABHADRA" o={e01((lt - 2.0) / 0.4)} />
              {lt > 4.4 && <div style={{position: 'absolute', left: c.x - 40, top: c.y - 40, width: 80, height: 80, borderRadius: 40, border: `6px solid ${ACC}`, opacity: e01((lt - 4.4) / 0.3), transform: `scale(${1 + 0.2 * Math.sin(t * 6)})`}} />}
              <Drop t={t} x={d.x} y={d.y} s={0.65} />
            </>
          );
        }} />
    );
  }},
  // "ఆ రెండు నదులు కలిసే చోటే సంగమేశ్వరం." — the two rivers flow in and meet at one point
  {from: T.sangam, to: T.ivatala, flash: true, render: ({t, lt}) => {
    const p = e01((lt - 0.1) / 1.6), met = e01((lt - 1.7) / 0.3);
    return (
      <Shot region="kr_tgs" haze="#DCE3E2" orbit={orbitAt([[0, {lon: 78.05, lat: 15.95, range: 260, heading: 0, tilt: 40}], [3, {lon: 78.15, lat: 15.95, range: 200, heading: 0, tilt: 44}]], lt)}
        lines={[kline(1, {r: 0.9, glow: 0.2, o: 0.45}), {name: 'tb-all', pts: KL.tungabhadra, p: 1, color: TRIB, r: 0.8, glow: 0.2, o: 0.45},
          {name: 'kr-up', pts: KR_UP, p, color: '#2E9BFF', r: 1.6, glow: 0.6}, {name: 'tb-up', pts: TB_UP, p, color: TRIB, r: 1.5, glow: 0.6},
          {name: 'kr-down', pts: KR_DOWN, p: e01((lt - 1.8) / 1.0), color: '#E8FBFF', r: 2.0, glow: 0.7}]}
        overlay={(cam, proj) => {
          const c = onScreen(cam, proj, CONF[0], CONF[1]);
          return (
            <>
              <RiverLabel cam={cam} proj={proj} lon={KR_UP[Math.floor(KR_UP.length / 2)][0]} lat={KR_UP[Math.floor(KR_UP.length / 2)][1] + 0.04} te="కృష్ణా" en="KRISHNA" o={e01((lt - 0.2) / 0.4)} hot />
              <RiverLabel cam={cam} proj={proj} lon={TB_UP[10][0]} lat={TB_UP[10][1] - 0.04} te="తుంగభద్ర" en="TUNGABHADRA" o={e01((lt - 0.2) / 0.4)} />
              {met > 0 && [0, 1, 2].map((k) => { const ph = ((lt - 1.7) * 0.8 + k / 3) % 1; return <div key={k} style={{position: 'absolute', left: c.x, top: c.y, width: 40 + 220 * ph, height: 40 + 220 * ph, transform: 'translate(-50%,-50%)', borderRadius: '50%', border: `6px solid ${ACC}`, opacity: met * (1 - ph)}} />; })}
              <div style={{position: 'absolute', left: c.x, top: c.y, width: 44, height: 44, transform: `translate(-50%,-50%) scale(${met})`, borderRadius: 22, background: ACC, border: '5px solid #1a1a1a'}} />
              <TopTag te="రెండు నదుల సంగమం" title="TWO RIVERS MEET HERE" o={e01((lt - 1.6) / 0.4)} />
            </>
          );
        }} />
    );
  }},
  // "ఇవతల ఒడ్డున మన తెలంగాణలోని అలంపూర్…" + "…అవతల ఒడ్డున ఆంధ్రప్రదేశ్‌లోని సంగమేశ్వరం గుడి."
  {from: T.ivatala, to: T.sapta, flash: true, render: ({t, lt}) => {
    const av = T.avatala - T.ivatala, focus = e01((lt - av + 0.3) / 1.3);
    const [ax, ay] = twoBankPt(focus, 540, 1560), [sx, sy] = twoBankPt(focus, 580, 560), [rx, ry] = twoBankPt(focus, 540, 1010);
    return (
      <AbsoluteFill>
        <TwoBanks t={t} lt={lt} focus={focus} />
        <ScreenTag x={rx} y={ry} te="కృష్ణా నది" en="KRISHNA RIVER" o={e01((lt - 0.2) / 0.4)} />
        <ScreenPin x={ax} y={ay} te="అలంపూర్" title="ALAMPUR" sub="ఇవతల ఒడ్డు · TELANGANA" o={win(lt, 0.4, av + 0.6, 0.4, 0.4)} />
        <ScreenPin x={sx} y={sy} te="సంగమేశ్వరం గుడి" title="SANGAMESWARAM TEMPLE" sub="అవతల ఒడ్డు · ANDHRA PRADESH" o={e01((lt - av - 0.9) / 0.4)} />
        <TopTag te="ఇవతల ఒడ్డు · తెలంగాణ" title="THIS BANK: TELANGANA" o={win(lt, 0.2, av + 0.3, 0.4, 0.3)} />
        <TopTag te="అవతల ఒడ్డు · ఆంధ్రప్రదేశ్" title="OTHER BANK: ANDHRA PRADESH" o={e01((lt - av - 0.6) / 0.4)} />
      </AbsoluteFill>
    );
  }},
  // "ఇక్కడ ఏడు నదులు కలుస్తాయని అంటారు… సప్త నదీ సంగమం"
  {from: T.sapta, to: T.legend, flash: true, render: ({t, lt}) => (
    <Shot region="kr_tgs" haze="#DCE3E2" orbit={{lon: 78.2, lat: 15.9, range: 150 + 30 * e01(lt / 6), heading: 20, tilt: 48}}
      lines={[kline(1, {r: 1.1, glow: 0.3, o: 0.6})]}
      overlay={(cam, proj) => {
        const c = onScreen(cam, proj, CONF[0], CONF[1]);
        return (
          <AbsoluteFill style={{background: 'rgba(10,20,24,.45)'}}>
            <Seven x={540} y={Math.max(900, Math.min(1250, c.y))} lt={lt} t={t} />
            <Big te="సప్త నదీ సంగమం" en="7 RIVERS, ONE MEETING POINT" o={e01((lt - 3.4) / 0.5)} y={1380} size={96} />
            <div style={{position: 'absolute', top: 1620, left: 0, right: 0, textAlign: 'center', fontFamily: brand.font, fontWeight: 700, fontSize: 24, color: 'rgba(255,255,255,.85)', textShadow: shadow, opacity: e01((lt - 3.8) / 0.5)}}>AS PER TRADITION</div>
          </AbsoluteFill>
        );
      }} />
  )},
  // "పాండవులు వనవాసంలో ఉన్నప్పుడు, ధర్మరాజు ఇక్కడ శివలింగం ప్రతిష్టించారని కథ." + "…వేప చెట్టు కర్రతో…"
  {from: T.legend, to: T.belief, flash: true, render: ({t, lt}) => {
    const nl = lt - (T.neem - T.legend);
    return (
      <AbsoluteFill>
        <Legend t={t} lt={lt} zoom={0.9 * e01(nl / 2.2)} />
        <Chip te="పాండవుల వనవాస కథ" en="A LEGEND FROM THE MAHABHARATA" o={win(lt, 0.2, T.neem - T.legend, 0.4, 0.3)} />
        <Chip te="వేప కర్రతో చేసిన లింగం" en="A LINGA OF NEEM WOOD, IT IS SAID" o={e01((nl - 0.6) / 0.4)} />
      </AbsoluteFill>
    );
  }},
  // "ఇన్నేళ్లు నీళ్లలో ఉన్నా, ఆ లింగం చెక్కుచెదరలేదని భక్తుల నమ్మకం."
  {from: T.belief, to: T.how, flash: true, render: ({t, lt}) => (
    <AbsoluteFill>
      <Underwater t={t} lt={lt} linga={e01((lt - 0.3) / 0.8)} zoom={0.15 + 0.35 * e01(lt / 5)} />
      <Chip te="చెక్కుచెదరలేదని భక్తుల నమ్మకం" en="DEVOTEES BELIEVE IT STAYS UNHARMED" o={e01((lt - 0.4) / 0.4)} y={300} />
    </AbsoluteFill>
  )},
  // "మరి ఈ గుడి నీళ్లలోకి ఎలా వెళ్లింది?"
  {from: T.how, to: T.nalla, flash: true, render: ({t, lt}) => (
    <AbsoluteFill>
      <SunkTemple t={t} lt={lt} level={0.55 + 0.05 * Math.sin(lt)} />
      <Big te="నీళ్లలోకి ఎలా?" en="HOW DID IT GO UNDER?" o={e01((lt - 0.2) / 0.4)} y={300} size={120} />
    </AbsoluteFill>
  )},
  // "సంగమం దాటాక కృష్ణమ్మ నల్లమల అడవుల్లోకి ప్రవహిస్తుంది."
  {from: T.nalla, to: T.dam, flash: true, render: ({t, lt}) => {
    const [x, y] = gorgePoint(lt, 0.1 + 0.2 * lt);
    return (
      <AbsoluteFill>
        <Srisailam t={t} lt={lt} />
        <Chip te="నల్లమల అడవులు" en="NALLAMALA FORESTS" o={e01((lt - 0.2) / 0.4)} />
        <Drop t={t} x={x} y={y} s={0.7} />
      </AbsoluteFill>
    );
  }},
  // "అక్కడ కరెంట్ కోసం, నీళ్ల కోసం శ్రీశైలం డ్యామ్ కట్టారు."
  {from: T.dam, to: T.fill, flash: true, render: ({t, lt}) => (
    <AbsoluteFill>
      <Dam t={t} lt={lt} />
      <Chip te="శ్రీశైలం డ్యామ్" en="SRISAILAM DAM" o={e01((lt - 0.2) / 0.4)} />
      <div style={{position: 'absolute', top: 410, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 24}}>
        {([['⚡', 'కరెంట్', 'POWER', 1.4], ['💧', 'నీళ్లు', 'WATER', 2.4]] as const).map(([ic, te, en, at]) => (
          <Box key={en} style={{opacity: e01((lt - at) / 0.4), display: 'flex', alignItems: 'center', gap: 14, borderLeft: `8px solid ${ACC}`, padding: '10px 24px'}}>
            <div style={{fontSize: 52}}>{ic}</div>
            <div><div style={{fontFamily: TE, fontWeight: 800, fontSize: 38, color: ACC}}>{te}</div><div style={{fontFamily: brand.font, fontWeight: 900, fontSize: 24, color: '#fff', letterSpacing: 2}}>{en}</div></div>
          </Box>
        ))}
      </div>
    </AbsoluteFill>
  )},
  // "డ్యామ్ నిండగానే నీళ్లు వెనక్కి పెరిగాయి…" + "ఊళ్లు, పొలాలు, ఈ సంగమేశ్వరం గుడి కూడా నీళ్లలో మునిగిపోయాయి."
  {from: T.fill, to: T.under, flash: true, render: ({t, lt}) => {
    const fill = e01((lt - 0.8) / 4.2), drowned = e01((lt - 5.2) / 0.5);
    return (
      <Shot region="kr_tgs" haze="#DCE3E2" orbit={orbitAt([[0, {lon: 78.75, lat: 16.0, range: 420, heading: 0, tilt: 34}], [3, {lon: 78.55, lat: 15.98, range: 400, heading: 0, tilt: 36}], [8, {lon: 78.3, lat: 15.95, range: 280, heading: 0, tilt: 42}]], lt)}
        lines={[kline(1, {r: 1.4, glow: 0.35}), {name: 'tungabhadra', pts: KL.tungabhadra, p: 1, color: TRIB, r: 1.1, glow: 0.35}]}
        overlay={(cam, proj) => {
          const w = 30 * 340 / Math.max(280, 420 - 140 * e01((lt - 3) / 5));
          return (
            <>
              <States cam={cam} proj={proj} o={0.75} names={['Telangana']} />
              <Reservoir cam={cam} proj={proj} fill={fill} w={w} />
              <Pin cam={cam} proj={proj} lon={DAM.p[0]} lat={DAM.p[1]} te="శ్రీశైలం డ్యామ్" title="SRISAILAM DAM" o={win(lt, 0.2, 5.2, 0.4, 0.4)} stem={170} />
              <TopTag te="నీళ్లు వెనక్కి పెరిగాయి" title="THE WATER BACKED UP" o={win(lt, 0.8, 4.6, 0.4, 0.3)} />
              <Pin cam={cam} proj={proj} lon={SANGAM[0]} lat={SANGAM[1]} te={drowned > 0.5 ? 'సంగమేశ్వరం · నీళ్లలో' : 'సంగమేశ్వరం'} title={drowned > 0.5 ? 'SANGAMESWARAM · UNDER WATER' : 'SANGAMESWARAM'} o={e01((lt - 2.6) / 0.4)} stem={220} />
              <TopTag te="ఊళ్లు, పొలాలు, గుడి మునిగాయి" title="VILLAGES, FIELDS, THE TEMPLE: UNDER" o={drowned} />
            </>
          );
        }} />
    );
  }},
  // "అప్పటి నుంచి … దాదాపు ఎనిమిది నెలలు ఈ గుడి నీళ్ల కిందే ఉంటుంది." + "గోపురం కూడా కనిపించదు."
  {from: T.under, to: T.summer, flash: true, render: ({t, lt}) => {
    const g = 6.0;
    return (
      <AbsoluteFill>
        {lt < g ? <Underwater t={t} lt={lt} zoom={0.05 * lt / g} /> : <SunkTemple t={t} lt={lt} level={1} />}
        <div style={{position: 'absolute', top: 260, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: win(lt, 0.2, g, 0.4, 0.3)}}>
          <Box style={{textAlign: 'center', padding: '16px 40px', borderBottom: `6px solid ${ACC}`}}>
            <div style={{fontFamily: brand.font, fontWeight: 900, fontSize: 130, color: '#fff', lineHeight: 1}}>~{Math.max(1, Math.round(8 * e01((lt - 0.3) / 1.6)))}<span style={{fontSize: 56, color: ACC}}> months</span></div>
            <div style={{fontFamily: TE, fontWeight: 800, fontSize: 40, color: ACC, marginTop: 8}}>దాదాపు ఎనిమిది నెలలు నీళ్ల కిందే</div>
            <div style={{fontFamily: brand.font, fontWeight: 700, fontSize: 20, color: 'rgba(255,255,255,.8)', marginTop: 6}}>Approximate, varies with the reservoir level</div>
          </Box>
        </div>
        <Chip te="గోపురం కూడా కనిపించదు" en="NOT EVEN THE TOWER SHOWS" o={e01((lt - g - 0.1) / 0.4)} />
      </AbsoluteFill>
    );
  }},
  // "కానీ ఎండాకాలంలో డ్యామ్‌లో నీళ్లు తగ్గగానే…" + "మెల్లగా గోపురం బయటకు వస్తుంది… తర్వాత గుడి మొత్తం కనిపిస్తుంది!"
  {from: T.summer, to: T.pilgrims, flash: true, render: ({t, lt}) => {
    const s2 = 3.6;
    return (
      <AbsoluteFill>
        <SunkTemple t={t} lt={lt} level={1 - 0.3 * e01((lt - 0.5) / 3) - 0.7 * e01((lt - s2) / 3.8)} zoom={0.06 * e01(lt / 8)} />
        <Chip te="ఎండాకాలం · నీళ్లు తగ్గుతాయి" en="SUMMER: THE WATER GOES DOWN" o={win(lt, 0.2, s2 + 0.2, 0.4, 0.3)} />
        <Chip te="మెల్లగా గోపురం బయటకు…" en="FIRST THE TOWER…" o={win(lt, s2 + 0.1, 5.9, 0.4, 0.3)} />
        <Chip te="గుడి మొత్తం కనిపిస్తుంది!" en="…THEN THE WHOLE TEMPLE" o={e01((lt - 5.9) / 0.4)} />
      </AbsoluteFill>
    );
  }},
  // "ఆ కొన్ని నెలలే దర్శనం దొరుకుతుంది…" + "అందుకే భక్తులు పడవల్లో, నడుచుకుంటూ వచ్చి పూజలు చేస్తారు."
  {from: T.pilgrims, to: T.sea, flash: true, render: ({t, lt}) => (
    <AbsoluteFill>
      <SunkTemple t={t} lt={lt} level={0} boats={e01((lt - 1.2) / 1)} />
      <Chip te="ఆ కొన్ని నెలలే దర్శనం" en="DARSHAN ONLY THOSE FEW MONTHS" o={win(lt, 0.2, 2.6, 0.4, 0.3)} />
      <Chip te="పడవల్లో, నడుచుకుంటూ భక్తులు" en="PILGRIMS COME BY BOAT AND ON FOOT" o={e01((lt - 2.6) / 0.4)} />
    </AbsoluteFill>
  )},
  // "గుడిని దాచుకున్న కృష్ణమ్మ మాత్రం ఆగదు." + నాగార్జునసాగర్ · విజయవాడ, ప్రకాశం బ్యారేజ్ · హంసలదీవి, బంగాళాఖాతం
  {from: T.sea, to: T.wide, flash: true, render: ({t, lt}) => {
    const kN = 4.0, kV = 6.2, kH = 9.2;
    const keys: [number, number][] = [[0, DAM.u], [kN, NSG.u], [kV, VJA.u], [kH, U_END]];
    let u = DAM.u;
    for (let i = 1; i < keys.length; i++) if (lt >= keys[i - 1][0]) u = lerp(keys[i - 1][1], keys[i][1], e01((lt - keys[i - 1][0]) / (keys[i][0] - keys[i - 1][0])));
    const [dl, dt] = K.at(u);
    return (
      <Shot region="kr_tgs" haze="#DCE3E2" orbit={orbitAt([[0, {lon: 79.1, lat: 16.3, range: 620, heading: 0, tilt: 28}], [kV, {lon: 80.0, lat: 16.3, range: 640, heading: 0, tilt: 28}], [kH + 2, {lon: 80.5, lat: 16.2, range: 560, heading: 0, tilt: 30}]], lt)}
        lines={[kline(1, {r: 1.8, glow: 0.3, o: 0.75})]}
        overlay={(cam, proj) => {
          const d = onScreen(cam, proj, dl, dt);
          return (
            <>
              <States cam={cam} proj={proj} o={0.8} names={['Telangana', 'Andhra Pradesh']} />
              <TopTag te="కృష్ణమ్మ ఆగదు" title="THE RIVER KEEPS GOING" o={win(lt, 0.2, kN, 0.4, 0.3)} />
              <Pin cam={cam} proj={proj} lon={NSG.p[0]} lat={NSG.p[1]} te="నాగార్జునసాగర్" title="NAGARJUNA SAGAR" o={win(lt, kN - 0.3, kV - 0.2, 0.4, 0.4)} stem={170} />
              <Pin cam={cam} proj={proj} lon={VJA.p[0]} lat={VJA.p[1]} te="విజయవాడ" title="VIJAYAWADA" sub="Prakasam Barrage" o={win(lt, kV - 0.3, kH - 0.2, 0.4, 0.4)} stem={170} />
              <Pin cam={cam} proj={proj} lon={SEA[0]} lat={SEA[1]} te="హంసలదీవి" title="HAMSALADEEVI" sub="Where the Krishna meets the sea" o={e01((lt - kH + 0.3) / 0.4)} stem={200} />
              <Tag cam={cam} proj={proj} lon={81.2} lat={15.0} text="BAY OF BENGAL" te="బంగాళాఖాతం" o={e01((lt - kH) / 0.5)} size={30} color="#CFF4FF" />
              <Drop t={t} x={d.x} y={d.y} s={0.7 + 0.3 * e01((lt - kH) / 0.6)} />
            </>
          );
        }} />
    );
  }},
  // "పడమటి కనుమల్లో పుట్టి… తూర్పు సముద్రం దాకా!"
  {from: T.wide, to: T.end, flash: true, render: ({t, lt}) => {
    const p = e01((lt - 0.2) / 3.2), [dl, dt] = K.at(p);
    return (
      <Shot region="basin" haze="#DCE3E2" orbit={{lon: 77.3, lat: 17.0, range: 2350, heading: 0, tilt: 8}}
        lines={[kline(p, {r: 5.4, glow: 0.5 + 0.15 * Math.sin(t * 5)})]}
        overlay={(cam, proj) => {
          const d = onScreen(cam, proj, dl, dt);
          return (
            <>
              <States cam={cam} proj={proj} o={0.7} names={['Maharashtra', 'Karnataka', 'Andhra Pradesh', 'Telangana']} />
              <Tag cam={cam} proj={proj} lon={74.0} lat={14.2} text="ARABIAN SEA" te="అరేబియా సముద్రం" o={e01((lt - 0.2) / 0.5)} size={26} color="#CFF4FF" />
              <Tag cam={cam} proj={proj} lon={83.4} lat={15.6} text="BAY OF BENGAL" te="బంగాళాఖాతం" o={e01((lt - 2.6) / 0.5)} size={26} color="#CFF4FF" />
              <TopTag te="పడమటి కనుమల నుంచి తూర్పు సముద్రం దాకా" title="FROM THE WESTERN GHATS TO THE EAST SEA" o={e01((lt - 0.3) / 0.5)} />
              <KmTag x={d.x} y={d.y} p={p} o={e01((lt - 0.2) / 0.3)} />
              <Drop t={t} x={d.x} y={d.y} s={0.7} />
            </>
          );
        }} />
    );
  }},
  // "కృష్ణా నది గురించి … కామెంట్‌లో చెప్పండి!" + "ఇలాంటి మరిన్ని కథల కోసం Indian State Stories ఫాలో అవ్వండి."
  {from: T.end, to: T.out + 0.5, flash: true, render: ({t, lt}) => (
    <Shot region="basin" haze="#E6D3BE" orbit={orbitAt([[0, {lon: 78.4, lat: 16.2, range: 900, heading: 30, tilt: 30}], [6, {lon: 77.6, lat: 16.8, range: 2000, heading: 0, tilt: 10}]], lt)}
      lines={[kline(1, {r: 4.6, glow: 0.5}), {name: 'tungabhadra', pts: KL.tungabhadra, p: 1, color: TRIB, r: 2.8, glow: 0.4}]}
      overlay={(cam, proj) => {
        const s = onScreen(cam, proj, SANGAM[0], SANGAM[1]);
        return (
          <AbsoluteFill style={{background: `linear-gradient(rgba(0,0,0,${0.5 * e01((lt - 0.6) / 1)}), rgba(0,0,0,0) 55%)`}}>
            <States cam={cam} proj={proj} o={0.8} names={['Maharashtra', 'Karnataka', 'Andhra Pradesh', 'Telangana']} />
            <div style={{position: 'absolute', left: s.x - 22, top: s.y - 22, width: 44, height: 44, borderRadius: 22, background: ACC, border: '5px solid #1a1a1a', opacity: e01((lt - 0.3) / 0.4)}} />
            <div style={{position: 'absolute', top: 230, left: 60, right: 60, display: 'flex', justifyContent: 'center', opacity: e01((lt - 0.2) / 0.5)}}>
              <Box style={{textAlign: 'center', padding: '18px 30px', borderBottom: `6px solid ${ACC}`}}>
                <div style={{fontFamily: TE, fontWeight: 800, fontSize: 44, color: '#fff', lineHeight: 1.35}}>కృష్ణమ్మ గురించి మీకు తెలిసిన<br />ఆశ్చర్యకరమైన విషయం?</div>
                <div style={{fontFamily: brand.font, fontWeight: 900, fontSize: 34, color: ACC, marginTop: 8}}>💬 TELL US IN THE COMMENTS</div>
              </Box>
            </div>
            <div style={{position: 'absolute', bottom: 470, left: 0, right: 0, textAlign: 'center', opacity: e01((lt - 6.6) / 0.6)}}>
              <div style={{display: 'inline-block', background: '#fff', color: '#111', borderRadius: 40, padding: '10px 34px', fontFamily: brand.font, fontWeight: 900, fontSize: 40}}>Indian State Stories</div>
              <div style={{marginTop: 16, fontFamily: brand.font, fontWeight: 800, fontSize: 40, color: '#fff', textShadow: shadow}}>Follow @indian.state.stories</div>
            </div>
            <div style={{position: 'absolute', bottom: 150, left: 40, right: 40, textAlign: 'center', fontFamily: brand.font, fontWeight: 600, fontSize: 20, color: 'rgba(255,255,255,.8)', textShadow: shadow, opacity: e01((lt - 1) / 0.6), lineHeight: 1.4}}>
              Imagery: Sentinel-2 cloudless by EOX (contains modified Copernicus Sentinel data 2020) · Elevation: AWS Terrain Tiles<br />Borders: DataMeet (CC BY 4.0) · Rivers: Natural Earth · Reservoir and seven-rivers diagram are illustrative
            </div>
          </AbsoluteFill>
        );
      }} />
  )},
];

const XF = 0.35;
export const SangamEarth: React.FC = () => {
  useTeluguFont();
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      {SHOTS.map((s, i) => {
        if (t < s.from - XF || t >= s.to) return null;
        const o = i === 0 ? 1 : interpolate(t, [s.from - XF, s.from], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
        return <AbsoluteFill key={i} style={{opacity: o}}>{s.render({t, lt: t - s.from})}</AbsoluteFill>;
      })}
      {SHOTS.filter((s) => s.flash).map((s, i) => {
        const k = Math.sin(Math.PI * e01((t - (s.from - 0.45)) / 0.9));
        return k > 0 ? <AbsoluteFill key={`f${i}`} style={{background: 'radial-gradient(circle at 50% 50%, rgba(255,250,230,1) 0%, rgba(255,240,200,.8) 40%, rgba(255,240,200,0) 80%)', opacity: 0.7 * k}} /> : null;
      })}
      {/* opening title over the sinking temple */}
      {t < T.hookU && <Big te="సంగమేశ్వరం" en="THE TEMPLE THE KRISHNA HIDES" o={e01((t - 0.4) / 0.6) * (1 - e01((t - T.hookU + 0.5) / 0.4))} y={230} size={120} />}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,.32) 100%)', pointerEvents: 'none'}} />
      <Audio src={staticFile('sangam/narration.m4a')} />
      <Handle from={0.3} outroSeconds={0.01} />
    </AbsoluteFill>
  );
};

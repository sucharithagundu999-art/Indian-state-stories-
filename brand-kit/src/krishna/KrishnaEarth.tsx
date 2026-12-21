import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate} from 'remotion';
import * as THREE from 'three';
import {brand} from '../brand';
import {Handle} from '../Handle';
import {TE, e01, useTeluguFont} from '../godavari/paint';
import {Shot, Proj, toScreen, LineSpec} from '../godavari3d/Earth';
import {LINES, STATES} from '../godavari3d/data';
import {lerp, orbitAt, shadow, Box, Pin, Tag, Counter, TopTag, win, Drop, onScreen, Ask} from '../godavari3d/GodavariEarth';
import {KL, KP} from './data';
import {KidsGarden, GreenAerial, riverAerialPoint} from './Village';
import {BusRide, RiverBank, leafScreen, KrishnaSpring, springPoint, Srisailam, gorgePoint, Alampur, Bubble} from './Story';
import {Paddy, paddyPan} from '../godavari/Scenes';

// Video 09: the Krishna, Telangana's other lifeline. Painted village scenes + real satellite terrain.
// Story: Chinnu asks his grandfather about the river (user's script v2). SILENT DRAFT: timings are estimated from the user's script (videos/09-krishna/script.md) until the voice arrives.
export const KR_FPS = 30;
export const KR_FRAMES = 167 * KR_FPS;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const ACC = brand.accent, RIVER = '#2E9BFF', TRIB = '#7CCBFF';

// ---------- line helpers ----------
export const tools = (pts: [number, number][]) => {
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot((pts[i][0] - pts[i - 1][0]) * 0.96, pts[i][1] - pts[i - 1][1]));
  const L = cum[cum.length - 1];
  const at = (u: number): [number, number] => {
    const d = Math.max(0, Math.min(1, u)) * L;
    let i = 1; while (i < cum.length - 1 && cum[i] < d) i++;
    const k = (d - cum[i - 1]) / (cum[i] - cum[i - 1] || 1);
    return [lerp(pts[i - 1][0], pts[i][0], k), lerp(pts[i - 1][1], pts[i][1], k)];
  };
  const uNear = (lon: number, lat: number) => {
    let b = 0, bd = 1e9;
    pts.forEach(([x, y], i) => { const d = (x - lon) ** 2 + (y - lat) ** 2; if (d < bd) { bd = d; b = i; } });
    return cum[b] / L;
  };
  // sub-line between two fractions (for drawing only the Telangana stretch)
  const part = (u0: number, u1: number): [number, number][] => {
    const out: [number, number][] = [at(u0)];
    pts.forEach((p, i) => { const u = cum[i] / L; if (u > u0 && u < u1) out.push(p); });
    out.push(at(u1));
    return out;
  };
  return {at, uNear, part};
};
export const K = tools(KL.krishna);
const inside = (lon: number, lat: number) => {
  let c = false;
  for (const ring of STATES.Telangana) for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [x1, y1] = ring[i], [x2, y2] = ring[j];
    if ((y1 > lat) !== (y2 > lat) && lon < ((x2 - x1) * (lat - y1)) / (y2 - y1) + x1) c = !c;
  }
  return c;
};
export const U_IN = K.uNear(KP.entry[0], KP.entry[1]);
export const U_OUT = (() => { let u = U_IN; for (let k = 0; k <= 600; k++) { const v = U_IN + ((1 - U_IN) * k) / 600, [lo, la] = K.at(v); if (inside(lo, la) || (lo < 80.3 && inside(lo, la + 0.04)) || inside(lo + 0.04, la)) u = v; } return u; })();
export const TG_STRETCH = K.part(U_IN, U_OUT);
export const IN_PART = K.part(Math.max(0, U_IN - 0.05), U_IN);
const tgP = (u: number) => Math.max(0, Math.min(1, (u - U_IN) / (U_OUT - U_IN)));
export const TRIBS: {id: string; te: string; en: string; lab: [number, number]}[] = [
  {id: 'tungabhadra', te: 'తుంగభద్ర', en: 'TUNGABHADRA', lab: [76.6, 15.25]},
  {id: 'bhima', te: 'భీమా', en: 'BHIMA', lab: [75.6, 17.7]},
  {id: 'musi', te: 'మూసీ', en: 'MUSI', lab: [78.2, 17.62]},
  {id: 'paleru', te: 'పాలేరు', en: 'PALERU', lab: [79.35, 18.05]},
  {id: 'munneru', te: 'మున్నేరు', en: 'MUNNERU', lab: [80.75, 17.55]},
];
const DISTS: {te: string; en: string; lon: number; lat: number; at: number; side: 1 | -1}[] = [
  {te: 'జోగులాంబ గద్వాల', en: 'JOGULAMBA GADWAL', lon: 77.72, lat: 16.33, at: 1.4, side: -1},
  {te: 'వనపర్తి', en: 'WANAPARTHY', lon: 78.05, lat: 16.05, at: 2.9, side: 1},
  {te: 'నాగర్‌కర్నూల్', en: 'NAGARKURNOOL', lon: 78.7, lat: 16.12, at: 4.3, side: -1},
  {te: 'నల్గొండ', en: 'NALGONDA', lon: 79.25, lat: 16.5, at: 6.4, side: 1},
  {te: 'సూర్యాపేట', en: 'SURYAPET', lon: 79.95, lat: 16.75, at: 7.6, side: -1},
];
const DIST_U = DISTS.map((d) => K.uNear(d.lon, d.lat));
const HYD: [number, number] = [78.4867, 17.385], VIL: [number, number] = [78.3, 16.3];

// ---------- overlays ----------
const STYLE: Record<string, {fill: string; fo: number; stroke: string; sw: number; dash?: string}> = {
  Telangana: {fill: '#FFD23F', fo: 0.26, stroke: '#FFD23F', sw: 6},
  'Andhra Pradesh': {fill: '#FF8A3D', fo: 0.16, stroke: '#FFFFFF', sw: 4},
  Maharashtra: {fill: '#FFFFFF', fo: 0.05, stroke: 'rgba(255,255,255,.85)', sw: 3, dash: '14 10'},
  Karnataka: {fill: '#FFFFFF', fo: 0.05, stroke: 'rgba(255,255,255,.85)', sw: 3, dash: '14 10'},
};
export const ringPath = (cam: THREE.PerspectiveCamera, proj: Proj, ring: [number, number][]) =>
  ring.map(([lo, la], i) => { const q = toScreen(cam, proj.p3(lo, la)); return `${i ? 'L' : 'M'}${q.x.toFixed(1)} ${q.y.toFixed(1)}`; }).join(' ') + 'Z';
export const States: React.FC<{cam: THREE.PerspectiveCamera; proj: Proj; o: number; names: string[]; hot?: string}> = ({cam, proj, o, names, hot}) => (
  <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: o}}>
    {names.map((n) => (STATES[n] ?? []).map((ring, k) => {
      const st = n === hot ? {fill: '#FFD23F', fo: 0.28, stroke: '#FFD23F', sw: 6} : STYLE[n], d = ringPath(cam, proj, ring);
      return (
        <g key={n + k}>
          <path d={d} fill={st.fill} fillOpacity={st.fo} stroke="rgba(0,0,0,.55)" strokeWidth={st.sw + 5} strokeLinejoin="round" strokeDasharray={st.dash} />
          <path d={d} fill="none" stroke={st.stroke} strokeWidth={st.sw} strokeLinejoin="round" strokeDasharray={st.dash} />
        </g>
      );
    }))}
  </svg>
);
export const Big: React.FC<{te: string; en: string; o: number; y?: number; size?: number}> = ({te, en, o, y = 260, size = 120}) => (
  <div style={{position: 'absolute', top: y, left: 0, right: 0, textAlign: 'center', opacity: o, transform: `scale(${1.12 - 0.12 * o})`}}>
    <div style={{fontFamily: TE, fontWeight: 900, fontSize: size, color: ACC, lineHeight: 1.25, textShadow: '0 8px 40px rgba(0,0,0,.65)'}}>{te}</div>
    <div style={{fontFamily: brand.font, fontWeight: 900, fontSize: size * 0.42, color: '#fff', letterSpacing: 10, textShadow: '0 6px 30px rgba(0,0,0,.7)'}}>{en}</div>
  </div>
);
export const Chip: React.FC<{te: string; en: string; o: number; y?: number}> = ({te, en, o, y = 230}) => (
  <div style={{position: 'absolute', top: y, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: o, transform: `translateY(${(1 - o) * -24}px)`}}>
    <Box style={{textAlign: 'center', borderLeft: `8px solid ${ACC}`, padding: '12px 30px'}}>
      <div style={{fontFamily: TE, fontWeight: 800, fontSize: 46, color: ACC, lineHeight: 1.25}}>{te}</div>
      <div style={{fontFamily: brand.font, fontWeight: 900, fontSize: 30, color: '#fff', letterSpacing: 3}}>{en}</div>
    </Box>
  </div>
);
export const RiverLabel: React.FC<{cam: THREE.PerspectiveCamera; proj: Proj; lon: number; lat: number; te: string; en: string; o: number; hot?: boolean}> = ({cam, proj, lon, lat, te, en, o, hot}) => {
  const q = onScreen(cam, proj, lon, lat);
  if (!q.ok || o <= 0) return null;
  return (
    <div style={{position: 'absolute', left: q.x, top: q.y, transform: `translate(-50%,-50%) scale(${0.8 + 0.2 * o})`, opacity: o, whiteSpace: 'nowrap', textAlign: 'center'}}>
      <Box style={{padding: '8px 18px', borderBottom: `5px solid ${hot ? ACC : TRIB}`}}>
        <div style={{fontFamily: TE, fontWeight: 800, fontSize: 36, color: hot ? ACC : '#fff', lineHeight: 1.15}}>{te}</div>
        <div style={{fontFamily: brand.font, fontWeight: 800, fontSize: 20, color: TRIB, letterSpacing: 2}}>{en}</div>
      </Box>
    </div>
  );
};
export const NameBox: React.FC<{title: string; sub: string; o: number; y?: number}> = ({title, sub, o, y = 250}) => (
  <div style={{position: 'absolute', top: y, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: o}}>
    <Box style={{textAlign: 'center', border: `3px solid ${ACC}`, padding: '12px 26px'}}>
      <div style={{fontFamily: TE, fontWeight: 800, fontSize: 42, color: '#fff', lineHeight: 1.25}}>{title}</div>
      <div style={{fontFamily: brand.font, fontWeight: 700, fontSize: 24, color: ACC, marginTop: 4}}>{sub}</div>
    </Box>
  </div>
);
export const kline = (p: number, extra: Partial<LineSpec> = {}): LineSpec => ({name: 'krishna', pts: KL.krishna, p, color: RIVER, r: 3.4, glow: 0.45, ...extra});
export const tribLines = (lt: number, starts: number[], r = 2.4): LineSpec[] => TRIBS.map((tr, i) => ({name: tr.id, pts: KL[tr.id], p: e01((lt - starts[i]) / 1.2), color: TRIB, r, glow: 0.4}));

// ---------- timeline (seconds), one entry per narration line (estimated until the voice arrives) ----------
const T = {
  bus: 0, garden: 2.6, bank: 6.0, ask1: 13.7, smile: 18.3, srcMap: 26.6, src: 31.2, spring: 34.2, small: 39.8, states: 43.8,
  askTG: 55.2, tangidi: 59.2, dists: 64.7, tbank: 74.0, srisMap: 83.4, sris: 85.4, alamMap: 88.6, alam: 92.2,
  askTrib: 98.1, tribs: 102.1, stronger: 109.6, fields: 115.7, paddy: 124.2, pct: 130.1, leaf: 135.4, ask2: 142.7,
  shoulder: 149.3, villages: 152.6, final: 159.9, out: 167,
};
type Ctx = {t: number; lt: number};
type ShotDef = {from: number; to: number; flash?: boolean; render: (c: Ctx) => React.ReactNode};
export const MAHAB: [number, number] = [73.658, 17.924], SRIS: [number, number] = [78.8687, 16.0733], ALAM: [number, number] = [78.1325, 15.8786];

// the riverbank shot used between the maps: Chinnu, Tatayya, the leaf with the glowing drop on it
const Bank: React.FC<Ctx & {bubble?: string; who?: 'chinnu' | 'tatayya'; at?: number; temples?: number; zoom?: number; elder?: 'tell' | 'shoulder' | 'listen'; dusk?: number; chip?: [string, string]; dropO?: number}> = ({t, lt, bubble, who = 'chinnu', at = 0.3, temples = 0, zoom = 0, elder, dusk = 0, chip, dropO = 1}) => {
  const [lx0] = [140 + ((lt * 70) % 1000)];
  const zx = lx0, zy = 1600;
  const [dx, dy] = leafScreen(lt, zoom, zx, zy);
  const talkC = who === 'chinnu' && !!bubble && lt > at, talkT = who === 'tatayya' && !!bubble && lt > at;
  const zl = (x: number, y: number): [number, number] => [zx + (x - zx) * (1 + zoom), zy + (y - zy) * (1 + zoom)];
  const [bx, by] = who === 'chinnu' ? zl(770, 1130) : zl(420, 1030);
  return (
    <AbsoluteFill>
      <RiverBank t={t} lt={lt} temples={temples} zoom={zoom} zx={zx} zy={zy} dusk={dusk} chinnuTalk={talkC} elder={elder ?? (talkT ? 'tell' : 'listen')} elderTalk={talkT} look={who === 'tatayya' && bubble ? -1 : 0} />
      <Drop t={t} x={dx} y={dy} s={0.55 * (1 + zoom)} o={dropO} />
      {bubble && <Bubble x={Math.min(who === 'chinnu' ? 790 : 760, Math.max(320, bx))} y={by} text={bubble} o={e01((lt - at) / 0.35)} tail="left" w={who === 'chinnu' ? 500 : 560} />}
      {chip && <Chip te={chip[0]} en={chip[1]} o={e01((lt - 0.2) / 0.4)} />}
    </AbsoluteFill>
  );
};

const SHOTS: ShotDef[] = [
  // "హైదరాబాద్‌లో చదువుకుంటున్న చిన్ను…"
  {from: T.bus, to: T.garden, render: ({t, lt}) => (
    <AbsoluteFill>
      <BusRide t={t} lt={lt} />
      <Chip te="హైదరాబాద్ → అమ్మమ్మ ఊరు" en="HYDERABAD → GRANDMA'S VILLAGE" o={win(lt, 0.2, 2.9, 0.4, 0.2)} />
    </AbsoluteFill>
  )},
  // "…వేసవి సెలవులకు అమ్మమ్మ ఊరికి వెళ్లాడు." — children playing in the garden
  {from: T.garden, to: T.bank, flash: true, render: ({t, lt}) => (
    <AbsoluteFill>
      <KidsGarden t={t} lt={lt} />
      <Chip te="వేసవి సెలవులు" en="SUMMER HOLIDAYS" o={e01((lt - 0.1) / 0.4)} />
    </AbsoluteFill>
  )},
  // "ఒక సాయంత్రం తాతయ్యతో కలిసి నది ఒడ్డున కూర్చున్నాడు. నీళ్లలో తేలుతూ వెళ్తున్న ఒక చిన్న ఆకు చూసి అడిగాడు…"
  {from: T.bank, to: T.ask1, flash: true, render: ({t, lt}) => <Bank t={t} lt={lt} zoom={0.4 * e01((lt - 3.6) / 2.2)} chip={['చిన్ను & తాతయ్య', 'CHINNU & GRANDPA']} />},
  // "తాతయ్యా… ఈ నది ఎక్కడి నుంచి వస్తుంది? ఎక్కడికి వెళ్తుంది?"
  {from: T.ask1, to: T.smile, render: ({t, lt}) => <Bank t={t} lt={lt + 7.7} zoom={0.4 - 0.4 * e01(lt / 1)} bubble="ఈ నది ఎక్కడి నుంచి వస్తుంది? ఎక్కడికి వెళ్తుంది?" />},
  // "తాతయ్య చిరునవ్వుతో అన్నాడు… బాబూ… ఈ నది కథ … కొన్ని వందల కిలోమీటర్ల దూరంలో మొదలైంది!"
  {from: T.smile, to: T.srcMap, render: ({t, lt}) => <Bank t={t} lt={lt + 12.3} who="tatayya" at={2.5} elder={lt < 2.5 ? 'listen' : undefined} bubble="వందల కిలోమీటర్ల దూరంలో మొదలైంది!" />},
  // "మహారాష్ట్రలోని పశ్చిమ కనుమల్లో, మహాబలేశ్వర్‌కు దగ్గరగా…" — where Mahabaleshwar is, on the map
  {from: T.srcMap, to: T.src, flash: true, render: ({t, lt}) => (
    <Shot region="basin" haze="#DCE3E2" orbit={orbitAt([[0, {lon: 78.0, lat: 18.4, range: 3000, heading: 0, tilt: 8}], [1.6, {lon: 76.0, lat: 18.4, range: 2100, heading: 0, tilt: 10}], [4.6, {lon: 74.0, lat: 17.9, range: 700, heading: 20, tilt: 30}]], lt)}
      lines={[kline(1, {r: 3.2, glow: 0.35, o: 0.8})]}
      overlay={(cam, proj) => {
        const d = onScreen(cam, proj, MAHAB[0], MAHAB[1]);
        return (
          <>
            <States cam={cam} proj={proj} o={1} names={['Karnataka', 'Telangana', 'Andhra Pradesh', 'Maharashtra']} hot="Maharashtra" />
            <Tag cam={cam} proj={proj} lon={76.4} lat={19.4} text="MAHARASHTRA" te="మహారాష్ట్ర" o={win(lt, 0.2, 3.2, 0.4, 0.4)} size={34} color={ACC} />
            <TopTag te="పశ్చిమ కనుమలు" title="WESTERN GHATS" o={e01((lt - 1.2) / 0.5)} />
            <Pin cam={cam} proj={proj} lon={MAHAB[0]} lat={MAHAB[1]} te="మహాబలేశ్వర్" title="MAHABALESHWAR" sub="Satara, Maharashtra" o={e01((lt - 2.0) / 0.5)} stem={200} />
            <Drop t={t} x={d.x} y={d.y} s={0.45 + 0.25 * e01((lt - 2) / 2)} o={e01((lt - 2.2) / 0.5)} />
          </>
        );
      }} />
  )},
  // "మహారాష్ట్రలోని పశ్చిమ కనుమల్లో, మహాబలేశ్వర్‌కు దగ్గరగా ఉన్న జోర్ గ్రామం సమీపంలో కృష్ణమ్మ పుట్టింది."
  {from: T.src, to: T.spring, render: ({t, lt}) => (
    <Shot region="kr_mahab" haze="#E8DCC4" orbit={orbitAt([[0, {lon: 73.8, lat: 17.9, range: 70, heading: 30, tilt: 45}], [3, {lon: 73.72, lat: 17.97, range: 28, heading: 70, tilt: 58}]], lt)}
      lines={[kline(e01((lt - 0.2) / 2.6), {r: 0.16, glow: 0.5 + 0.2 * Math.sin(t * 5)})]}
      overlay={(cam, proj) => {
        const [dl, dt] = K.at(0.012 * e01((lt - 0.2) / 2.6)), d = onScreen(cam, proj, dl, dt);
        return (
          <>
            <Pin cam={cam} proj={proj} lon={KL.krishna[0][0]} lat={KL.krishna[0][1]} te="జోర్ గ్రామం సమీపంలో" title="NEAR JOR VILLAGE" sub="Satara, Maharashtra · Krishna's source" o={e01((lt - 0.4) / 0.5)} stem={220} />
            <Drop t={t} x={d.x} y={d.y} s={0.6 + 0.2 * e01(lt / 2)} />
          </>
        );
      }} />
  )},
  // "అక్కడ చిన్న నీటి ప్రవాహంగా మొదలైన తన ప్రయాణం… తర్వాత ఒక మహానదిగా మారింది."
  {from: T.spring, to: T.small, flash: true, render: ({t, lt}) => {
    const [x, y] = springPoint(lt, 0.04 + 0.16 * lt);
    return (
      <AbsoluteFill>
        <KrishnaSpring t={t} lt={lt} />
        <Chip te="చిన్న ప్రవాహం → మహానది" en="A TRICKLE BECOMES A GREAT RIVER" o={e01((lt - 3.5) / 0.4)} />
        <Drop t={t} x={x} y={y} s={0.7 + 0.15 * lt} />
      </AbsoluteFill>
    );
  }},
  // "అంత చిన్నగా మొదలై ఇంత పెద్ద నదిగా మారిందా తాతయ్యా?"
  {from: T.small, to: T.states, flash: true, render: ({t, lt}) => <Bank t={t} lt={lt + 2} at={0.2} bubble="అంత చిన్నగా మొదలై… ఇంత పెద్ద నదిగా?!" />},
  // "అవును బాబూ! దాదాపు 1,400 కి.మీ… మహారాష్ట్ర, కర్ణాటక, తెలంగాణ, ఆంధ్రప్రదేశ్… బంగాళాఖాతంలో కలుస్తుంది."
  {from: T.states, to: T.askTG, flash: true, render: ({t, lt}) => {
    const p = e01((lt - 1.2) / 8.4);
    return (
      <Shot region="basin" haze="#DCE3E2" orbit={orbitAt([[0, {lon: 76.0, lat: 17.2, range: 2200, heading: 0, tilt: 12}], [11.4, {lon: 77.8, lat: 16.7, range: 2250, heading: 0, tilt: 12}]], lt)}
        lines={[kline(p, {r: 5, glow: 0.4})]}
        overlay={(cam, proj) => {
          const [dl, dt] = K.at(p), d = onScreen(cam, proj, dl, dt);
          return (
            <>
              <States cam={cam} proj={proj} o={e01((lt - 0.2) / 0.6)} names={['Maharashtra', 'Karnataka', 'Andhra Pradesh', 'Telangana']} />
              <Counter value={1400 * e01((lt - 0.4) / 2.6)} unit="km" sub="ABOUT 1,400 KM · 4 STATES" o={e01(lt / 0.4)} />
              <Tag cam={cam} proj={proj} lon={75.2} lat={18.9} text="MAHARASHTRA" te="మహారాష్ట్ర" o={e01((lt - 3.6) / 0.5)} size={28} color={lt > 3.6 && lt < 5 ? ACC : '#fff'} />
              <Tag cam={cam} proj={proj} lon={76.0} lat={14.8} text="KARNATAKA" te="కర్ణాటక" o={e01((lt - 4.6) / 0.5)} size={28} color={lt > 4.6 && lt < 6 ? ACC : '#fff'} />
              <Tag cam={cam} proj={proj} lon={79.0} lat={17.9} text="TELANGANA" te="తెలంగాణ" o={e01((lt - 5.6) / 0.5)} size={30} color={ACC} />
              <Tag cam={cam} proj={proj} lon={79.3} lat={15.0} text="ANDHRA PRADESH" te="ఆంధ్రప్రదేశ్" o={e01((lt - 6.6) / 0.5)} size={26} color={lt > 6.6 && lt < 8 ? ACC : '#fff'} />
              <Tag cam={cam} proj={proj} lon={82.8} lat={15.0} text="BAY OF BENGAL" te="బంగాళాఖాతం" o={e01((lt - 8.6) / 0.5)} size={26} color="#CFF4FF" />
              <Drop t={t} x={d.x} y={d.y} s={0.6} />
            </>
          );
        }} />
    );
  }},
  // "మరి మన తెలంగాణలోకి ఎక్కడి నుంచి వస్తుంది తాతయ్యా?"
  {from: T.askTG, to: T.tangidi, flash: true, render: ({t, lt}) => <Bank t={t} lt={lt + 4} at={0.2} bubble="మన తెలంగాణలోకి ఎక్కడి నుంచి వస్తుంది?" />},
  // "కర్ణాటక నుంచి వస్తూ నారాయణపేట జిల్లాలోని తంగిడి దగ్గర తెలంగాణలోకి ప్రవేశిస్తుంది."
  {from: T.tangidi, to: T.dists, flash: true, render: ({t, lt}) => {
    const u = lerp(U_IN - 0.05, U_IN, e01((lt - 0.4) / 3));
    return (
      <Shot region="kr_tgs" haze="#DCE3E2" orbit={orbitAt([[0, {lon: 77.1, lat: 16.35, range: 560, heading: 20, tilt: 30}], [4, {lon: 77.3, lat: 16.35, range: 300, heading: 40, tilt: 42}]], lt)}
        lines={[kline(1, {r: 1.6, glow: 0.3, o: 0.7}), {name: 'kr-in', pts: IN_PART, p: (u - (U_IN - 0.05)) / 0.05, color: ACC, r: 2.2, glow: 0.6}]}
        overlay={(cam, proj) => {
          const [dl, dt] = K.at(u), d = onScreen(cam, proj, dl, dt);
          return (
            <>
              <States cam={cam} proj={proj} o={1} names={['Karnataka', 'Telangana']} />
              <Tag cam={cam} proj={proj} lon={76.95} lat={16.05} text="KARNATAKA" te="కర్ణాటక" o={e01((lt - 0.3) / 0.5)} size={30} />
              <Tag cam={cam} proj={proj} lon={77.6} lat={16.65} text="TELANGANA" te="తెలంగాణ" o={e01((lt - 1.4) / 0.5)} size={32} color={ACC} />
              <Pin cam={cam} proj={proj} lon={KP.entry[0]} lat={KP.entry[1]} te="తంగిడి" title="TANGIDI" sub="Narayanpet district" o={e01((lt - 3.2) / 0.5)} stem={210} />
              <Drop t={t} x={d.x} y={d.y} s={0.7} />
            </>
          );
        }} />
    );
  }},
  // "అక్కడి నుంచి జోగులాంబ గద్వాల, వనపర్తి, నాగర్‌కర్నూల్ ప్రాంతాల మీదుగా, నల్గొండ, సూర్యాపేట జిల్లాల సరిహద్దుల వెంట ప్రవహిస్తుంది."
  {from: T.dists, to: T.tbank, flash: true, render: ({t, lt}) => {
    const keys: [number, number][] = [[0.2, U_IN], ...DISTS.map((d, i): [number, number] => [d.at + 0.2, DIST_U[i]]), [10.4, U_OUT]];
    let u = keys[0][1];
    for (let i = 1; i < keys.length; i++) if (lt >= keys[i - 1][0]) u = lerp(keys[i - 1][1], keys[i][1], e01((lt - keys[i - 1][0]) / (keys[i][0] - keys[i - 1][0])));
    const [dl, dt] = K.at(u);
    return (
      <Shot region="kr_tgs" haze="#DCE3E2" orbit={{lon: lerp(77.9, 79.1, e01((lt - 1) / 8)), lat: lerp(16.55, 16.75, e01((lt - 4) / 5)), range: 760, heading: 0, tilt: 24}}
        lines={[kline(1, {r: 1.8, glow: 0.25, o: 0.7}), {name: 'kr-tg', pts: TG_STRETCH, p: tgP(u), color: ACC, r: 2.6, glow: 0.6}]}
        overlay={(cam, proj) => {
          const d = onScreen(cam, proj, dl, dt);
          return (
            <>
              <States cam={cam} proj={proj} o={1} names={['Telangana']} />
              <TopTag te="కృష్ణమ్మ దారి" title="THROUGH TELANGANA" o={e01((lt - 0.2) / 0.5)} />
              {DISTS.map((ds, i) => {
                const [lo, la] = K.at(DIST_U[i]), q = onScreen(cam, proj, lo, la);
                const on = e01((lt - ds.at + 0.15) / 0.3), act = Math.max(0, 1 - Math.max(0, lt - ds.at - 1.2) / 0.5);
                if (on <= 0 || !q.ok) return null;
                const up = ds.side, stem = 140 + (i % 2) * 60, pulse = ((lt - ds.at) % 1.2) / 1.2;
                return (
                  <div key={ds.en} style={{position: 'absolute', left: q.x, top: q.y, opacity: on}}>
                    <div style={{position: 'absolute', left: -60 * pulse, top: -60 * pulse, width: 120 * pulse, height: 120 * pulse, borderRadius: '50%', border: `4px solid rgba(255,210,63,${act * (1 - pulse)})`}} />
                    <div style={{position: 'absolute', left: -12, top: -12, width: 24, height: 24, borderRadius: 12, background: act > 0.5 ? ACC : '#fff', border: '4px solid #1a1a1a'}} />
                    <div style={{opacity: act, transform: `scale(${0.85 + 0.25 * act})`, transformOrigin: '0 0'}}>
                      <div style={{position: 'absolute', left: -2, top: up < 0 ? -stem : 0, width: 4, height: stem, background: '#fff'}} />
                      <Box style={{position: 'absolute', top: up < 0 ? -stem : stem, left: Math.min(800, Math.max(280, q.x)) - q.x, transform: `translate(-50%, ${up < 0 ? '-100%' : '0'})`, whiteSpace: 'nowrap', borderLeft: `8px solid ${ACC}`, padding: '10px 20px'}}>
                        <div style={{fontFamily: TE, fontWeight: 800, fontSize: 42, color: ACC, lineHeight: 1.15}}>{ds.te} <span style={{fontSize: 28, color: '#fff'}}>జిల్లా</span></div>
                        <div style={{fontFamily: brand.font, fontWeight: 800, fontSize: 24, color: 'rgba(255,255,255,.85)', letterSpacing: 2}}>{ds.en}</div>
                      </Box>
                    </div>
                    <div style={{position: 'absolute', opacity: 1 - act, left: 0, top: up < 0 ? -24 : 24, transform: `translate(-50%, ${up < 0 ? '-100%' : '0'})`, whiteSpace: 'nowrap', fontFamily: TE, fontWeight: 800, fontSize: 28, color: '#fff', textShadow: '0 2px 6px #000, 0 0 3px #000'}}>{ds.te}</div>
                  </div>
                );
              })}
              <Drop t={t} x={d.x} y={d.y} s={0.7} />
            </>
          );
        }} />
    );
  }},
  // "నది ఒడ్డున ఉన్న దేవాలయాలను చూస్తూ చిన్ను మళ్లీ అడిగాడు… ఇన్ని పుణ్యక్షేత్రాలు ఎందుకున్నాయి?"
  {from: T.tbank, to: T.srisMap, flash: true, render: ({t, lt}) => <Bank t={t} lt={lt + 1} temples={1} at={4.2} bubble="ఈ నది దగ్గర ఇన్ని పుణ్యక్షేత్రాలు ఎందుకు?" chip={lt < 4.2 ? ['నది ఒడ్డున దేవాలయాలు', 'TEMPLES ON THE RIVERBANK'] : undefined} />},
  // "కృష్ణమ్మ ఒడ్డునే శ్రీశైలం లాంటి ప్రసిద్ధ పుణ్యక్షేత్రం ఉంది బాబూ."
  {from: T.srisMap, to: T.sris, flash: true, render: ({t, lt}) => (
    <Shot region="kr_tgs" haze="#DCE3E2" orbit={orbitAt([[0, {lon: 78.75, lat: 16.0, range: 320, heading: 20, tilt: 40}], [2, {lon: 78.85, lat: 16.05, range: 160, heading: 30, tilt: 50}]], lt)}
      lines={[kline(1, {r: 1.2, glow: 0.45})]}
      overlay={(cam, proj) => (
        <>
          <States cam={cam} proj={proj} o={0.8} names={['Telangana']} />
          <Pin cam={cam} proj={proj} lon={SRIS[0]} lat={SRIS[1]} te="శ్రీశైలం" title="SRISAILAM" sub="On the Krishna · Andhra Pradesh" o={e01((lt - 0.2) / 0.4)} stem={200} />
        </>
      )} />
  )},
  {from: T.sris, to: T.alamMap, flash: true, render: ({t, lt}) => {
    const [x, y] = gorgePoint(lt, 0.1 + 0.2 * lt);
    return (
      <AbsoluteFill>
        <Srisailam t={t} lt={lt} />
        <NameBox title="🛕 శ్రీ భ్రమరాంబ మల్లికార్జున స్వామి ఆలయం" sub="SRISAILAM · on the banks of the Krishna" o={e01((lt - 0.2) / 0.4)} />
        <Drop t={t} x={x} y={y} s={0.7} />
      </AbsoluteFill>
    );
  }},
  // "కృష్ణా, తుంగభద్ర నదులు కలిసే ప్రాంతానికి దగ్గర్లో అలంపూర్ ఉంది. అక్కడే … జోగులాంబ అమ్మవారి ఆలయం, నవబ్రహ్మ ఆలయాలు…"
  {from: T.alamMap, to: T.alam, flash: true, render: ({t, lt}) => (
    <Shot region="kr_tgs" haze="#DCE3E2" orbit={orbitAt([[0, {lon: 78.3, lat: 15.9, range: 380, heading: -10, tilt: 36}], [3.6, {lon: 78.2, lat: 15.92, range: 200, heading: 0, tilt: 46}]], lt)}
      lines={[kline(1, {r: 1.4, glow: 0.45}), {name: 'tungabhadra', pts: KL.tungabhadra, p: 1, color: TRIB, r: 1.2, glow: 0.45 + 0.25 * Math.sin(t * 5)}]}
      overlay={(cam, proj) => (
        <>
          <States cam={cam} proj={proj} o={0.8} names={['Telangana']} />
          <RiverLabel cam={cam} proj={proj} lon={77.75} lat={15.82} te="తుంగభద్ర" en="TUNGABHADRA" o={e01((lt - 0.3) / 0.4)} />
          <RiverLabel cam={cam} proj={proj} lon={78.0} lat={16.2} te="కృష్ణా" en="KRISHNA" o={e01((lt - 0.6) / 0.4)} hot />
          <Pin cam={cam} proj={proj} lon={ALAM[0]} lat={ALAM[1]} te="అలంపూర్" title="ALAMPUR" sub="Jogulamba Gadwal district" o={e01((lt - 1.4) / 0.4)} stem={190} />
        </>
      )} />
  )},
  {from: T.alam, to: T.askTrib, flash: true, render: ({t, lt}) => (
    <AbsoluteFill>
      <Alampur t={t} lt={lt} />
      <NameBox title="🛕 శ్రీ జోగులాంబ అమ్మవారి ఆలయం" sub="ALAMPUR · near the Krishna–Tungabhadra meeting" o={e01((lt - 0.2) / 0.4) * (1 - e01((lt - 3) / 0.3))} />
      <NameBox title="🛕 నవబ్రహ్మ ఆలయాలు" sub="NAVABRAHMA TEMPLES · ALAMPUR" o={e01((lt - 3.2) / 0.4)} />
      <Drop t={t} x={1000 - 120 * lt} y={1560 + 30 * lt} s={0.7} />
    </AbsoluteFill>
  )},
  // "అయితే కృష్ణమ్మ ప్రయాణంలో తనతో ఎవరైనా కలుస్తారా?"
  {from: T.askTrib, to: T.tribs, flash: true, render: ({t, lt}) => <Bank t={t} lt={lt + 6} at={0.2} bubble="కృష్ణమ్మతో ఎవరైనా కలుస్తారా?" />},
  // "కానీ కృష్ణమ్మ ప్రయాణం ఒంటరిగా సాగదు కదా!" + "తుంగభద్ర, భీమా, మూసీ, పాలేరు, మున్నేరు…" + "మరింత బలంగా…"
  {from: T.tribs, to: T.fields, flash: true, render: ({t, lt}) => {
    const tl = lt, st = T.stronger - T.tribs;
    const starts = [2.2, 1.3, 3.2, 4.1, 5.0];
    const strong = e01((lt - st) / 1.2);
    return (
      <Shot region="basin" haze="#DCE3E2" orbit={orbitAt([[0, {lon: 77.6, lat: 16.7, range: 1900, heading: 0, tilt: 10}], [st, {lon: 77.9, lat: 16.6, range: 1750, heading: 0, tilt: 12}], [st + 5, {lon: 78.6, lat: 16.6, range: 1300, heading: 0, tilt: 18}]], lt)}
        lines={[kline(1, {r: 3.4 + 1.2 * strong, glow: 0.35 + 0.3 * strong + 0.15 * strong * Math.sin(t * 5)}), ...tribLines(tl, starts, 2.6)]}
        overlay={(cam, proj) => {
          const [dl, dt] = K.at(lerp(U_IN - 0.04, U_OUT, e01((lt - st) / 5))), d = onScreen(cam, proj, dl, dt);
          return (
            <>
              <States cam={cam} proj={proj} o={0.85} names={['Maharashtra', 'Karnataka', 'Andhra Pradesh', 'Telangana']} />
                            <TopTag te="ఉపనదులు" title="TRIBUTARIES" o={win(tl, 0, st, 0.5, 0.4)} />
              <TopTag te="కృష్ణమ్మ మరింత పెద్దదిగా" title="STRONGER TOGETHER" o={e01((lt - st - 0.2) / 0.5)} />
              {TRIBS.map((tr, i) => <RiverLabel key={tr.id} cam={cam} proj={proj} lon={tr.lab[0]} lat={tr.lab[1]} te={tr.te} en={tr.en} o={e01((tl - starts[i] - 0.3) / 0.4) * (1 - 0.35 * strong)} hot={tl > starts[i] && tl < starts[i] + 1.3} />)}
              {/* water from each tributary joining the main river */}
              {strong > 0 && TRIBS.map((tr, i) => {
                const pts = KL[tr.id], k = ((t * 0.35 + i * 0.2) % 1), f = Math.max(0, Math.min(pts.length - 1.001, k * (pts.length - 1))), j = Math.floor(f), m = f - j;
                const q = onScreen(cam, proj, lerp(pts[j][0], pts[j + 1][0], m), lerp(pts[j][1], pts[j + 1][1], m));
                return <Drop key={tr.id} t={t + i} x={q.x} y={q.y} s={0.35} o={strong * (1 - k * 0.3)} />;
              })}
              <Drop t={t} x={d.x} y={d.y} s={0.6} o={e01((lt - st) / 0.5)} />
            </>
          );
        }} />
    );
  }},
  // "దూరంగా పచ్చని పొలాలను చూస్తూ చిన్ను అన్నాడు… ఈ నీళ్లతోనే కదా ఇన్ని పొలాలు పచ్చగా…"
  {from: T.fields, to: T.paddy, flash: true, render: ({t, lt}) => {
    const al = lt * 0.6, [x, y] = riverAerialPoint(al, 0.2 + 0.08 * lt);
    return (
      <AbsoluteFill>
        <GreenAerial t={t} lt={al} />
        <Bubble x={540} y={760} text="ఈ నీళ్లతోనే కదా పొలాలు ఇంత పచ్చగా!" o={e01((lt - 3.7) / 0.35)} />
        <Chip te="పచ్చని పొలాలు" en="GREEN FIELDS" o={win(lt, 0.2, 3.6, 0.4, 0.3)} />
        <Drop t={t} x={x} y={y} s={0.8} o={e01((lt - 1) / 0.5)} />
      </AbsoluteFill>
    );
  }},
  // "అవును బాబూ! రైతుల పంటలకు, ప్రజల తాగునీటి అవసరాలకు కృష్ణా నది ఎంతో ముఖ్యమైనది."
  {from: T.paddy, to: T.pct, flash: true, render: ({t, lt}) => {
    const plt = 2.6 + lt * 0.9;
    return (
      <AbsoluteFill>
        <Paddy t={t} lt={plt} />
        <div style={{position: 'absolute', top: 220, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22}}>
          {([['🌾', 'FOR FARMERS\' CROPS', 'రైతుల పంటలకు', 0.4], ['💧', 'FOR DRINKING WATER', 'ప్రజల తాగునీటికి', 2.0]] as const).map(([ic, en, te, at]) => {
            const o = e01((lt - at) / 0.5);
            return (
              <div key={en} style={{opacity: o, transform: `translateX(${(1 - o) * -60}px)`}}>
                <Box style={{display: 'flex', alignItems: 'center', gap: 20, borderLeft: `8px solid ${ACC}`, minWidth: 620}}>
                  <div style={{fontSize: 64}}>{ic}</div>
                  <div>
                    <div style={{fontFamily: TE, fontWeight: 800, fontSize: 42, color: ACC}}>{te}</div>
                    <div style={{fontFamily: brand.font, fontWeight: 900, fontSize: 32, color: '#fff', letterSpacing: 2}}>{en}</div>
                  </div>
                </Box>
              </div>
            );
          })}
        </div>
        <Drop t={t} x={200 + 170 * lt + paddyPan(plt)} y={1110 + 8 * Math.sin(t * 3)} s={0.8} />
      </AbsoluteFill>
    );
  }},
  // "ఒక్కసారి తెలంగాణ మ్యాప్‌ను గమనిస్తే…" + "…43 శాతం…" + "…నీటి వనరులకు ఈ నదీ వ్యవస్థ ఎంతో ముఖ్యమైనది!"
  {from: T.pct, to: T.leaf, flash: true, render: ({t, lt}) => {
    const pl = lt, vl = -1;
    const rise = e01((pl - 0.2) / 2.6), lat = lerp(15.75, KP.fill43, rise);
    return (
      <Shot region="basin" haze="#DCE3E2" orbit={orbitAt([[0, {lon: 79.1, lat: 17.55, range: 1350, heading: 0, tilt: 6}], [5.3, {lon: 79.1, lat: 17.65, range: 1250, heading: 0, tilt: 6}]], lt)}
        lines={[{name: 'kr-tg43', pts: TG_STRETCH, p: 1, color: RIVER, r: 3, glow: 0.3 + 0.3 * e01(vl / 0.6)}, ...['tungabhadra', 'bhima', 'musi', 'paleru', 'munneru'].map((id) => ({name: id, pts: KL[id], p: e01(vl / 1), color: TRIB, r: 2.2, glow: 0.35}))]}
        overlay={(cam, proj) => {
          const rings = STATES.Telangana.map((r) => ringPath(cam, proj, r)).join(' ');
          const edge = Array.from({length: 61}).map((_, i) => { const lo = 76.8 + (i / 60) * 5, q = onScreen(cam, proj, lo, lat + 0.03 * Math.sin(lo * 9 + t * 3)); return `${i ? 'L' : 'M'}${q.x.toFixed(1)} ${q.y.toFixed(1)}`; }).join(' ');
          return (
            <>
              <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
                <defs><clipPath id="tgclip"><path d={rings} /></clipPath></defs>
                <path d={rings} fill="#FFD23F" fillOpacity={0.16} stroke="rgba(0,0,0,.55)" strokeWidth={11} />
                {rise > 0 && <g clipPath="url(#tgclip)">
                  <path d={`${edge} L1400 2400 L-400 2400 Z`} fill="#38B6E8" fillOpacity={0.5} />
                  <path d={edge} fill="none" stroke="#E8FBFF" strokeWidth={6} opacity={0.9} />
                </g>}
                <path d={rings} fill="none" stroke="#FFD23F" strokeWidth={6} />
              </svg>
                            {pl > 0 && (
                <div style={{position: 'absolute', top: 220, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: e01(pl / 0.5) * (1 - e01((vl - 0) / 0.4) * 0.0)}}>
                  <Box style={{textAlign: 'center', padding: '16px 40px', borderBottom: `6px solid ${ACC}`}}>
                    <div style={{fontFamily: brand.font, fontWeight: 900, fontSize: 130, color: '#fff', lineHeight: 1, fontVariantNumeric: 'tabular-nums'}}>~{Math.round(43 * rise)}<span style={{fontSize: 70, color: ACC}}>%</span></div>
                    <div style={{fontFamily: TE, fontWeight: 800, fontSize: 38, color: ACC, marginTop: 8}}>కృష్ణా నదీ పరీవాహక ప్రాంతం</div>
                    <div style={{fontFamily: brand.font, fontWeight: 800, fontSize: 24, color: '#fff', letterSpacing: 2}}>OF TELANGANA LIES IN THE KRISHNA BASIN</div>
                  </Box>
                </div>
              )}
              {vl > 0 && <Chip te="నీటి వనరులకు ఎంతో ముఖ్యం" en="A VITAL WATER SOURCE" o={e01((vl - 0.2) / 0.5)} y={1480} />}
              <div style={{position: 'absolute', bottom: 330, left: 0, right: 0, textAlign: 'center', fontFamily: brand.font, fontWeight: 600, fontSize: 20, color: 'rgba(255,255,255,.8)', textShadow: shadow, opacity: e01(pl / 0.5)}}>Shading is illustrative, not the exact basin boundary</div>
            </>
          );
        }} />
    );
  }},
  // "చిన్ను మళ్లీ నది వైపు చూశాడు. … ఆ చిన్న ఆకు ఇంకా నీళ్లతో పాటు ప్రయాణిస్తూనే ఉంది."
  {from: T.leaf, to: T.ask2, flash: true, render: ({t, lt}) => <Bank t={t} lt={lt + 1} dusk={0.6} zoom={0.45 * e01((lt - 2.4) / 2)} chip={['ఆ చిన్న ఆకు… ఇంకా ప్రయాణిస్తూనే', 'THE LEAF IS STILL TRAVELLING']} />},
  // "తాతయ్యా… ఇంత దూరం ప్రయాణించి … ఈ నదిని మనం జాగ్రత్తగా కాపాడుకోవాలి కదా?"
  {from: T.ask2, to: T.shoulder, render: ({t, lt}) => <Bank t={t} lt={lt + 8.3} dusk={0.8} zoom={0.45 - 0.45 * e01(lt / 1)} at={0.6} bubble="ఈ నదిని మనం కాపాడుకోవాలి కదా?" />},
  // "తాతయ్య చిన్ను భుజం మీద చేయి వేసి అన్నాడు… అదే కదా మన బాధ్యత బాబూ!"
  {from: T.shoulder, to: T.villages, render: ({t, lt}) => <Bank t={t} lt={lt + 14.9} dusk={1} elder="shoulder" who="tatayya" at={1.6} bubble="అదే కదా మన బాధ్యత బాబూ!" />},
  // "నదులు ప్రవహిస్తేనే పల్లెలు పచ్చగా ఉంటాయి… ప్రజల జీవితాలు సంతోషంగా ఉంటాయి."
  {from: T.villages, to: T.final, flash: true, render: ({t, lt}) => (
    <AbsoluteFill>
      <KidsGarden t={t} lt={lt + 8} zoom={0.25 * (1 - e01(lt / 7))} dusk={0.3} />
      <Chip te="నదులు ప్రవహిస్తేనే… పల్లెలు పచ్చగా" en="FLOWING RIVERS, GREEN VILLAGES" o={win(lt, 0.3, 3.8, 0.4, 0.3)} />
      <Chip te="ప్రజల జీవితాలు సంతోషంగా" en="HAPPY LIVES" o={e01((lt - 3.9) / 0.4)} />
    </AbsoluteFill>
  )},
  // "కృష్ణమ్మ… కేవలం ఒక నది కాదు. ఎన్నో ప్రాంతాలను, ప్రజల జీవితాలను కలిపే జీవనధార!"
  {from: T.final, to: T.out + 0.5, flash: true, render: ({t, lt}) => (
    <Shot region="basin" haze="#E6D3BE" orbit={orbitAt([[0, {lon: 78.4, lat: 16.4, range: 900, heading: 30, tilt: 30}], [5, {lon: 77.6, lat: 16.8, range: 2000, heading: 0, tilt: 10}]], lt)}
      lines={[kline(1, {r: 4.6, glow: 0.5}), ...tribLines(9, [0, 0, 0, 0, 0], 2.8)]}
      overlay={(cam, proj) => {
        const [dl, dt] = K.at(0.6 + 0.4 * e01(lt / 4)), d = onScreen(cam, proj, dl, dt);
        return (
          <AbsoluteFill style={{background: `linear-gradient(rgba(0,0,0,${0.5 * e01((lt - 0.6) / 1)}), rgba(0,0,0,0) 55%)`}}>
            <States cam={cam} proj={proj} o={0.8} names={['Maharashtra', 'Karnataka', 'Andhra Pradesh', 'Telangana']} />
            <div style={{position: 'absolute', top: 230, left: 0, right: 0, textAlign: 'center'}}>
              <div style={{fontFamily: TE, fontWeight: 800, fontSize: 74, color: '#fff', lineHeight: 1.3, textShadow: '0 6px 30px rgba(0,0,0,.7)', opacity: e01((lt - 0.2) / 0.5)}}>కృష్ణమ్మ…</div>
              <div style={{fontFamily: TE, fontWeight: 800, fontSize: 52, color: '#fff', lineHeight: 1.35, textShadow: '0 6px 30px rgba(0,0,0,.7)', opacity: e01((lt - 1.2) / 0.5)}}>కేవలం ఒక నది కాదు…</div>
              <div style={{fontFamily: TE, fontWeight: 900, fontSize: 90, color: ACC, lineHeight: 1.3, textShadow: '0 8px 40px rgba(0,0,0,.7)', opacity: e01((lt - 2.8) / 0.5), transform: `scale(${1.15 - 0.15 * e01((lt - 2.8) / 0.5)})`}}>జీవనధార!</div>
              <div style={{fontFamily: brand.font, fontWeight: 900, fontSize: 30, color: '#fff', letterSpacing: 3, textShadow: shadow, opacity: e01((lt - 3.1) / 0.5)}}>A LIFELINE OF PLACES AND PEOPLE</div>
            </div>
            <Drop t={t} x={d.x} y={d.y} s={0.8} o={1 - 0.6 * e01((lt - 4) / 1)} />
            <div style={{position: 'absolute', bottom: 470, left: 0, right: 0, textAlign: 'center', opacity: e01((lt - 4.2) / 0.6)}}>
              <div style={{display: 'inline-block', background: '#fff', color: '#111', borderRadius: 40, padding: '10px 34px', fontFamily: brand.font, fontWeight: 900, fontSize: 40}}>Indian State Stories</div>
              <div style={{marginTop: 16, fontFamily: brand.font, fontWeight: 800, fontSize: 40, color: '#fff', textShadow: shadow}}>Follow @indian.state.stories</div>
            </div>
            <div style={{position: 'absolute', bottom: 150, left: 40, right: 40, textAlign: 'center', fontFamily: brand.font, fontWeight: 600, fontSize: 20, color: 'rgba(255,255,255,.8)', textShadow: shadow, opacity: e01((lt - 1) / 0.6), lineHeight: 1.4}}>
              Imagery: Sentinel-2 cloudless by EOX (contains modified Copernicus Sentinel data 2020) · Elevation: AWS Terrain Tiles<br />Borders: DataMeet (CC BY 4.0) · Rivers: Natural Earth; Musi, Paleru, Munneru approximate
            </div>
          </AbsoluteFill>
        );
      }} />
  )},
];

const XF = 0.35;
export const KrishnaEarth: React.FC = () => {
  useTeluguFont();
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      {SHOTS.map((s, i) => {
        if (t < s.from - XF || t >= s.to) return null;
        const o = i === 0 ? 1 : interpolate(t, [s.from - XF, s.from], [0, 1], clamp);
        return <AbsoluteFill key={i} style={{opacity: o}}>{s.render({t, lt: t - s.from})}</AbsoluteFill>;
      })}
      {SHOTS.filter((s) => s.flash).map((s, i) => {
        const k = Math.sin(Math.PI * e01((t - (s.from - 0.45)) / 0.9));
        return k > 0 ? <AbsoluteFill key={`f${i}`} style={{background: 'radial-gradient(circle at 50% 50%, rgba(255,250,230,1) 0%, rgba(255,240,200,.8) 40%, rgba(255,240,200,0) 80%)', opacity: 0.7 * k}} /> : null;
      })}
      {/* first time the river is named: big Telugu title over the flowing river */}
      {t > T.src + 1.6 && t < T.spring + 3.4 && <Big te="కృష్ణమ్మ" en="KRISHNA RIVER" o={win(t, T.src + 1.7, T.spring + 3.4, 0.45, 0.5)} y={1120} size={190} />}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,.32) 100%)', pointerEvents: 'none'}} />
      <Handle from={0.3} outroSeconds={0.01} />
    </AbsoluteFill>
  );
};

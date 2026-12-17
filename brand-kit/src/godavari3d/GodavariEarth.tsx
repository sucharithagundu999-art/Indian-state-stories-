import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig, interpolate} from 'remotion';
import * as THREE from 'three';
import {brand} from '../brand';
import {Handle} from '../Handle';
import {TE, e01, useTeluguFont} from '../godavari/paint';
import {Shot, Orbit, Proj, toScreen, LineSpec} from './Earth';
import {LINES, STATES} from './data';
import {Origin, Farmland, Holy, SPOTS, Paddy, Grand, DryField, farmlandPoint, grandPoint, paddyPan, dryPoint} from '../godavari/Scenes';
import {Confluence, MAIN, confluenceZoom} from './Confluence';

// Video 06 (3D version): the Godavari over real satellite terrain, in the style of a documentary fly-over.
// Only key points on screen (no running captions). A glowing drop travels with the river through every scene.
// Silent; timings follow the user's script (videos/06-godavari/script.md, ~70 s).
export const GE_FPS = 30;
export const GE_FRAMES = 119 * GE_FPS;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ACC = brand.accent, RIVER = '#2E9BFF', TRIB = '#7CCBFF';

// ---------- helpers ----------
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const orbitAt = (keys: [number, Orbit][], t: number): Orbit => {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [t1, b] = keys[i], [t0, a] = keys[i - 1];
    if (t <= t1) {
      const k = e01((t - t0) / (t1 - t0));
      return {lon: lerp(a.lon, b.lon, k), lat: lerp(a.lat, b.lat, k), range: Math.exp(lerp(Math.log(a.range), Math.log(b.range), k)), heading: lerp(a.heading, b.heading, k), tilt: lerp(a.tilt, b.tilt, k)};
    }
  }
  return keys[keys.length - 1][1];
};
// a point along the Godavari between two longitudes, with the downstream bearing
const along = (lonA: number, lonB: number) => {
  const pts = LINES.godavari.filter(([lo]) => lo >= lonA && lo <= lonB);
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot((pts[i][0] - pts[i - 1][0]) * 0.95, pts[i][1] - pts[i - 1][1]));
  const L = cum[cum.length - 1];
  const at = (u: number): [number, number] => {
    const d = Math.max(0, Math.min(1, u)) * L;
    let i = 1; while (i < cum.length - 1 && cum[i] < d) i++;
    const k = (d - cum[i - 1]) / (cum[i] - cum[i - 1] || 1);
    return [lerp(pts[i - 1][0], pts[i][0], k), lerp(pts[i - 1][1], pts[i][1], k)];
  };
  return (u: number) => {
    const [lon, lat] = at(u), [a0, b0] = at(u - 0.12), [a1, b1] = at(u + 0.12);
    return {lon, lat, heading: (Math.atan2((a1 - a0) * 0.95, b1 - b0) * 180) / Math.PI};
  };
};

// ---------- overlay pieces (reference look: dark boxes, bold type, yellow accents) ----------
const shadow = '0 4px 18px rgba(0,0,0,.55)';
const Box: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
  <div style={{background: 'rgba(10,12,14,.84)', borderRadius: 14, padding: '14px 26px', boxShadow: '0 10px 30px rgba(0,0,0,.35)', ...style}}>{children}</div>
);
const Pin: React.FC<{cam: THREE.PerspectiveCamera; proj: Proj; lon: number; lat: number; title: string; te?: string; sub?: string; o: number; side?: 1 | -1; stem?: number}> = ({cam, proj, lon, lat, title, te, sub, o, side = 1, stem = 150}) => {
  const s = toScreen(cam, proj.p3(lon, lat));
  if (!s.ok || o <= 0) return null;
  return (
    <div style={{position: 'absolute', left: s.x, top: s.y, opacity: o, transform: `scale(${0.85 + 0.15 * o})`, transformOrigin: '0 0'}}>
      <div style={{position: 'absolute', left: -13, top: -13, width: 26, height: 26, borderRadius: 13, background: ACC, border: '5px solid #fff', boxShadow: '0 0 0 10px rgba(255,210,63,.3)'}} />
      <div style={{position: 'absolute', left: -2, top: -stem * o, width: 4, height: stem * o, background: '#fff'}} />
      <Box style={{position: 'absolute', top: -stem * o - 10, left: Math.min(760, Math.max(320, s.x)) - s.x, transform: 'translate(-50%, -100%)', whiteSpace: 'nowrap', borderLeft: `8px solid ${ACC}`, padding: '12px 24px'}}>
        {te && <div style={{fontFamily: TE, fontWeight: 800, fontSize: 40, color: ACC, lineHeight: 1.15}}>{te}</div>}
        <div style={{fontFamily: brand.font, fontWeight: 900, fontSize: 44, color: '#fff', letterSpacing: 2, lineHeight: 1.1}}>{title}</div>
        {sub && <div style={{fontFamily: brand.font, fontWeight: 600, fontSize: 26, color: 'rgba(255,255,255,.85)', marginTop: 4}}>{sub}</div>}
      </Box>
    </div>
  );
};
const Tag: React.FC<{cam: THREE.PerspectiveCamera; proj: Proj; lon: number; lat: number; text: string; te?: string; o: number; color?: string; size?: number}> = ({cam, proj, lon, lat, text, te, o, color = '#fff', size = 40}) => {
  const s = toScreen(cam, proj.p3(lon, lat));
  if (!s.ok || o <= 0) return null;
  return (
    <div style={{position: 'absolute', left: s.x, top: s.y, transform: 'translate(-50%,-50%)', opacity: o, textAlign: 'center', whiteSpace: 'nowrap'}}>
      <div style={{fontFamily: brand.font, fontWeight: 900, fontSize: size, color, letterSpacing: 4, textShadow: '0 3px 14px rgba(0,0,0,.8), 0 0 3px rgba(0,0,0,.9)'}}>{text}</div>
      {te && <div style={{fontFamily: TE, fontWeight: 800, fontSize: size * 0.7, color, textShadow: '0 3px 14px rgba(0,0,0,.8)'}}>{te}</div>}
    </div>
  );
};
// top counter box: "1,465 km"
const Counter: React.FC<{value: number; unit: string; sub: string; o: number; y?: number}> = ({value, unit, sub, o, y = 210}) => (
  <div style={{position: 'absolute', top: y, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: o, transform: `translateY(${(1 - o) * -30}px)`}}>
    <Box style={{textAlign: 'center', padding: '16px 40px'}}>
      <div style={{fontFamily: brand.font, fontWeight: 900, fontSize: 120, color: '#fff', letterSpacing: 10, lineHeight: 1, fontVariantNumeric: 'tabular-nums'}}>
        {Math.round(value).toLocaleString('en-IN')}<span style={{fontSize: 48, color: ACC, letterSpacing: 2, marginLeft: 10}}>{unit}</span>
      </div>
      <div style={{fontFamily: brand.font, fontWeight: 800, fontSize: 28, color: ACC, letterSpacing: 4, marginTop: 8}}>{sub}</div>
    </Box>
  </div>
);
const TopTag: React.FC<{title: string; te?: string; sub?: string; o: number; y?: number}> = ({title, te, sub, o, y = 210}) => (
  <div style={{position: 'absolute', top: y, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: o, transform: `translateY(${(1 - o) * -30}px)`}}>
    <Box style={{textAlign: 'center', borderBottom: `6px solid ${ACC}`}}>
      {te && <div style={{fontFamily: TE, fontWeight: 800, fontSize: 52, color: ACC, lineHeight: 1.2}}>{te}</div>}
      <div style={{fontFamily: brand.font, fontWeight: 900, fontSize: 56, color: '#fff', letterSpacing: 4}}>{title}</div>
      {sub && <div style={{fontFamily: brand.font, fontWeight: 600, fontSize: 28, color: 'rgba(255,255,255,.85)'}}>{sub}</div>}
    </Box>
  </div>
);
// state shapes drawn over the terrain (projected each frame)
const STATE_STYLE: Record<string, {fill: string; fo: number; stroke: string; sw: number; dash?: string}> = {
  Telangana: {fill: '#FFD23F', fo: 0.28, stroke: '#FFD23F', sw: 6},
  'Andhra Pradesh': {fill: '#FF8A3D', fo: 0.22, stroke: '#FFFFFF', sw: 5},
  Maharashtra: {fill: '#FFFFFF', fo: 0.06, stroke: 'rgba(255,255,255,.85)', sw: 3, dash: '14 10'},
};
const StateMap: React.FC<{cam: THREE.PerspectiveCamera; proj: Proj; o: number; names?: string[]}> = ({cam, proj, o, names = ['Maharashtra', 'Andhra Pradesh', 'Telangana']}) => (
  <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: o}}>
    {names.map((n) => {
      const st = STATE_STYLE[n];
      return (STATES[n] ?? []).map((ring, k) => {
        const d = ring.map(([lo, la], i) => { const q = toScreen(cam, proj.p3(lo, la)); return `${i ? 'L' : 'M'}${q.x.toFixed(1)} ${q.y.toFixed(1)}`; }).join(' ') + 'Z';
        return (
          <g key={n + k}>
            <path d={d} fill={st.fill} fillOpacity={st.fo} stroke="rgba(0,0,0,.55)" strokeWidth={st.sw + 5} strokeLinejoin="round" strokeDasharray={st.dash} />
            <path d={d} fill="none" stroke={st.stroke} strokeWidth={st.sw} strokeLinejoin="round" strokeDasharray={st.dash} />
          </g>
        );
      });
    })}
  </svg>
);
const win = (t: number, a: number, b: number, fi = 0.4, fo = 0.4) => e01((t - a) / fi) * (1 - e01((t - (b - fo)) / fo));

// ---------- shots ----------
type Ctx = {t: number; lt: number};
type ShotDef = {from: number; to: number; flash?: boolean; render: (c: Ctx) => React.ReactNode};

const SRC = {lon: 73.528, lat: 19.935};
const flowKal = along(79.45, 80.45);
const flowBhadra = along(80.4, 81.3);

const HOLY: {id: string; region: string; lon: number; lat: number; te: string; en: string; sub: string; head: number; temple: string}[] = [
  {id: 'basara', region: 'basara', lon: 77.957, lat: 18.878, te: 'బాసర', en: 'BASARA', sub: 'Gnana Saraswati Temple · Nirmal', head: 20, temple: 'శ్రీ జ్ఞాన సరస్వతి అమ్మవారి ఆలయం'},
  {id: 'dharmapuri', region: 'dharma', lon: 79.095, lat: 18.948, te: 'ధర్మపురి', en: 'DHARMAPURI', sub: 'Lakshmi Narasimha Swamy Temple · Jagtial', head: -30, temple: 'శ్రీ లక్ష్మీ నరసింహ స్వామి ఆలయం'},
  {id: 'kaleshwaram', region: 'kal', lon: 79.906, lat: 18.812, te: 'కాళేశ్వరం', en: 'KALESHWARAM', sub: 'Kaleshwara Mukteswara Swamy Temple · Bhupalpally', head: 40, temple: 'శ్రీ కాళేశ్వర ముక్తీశ్వర స్వామి ఆలయం'},
  {id: 'bhadrachalam', region: 'bhadra', lon: 80.893, lat: 17.668, te: 'భద్రాచలం', en: 'BHADRACHALAM', sub: 'Sri Sita Ramachandra Swamy Temple · Kothagudem', head: -20, temple: 'శ్రీ సీతారామచంద్ర స్వామి ఆలయం'},
];

// ---------- the glowing drop ----------
type DP = {x: number; y: number; s?: number; o?: number};
const Drop: React.FC<DP & {t: number}> = ({x, y, s = 1, o = 1, t}) => {
  if (o <= 0) return null;
  const tw = 0.85 + 0.15 * Math.sin(t * 6);
  return (
    <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none', opacity: o}}>
      <defs>
        <radialGradient id="dg" cx="50%" cy="50%" r="50%"><stop offset="0" stopColor="#FFFFFF" stopOpacity={0.95} /><stop offset="0.3" stopColor="#9FE6FF" stopOpacity={0.6} /><stop offset="1" stopColor="#3FB8FF" stopOpacity={0} /></radialGradient>
        <linearGradient id="db" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#E8FBFF" /><stop offset="1" stopColor="#2E9BFF" /></linearGradient>
      </defs>
      <g transform={`translate(${x} ${y}) scale(${s})`}>
        <circle r={90 * tw} fill="url(#dg)" />
        {[0, 1, 2, 3, 4].map((k) => {
          const a = t * 2 + k * 1.3, r = 40 + 18 * Math.sin(t * 3 + k);
          return <circle key={k} cx={Math.cos(a) * r} cy={Math.sin(a) * r * 0.7} r={3 + (k % 2) * 2} fill="#FFFFFF" opacity={0.5 + 0.5 * Math.sin(t * 5 + k)} />;
        })}
        <path d="M0 -38 C10 -22 24 -6 24 10 C24 24 13 34 0 34 C-13 34 -24 24 -24 10 C-24 -6 -10 -22 0 -38 Z" fill="url(#db)" stroke="#FFFFFF" strokeWidth={3} />
        <ellipse cx={-8} cy={6} rx={5} ry={9} fill="#FFFFFF" opacity={0.85} transform="rotate(20 -8 6)" />
      </g>
    </svg>
  );
};
const onScreen = (cam: THREE.PerspectiveCamera, proj: Proj, lon: number, lat: number) => toScreen(cam, proj.p3(lon, lat));
// a point a fraction u along the whole Godavari (by length)
const GOD = LINES.godavari, GCUM = [0];
for (let i = 1; i < GOD.length; i++) GCUM.push(GCUM[i - 1] + Math.hypot((GOD[i][0] - GOD[i - 1][0]) * 0.95, GOD[i][1] - GOD[i - 1][1]));
const godAt = (u: number): [number, number] => {
  const d = Math.max(0, Math.min(1, u)) * GCUM[GCUM.length - 1];
  let i = 1; while (i < GCUM.length - 1 && GCUM[i] < d) i++;
  const k = (d - GCUM[i - 1]) / (GCUM[i] - GCUM[i - 1] || 1);
  return [lerp(GOD[i - 1][0], GOD[i][0], k), lerp(GOD[i - 1][1], GOD[i][1], k)];
};
const mainAt = (u: number): [number, number] => {
  const f = Math.max(0, Math.min(1, u)) * (MAIN.length - 1), i = Math.min(MAIN.length - 2, Math.floor(f)), k = f - i;
  return [lerp(MAIN[i][0], MAIN[i + 1][0], k), lerp(MAIN[i][1], MAIN[i + 1][1], k)];
};
const Ask: React.FC<{te: string; en: string; o: number; y?: number}> = ({te, en, o, y = 330}) => (
  <div style={{position: 'absolute', top: y, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: o, transform: `scale(${0.9 + 0.1 * o})`}}>
    <Box style={{textAlign: 'center', borderBottom: `6px solid ${ACC}`, padding: '18px 34px'}}>
      <div style={{fontFamily: TE, fontWeight: 800, fontSize: 54, color: '#fff', lineHeight: 1.3}}>{te}</div>
      <div style={{fontFamily: brand.font, fontWeight: 900, fontSize: 34, color: ACC, letterSpacing: 3, marginTop: 4}}>{en}</div>
    </Box>
  </div>
);


// ---------- districts insert: the Godavari through Telangana, district by district ----------
const GOD_U = (lon: number) => { // fraction along the river of its point nearest this longitude, inside Telangana
  let best = 0, bd = 1e9;
  for (let i = 0; i < GOD.length; i++) { const [lo, la] = GOD[i]; if (la < 17.2 || la > 19.4) continue; const dd = Math.abs(lo - lon); if (dd < bd) { bd = dd; best = i; } }
  return GCUM[best] / GCUM[GCUM.length - 1];
};
// it: seconds into the insert recording when the name is said (shot starts at it = 1.6)
const DISTS: {te: string; en: string; lon: number; at: number; side: 1 | -1; extra?: string}[] = [
  {te: 'నిజామాబాద్', en: 'NIZAMABAD', lon: 77.93, at: 3.68, side: 1, extra: 'కందకుర్తి · Kandakurthi'},
  {te: 'నిర్మల్', en: 'NIRMAL', lon: 78.45, at: 7.1, side: -1},
  {te: 'జగిత్యాల', en: 'JAGTIAL', lon: 78.95, at: 8.62, side: 1},
  {te: 'మంచిర్యాల', en: 'MANCHERIAL', lon: 79.42, at: 9.42, side: -1},
  {te: 'పెద్దపల్లి', en: 'PEDDAPALLI', lon: 79.62, at: 10.2, side: 1},
  {te: 'జయశంకర్ భూపాలపల్లి', en: 'JAYASHANKAR BHUPALPALLY', lon: 79.95, at: 11.26, side: -1},
  {te: 'ములుగు', en: 'MULUGU', lon: 80.4, at: 12.78, side: 1},
  {te: 'భద్రాద్రి కొత్తగూడెం', en: 'BHADRADRI KOTHAGUDEM', lon: 80.9, at: 13.52, side: -1},
];
const DIST_U = DISTS.map((d) => GOD_U(d.lon));
const Districts: React.FC<Ctx> = ({t, lt}) => {
  const it = lt + 1.6;
  // drop position along the river: keyed to the moment each district is named
  const keys: [number, number][] = [[2.6, DIST_U[0] - 0.015], ...DISTS.map((d, i): [number, number] => [d.at + 0.1, DIST_U[i]]), [15.6, GOD_U(81.25)]];
  let u = keys[0][1];
  for (let i = 1; i < keys.length; i++) if (it >= keys[i - 1][0]) u = lerp(keys[i - 1][1], keys[i][1], e01((it - keys[i - 1][0]) / (keys[i][0] - keys[i - 1][0])));
  const [dl, dt] = godAt(u);
  const life = e01((it - 15.84) / 0.6);
  const cx = lerp(78.7, 80.1, e01((it - 4) / 9)), cy = lerp(18.75, 18.2, e01((it - 9) / 5));
  return (
    <Shot region="tgw" haze="#DCE3E2" orbit={{lon: cx, lat: cy, range: 820 + 120 * life, heading: 0, tilt: 26}}
      lines={[{name: 'godavari', p: u, color: RIVER, r: 2.6, glow: 0.5}]}
      overlay={(cam, proj) => {
        const d = onScreen(cam, proj, dl, dt);
        return (
          <>
            <StateMap cam={cam} proj={proj} o={1} names={['Telangana']} />
            <TopTag te="గోదావరి ప్రవహించే జిల్లాలు" title="DISTRICTS ON THE GODAVARI" o={e01((lt - 0.2) / 0.5) * (1 - life)} />
            <Ask te="తెలంగాణకు జీవనాధారం" en="THE LIFELINE OF TELANGANA" o={life} y={250} />
            {DISTS.map((ds, i) => {
              const [lo, la] = godAt(DIST_U[i]), q = onScreen(cam, proj, lo, la);
              const on = e01((it - ds.at + 0.15) / 0.3), act = Math.max(0, 1 - Math.max(0, it - ds.at - 1.2) / 0.5);
              if (on <= 0 || !q.ok) return null;
              const stem = 120 + (i % 2) * 70, up = ds.side;
              const pulse = (it - ds.at) % 1.2 / 1.2;
              return (
                <div key={ds.en} style={{position: 'absolute', left: q.x, top: q.y, opacity: on}}>
                  <div style={{position: 'absolute', left: -60 * pulse, top: -60 * pulse, width: 120 * pulse, height: 120 * pulse, borderRadius: '50%', border: `4px solid rgba(255,210,63,${act * (1 - pulse)})`}} />
                  <div style={{position: 'absolute', left: -12, top: -12, width: 24, height: 24, borderRadius: 12, background: act > 0.5 ? ACC : '#fff', border: '4px solid #1a1a1a'}} />
                  <div style={{opacity: act, transform: `scale(${0.85 + 0.25 * act})`, transformOrigin: '0 0'}}>
                    <div style={{position: 'absolute', left: -2, top: up < 0 ? -stem : 0, width: 4, height: stem, background: '#fff'}} />
                    <Box style={{position: 'absolute', top: up < 0 ? -stem : stem, left: Math.min(800, Math.max(260, q.x)) - q.x, transform: `translate(-50%, ${up < 0 ? '-100%' : '0'})`, whiteSpace: 'nowrap', borderLeft: `8px solid ${ACC}`, padding: '10px 20px'}}>
                      <div style={{fontFamily: TE, fontWeight: 800, fontSize: 40, color: ACC, lineHeight: 1.15}}>{ds.te} <span style={{fontSize: 28, color: '#fff'}}>జిల్లా</span></div>
                      <div style={{fontFamily: brand.font, fontWeight: 800, fontSize: 22, color: 'rgba(255,255,255,.85)', letterSpacing: 2}}>{ds.en}{ds.extra ? ` · ${ds.extra}` : ''}</div>
                    </Box>
                  </div>
                  <div style={{position: 'absolute', opacity: 1 - act, left: 0, top: up < 0 ? -22 : 22, transform: `translate(-50%, ${up < 0 ? '-100%' : '0'})`, whiteSpace: 'nowrap', fontFamily: TE, fontWeight: 800, fontSize: 26, color: '#fff', textShadow: '0 2px 6px #000, 0 0 3px #000'}}>{ds.te}</div>
                </div>
              );
            })}
            <Drop t={t} x={d.x} y={d.y} s={0.75} />
          </>
        );
      }} />
  );
};

// ---------- timeline (seconds) — synced to the user's narration (public/godavari/narration.m4a = raw voice from 2.5 s) ----------
// the districts insert (second recording) sits between "…రెండవ పొడవైన నది" and "తెలంగాణలోకి అడుగుపెట్టగానే…"
const INS = 17.7;
const T = {spring: 0, source: 6, farm: 12.6, name: 19.4, basin: 29.8, ins: 42.2, holy: 46.9 + INS, step: 2.65, friends: 57.5 + INS, valley: 66.6 + INS, pran: 70.9 + INS, dry: 74.3 + INS, paddy: 81.2 + INS, sea: 88.2 + INS, grand: 90.5 + INS, end: 95.8 + INS, out: 101 + INS};

// the painted spring: the drop "opens its eyes" on the Western Ghats at dawn
const springDrop = (ol: number) => {
  const zs = e01((ol - 0.5) / 3.1), fz = 1 + 2.6 * zs;
  return {x: 540, y: interpolate(zs, [0, 1], [1052, 960]) - 30 * fz * 0.4, s: 0.5 + 0.25 * fz};
};

const SHOTS: ShotDef[] = [
  // "తెల్లవారుజామున పడమటి కనుమల కొండల మీద ఒక చిన్న నీటి బిందువు కళ్లు తెరిచింది."
  {from: T.spring, to: T.source, render: ({t, lt}) => {
    const ol = 0.42 * lt, d = springDrop(ol), wake = e01((lt - 0.6) / 1.4);
    return (
      <AbsoluteFill>
        <Origin t={t} lt={ol} title={false} />
        <TopTag te="పడమటి కనుమలు" title="WESTERN GHATS" o={win(lt, 1.0, 5.8, 0.5, 0.4)} />
        <Drop t={t} x={d.x} y={d.y - 40 * wake} s={d.s * (0.4 + 0.6 * wake)} o={wake} />
      </AbsoluteFill>
    );
  }},
  // "ఆ కొండ పేరు బ్రహ్మగిరి. మహారాష్ట్రలోని త్ర్యంబకేశ్వర్ దగ్గర. ఇక్కడే మొదలవుతుంది ఒక మహా నది ప్రయాణం."
  {from: T.source, to: T.farm, flash: true, render: ({t, lt: L}) => {
    const lt = L < 4.4 ? (L * 3.2) / 4.4 : 3.2 + (L - 4.4);
    const dive = e01((lt - 2.9) / 0.7);
    const flash = Math.sin(Math.PI * e01((lt - 2.8) / 0.9));
    const ol = 2.75 + (lt - 3.2);
    const zs = e01((ol - 0.5) / 3.1), a = e01((ol - 3.1) / 1.4), b = e01((ol - 3.5) / 1.6);
    const fz = 1 + 2.6 * zs, sy = interpolate(zs, [0, 1], [1052, 960]) - 30 * fz * 0.4;
    const frontY = 960 + (sy - 960) * (1 + 0.5 * a) - 700 * a;
    const flowX = 540 + 18 * Math.sin(t * 1.3), flowY = 1560 + 30 * Math.sin(t * 0.9) + 240 * (1 - b);
    return (
      <>
        {dive < 1 && (
          <Shot region="source" haze="#F1D9B8" orbit={orbitAt([[0, {...SRC, range: 22, heading: 70, tilt: 40}], [2.6, {...SRC, range: 10, heading: 100, tilt: 58}], [3.6, {...SRC, range: 2.2, heading: 115, tilt: 62}]], lt)}
            overlay={(cam, proj) => {
              const d = onScreen(cam, proj, SRC.lon, SRC.lat);
              return (
                <>
                  <Pin cam={cam} proj={proj} {...SRC} te="బ్రహ్మగిరి" title="BRAHMAGIRI" sub="Trimbakeshwar · Nashik, Maharashtra" o={win(lt, 0.2, 3.1, 0.45, 0.3)} stem={200} />
                  <TopTag te="మహారాష్ట్ర" title="MAHARASHTRA" o={win(lt, 0.9, 3.2, 0.5, 0.4)} />
                  <Drop t={t} x={d.x} y={d.y - 10} s={0.55 + 0.4 * e01((lt - 1.6) / 1.6)} />
                </>
              );
            }} />
        )}
        {dive > 0 && (
          <AbsoluteFill style={{opacity: dive}}>
            <Origin t={t} lt={ol} title={false} />
            <Ask te="ఒక మహా నది ప్రయాణం" en="A GREAT RIVER'S JOURNEY" o={e01((lt - 3.7) / 0.5)} y={250} />
            <Drop t={t} x={lerp(540, flowX, b)} y={lerp(frontY, flowY, b)} s={lerp(0.5 + 0.25 * fz, 1, b)} o={dive} />
          </AbsoluteFill>
        )}
        <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 52%, rgba(255,250,230,1) 0%, rgba(255,240,200,.85) 35%, rgba(255,240,200,0) 75%)', opacity: 0.9 * flash}} />
      </>
    );
  }},
  // "ఆ బిందువు ఒంటరిగా లేదు, వేల బిందువులు కలిసి, వాగుగా మారి, వాగు నదిగా మారింది."
  {from: T.farm, to: T.name, render: ({t, lt}) => {
    const flt = 1.0 + 0.6 * lt, [x, y] = farmlandPoint(flt, 0.5 + 0.035 * lt);
    return (
      <AbsoluteFill>
        <Farmland t={t} lt={flt} />
        {Array.from({length: 9}).map((_, k) => {
          const j = e01((lt - 0.4 - k * 0.12) / 1.4), a = k * 0.7;
          return j < 1 ? <Drop key={k} t={t + k} x={x + Math.cos(a) * 320 * (1 - j)} y={y + Math.sin(a) * 320 * (1 - j)} s={0.35} o={e01((lt - k * 0.12) / 0.3) * (1 - j)} /> : null;
        })}
        <Drop t={t} x={x} y={y} s={1} />
      </AbsoluteFill>
    );
  }},
  // "ఆ నది పేరే మన గోదావరి, దక్షిణ భారతదేశపు గంగ, మన దక్షిణ గంగ." + "ఆ బిందువుకు ఒకటే ప్రశ్న: నేను ఎంత దూరం వెళ్లాలి? మరి సమాధానం?"
  {from: T.name, to: T.basin, flash: true, render: ({t, lt}) => {
    const p = flowKal(0.15 + 0.6 * (lt / 10.4));
    return (
      <Shot region="kal" haze="#E7DCC4" orbit={{lon: p.lon, lat: p.lat, range: 22 - lt * 1.4, heading: p.heading, tilt: 64}}
        overlay={(cam, proj) => {
          const d = onScreen(cam, proj, p.lon, p.lat);
          return (
            <>
              <TopTag te="గోదావరి" title="DAKSHINA GANGA" sub="దక్షిణ గంగ · Ganga of the South" o={win(lt, 0.3, 5.0, 0.5, 0.4)} />
              <Ask te="నేను ఎంత దూరం వెళ్లాలి?" en="HOW FAR MUST I GO?" o={win(lt, 5.4, 10.6, 0.5, 0.3)} />
              <Drop t={t} x={d.x} y={d.y} s={0.9} />
            </>
          );
        }} />
    );
  }},
  // "1,465 కిలోమీటర్లు… మహారాష్ట్ర, తెలంగాణ, ఆంధ్రప్రదేశ్ దాటి బంగాళాఖాతంలో కలుస్తుంది. గంగ తర్వాత… రెండవ పొడవైన నది…"
  // "తెలంగాణలోకి అడుగుపెట్టగానే బిందువుకు గంటల శబ్దం వినిపించింది."
  ...((r: (c: Ctx) => React.ReactNode): ShotDef[] => [
    {from: T.basin, to: T.ins, render: r},
    {from: T.ins + INS, to: T.holy, flash: true, render: ({t, lt}) => r({t, lt: lt + (T.ins - T.basin)})},
    {from: T.ins, to: T.ins + INS, flash: true, render: (c) => <Districts {...c} />},
  ])(({t, lt}) => {
    const p = e01((lt - 0.3) / 7.4);
    const [dl, dt] = lt < 12.6 ? godAt(p) : godAt(lerp(0.43, 0.62, e01((lt - 12.6) / 4)));
    return (
      <Shot region="basin" haze="#D9E1E6" orbit={orbitAt([[0, {lon: 78.75, lat: 16.9, range: 2550, heading: 0, tilt: 12}], [11, {lon: 78.9, lat: 17.4, range: 2150, heading: 0, tilt: 16}], [14.5, {lon: 79.3, lat: 18.0, range: 1250, heading: 0, tilt: 20}]], lt)}
        lines={[{name: 'godavari', p, color: RIVER, r: 4.5, glow: 0.35}]}
        overlay={(cam, proj) => {
          const d = onScreen(cam, proj, dl, dt);
          return (
            <>
              <StateMap cam={cam} proj={proj} o={e01((lt - 0.2) / 0.6)} />
              <Counter value={1465 * e01(lt / 2.6)} unit="km" sub="1,465 కి.మీ · ABOUT 1,465 KM" o={win(lt, 0.0, 7.8, 0.4, 0.4)} />
              <Tag cam={cam} proj={proj} lon={75.9} lat={18.4} text="MAHARASHTRA" te="మహారాష్ట్ర" o={e01((lt - 3.1) / 0.5)} size={30} />
              <Tag cam={cam} proj={proj} lon={79.1} lat={17.7} text="TELANGANA" te="తెలంగాణ" o={e01((lt - 4.0) / 0.5)} size={34} color={ACC} />
              <Tag cam={cam} proj={proj} lon={79.4} lat={14.9} text="ANDHRA PRADESH" te="ఆంధ్రప్రదేశ్" o={e01((lt - 4.9) / 0.5) * (1 - e01((lt - 12) / 0.6))} size={30} />
              <Tag cam={cam} proj={proj} lon={83.2} lat={14.6} text="BAY OF BENGAL" te="బంగాళాఖాతం" o={e01((lt - 6.2) / 0.5) * (1 - e01((lt - 12) / 0.6))} size={26} color="#CFF4FF" />
              <Ask te="భారతదేశంలో 2వ పొడవైన నది" en="INDIA'S 2ND LONGEST RIVER · AFTER THE GANGA" o={win(lt, 7.9, 12.6, 0.5, 0.4)} />
              {HOLY.map((h, k) => {
                const o = e01((lt - 13.2 - k * 0.45) / 0.35), q = onScreen(cam, proj, h.lon, h.lat);
                return o > 0 ? (
                  <div key={h.id} style={{position: 'absolute', left: q.x, top: q.y, opacity: o, transform: `translate(-50%,-50%) scale(${0.6 + 0.4 * o})`}}>
                    <div style={{width: 26, height: 26, borderRadius: 13, background: ACC, border: '4px solid #fff', boxShadow: '0 0 0 8px rgba(255,210,63,.3)'}} />
                  </div>
                ) : null;
              })}
              <Ask te="🔔 గంటల శబ్దం… పవిత్ర క్షేత్రాలు" en="TEMPLE BELLS · HOLY PLACES" o={e01((lt - 13.0) / 0.5)} y={250} />
              <Drop t={t} x={d.x} y={d.y} s={0.6} o={e01((lt - 0.2) / 0.4)} />
            </>
          );
        }} />
    );
  }),
  // "బాసరలో జ్ఞాన సరస్వతి… ధర్మపురిలో లక్ష్మీనరసింహ స్వామి… కాళేశ్వరం నుంచి భద్రాచలం వరకు…"
  ...HOLY.flatMap((h, i): ShotDef[] => [
    {from: T.holy + i * T.step, to: T.holy + T.step / 2 + i * T.step, flash: i > 0, render: ({t, lt}) => (
      <Shot region={h.region} haze="#EADFC9" orbit={orbitAt([[0, {lon: h.lon, lat: h.lat, range: 15, heading: h.head, tilt: 52}], [1.6, {lon: h.lon, lat: h.lat, range: 9, heading: h.head + 18, tilt: 60}]], lt)}
        overlay={(cam, proj) => {
          const d = onScreen(cam, proj, h.lon, h.lat);
          return (
            <>
              <Pin cam={cam} proj={proj} lon={h.lon} lat={h.lat} te={h.te} title={h.en} sub={`🛕 ${h.sub}`} o={e01((lt + 0.1) / 0.3)} side={i % 2 ? -1 : 1} stem={190} />
              <Drop t={t} x={d.x + 70} y={d.y + 60} s={0.7} />
            </>
          );
        }} />
    )},
    {from: T.holy + T.step / 2 + i * T.step, to: T.holy + T.step + i * T.step + (i === 3 ? 0.6 : 0), flash: true, render: ({t, lt}) => (
      <AbsoluteFill>
        <Holy t={t} lt={1 + lt} spot={SPOTS[i]} />
        <div style={{position: 'absolute', top: 310, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
          <Box style={{textAlign: 'center', borderBottom: `6px solid ${ACC}`}}>
            <div style={{fontFamily: TE, fontWeight: 800, fontSize: 52, color: ACC, lineHeight: 1.2}}>{h.te}</div>
            <div style={{fontFamily: brand.font, fontWeight: 900, fontSize: 50, color: '#fff', letterSpacing: 4}}>{h.en}</div>
          </Box>
        </div>
        {/* the temple's name, under the temple */}
        <div style={{position: 'absolute', top: 1290, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: e01(lt / 0.3)}}>
          <Box style={{textAlign: 'center', border: `3px solid ${ACC}`, padding: '12px 26px'}}>
            <div style={{fontFamily: TE, fontWeight: 800, fontSize: 44, color: '#fff', lineHeight: 1.25}}>🛕 {h.temple}</div>
            <div style={{fontFamily: brand.font, fontWeight: 700, fontSize: 26, color: ACC, marginTop: 4}}>{h.sub}</div>
          </Box>
        </div>
        <Drop t={t} x={380 + 120 * lt} y={1560 + 14 * Math.sin(t * 2)} s={0.9} />
      </AbsoluteFill>
    )},
  ]),
  // "మరి ఇంతటి విశాలమైన నదికి నీరు ఎక్కడి నుంచి వస్తుంది?"  "ప్రాణహిత, మంజీరా, మానేరు వంటి ఉపనదులు గోదావరిలో కలుస్తూ…"
  {from: T.friends, to: T.valley, flash: true, render: ({t, lt}) => {
    const k0 = 5.4; // tributaries start after the question
    return (
      <Shot region="basin" haze="#DCE3E2" orbit={orbitAt([[0, {lon: 80.6, lat: 16.3, range: 1850, heading: 0, tilt: 6}], [9, {lon: 80.3, lat: 17.0, range: 1500, heading: 0, tilt: 10}]], lt)}
        lines={[
          {name: 'godavari', p: 1, color: RIVER, r: 3.2, glow: 0.3},
          {name: 'manjira', p: e01((lt - k0 + 0.3) / 1.0), color: TRIB, r: 2.6, glow: 0.3},
          {name: 'maneru', p: e01((lt - k0 - 0.8) / 1.0), color: TRIB, r: 2.6, glow: 0.3},
          {name: 'pranahita', p: e01((lt - k0 - 1.8) / 1.0), color: TRIB, r: 2.6, glow: 0.3},
        ]}
        overlay={(cam, proj) => {
          const d = onScreen(cam, proj, 79.906, 18.812);
          return (
            <>
              <StateMap cam={cam} proj={proj} o={1} names={['Andhra Pradesh', 'Telangana']} />
              <Ask te="దారిలో కొత్త స్నేహితులు" en="NEW FRIENDS ON THE WAY" o={win(lt, 0.4, k0 + 0.2, 0.5, 0.4)} />
              <TopTag te="ఉపనదులు" title="TRIBUTARIES" o={e01((lt - k0) / 0.5)} />
              <Tag cam={cam} proj={proj} lon={80.2} lat={14.6} text="ANDHRA PRADESH" o={1} size={26} />
              <Tag cam={cam} proj={proj} lon={77.55} lat={17.85} text="MANJIRA" te="మంజీరా" o={e01((lt - k0 - 0.2) / 0.4)} color={ACC} size={38} />
              <Tag cam={cam} proj={proj} lon={79.0} lat={18.05} text="MANERU" te="మానేరు" o={e01((lt - k0 - 1.2) / 0.4)} color={ACC} size={38} />
              <Tag cam={cam} proj={proj} lon={80.1} lat={19.3} text="PRANAHITA" te="ప్రాణహిత" o={e01((lt - k0 - 2.2) / 0.4)} color={ACC} size={38} />
              <Tag cam={cam} proj={proj} lon={82.6} lat={17.55} text="GODAVARI" o={1} color={RIVER} size={30} />
              <Drop t={t} x={d.x} y={d.y} s={0.6} />
            </>
          );
        }} />
    );
  }},
  // "…దాని నదీ వ్యవస్థను మరింత విస్తరింపజేస్తాయి."
  {from: T.valley, to: T.pran, flash: true, render: ({t, lt}) => {
    const z = confluenceZoom(lt), [x, y] = mainAt(0.12 + 0.5 * (lt / 4.3));
    return (
      <AbsoluteFill>
        <Confluence t={t} lt={lt} />
        <TopTag te="మరింత బలంగా" title="STRONGER TOGETHER" o={1 - e01((lt - 3.9) / 0.4)} />
        <Drop t={t} x={540 + (x - 540) * z} y={960 + (y - 960) * z} s={0.9 - 0.3 * (lt / 4.3)} />
      </AbsoluteFill>
    );
  }},
  // "వీటిలో ప్రాణహిత గోదావరికి అతిపెద్ద ఉపనది."
  {from: T.pran, to: T.dry, flash: true, render: ({t, lt}) => (
    <Shot region="basin" haze="#DCE3E2" orbit={orbitAt([[0, {lon: 79.9, lat: 18.7, range: 900, heading: 0, tilt: 14}], [3.4, {lon: 79.95, lat: 18.95, range: 650, heading: 0, tilt: 20}]], lt)}
      lines={[
        {name: 'godavari', p: 1, color: RIVER, r: 3.2, glow: 0.3},
        {name: 'pranahita', p: 1, color: ACC, r: 4.6, glow: 0.6 + 0.3 * Math.sin(t * 5)},
      ]}
      overlay={(cam, proj) => {
        const d = onScreen(cam, proj, 79.906, 18.812);
        return (
          <>
            <StateMap cam={cam} proj={proj} o={1} names={['Telangana']} />
            <TopTag te="ప్రాణహిత" title="PRANAHITA" sub="గోదావరికి అతిపెద్ద ఉపనది · Largest tributary" o={e01((lt - 0.3) / 0.5)} />
            <Tag cam={cam} proj={proj} lon={79.906} lat={18.6} text="KALESHWARAM" te="కాళేశ్వరం" o={e01((lt - 1.0) / 0.5)} size={28} />
            <Drop t={t} x={d.x} y={d.y} s={0.7} />
          </>
        );
      }} />
  )},
  // "ఒక రైతు పొలం దగ్గర బిందువు ఆగింది. ఎండిన నేల దాని కోసమే ఎదురుచూస్తోంది."
  {from: T.dry, to: T.paddy, flash: true, render: ({t, lt}) => {
    const [x, y] = dryPoint(lt);
    return (
      <AbsoluteFill>
        <DryField t={t} lt={lt} />
        <Drop t={t} x={x} y={y - 10} s={0.9} o={1 - e01((lt - 4.2) / 0.8)} />
      </AbsoluteFill>
    );
  }},
  // "పొలాలకు సాగునీరు… ప్రజలకు తాగునీరు… ఎన్నో కుటుంబాలకు జీవనోపాధి!"
  {from: T.paddy, to: T.grand, flash: true, render: ({t, lt}) => {
    const plt = 2.6 + lt * 0.72;
    return (
      <AbsoluteFill>
        <Paddy t={t} lt={plt} />
        <Drop t={t} x={200 + 170 * lt + paddyPan(plt)} y={1110 + 8 * Math.sin(t * 3)} s={0.8} />
      </AbsoluteFill>
    );
  }},
  // "చివరికి బిందువు సముద్రాన్ని చేరింది."
  {from: T.sea, to: T.grand, flash: true, render: ({t, lt}) => (
    <Shot region="basin" haze="#DCE6EA" orbit={orbitAt([[0, {lon: 81.6, lat: 16.9, range: 700, heading: 20, tilt: 30}], [2.3, {lon: 82.1, lat: 16.6, range: 520, heading: 35, tilt: 38}]], lt)}
      lines={[{name: 'godavari', p: 1, color: RIVER, r: 3.6, glow: 0.4}]}
      overlay={(cam, proj) => {
        const [dl, dt] = godAt(0.9 + 0.1 * e01(lt / 1.8)), d = onScreen(cam, proj, dl, dt);
        return (
          <>
            <TopTag te="సముద్రం" title="BAY OF BENGAL" sub="బంగాళాఖాతం" o={e01((lt - 0.2) / 0.5)} />
            <Drop t={t} x={d.x} y={d.y} s={0.8} />
          </>
        );
      }} />
  )},
  // "పర్వతాల్లో మొదలై… ఎన్నో ప్రాంతాలను కలుపుతూ… లక్షలాది జీవితాలకు ఆధారంగా నిలిచిన ఈ నది…"
  {from: T.grand, to: T.end, render: ({t, lt}) => {
    const glt = lt * 1.4, [x, y] = grandPoint(glt, 0.74 + 0.02 * lt);
    return (
      <AbsoluteFill>
        <Grand t={t} lt={glt} temple={false} />
        <div style={{position: 'absolute', top: 260, left: 0, right: 0, textAlign: 'center', fontFamily: TE, fontWeight: 800, fontSize: 62, color: '#fff', textShadow: '0 6px 30px rgba(0,0,0,.6)', lineHeight: 1.35}}>
          {['వెనక్కి తిరిగి చూస్తే…', 'ఎన్నో ప్రాంతాలు…', 'లక్షలాది జీవితాలు'].map((x2, k) => <div key={x2} style={{opacity: e01((lt - 0.2 - k * 1.5) / 0.5), color: k === 2 ? ACC : '#fff'}}>{x2}</div>)}
        </div>
        <Drop t={t} x={x} y={y} s={1} />
      </AbsoluteFill>
    );
  }},
  // "గోదావరి కేవలం ఒక నది కాదు… మన తెలంగాణ జీవనాడి!"
  {from: T.end, to: T.out + 0.5, flash: true, render: ({t, lt}) => (
    <Shot region="basin" haze="#E6D3BE" orbit={orbitAt([[0, {lon: 80.6, lat: 17.4, range: 750, heading: -15, tilt: 30}], [4.5, {lon: 80.2, lat: 16.0, range: 2100, heading: 0, tilt: 8}]], lt)}
      lines={[{name: 'godavari', p: 1, color: RIVER, r: 3.6, glow: 0.4}]}
      overlay={(cam, proj) => {
        const [dl, dt] = godAt(0.74 + 0.26 * e01(lt / 2.6)), d = onScreen(cam, proj, dl, dt);
        const burst = e01((lt - 1.4) / 0.6);
        return (
          <AbsoluteFill style={{background: `linear-gradient(rgba(0,0,0,${0.45 * e01((lt - 0.8) / 1)}), rgba(0,0,0,0) 50%)`}}>
            <StateMap cam={cam} proj={proj} o={e01((lt - 0.2) / 0.8)} names={['Andhra Pradesh', 'Telangana']} />
            <div style={{position: 'absolute', top: 230, left: 0, right: 0, textAlign: 'center'}}>
              <div style={{fontFamily: TE, fontWeight: 800, fontSize: 70, color: '#fff', lineHeight: 1.3, textShadow: '0 6px 30px rgba(0,0,0,.6)', opacity: e01((lt - 0.3) / 0.5)}}>ఇదే మన తెలంగాణ జీవనాడి…</div>
              <div style={{fontFamily: TE, fontWeight: 800, fontSize: 88, color: ACC, lineHeight: 1.3, textShadow: '0 8px 40px rgba(0,0,0,.6)', opacity: e01((lt - 1.4) / 0.5), transform: `scale(${1.15 - 0.15 * e01((lt - 1.4) / 0.5)})`}}>మన గోదావరి!</div>
            </div>
            {burst > 0 && burst < 1 && <div style={{position: 'absolute', left: d.x, top: d.y, width: 0, height: 0}}><div style={{position: 'absolute', left: -300 * burst, top: -300 * burst, width: 600 * burst, height: 600 * burst, borderRadius: '50%', border: `${8 * (1 - burst)}px solid rgba(160,230,255,${1 - burst})`}} /></div>}
            <Drop t={t} x={d.x} y={d.y} s={0.7 + 0.5 * burst} o={1 - 0.6 * e01((lt - 4) / 1)} />
            <div style={{position: 'absolute', bottom: 470, left: 0, right: 0, textAlign: 'center', opacity: e01((lt - 3.8) / 0.6)}}>
              <div style={{display: 'inline-block', background: '#fff', color: '#111', borderRadius: 40, padding: '10px 34px', fontFamily: brand.font, fontWeight: 900, fontSize: 40}}>Indian State Stories</div>
              <div style={{marginTop: 16, fontFamily: brand.font, fontWeight: 800, fontSize: 40, color: '#fff', textShadow: shadow}}>Follow @indian.state.stories</div>
            </div>
            <div style={{position: 'absolute', bottom: 150, left: 0, right: 0, textAlign: 'center', fontFamily: brand.font, fontWeight: 600, fontSize: 20, color: 'rgba(255,255,255,.8)', textShadow: shadow, opacity: e01((lt - 1) / 0.6)}}>
              Imagery: Sentinel-2 cloudless by EOX (contains modified Copernicus Sentinel data 2020) · Elevation: AWS Terrain Tiles
            </div>
          </AbsoluteFill>
        );
      }} />
  )},
];

const XF = 0.35; // cross-fade
export const GodavariEarth: React.FC = () => {
  useTeluguFont();
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      <Audio src={staticFile('godavari/narration.m4a')} />
      {SHOTS.map((s, i) => {
        if (t < s.from - XF || t >= s.to) return null;
        const o = i === 0 ? 1 : interpolate(t, [s.from - XF, s.from], [0, 1], clamp);
        return <AbsoluteFill key={i} style={{opacity: o}}>{s.render({t, lt: t - s.from})}</AbsoluteFill>;
      })}
      {SHOTS.filter((s) => s.flash).map((s, i) => {
        const k = Math.sin(Math.PI * e01((t - (s.from - 0.45)) / 0.9));
        return k > 0 ? <AbsoluteFill key={`f${i}`} style={{background: 'radial-gradient(circle at 50% 50%, rgba(255,250,230,1) 0%, rgba(255,240,200,.8) 40%, rgba(255,240,200,0) 80%)', opacity: 0.8 * k}} /> : null;
      })}
      {t >= T.holy - XF && t < T.friends && (
        <div style={{position: 'absolute', top: 200, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: win(t, T.holy - 0.3, T.friends + 0.1, 0.4, 0.4)}}>
          <Box style={{display: 'flex', gap: 18, alignItems: 'center', padding: '12px 26px'}}>
            {HOLY.map((x, k) => <div key={x.id} style={{width: 22, height: 22, borderRadius: 11, background: k <= Math.floor((t - T.holy) / T.step) ? ACC : 'rgba(255,255,255,.3)'}} />)}
            <div style={{fontFamily: brand.font, fontWeight: 800, fontSize: 30, color: '#fff', letterSpacing: 3, marginLeft: 6}}><span style={{fontFamily: TE, letterSpacing: 0, color: ACC}}>పవిత్ర క్షేత్రాలు</span> · HOLY PLACES</div>
          </Box>
        </div>
      )}
      {t >= T.paddy && t < T.sea && (
        <div style={{position: 'absolute', top: 220, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22, opacity: 1 - e01((t - (T.sea - 0.4)) / 0.4)}}>
          {([['🌾', 'IRRIGATION', 'లక్షల ఎకరాల పొలాలకు ప్రాణం', 0.3], ['💧', 'DRINKING WATER', 'ఊళ్లకు తాగునీరు', 3.6], ['🛶', 'LIVELIHOODS', 'జాలర్లకు జీవనోపాధి', 5.3]] as const).map(([ic, en, te, at]) => {
            const o = e01((t - T.paddy - at) / 0.5);
            return (
              <div key={en} style={{opacity: o, transform: `translateX(${(1 - o) * -60}px)`}}>
                <Box style={{display: 'flex', alignItems: 'center', gap: 20, borderLeft: `8px solid ${ACC}`, minWidth: 620}}>
                  <div style={{fontSize: 64}}>{ic}</div>
                  <div>
                    <div style={{fontFamily: TE, fontWeight: 800, fontSize: 40, color: ACC}}>{te}</div>
                    <div style={{fontFamily: brand.font, fontWeight: 900, fontSize: 34, color: '#fff', letterSpacing: 2}}>{en}</div>
                  </div>
                </Box>
              </div>
            );
          })}
        </div>
      )}
      {/* cinematic vignette */}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,.38) 100%)', pointerEvents: 'none'}} />
      <Handle from={0.3} outroSeconds={0.01} />
    </AbsoluteFill>
  );
};

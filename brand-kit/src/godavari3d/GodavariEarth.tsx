import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate} from 'remotion';
import * as THREE from 'three';
import {brand} from '../brand';
import {Handle} from '../Handle';
import {TE, e01, useTeluguFont} from '../godavari/paint';
import {Shot, Orbit, Proj, toScreen, LineSpec} from './Earth';
import {LINES, STATES} from './data';
import {Origin, Farmland, Holy, SPOTS, Paddy, Grand, farmlandPoint, grandPoint, paddyPan} from '../godavari/Scenes';
import {Confluence, MAIN, confluenceZoom} from './Confluence';

// Video 06 (3D version): the Godavari over real satellite terrain, in the style of a documentary fly-over.
// Only key points on screen (no running captions). A glowing drop travels with the river through every scene.
// Silent; timings follow the user's script (videos/06-godavari/script.md, ~70 s).
export const GE_FPS = 30;
export const GE_FRAMES = 70 * GE_FPS;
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

const HOLY: {id: string; region: string; lon: number; lat: number; te: string; en: string; sub: string; head: number}[] = [
  {id: 'basara', region: 'basara', lon: 77.957, lat: 18.878, te: 'బాసర', en: 'BASARA', sub: 'Gnana Saraswati Temple · Nirmal', head: 20},
  {id: 'dharmapuri', region: 'dharma', lon: 79.095, lat: 18.948, te: 'ధర్మపురి', en: 'DHARMAPURI', sub: 'Lakshmi Narasimha Temple · Jagtial', head: -30},
  {id: 'kaleshwaram', region: 'kal', lon: 79.906, lat: 18.812, te: 'కాళేశ్వరం', en: 'KALESHWARAM', sub: 'Godavari meets Pranahita · Bhupalpally', head: 40},
  {id: 'bhadrachalam', region: 'bhadra', lon: 80.893, lat: 17.668, te: 'భద్రాచలం', en: 'BHADRACHALAM', sub: 'Sri Sita Ramachandra Swamy Temple · Kothagudem', head: -20},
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

// ---------- timeline (seconds) ----------
const T = {origin: 0, farm: 7, how: 11, basin: 14.5, holy: 24, ask: 34, valley: 41, region: 46, paddy: 50.5, grand: 57, end: 63, out: 70};

const SHOTS: ShotDef[] = [
  // "మహారాష్ట్రలోని బ్రహ్మగిరి పర్వతాల దగ్గర ఒక చిన్న ప్రవాహంగా మొదలైన ఈ నది…"
  {from: T.origin, to: T.farm, render: ({t, lt}) => {
    const dive = e01((lt - 2.9) / 0.7);
    const flash = Math.sin(Math.PI * e01((lt - 2.8) / 0.9));
    const ol = 2.75 + (lt - 3.2);                       // painted scene's own clock
    // drop in the painted scene: rises from the spring, then rides the stream as the camera follows it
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
                  <Pin cam={cam} proj={proj} {...SRC} te="బ్రహ్మగిరి పర్వతాలు" title="BRAHMAGIRI HILLS" sub="Trimbakeshwar · Nashik, Maharashtra" o={win(lt, 0.8, 3.1, 0.45, 0.3)} stem={200} />
                  <TopTag te="మహారాష్ట్ర" title="WHERE IT BEGINS" o={win(lt, 0.4, 3.2, 0.5, 0.4)} />
                  <Drop t={t} x={d.x} y={d.y - 10} s={0.55 + 0.4 * e01((lt - 1.6) / 1.6)} o={e01((lt - 1.2) / 0.5)} />
                </>
              );
            }} />
        )}
        {dive > 0 && (
          <AbsoluteFill style={{opacity: dive}}>
            <Origin t={t} lt={ol} title={false} />
            <Ask te="ఒక చిన్న ప్రవాహం…" en="A SMALL STREAM" o={e01((lt - 3.9) / 0.5)} y={250} />
            <Drop t={t} x={lerp(540, flowX, b)} y={lerp(frontY, flowY, b)} s={lerp(0.5 + 0.25 * fz, 1, b)} o={dive} />
          </AbsoluteFill>
        )}
        <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 52%, rgba(255,250,230,1) 0%, rgba(255,240,200,.85) 35%, rgba(255,240,200,0) 75%)', opacity: 0.9 * flash}} />
      </>
    );
  }},
  // "…కాలక్రమేణా మహానదిగా మారింది."
  {from: T.farm, to: T.how, render: ({t, lt}) => {
    const flt = 1.0 + lt, [x, y] = farmlandPoint(flt, 0.5 + 0.06 * lt);
    return (
      <AbsoluteFill>
        <Farmland t={t} lt={flt} />
        <Drop t={t} x={x} y={y} s={1} />
      </AbsoluteFill>
    );
  }},
  // "ఇంతకీ ఈ నది ప్రయాణం ఎంత దూరమో తెలుసా?"
  {from: T.how, to: T.basin, flash: true, render: ({t, lt}) => {
    const p = flowKal(0.3 + 0.4 * (lt / 3.5));
    return (
      <Shot region="kal" haze="#E7DCC4" orbit={{lon: p.lon, lat: p.lat, range: 20 - lt * 1.5, heading: p.heading, tilt: 64}}
        overlay={(cam, proj) => {
          const d = onScreen(cam, proj, p.lon, p.lat);
          return (
            <>
              <Ask te="ఈ ప్రయాణం ఎంత దూరం?" en="HOW FAR DOES IT TRAVEL?" o={e01((lt - 0.3) / 0.5)} />
              <Drop t={t} x={d.x} y={d.y} s={0.9} />
            </>
          );
        }} />
    );
  }},
  // "సుమారు 1,465 కిలోమీటర్లు ప్రయాణించి… చివరికి బంగాళాఖాతంలో కలుస్తుంది."
  // "ఈ ప్రయాణంలో గోదావరి ఎన్నో పవిత్ర క్షేత్రాలను తాకుతుంది."
  {from: T.basin, to: T.holy, render: ({t, lt}) => {
    const p = e01((lt - 0.8) / 4.6);
    const [dl, dt] = godAt(p);
    return (
      <Shot region="basin" haze="#D9E1E6" orbit={orbitAt([[0, {lon: 78.75, lat: 16.9, range: 2550, heading: 0, tilt: 12}], [9.5, {lon: 78.9, lat: 17.4, range: 2150, heading: 0, tilt: 16}]], lt)}
        lines={[{name: 'godavari', p, color: RIVER, r: 4.5, glow: 0.35}]}
        overlay={(cam, proj) => {
          const d = onScreen(cam, proj, dl, dt);
          return (
            <>
              <StateMap cam={cam} proj={proj} o={e01((lt - 0.2) / 0.6)} />
              <Counter value={1465 * p} unit="km" sub="ABOUT 1,465 KM" o={win(lt, 0.6, 6.4, 0.5, 0.4)} />
              <Tag cam={cam} proj={proj} lon={75.9} lat={18.4} text="MAHARASHTRA" o={e01((lt - 0.6) / 0.6)} size={30} />
              <Tag cam={cam} proj={proj} lon={79.1} lat={17.7} text="TELANGANA" te="తెలంగాణ" o={e01((lt - 2.2) / 0.6)} size={34} color={ACC} />
              <Tag cam={cam} proj={proj} lon={79.4} lat={14.9} text="ANDHRA PRADESH" te="ఆంధ్రప్రదేశ్" o={e01((lt - 3.4) / 0.6)} size={30} />
              <Tag cam={cam} proj={proj} lon={83.2} lat={14.6} text="BAY OF BENGAL" te="బంగాళాఖాతం" o={e01((lt - 4.8) / 0.6)} size={26} color="#CFF4FF" />
              {HOLY.map((h, k) => {
                const o = e01((lt - 6.4 - k * 0.45) / 0.35), q = onScreen(cam, proj, h.lon, h.lat);
                return o > 0 ? (
                  <div key={h.id} style={{position: 'absolute', left: q.x, top: q.y, opacity: o, transform: `translate(-50%,-50%) scale(${0.6 + 0.4 * o})`}}>
                    <div style={{width: 26, height: 26, borderRadius: 13, background: ACC, border: '4px solid #fff', boxShadow: '0 0 0 8px rgba(255,210,63,.3)'}} />
                  </div>
                ) : null;
              })}
              <Ask te="ఎన్నో పవిత్ర క్షేత్రాలు" en="MANY HOLY PLACES" o={e01((lt - 6.2) / 0.5)} y={250} />
              <Drop t={t} x={d.x} y={d.y} s={0.6} o={e01((lt - 0.4) / 0.4)} />
            </>
          );
        }} />
    );
  }},
  // "బాసరలో జ్ఞాన సరస్వతి… ధర్మపురిలో లక్ష్మీనరసింహ స్వామి… కాళేశ్వరం నుంచి భద్రాచలం వరకు…"
  ...HOLY.flatMap((h, i): ShotDef[] => [
    {from: T.holy + i * 2.5, to: T.holy + 1.25 + i * 2.5, flash: i > 0, render: ({t, lt}) => (
      <Shot region={h.region} haze="#EADFC9" orbit={orbitAt([[0, {lon: h.lon, lat: h.lat, range: 15, heading: h.head, tilt: 52}], [1.6, {lon: h.lon, lat: h.lat, range: 9, heading: h.head + 18, tilt: 60}]], lt)}
        overlay={(cam, proj) => {
          const d = onScreen(cam, proj, h.lon, h.lat);
          return (
            <>
              <Pin cam={cam} proj={proj} lon={h.lon} lat={h.lat} te={h.te} title={h.en} sub={h.sub} o={e01((lt + 0.1) / 0.3)} side={i % 2 ? -1 : 1} stem={190} />
              <Drop t={t} x={d.x + 70} y={d.y + 60} s={0.7} />
            </>
          );
        }} />
    )},
    {from: T.holy + 1.25 + i * 2.5, to: T.holy + 2.5 + i * 2.5, flash: true, render: ({t, lt}) => (
      <AbsoluteFill>
        <Holy t={t} lt={1 + lt} spot={SPOTS[i]} />
        <div style={{position: 'absolute', top: 310, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
          <Box style={{textAlign: 'center', borderBottom: `6px solid ${ACC}`}}>
            <div style={{fontFamily: TE, fontWeight: 800, fontSize: 52, color: ACC, lineHeight: 1.2}}>{h.te}</div>
            <div style={{fontFamily: brand.font, fontWeight: 900, fontSize: 50, color: '#fff', letterSpacing: 4}}>{h.en}</div>
            <div style={{fontFamily: brand.font, fontWeight: 600, fontSize: 26, color: 'rgba(255,255,255,.85)'}}>{h.sub}</div>
          </Box>
        </div>
        <Drop t={t} x={380 + 120 * lt} y={1560 + 14 * Math.sin(t * 2)} s={0.9} />
      </AbsoluteFill>
    )},
  ]),
  // "మరి ఇంతటి విశాలమైన నదికి నీరు ఎక్కడి నుంచి వస్తుంది?"  "ప్రాణహిత, మంజీరా, మానేరు వంటి ఉపనదులు గోదావరిలో కలుస్తూ…"
  {from: T.ask, to: T.valley, flash: true, render: ({t, lt}) => {
    const k0 = 3.4; // tributaries start after the question
    return (
      <Shot region="basin" haze="#DCE3E2" orbit={orbitAt([[0, {lon: 80.6, lat: 16.3, range: 1850, heading: 0, tilt: 6}], [7, {lon: 80.3, lat: 17.0, range: 1500, heading: 0, tilt: 10}]], lt)}
        lines={[
          {name: 'godavari', p: 1, color: RIVER, r: 3.2, glow: 0.3},
          {name: 'manjira', p: e01((lt - k0) / 1.0), color: TRIB, r: 2.6, glow: 0.3},
          {name: 'maneru', p: e01((lt - k0 - 0.7) / 1.0), color: TRIB, r: 2.6, glow: 0.3},
          {name: 'pranahita', p: e01((lt - k0 - 1.4) / 1.0), color: TRIB, r: 2.6, glow: 0.3},
        ]}
        overlay={(cam, proj) => {
          const d = onScreen(cam, proj, 79.906, 18.812);
          return (
            <>
              <StateMap cam={cam} proj={proj} o={1} names={['Andhra Pradesh', 'Telangana']} />
              <Ask te="నీరు ఎక్కడి నుంచి వస్తుంది?" en="WHERE DOES THE WATER COME FROM?" o={win(lt, 0.3, k0 + 0.2, 0.5, 0.4)} />
              <TopTag te="ఉపనదులు" title="TRIBUTARIES" o={e01((lt - k0) / 0.5)} />
              <Tag cam={cam} proj={proj} lon={80.2} lat={14.6} text="ANDHRA PRADESH" o={1} size={26} />
              <Tag cam={cam} proj={proj} lon={77.55} lat={17.85} text="MANJIRA" te="మంజీరా" o={e01((lt - k0 - 0.6) / 0.4)} color={ACC} size={38} />
              <Tag cam={cam} proj={proj} lon={79.0} lat={18.05} text="MANERU" te="మానేరు" o={e01((lt - k0 - 1.2) / 0.4)} color={ACC} size={38} />
              <Tag cam={cam} proj={proj} lon={80.1} lat={19.3} text="PRANAHITA" te="ప్రాణహిత" o={e01((lt - k0 - 1.8) / 0.4)} color={ACC} size={38} />
              <Tag cam={cam} proj={proj} lon={82.6} lat={17.55} text="GODAVARI" o={1} color={RIVER} size={30} />
              <Drop t={t} x={d.x} y={d.y} s={0.6} />
            </>
          );
        }} />
    );
  }},
  // "…దాని నదీ వ్యవస్థను మరింత విస్తరింపజేస్తాయి."
  {from: T.valley, to: T.region, flash: true, render: ({t, lt}) => {
    const z = confluenceZoom(lt), [x, y] = mainAt(0.12 + 0.5 * (lt / 5));
    return (
      <AbsoluteFill>
        <Confluence t={t} lt={lt} />
        <TopTag te="ఉపనదులు" title="TRIBUTARIES" o={1 - e01((lt - 4.6) / 0.4)} />
        <Drop t={t} x={540 + (x - 540) * z} y={960 + (y - 960) * z} s={0.9 - 0.3 * (lt / 5)} />
      </AbsoluteFill>
    );
  }},
  // "ఒక నది వల్ల ఒక ప్రాంతం ఎలా అభివృద్ధి చెందుతుందో గోదావరిని చూస్తే అర్థమవుతుంది."
  {from: T.region, to: T.paddy, flash: true, render: ({t, lt}) => (
    <Shot region="farms" haze="#F0DDB8" exposure={1.04} orbit={orbitAt([[0, {lon: 78.9, lat: 18.83, range: 7, heading: 10, tilt: 62}], [4.9, {lon: 78.94, lat: 18.86, range: 4.6, heading: 26, tilt: 67}]], lt)}
      overlay={() => (
        <>
          <Ask te="ఒక నది… ఒక ప్రాంతం అభివృద్ధి" en="ONE RIVER BUILDS A REGION" o={e01((lt - 0.3) / 0.5)} />
          <Drop t={t} x={540 + 60 * Math.sin(lt * 1.2)} y={1180 + 25 * Math.sin(t * 2)} s={0.9} />
        </>
      )} />
  )},
  // "పొలాలకు సాగునీరు… ప్రజలకు తాగునీరు… ఎన్నో కుటుంబాలకు జీవనోపాధి!"
  {from: T.paddy, to: T.grand, flash: true, render: ({t, lt}) => {
    const plt = 2.6 + lt * 0.85;
    return (
      <AbsoluteFill>
        <Paddy t={t} lt={plt} />
        <Drop t={t} x={200 + 200 * lt + paddyPan(plt)} y={1110 + 8 * Math.sin(t * 3)} s={0.8} />
      </AbsoluteFill>
    );
  }},
  // "పర్వతాల్లో మొదలై… ఎన్నో ప్రాంతాలను కలుపుతూ… లక్షలాది జీవితాలకు ఆధారంగా నిలిచిన ఈ నది…"
  {from: T.grand, to: T.end, render: ({t, lt}) => {
    const glt = lt * 1.4, [x, y] = grandPoint(glt, 0.74 + 0.02 * lt);
    return (
      <AbsoluteFill>
        <Grand t={t} lt={glt} />
        <div style={{position: 'absolute', top: 260, left: 0, right: 0, textAlign: 'center', fontFamily: TE, fontWeight: 800, fontSize: 62, color: '#fff', textShadow: '0 6px 30px rgba(0,0,0,.6)', lineHeight: 1.35}}>
          {['పర్వతాల్లో మొదలై…', 'ఎన్నో ప్రాంతాలను కలుపుతూ…', 'లక్షలాది జీవితాలకు ఆధారం'].map((x2, k) => <div key={x2} style={{opacity: e01((lt - 0.3 - k * 1.7) / 0.5), color: k === 2 ? ACC : '#fff'}}>{x2}</div>)}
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
        const burst = e01((lt - 2.6) / 0.6);
        return (
          <AbsoluteFill style={{background: `linear-gradient(rgba(0,0,0,${0.45 * e01((lt - 0.8) / 1)}), rgba(0,0,0,0) 50%)`}}>
            <StateMap cam={cam} proj={proj} o={e01((lt - 0.2) / 0.8)} names={['Andhra Pradesh', 'Telangana']} />
            <div style={{position: 'absolute', top: 230, left: 0, right: 0, textAlign: 'center'}}>
              <div style={{fontFamily: TE, fontWeight: 800, fontSize: 70, color: '#fff', lineHeight: 1.3, textShadow: '0 6px 30px rgba(0,0,0,.6)', opacity: e01((lt - 0.3) / 0.5)}}>గోదావరి కేవలం ఒక నది కాదు…</div>
              <div style={{fontFamily: TE, fontWeight: 800, fontSize: 88, color: ACC, lineHeight: 1.3, textShadow: '0 8px 40px rgba(0,0,0,.6)', opacity: e01((lt - 2.6) / 0.5), transform: `scale(${1.15 - 0.15 * e01((lt - 2.6) / 0.5)})`}}>మన తెలంగాణ జీవనాడి!</div>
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
      {SHOTS.map((s, i) => {
        if (t < s.from - XF || t >= s.to) return null;
        const o = i === 0 ? 1 : interpolate(t, [s.from - XF, s.from], [0, 1], clamp);
        return <AbsoluteFill key={i} style={{opacity: o}}>{s.render({t, lt: t - s.from})}</AbsoluteFill>;
      })}
      {SHOTS.filter((s) => s.flash).map((s, i) => {
        const k = Math.sin(Math.PI * e01((t - (s.from - 0.45)) / 0.9));
        return k > 0 ? <AbsoluteFill key={`f${i}`} style={{background: 'radial-gradient(circle at 50% 50%, rgba(255,250,230,1) 0%, rgba(255,240,200,.8) 40%, rgba(255,240,200,0) 80%)', opacity: 0.8 * k}} /> : null;
      })}
      {t >= T.holy - XF && t < T.ask && (
        <div style={{position: 'absolute', top: 200, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: win(t, T.holy - 0.3, T.ask + 0.1, 0.4, 0.4)}}>
          <Box style={{display: 'flex', gap: 18, alignItems: 'center', padding: '12px 26px'}}>
            {HOLY.map((x, k) => <div key={x.id} style={{width: 22, height: 22, borderRadius: 11, background: k <= Math.floor((t - T.holy) / 2.5) ? ACC : 'rgba(255,255,255,.3)'}} />)}
            <div style={{fontFamily: brand.font, fontWeight: 800, fontSize: 30, color: '#fff', letterSpacing: 3, marginLeft: 6}}><span style={{fontFamily: TE, letterSpacing: 0, color: ACC}}>పవిత్ర క్షేత్రాలు</span> · HOLY PLACES</div>
          </Box>
        </div>
      )}
      {t >= T.paddy && t < T.grand && (
        <div style={{position: 'absolute', top: 220, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22, opacity: 1 - e01((t - (T.grand - 0.4)) / 0.4)}}>
          {([['🌾', 'IRRIGATION', 'పొలాలకు సాగునీరు', 0.3], ['💧', 'DRINKING WATER', 'ప్రజలకు తాగునీరు', 2.1], ['🛶', 'LIVELIHOODS', 'కుటుంబాలకు జీవనోపాధి', 3.9]] as const).map(([ic, en, te, at]) => {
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

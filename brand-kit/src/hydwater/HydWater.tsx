import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {brand} from '../brand';
import {Handle} from '../Handle';
import {TE, W, H, e01, rnd, ridge, useTeluguFont} from '../godavari/paint';
import {STATES, LINES} from '../godavari3d/data';
import {KL} from '../krishna/data';
import {HP, PIPES} from './data';
import {Gandipet, DryReservoir} from './Scenes';
import {Audio, Img, staticFile} from 'remotion';

// Video 11, v2: flat "water metro map" look with a water-drop guide (Chukka), kinetic type and gauges.
// v8: news-first script (script.md, narration v8 final). Silent draft on estimated timings until the voice is recorded.
// Figures approximate (HMWSSB as reported, Dec 2026). Pipeline routes and the pump section are schematic.
export const HW_FPS = 30;
export const HW_FRAMES = Math.round(195.5 * HW_FPS);

const PAL = {paper: '#F3E6CF', paper2: '#EAD5B0', terra: '#C4562E', terraD: '#8E3A1C', mustard: '#E8A93A', ink: '#2B1D14', hi: '#FFD23F', water: '#2E8BE6', waterL: '#8FD3FF'};
const C = {krishna: '#1E7BE0', godavari: '#13A87A', manjeera: '#E8892A', lakes: '#D9487A'};
const pipeColor = (id: string) => (id === 'osman' || id === 'himayat' ? C.lakes : (C as Record<string, string>)[id]);

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const backOut = (x: number) => { if (x <= 0) return 0; if (x >= 1) return 1; const u = x - 1; return 1 + 2.7 * u * u * u + 1.7 * u * u; };

// ---------- flat map projection (Telangana fills the frame) ----------
const K = 230;
const P = (lon: number, lat: number): [number, number] => [(lon - 77.1) * K + 40, (19.95 - lat) * K * 1.04 + 480];
const path = (pts: [number, number][]) => pts.map(([lo, la], i) => { const [x, y] = P(lo, la); return `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`; }).join(' ');
const TG_PATH = path(STATES.Telangana[0]) + 'Z';
const NEIGH = ['Maharashtra', 'Karnataka', 'Andhra Pradesh', 'Chhattisgarh'].map((s) => path(STATES[s][0]) + 'Z');
const polyLen = (pts: [number, number][]) => { let L = 0; for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return L; };
const polyAt = (pts: [number, number][], u: number): [number, number] => {
  const L = polyLen(pts) * Math.min(1, Math.max(0, u)); let acc = 0;
  for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); if (acc + d >= L) { const k = (L - acc) / (d || 1); return [lerp(pts[i - 1][0], pts[i][0], k), lerp(pts[i - 1][1], pts[i][1], k)]; } acc += d; }
  return pts[pts.length - 1];
};
const PIPE_XY = Object.fromEntries(Object.entries(PIPES).map(([k, v]) => [k, v.map(([lo, la]) => P(lo, la))])) as Record<string, [number, number][]>;
const xy = (id: string) => P(HP[id][0], HP[id][1]);

// ---------- shared pieces ----------
const Paper: React.FC<{c?: string; c2?: string}> = ({c = PAL.paper, c2 = PAL.paper2}) => {
  const id = `pp${c.slice(1)}${c2.slice(1)}`;
  return (
    <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
      <defs><radialGradient id={id} cx="0.5" cy="0.45" r="0.75"><stop offset="0" stopColor={c} /><stop offset="1" stopColor={c2} /></radialGradient></defs>
      <rect width={W} height={H} fill={`url(#${id})`} />
      {Array.from({length: 220}).map((_, i) => <circle key={i} cx={rnd(i, 3) * W} cy={rnd(i, 7) * H} r={1 + rnd(i, 9) * 2.2} fill={PAL.ink} opacity={0.05} />)}
    </svg>
  );
};

// Chukka, the water-drop guide
const Chukka: React.FC<{x: number; y: number; s?: number; t: number; mood?: 'happy' | 'worried' | 'wow'; rot?: number}> = ({x, y, s = 1, t, mood = 'happy', rot = 0}) => {
  const blink = (t % 3.1) < 0.12 ? 0.1 : 1, bob = Math.sin(t * 3) * 6;
  return (
    <g transform={`translate(${x} ${y + bob}) rotate(${rot}) scale(${s})`}>
      <defs><radialGradient id="ck-g" cx="0.35" cy="0.4" r="0.8"><stop offset="0" stopColor="#CFF0FF" /><stop offset="0.55" stopColor={PAL.waterL} /><stop offset="1" stopColor={PAL.water} /></radialGradient></defs>
      <ellipse cx={0} cy={66} rx={40} ry={8} fill={PAL.ink} opacity={0.15} />
      <path d="M0 -78 C18 -46 48 -12 48 14 A48 48 0 1 1 -48 14 C-48 -12 -18 -46 0 -78Z" fill="url(#ck-g)" stroke="#1B5FA8" strokeWidth={4} />
      <ellipse cx={-20} cy={-8} rx={9} ry={16} fill="#fff" opacity={0.8} transform="rotate(20 -20 -8)" />
      {[-15, 15].map((ex) => <g key={ex}><ellipse cx={ex} cy={14} rx={8} ry={11 * blink} fill={PAL.ink} /><circle cx={ex + 3} cy={10} r={3 * blink} fill="#fff" /></g>)}
      {mood === 'happy' && <path d="M-12 34 Q0 46 12 34" stroke={PAL.ink} strokeWidth={4} fill="none" strokeLinecap="round" />}
      {mood === 'worried' && <><path d="M-12 42 Q0 32 12 42" stroke={PAL.ink} strokeWidth={4} fill="none" strokeLinecap="round" /><path d="M-24 -4 l14 6 M24 -4 l-14 6" stroke={PAL.ink} strokeWidth={4} strokeLinecap="round" /><path d="M44 -24 q7 13 0 18 q-7 -5 0 -18Z" fill={PAL.waterL} stroke="#1B5FA8" strokeWidth={2} /></>}
      {mood === 'wow' && <ellipse cx={0} cy={38} rx={8} ry={10} fill={PAL.ink} />}
      <circle cx={-30} cy={30} r={6} fill="#FF8FA0" opacity={0.5} /><circle cx={30} cy={30} r={6} fill="#FF8FA0" opacity={0.5} />
    </g>
  );
};

// kinetic text: words pop in one by one, yellow marker on the key word
type Wd = {w: string; hi?: boolean};
const Kinetic: React.FC<{words: Wd[]; lt: number; at?: number; step?: number; y: number; size?: number; color?: string; out?: number}> = ({words, lt, at = 0, step = 0.18, y, size = 72, color = PAL.ink, out = 99}) => (
  <div style={{position: 'absolute', top: y, left: 70, right: 70, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '6px 14px', opacity: 1 - e01((lt - out) / 0.25)}}>
    {words.map((w, i) => {
      const k = (lt - at - i * step) / 0.3;
      return (
        <span key={i} style={{display: 'inline-block', transform: `scale(${backOut(k)}) rotate(${(1 - Math.min(1, Math.max(0, k))) * (i % 2 ? 8 : -8)}deg)`, fontFamily: TE, fontWeight: 900, fontSize: size, color, lineHeight: 1.2, padding: '0 10px',
          background: w.hi ? `linear-gradient(transparent 48%, ${PAL.hi} 48%, ${PAL.hi} 92%, transparent 92%)` : 'none'}}>{w.w}</span>
      );
    })}
  </div>
);
const Sub: React.FC<{en: string; lt: number; at: number; y: number; color?: string; out?: number}> = ({en, lt, at, y, color = PAL.ink, out = 99}) => (
  <div style={{position: 'absolute', top: y, left: 60, right: 60, textAlign: 'center', fontFamily: brand.font, fontWeight: 800, fontSize: 28, letterSpacing: 3, color, opacity: e01((lt - at) / 0.3) * (1 - e01((lt - out) / 0.25))}}>{en}</div>
);
// sticker label (rotated, white border)
const Sticker: React.FC<{x: number; y: number; te: string; en?: string; bg: string; rot?: number; o: number; fg?: string; size?: number}> = ({x, y, te, en, bg, rot = -4, o, fg = '#fff', size = 42}) => (
  <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${backOut(o)})`, background: bg, border: '6px solid #fff', borderRadius: 18, padding: '8px 22px', boxShadow: '0 8px 0 rgba(43,29,20,.25)', textAlign: 'center', whiteSpace: 'nowrap'}}>
    <div style={{fontFamily: TE, fontWeight: 900, fontSize: size, color: fg, lineHeight: 1.25}}>{te}</div>
    {en && <div style={{fontFamily: brand.font, fontWeight: 900, fontSize: 20, color: fg, letterSpacing: 2, opacity: 0.9}}>{en}</div>}
  </div>
);
const BigPop: React.FC<{lt: number; at: number; y: number; children: React.ReactNode}> = ({lt, at, y, children}) => (
  <div style={{position: 'absolute', top: y, left: 0, right: 0, textAlign: 'center', transform: `scale(${backOut((lt - at) / 0.35)})`}}>{children}</div>
);

// flat metro-style map; cam = {cx, cy, z} in map space
type Pipe = {id: string; p: number; o?: number; w?: number; grey?: boolean};
type Station = {at: [number, number]; te: string; en: string; o: number; side?: 1 | -1; big?: boolean; c?: string; dy?: number};
const RV: Record<string, [number, number][]> = {godavari: LINES.godavari, manjira: LINES.manjira, krishna: KL.krishna, musi: KL.musi};
const FlatMap: React.FC<{t: number; cam: {cx: number; cy: number; z: number}; rivers?: {id: string; p: number}[]; pipes?: Pipe[]; stations?: Station[]; drops?: {id: string; n: number; speed?: number}[]; children?: (map: (x: number, y: number) => [number, number]) => React.ReactNode}> = ({t, cam, rivers = [], pipes = [], stations = [], drops = [], children}) => {
  const tr = `translate(540 960) scale(${cam.z}) translate(${-cam.cx} ${-cam.cy})`;
  const map = (x: number, y: number): [number, number] => [540 + (x - cam.cx) * cam.z, 960 + (y - cam.cy) * cam.z];
  const inv = 1 / cam.z;
  return (
    <AbsoluteFill>
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
        <defs><pattern id="fm-dots" width={24} height={24} patternUnits="userSpaceOnUse"><circle cx={12} cy={12} r={2} fill={PAL.terra} opacity={0.18} /></pattern></defs>
        <g transform={tr}>
          {NEIGH.map((d, i) => <path key={i} d={d} fill={PAL.paper2} stroke={PAL.terra} strokeOpacity={0.35} strokeWidth={2 * inv} />)}
          <path d={TG_PATH} fill="#FFF6E4" stroke={PAL.terra} strokeWidth={7 * inv} strokeLinejoin="round" />
          <path d={TG_PATH} fill="url(#fm-dots)" />
          {rivers.map((r) => <path key={r.id} d={path(RV[r.id])} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - r.p} fill="none" stroke={PAL.waterL} strokeWidth={(r.id === 'musi' || r.id === 'manjira' ? 6 : 11) * inv} strokeLinecap="round" strokeLinejoin="round" />)}
          {pipes.map((pp) => {
            const d = PIPE_XY[pp.id].map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' '), w = (pp.w ?? 16) * inv;
            if (pp.p <= 0) return null;
            return (
              <g key={pp.id} opacity={pp.o ?? 1}>
                <path d={d} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - pp.p} fill="none" stroke="#fff" strokeWidth={w + 10 * inv} strokeLinecap="round" strokeLinejoin="round" />
                <path d={d} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - pp.p} fill="none" stroke={pp.grey ? '#9A8F84' : pipeColor(pp.id)} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
              </g>
            );
          })}
          {drops.map((d) => Array.from({length: d.n}).map((_, i) => { const [x, y] = polyAt(PIPE_XY[d.id], (t * (d.speed ?? 0.16) + i / d.n) % 1); return <circle key={`${d.id}${i}`} cx={x} cy={y} r={6 * inv} fill="#fff" />; }))}
        </g>
      </svg>
      {stations.map((s, i) => {
        if (s.o <= 0) return null;
        const [x, y] = map(...s.at), side = s.side ?? 1;
        return (
          <React.Fragment key={i}>
            <div style={{position: 'absolute', left: x, top: y, width: s.big ? 46 : 32, height: s.big ? 46 : 32, transform: `translate(-50%,-50%) scale(${backOut(s.o)})`, borderRadius: 30, background: '#fff', border: `${s.big ? 10 : 7}px solid ${s.c ?? PAL.ink}`, boxSizing: 'border-box'}} />
            <div style={{position: 'absolute', left: x + side * 34, top: y + (s.dy ?? 0), transform: `translate(${side > 0 ? 0 : -100}%,-50%)`, opacity: e01(s.o * 1.5), textAlign: side > 0 ? 'left' : 'right', whiteSpace: 'nowrap'}}>
              <div style={{fontFamily: TE, fontWeight: 900, fontSize: s.big ? 46 : 36, color: PAL.ink, lineHeight: 1.15, textShadow: '0 0 8px #FFF6E4, 0 0 4px #FFF6E4'}}>{s.te}</div>
              <div style={{fontFamily: brand.font, fontWeight: 900, fontSize: s.big ? 22 : 18, color: s.c ?? PAL.terraD, letterSpacing: 2, textShadow: '0 0 6px #FFF6E4'}}>{s.en}</div>
            </div>
          </React.Fragment>
        );
      })}
      {children && children(map)}
    </AbsoluteFill>
  );
};

const T = {
  hook: 0, singur: 5.8, question: 11.5, lakes: 17.0, century: 24.5, postcard: 41.5, city: 46.0, rivers: 55.0, krishna: 59.5, kpipe: 67.5, lift: 74.5, godavari: 80.5, gpipe: 87.5, gmap2: 92.0, quarter: 96.5,
  others: 102.5, share: 116.5, problem: 122.5, dry: 126.0, gauge: 132.0, manjeera: 141.0, cal: 145.5, extra: 152.5, days: 160.5, close: 170.5, conserve: 175.5, prompt: 184.5, out: 195.5,
};
type Ctx = {t: number; lt: number};
type Tr = 'cut' | 'iris' | 'slide' | 'wave' | 'flip';
type ShotDef = {from: number; tr?: Tr; at?: [number, number]; render: (c: Ctx) => React.ReactNode};

// ---------- scenes ----------
// the hook: a river winds down the screen into a pipe and out of a kitchen tap; "186 KM" flows along the water
const RIVER_SEG: [number, number][][] = [[[-80, 260], [260, 180], [760, 300], [820, 520]], [[820, 520], [880, 740], [360, 760], [300, 960]], [[300, 960], [240, 1160], [520, 1180], [640, 1220]]];
const RIVER_D = 'M' + RIVER_SEG.map((g, i) => (i ? '' : `${g[0][0]} ${g[0][1]} `) + `C ${g[1].join(' ')}, ${g[2].join(' ')}, ${g[3].join(' ')}`).join(' ');
const RIVER_PTS: [number, number][] = RIVER_SEG.flatMap((g, gi) => Array.from({length: 40}, (_, k) => { const u = (k + (gi ? 1 : 0)) / 40, v = 1 - u; return [0, 1].map((d) => v * v * v * g[0][d] + 3 * v * v * u * g[1][d] + 3 * v * u * u * g[2][d] + u * u * u * g[3][d]) as [number, number]; }));
const PIPE_D = 'M640 1220 C 760 1250, 860 1260, 860 1380 L860 1440';
const RiverTap: React.FC<Ctx & {words: Wd[]; sub: string; dur: number}> = ({t, lt, words, sub, dur}) => {
  const head = e01((lt - 0.3) / Math.min(5.6, dur * 0.66)), pour = e01((lt - 0.3 - Math.min(5.6, dur * 0.66) + 0.2) / 1.2), fill = e01((lt - 0.3 - Math.min(5.6, dur * 0.66) - 0.6) / 2.0);
  const km = Math.round(186 * head);
  return (
    <AbsoluteFill>
      <Paper c="#F6E3BC" c2="#E2B878" />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <defs>
          <path id="rt-river" d={RIVER_D} />
          <path id="rt-river1" d={`M${RIVER_SEG[0][0].join(' ')} C ${RIVER_SEG[0][1].join(' ')}, ${RIVER_SEG[0][2].join(' ')}, ${RIVER_SEG[0][3].join(' ')}`} />
        </defs>
        {/* banks: fields and trees on both sides */}
        {Array.from({length: 14}).map((_, i) => <circle key={i} cx={rnd(i, 3) * W} cy={200 + rnd(i, 5) * 900} r={26 + rnd(i, 7) * 20} fill="#6E9A4A" opacity={0.85} />)}
        {/* the river (drawn in as the water travels) */}
        <use href="#rt-river" fill="none" stroke="#5FA86A" strokeWidth={150} strokeLinecap="round" opacity={0.35} />
        <path d={RIVER_D} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - head} fill="none" stroke={PAL.water} strokeWidth={110} strokeLinecap="round" />
        <path d={RIVER_D} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - head} fill="none" stroke={PAL.waterL} strokeWidth={60} strokeLinecap="round" opacity={0.6} />
        {/* flowing ripples */}
        <path d={RIVER_D} fill="none" stroke="#fff" strokeWidth={6} strokeDasharray="30 90" strokeDashoffset={-t * 240} opacity={0.6 * e01(head * 3)} strokeLinecap="round" />
        {/* "186 KM" written on the river, flowing with it */}
        <text fontFamily={brand.font} fontWeight={900} fontSize={54} fill="#fff" opacity={e01((lt - 0.3) / 0.4)} style={{letterSpacing: 4}}>
          <textPath href="#rt-river1" startOffset={`${((t * 14) % 60) - 40}%`} dominantBaseline="middle">186 KM ➜   186 KM ➜   186 కి.మీ. ➜   186 KM ➜</textPath>
        </text>
        {/* the pipe and the house wall with the tap */}
        <rect x={700} y={1280} width={420} height={700} fill="#F1DFBE" stroke={PAL.ink} strokeWidth={6} />
        {Array.from({length: 4}).map((_, r) => <path key={r} d={`M700 ${1380 + r * 140} L1120 ${1380 + r * 140}`} stroke="#E2C9A0" strokeWidth={4} />)}
        <path d={PIPE_D} fill="none" stroke={PAL.ink} strokeWidth={46} strokeLinecap="round" />
        <path d={PIPE_D} fill="none" stroke="#C8D2DA" strokeWidth={32} strokeLinecap="round" />
        <path d={PIPE_D} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - pour} fill="none" stroke={PAL.water} strokeWidth={18} strokeLinecap="round" />
        {/* tap */}
        <rect x={830} y={1430} width={60} height={50} rx={10} fill="#D9D9D9" stroke={PAL.ink} strokeWidth={5} />
        <path d="M860 1470 L860 1500 Q860 1520 840 1520 L800 1520 L800 1545" fill="none" stroke={PAL.ink} strokeWidth={34} strokeLinecap="round" />
        <path d="M860 1470 L860 1500 Q860 1520 840 1520 L800 1520 L800 1545" fill="none" stroke="#D9D9D9" strokeWidth={22} strokeLinecap="round" />
        {/* the stream into the glass */}
        {pour >= 1 && <rect x={790} y={1555} width={20} height={1790 - 1555 - 140 * fill} fill={PAL.waterL} />}
        <path d="M720 1640 L880 1640 L865 1800 L735 1800 Z" fill="#fff" opacity={0.45} stroke="#fff" strokeWidth={6} />
        {fill > 0 && <path d={`M${lerp(735, 722, fill)} ${lerp(1798, 1660, fill)} L${lerp(865, 878, fill)} ${lerp(1798, 1660, fill)} L865 1798 L735 1798Z`} fill={PAL.water} opacity={0.8} />}
        {/* Chukka rides the water head */}
        {head > 0.02 && head < 1 && (() => { const [qx, qy] = polyAt(RIVER_PTS, head); return <Chukka x={qx} y={qy - 90} s={0.6} t={t} mood="wow" />; })()}
        {fill > 0.6 && <Chukka x={800} y={lerp(1760, 1610, e01((fill - 0.6) / 0.4))} s={0.5} t={t} />}
      </svg>
      {/* km counter that follows the water */}
      <div style={{position: 'absolute', left: 70, top: 1340, opacity: e01(lt / 0.3)}}>
        <div style={{background: PAL.ink, color: PAL.hi, borderRadius: 18, padding: '10px 26px', fontFamily: brand.font, fontWeight: 900, fontSize: 84, fontVariantNumeric: 'tabular-nums', boxShadow: '0 8px 0 rgba(43,29,20,.25)'}}>{km}<span style={{fontSize: 40, color: '#fff'}}> km</span></div>
        <div style={{fontFamily: TE, fontWeight: 900, fontSize: 36, color: PAL.ink, marginTop: 10}}>నది నుంచి మీ నల్లా వరకు</div>
        <div style={{fontFamily: brand.font, fontWeight: 800, fontSize: 20, color: PAL.terraD, letterSpacing: 2}}>FROM THE RIVER TO YOUR TAP</div>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 40, height: 300, background: 'linear-gradient(rgba(246,227,188,.97) 75%, rgba(246,227,188,0))'}} />
      <Kinetic lt={lt} at={1.8} y={70} size={60} step={0.75} words={words} />
      <Sub en={sub} lt={lt} at={0.6} y={1840} />
    </AbsoluteFill>
  );
};

const DropFall: React.FC<Ctx> = ({t, lt}) => {
  // one drop falls in slow motion and splashes; Chukka wakes up
  const fall = e01(lt / 1.0), y = lerp(150, 1180, fall * fall), splash = e01((lt - 1.0) / 0.5);
  return (
    <AbsoluteFill>
      <Paper c={PAL.terra} c2={PAL.terraD} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <rect x={470} y={-40} width={140} height={150} rx={30} fill="#D9D9D9" stroke={PAL.ink} strokeWidth={6} />
        <rect x={505} y={100} width={70} height={40} rx={10} fill="#BDBDBD" stroke={PAL.ink} strokeWidth={6} />
        <ellipse cx={540} cy={1260} rx={360} ry={60} fill={PAL.waterL} stroke="#fff" strokeWidth={6} opacity={0.9} />
        {[0, 1, 2].map((k) => { const ph = e01((lt - 1.0 - k * 0.2) / 1.2); return ph > 0 && ph < 1 ? <ellipse key={k} cx={540} cy={1260} rx={60 + 300 * ph} ry={10 + 50 * ph} fill="none" stroke="#fff" strokeWidth={6} opacity={1 - ph} /> : null; })}
        {splash > 0 && splash < 1 && Array.from({length: 9}).map((_, i) => { const a = -Math.PI * (0.1 + 0.8 * i / 8); return <circle key={i} cx={540 + Math.cos(a) * 220 * splash} cy={1240 + Math.sin(a) * 300 * splash + 420 * splash * splash} r={14 * (1 - splash)} fill="#fff" />; })}
        {lt < 1.05 ? <Chukka x={540} y={y} s={1.2} t={0} mood="wow" /> : <Chukka x={540} y={lerp(1180, 1080, e01((lt - 1.2) / 0.4))} s={lerp(0.5, 1.6, backOut((lt - 1.2) / 0.5))} t={t} mood="wow" />}
      </svg>
      <Kinetic lt={lt} at={0.15} y={280} size={86} color="#FFF6E4" words={[{w: 'మీ'}, {w: 'ఇంట్లో'}, {w: 'నల్లా'}, {w: 'నీళ్లు…'}]} />
      <BigPop lt={lt} at={1.1} y={480}>
        <span style={{fontFamily: brand.font, fontWeight: 900, fontSize: 210, color: PAL.hi, textShadow: `8px 8px 0 ${PAL.terraD}`}}>186</span>
        <span style={{fontFamily: TE, fontWeight: 900, fontSize: 72, color: PAL.hi, marginLeft: 10}}>కి.మీ.</span>
      </BigPop>
      <Kinetic lt={lt} at={1.5} step={0.12} y={760} size={60} color="#FFF6E4" words={[{w: 'ప్రయాణం'}, {w: 'చేసి'}, {w: 'వచ్చాయా?', hi: true}]} />
      <Sub en="DID YOUR TAP WATER TRAVEL 186 KM?" lt={lt} at={1.8} y={1520} color="#FFF6E4" />
    </AbsoluteFill>
  );
};

type VSeg = {at: number; yr: string; words: Wd[]; en: string};
const VSEGS: VSeg[] = [
  {at: 0, yr: '1908', words: [{w: 'మూసీ'}, {w: 'వరదలు', hi: true}], en: 'THE GREAT MUSI FLOOD'},
  {at: 5.5, yr: '1908', words: [{w: 'ఈ విపత్తు'}, {w: 'మళ్లీ'}, {w: 'జరగకుండా', hi: true}], en: 'SO IT NEVER HAPPENS AGAIN'},
  {at: 9.2, yr: '1908', words: [{w: 'రెండు'}, {w: 'జలాశయాలు', hi: true}, {w: 'నిర్మించారు'}], en: 'TWO RESERVOIRS WERE BUILT'},
  {at: 12.0, yr: '1920', words: [{w: 'ఉస్మాన్ సాగర్', hi: true}, {w: '(గండిపేట)'}], en: 'OSMAN SAGAR · 1920'},
  {at: 14.3, yr: '1927', words: [{w: 'హిమాయత్ సాగర్', hi: true}], en: 'HIMAYAT SAGAR · 1927'},
];
// a satellite photo card of a reservoir (EOX Sentinel-2 cloudless 2020)
const LakeCard: React.FC<{id: 'osman' | 'himayat'; x: number; y: number; size: number; o: number; t: number; rot?: number; year?: string}> = ({id, x, y, size, o, t, rot = 0, year}) => {
  if (o <= 0) return null;
  const te = id === 'osman' ? 'ఉస్మాన్ సాగర్' : 'హిమాయత్ సాగర్', en = id === 'osman' ? 'OSMAN SAGAR (GANDIPET)' : 'HIMAYAT SAGAR';
  return (
    <div style={{position: 'absolute', left: x, top: y, width: size, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${backOut(o)})`, background: '#fff', padding: 12, paddingBottom: 10, borderRadius: 10, boxShadow: '0 16px 30px rgba(43,29,20,.35)'}}>
      <div style={{width: size - 24, height: size - 24, overflow: 'hidden', borderRadius: 4, position: 'relative'}}>
        <Img src={staticFile(`hydwater/${id}.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1.08 + 0.04 * Math.sin(t * 0.4)})`}} />
        <div style={{position: 'absolute', left: 8, top: 8, background: 'rgba(0,0,0,.55)', color: '#fff', fontFamily: brand.font, fontWeight: 800, fontSize: Math.max(12, size / 30), padding: '2px 8px', borderRadius: 6, letterSpacing: 1}}>🛰 SATELLITE VIEW</div>
        {year && <div style={{position: 'absolute', right: 8, bottom: 8, background: PAL.hi, color: PAL.ink, fontFamily: brand.font, fontWeight: 900, fontSize: size / 9, padding: '0 12px', borderRadius: 8}}>{year}</div>}
      </div>
      <div style={{fontFamily: TE, fontWeight: 900, fontSize: size / 11, color: PAL.ink, lineHeight: 1.25, marginTop: 6, textAlign: 'center'}}>{te}</div>
      <div style={{fontFamily: brand.font, fontWeight: 900, fontSize: Math.max(13, size / 26), color: C.lakes, letterSpacing: 2, textAlign: 'center'}}>{en}</div>
    </div>
  );
};

// city on both banks: houses and trees that the 1908 flood sweeps away
const FLOOD_OBJ: {x: number; kind: 'house' | 'tree'; s: number}[] = [
  {x: 40, kind: 'tree', s: 1}, {x: 120, kind: 'house', s: 1}, {x: 230, kind: 'tree', s: 0.9}, {x: 290, kind: 'house', s: 0.85},
  {x: 800, kind: 'house', s: 0.9}, {x: 880, kind: 'tree', s: 1.1}, {x: 960, kind: 'house', s: 1}, {x: 1050, kind: 'tree', s: 0.9},
];
const House: React.FC<{s: number}> = ({s}) => (
  <g transform={`scale(${s})`}><rect x={-45} y={-80} width={90} height={80} fill="#D8C4A0" stroke={PAL.ink} strokeWidth={4} /><path d="M-56 -80 L0 -124 L56 -80Z" fill="#9A5A3A" stroke={PAL.ink} strokeWidth={4} /><rect x={-14} y={-44} width={28} height={44} fill="#6A4A2A" /><rect x={-36} y={-66} width={18} height={16} fill="#5A6A7A" /></g>
);
const Tree: React.FC<{s: number}> = ({s}) => (
  <g transform={`scale(${s})`}><rect x={-8} y={-90} width={16} height={90} fill="#6A4A2A" /><circle cx={0} cy={-110} r={46} fill="#5E7A3A" stroke={PAL.ink} strokeWidth={3} /><circle cx={-28} cy={-92} r={28} fill="#6E8A44" /><circle cx={26} cy={-96} r={30} fill="#6E8A44" /></g>
);
const VintageFlood: React.FC<Ctx> = ({t, lt}) => {
  // 1908: the Musi overflows, a wave surges through the city and sweeps away houses and trees; then it recedes and a stone dam rises
  const recede = e01((lt - 6) / 2);
  const chan = lerp(1330, 1090, e01(lt / 0.8)), over = lerp(1060, 930, e01((lt - 0.6) / 1.4)) ;
  const wf = -200 + 700 * (lt - 0.6); // the surge front moving across the city
  const lvlCity = lerp(over, 1100, recede), lvlChan = lerp(chan, 1300, recede);
  const bund = e01((lt - 9.0) / 2.3), rebuild = e01((lt - 11.2) / 1);
  const si = VSEGS.reduce((a, g, i) => (lt >= g.at ? i : a), 0), seg = VSEGS[si], segT = lt - seg.at;
  const yrAt = VSEGS.slice(0, si + 1).reduce((a, g, i) => (i === 0 || g.yr !== VSEGS[i - 1].yr ? g.at : a), 0);
  const storm = 1 - recede, flash = lt > 0.25 && lt < 0.4 ? 1 : lt > 1.9 && lt < 2.0 ? 0.7 : 0;
  const front = Math.min(1180, Math.max(-20, wf));
  return (
    <AbsoluteFill style={{filter: 'sepia(0.5) contrast(1.06)'}}>
      <Paper c="#EBD9B4" c2="#C9A878" />
      <AbsoluteFill style={{background: `rgba(40,50,60,${0.35 * storm})`}} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <g transform={`translate(540 1060) scale(${lerp(1.7, 1, e01((lt - 7) / 1.6))}) translate(-540 ${-1060 + lerp(-60, 0, e01((lt - 7) / 1.6))})`}>
        {/* far skyline of the old city */}
        {Array.from({length: 12}).map((_, i) => <rect key={i} x={i * 95 - 20} y={1000 - 40 - rnd(i, 4) * 60} width={80} height={100 + rnd(i, 4) * 60} fill="#B49A74" opacity={0.6} />)}
        {/* rain */}
        {storm > 0.05 && Array.from({length: 90}).map((_, i) => { const yy = ((t * 1100 + rnd(i, 3) * 1600) % 1400) + 150; return <path key={i} d={`M${rnd(i, 5) * 1100} ${yy} l-16 50`} stroke="#4A5A6A" strokeWidth={3} opacity={0.55 * storm} />; })}
        {/* banks and channel */}
        <path d="M-20 1060 L300 1060 L400 1360 L680 1360 L780 1060 L1100 1060 L1100 1920 L-20 1920Z" fill="#8A6A44" />
        {/* houses and trees: standing, then lifted and carried by the current once the surge reaches them */}
        {FLOOD_OBJ.map((o, i) => {
          const hit = 0.6 + (o.x + 200) / 700, dt = lt - hit, sp = 170 + rnd(i, 3) * 90, dir = 1;
          if (dt <= 0 || recede > 0.99) {
            const show = dt <= 0 ? 1 : 0;
            return <g key={i} transform={`translate(${o.x} 1060)`} opacity={show || rebuild}>{o.kind === 'house' ? <House s={o.s * 1.1} /> : <Tree s={o.s * 1.1} />}</g>;
          }
          const lift = e01(dt / 0.5), x = o.x + sp * dt * dir + 40 * Math.sin(dt * 2 + i), y = lerp(1060, lvlCity + 30, lift) + Math.sin(t * 3 + i) * 10;
          const rot = Math.max(-80, Math.min(80, (i % 2 ? 1 : -1) * 35 * dt));
          if (x > 1300) return null;
          return <g key={i} transform={`translate(${x} ${y}) rotate(${rot})`} opacity={1 - recede}>{o.kind === 'house' ? <House s={o.s * 1.1} /> : <Tree s={o.s * 1.1} />}</g>;
        })}
        {/* the river channel filling up */}
        <path d={`M${400 - 100 * e01((1330 - lvlChan) / 270)} ${lvlChan} L${680 + 100 * e01((1330 - lvlChan) / 270)} ${lvlChan} L680 1360 L400 1360Z`} fill="#4E7E98" opacity={0.95} />
        {/* the flood over the city, up to the surge front */}
        {lt > 0.6 && storm > 0.01 && (
          <g opacity={recede > 0 ? 1 - recede * 0.6 : 1}>
            <path d={`M-20 ${lvlCity} ${Array.from({length: 14}).map((_, j) => { const x = -20 + (front + 20) * (j + 1) / 14; return `L${x} ${lvlCity + Math.sin(t * 4 + j) * 10}`; }).join(' ')} L${front} ${lvlCity} Q${front + 60} ${lvlCity - 40} ${front + 30} ${lvlCity + 60} L${front + 10} 1062 L-20 1062Z`} fill="#4E7E98" opacity={0.92} />
            {/* the curling surge front with foam */}
            {wf > -20 && wf < 1200 && <g transform={`translate(${front} ${lvlCity})`}>
              <path d="M-40 -10 Q30 -90 70 -20 Q40 -40 20 0 Z" fill="#E8F4F8" opacity={0.9} />
              {Array.from({length: 7}).map((_, j) => <circle key={j} cx={20 + rnd(j, 3) * 60} cy={-30 + rnd(j, 5) * 90 + Math.sin(t * 9 + j) * 6} r={8 + rnd(j, 7) * 10} fill="#fff" opacity={0.8} />)}
            </g>}
            {/* current streaks and floating planks */}
            {Array.from({length: 12}).map((_, j) => { const x = ((t * 260 + j * 120) % 1400) - 150; return x < front ? <path key={j} d={`M${x} ${lvlCity + 30 + (j % 4) * 26} l90 0`} stroke="#fff" strokeWidth={4} opacity={0.55} strokeLinecap="round" /> : null; })}
            {Array.from({length: 6}).map((_, j) => { const x = ((t * 210 + j * 230) % 1400) - 150; return x < front ? <rect key={`p${j}`} x={x} y={lvlCity + 6 + (j % 3) * 18 + Math.sin(t * 3 + j) * 6} width={70} height={12} rx={4} fill="#7A5A3A" transform={`rotate(${(j % 2 ? 10 : -14) + Math.sin(t * 2 + j) * 8} ${x + 35} ${lvlCity + 12})`} /> : null; })}
          </g>
        )}
        {/* lightning */}
        {flash > 0 && <rect width={W} height={H} fill="#fff" opacity={0.35 * flash} />}
        {flash > 0 && <path d="M760 160 L700 380 L760 380 L690 620" stroke="#fff" strokeWidth={10} fill="none" strokeLinejoin="round" />}
        <g transform={`translate(540 1360) scale(1 ${bund})`}>
          <path d="M-330 0 L-290 -330 L290 -330 L330 0Z" fill="#B8A27A" stroke={PAL.ink} strokeWidth={6} />
          {Array.from({length: 6}).map((_, r) => Array.from({length: 8}).map((_, c) => <rect key={`${r}-${c}`} x={-280 + c * 70 + (r % 2) * 35 - 35} y={-320 + r * 54} width={66} height={50} fill="none" stroke="#8A7650" strokeWidth={3} />))}
        </g>
        {bund > 0.9 && <path d="M220 1030 L860 1030 L840 1060 L240 1060Z" fill="#5E8EA8" opacity={e01((lt - 10.5) / 1)} />}
        </g>
      </svg>
      <div style={{position: 'absolute', top: 250, left: 0, right: 0, textAlign: 'center', perspective: 800}}>
        <div style={{display: 'inline-block', fontFamily: brand.font, fontWeight: 900, fontSize: 190, color: PAL.ink, transform: `rotateX(${(1 - e01((lt - yrAt) / 0.3)) * 90}deg)`, textShadow: '0 0 12px rgba(235,217,180,.9)'}}>{seg.yr}</div>
      </div>
      <Kinetic lt={segT} at={0.05} y={500} size={60} words={seg.words} />
      <Sub en={seg.en} lt={segT} at={0.2} y={610} />
      {lt > 12.0 && <div style={{filter: 'sepia(0) saturate(1.6)'}}><LakeCard id={lt < 14.3 ? 'osman' : 'himayat'} x={540} y={1440} size={560} o={(segT - 0.15) / 0.35} t={t} rot={lt < 14.3 ? -3 : 3} year={lt < 14.3 ? '1920' : '1927'} /></div>}
    </AbsoluteFill>
  );
};

// "కానీ ఇప్పుడు ఒక కొత్త సమస్య": a warning card
const ProblemCard: React.FC<Ctx> = ({t, lt}) => (
  <AbsoluteFill>
    <Paper c="#5A2A1A" c2="#2A140C" />
    <svg width={W} height={H} style={{position: 'absolute'}}>
      <g transform={`translate(540 980) scale(${backOut((lt - 0.3) / 0.4)}) rotate(${Math.sin(t * 6) * 2})`}>
        <path d="M0 -230 L250 200 L-250 200 Z" fill={PAL.hi} stroke="#fff" strokeWidth={14} strokeLinejoin="round" />
        <rect x={-18} y={-110} width={36} height={200} rx={18} fill={PAL.ink} />
        <circle cx={0} cy={145} r={22} fill={PAL.ink} />
      </g>
      <Chukka x={850} y={1480} s={1.1} t={t} mood="worried" />
    </svg>
    <Kinetic lt={lt} at={0.1} y={300} size={72} color="#FFF6E4" words={[{w: 'కానీ'}, {w: 'అసలు'}, {w: 'సమస్య', hi: true}, {w: 'ఇక్కడే'}]} step={0.3} />
    <Sub en="BUT HERE IS WHERE THE REAL PROBLEM STARTS" lt={lt} at={0.8} y={480} color="#FFF6E4" />
  </AbsoluteFill>
);

// "వచ్చే 200 రోజులు చాలా కీలకం": a countdown strip from Dec 2026 to the June 2027 rains
const Days200: React.FC<Ctx> = ({t, lt}) => {
  const n = Math.round(200 * e01((lt - 0.3) / 1.6)), p = e01((lt - 0.6) / 2.6);
  return (
    <AbsoluteFill>
      <Paper c="#F3E6CF" c2="#E0C08C" />
      <BigPop lt={lt} at={0.2} y={420}>
        <span style={{fontFamily: brand.font, fontWeight: 900, fontSize: 260, color: PAL.terra, textShadow: `8px 8px 0 ${PAL.ink}`}}>{n}</span>
        <div style={{fontFamily: TE, fontWeight: 900, fontSize: 72, color: PAL.ink, marginTop: -20}}>రోజులు</div>
      </BigPop>
      <div style={{position: 'absolute', left: 90, right: 90, top: 1140}}>
        <div style={{height: 30, background: '#fff', borderRadius: 15, border: `5px solid ${PAL.ink}`, overflow: 'hidden'}}><div style={{height: '100%', width: `${p * 100}%`, background: `linear-gradient(90deg, ${PAL.terra}, ${PAL.water})`}} /></div>
        <div style={{display: 'flex', justifyContent: 'space-between', marginTop: 12, fontFamily: brand.font, fontWeight: 900, fontSize: 32, color: PAL.ink}}><span>DEC 2026</span><span>JUN 2027 🌧️</span></div>
      </div>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <g opacity={e01((lt - 2.6) / 0.5)}>
          {Array.from({length: 14}).map((_, i) => { const yy = 1330 + ((t * 300 + i * 47) % 260); return <path key={i} d={`M${780 + (i % 7) * 30} ${yy} l-8 26`} stroke={PAL.water} strokeWidth={5} strokeLinecap="round" />; })}
        </g>
      </svg>
      <Kinetic lt={lt} at={0.6} y={1460} size={62} words={[{w: 'వచ్చే'}, {w: '200'}, {w: 'రోజులు'}, {w: 'చాలా'}, {w: 'కీలకం', hi: true}]} step={0.2} />
      <Sub en="THE NEXT 200 DAYS ARE CRUCIAL · WATER BOARD" lt={lt} at={1.2} y={1660} />
    </AbsoluteFill>
  );
};

// hospital-monitor heartbeat line ("lifeline"): spikes drawn left to right with a glowing head, repeating
const ECG_PTS: [number, number][] = (() => { const o: [number, number][] = []; for (let b = 0; b < 4; b++) { const x0 = b * 280; o.push([x0, 0], [x0 + 90, 0], [x0 + 110, -24], [x0 + 130, 0], [x0 + 150, 0], [x0 + 165, 30], [x0 + 185, -150], [x0 + 205, 70], [x0 + 222, 0], [x0 + 250, 0], [x0 + 268, -30], [x0 + 280, 0]); } return o; })();
const HeartLine: React.FC<{lt: number; t: number; y: number; o: number}> = ({lt, t, y, o}) => {
  const sweep = (lt * 0.55) % 1.15, head = Math.min(1, sweep);
  const [hx, hy] = polyAt(ECG_PTS, head);
  const d = ECG_PTS.map(([x, yy], i) => `${i ? 'L' : 'M'}${x} ${yy}`).join(' ');
  const beat = Math.max(0, Math.sin(t * Math.PI * 2 * 1.2)) ** 8;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: y - 150, height: 300, opacity: o}}>
      <div style={{position: 'absolute', inset: '0 40px', background: 'rgba(14,26,20,.88)', borderRadius: 28, border: '6px solid #fff', overflow: 'hidden'}}>
        <svg width={1000} height={300} style={{position: 'absolute', left: 0, top: 0}}>
          {Array.from({length: 26}).map((_, i) => <path key={`v${i}`} d={`M${i * 40} 0 L${i * 40} 300`} stroke="#2E5A44" strokeWidth={1} />)}
          {Array.from({length: 8}).map((_, i) => <path key={`h${i}`} d={`M0 ${i * 40} L1000 ${i * 40}`} stroke="#2E5A44" strokeWidth={1} />)}
          <g transform="translate(-60 170) scale(0.96 1)">
            <path d={d} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - head} fill="none" stroke="#4CFF9A" strokeWidth={7} strokeLinejoin="round" style={{filter: 'drop-shadow(0 0 8px #4CFF9A)'}} />
            {head < 1 && <circle cx={hx} cy={hy} r={10} fill="#DFFFEA" style={{filter: 'drop-shadow(0 0 12px #4CFF9A)'}} />}
          </g>
          <text x={900} y={60} textAnchor="end" fontFamily={brand.font} fontWeight={900} fontSize={34} fill="#4CFF9A">♥ <tspan fontSize={34 + 8 * beat}>72</tspan></text>
        </svg>
      </div>
      <div style={{position: 'absolute', left: 60, top: -70, fontFamily: TE, fontWeight: 900, fontSize: 48, color: PAL.ink, background: PAL.hi, padding: '0 16px', borderRadius: 10}}>సిటీకి lifeline<span style={{fontFamily: brand.font, fontSize: 20, letterSpacing: 2, marginLeft: 14}}>THE CITY'S LIFELINE</span></div>
    </div>
  );
};

const Postcard: React.FC<Ctx & {lifeAt?: number}> = ({t, lt, lifeAt = 2.2}) => (
  <AbsoluteFill>
    <Paper c="#E8D2A8" c2="#B88A52" />
    <div style={{position: 'absolute', left: 90, top: 360, width: 900, height: 1120, background: '#FFF8EA', padding: 26, boxSizing: 'border-box', transform: `rotate(${-3 + 2 * e01(lt / 1)}deg) scale(${1 + 0.04 * lt / 6})`, boxShadow: '0 30px 60px rgba(43,29,20,.35)'}}>
      <div style={{position: 'relative', width: 848, height: 940, overflow: 'hidden', filter: 'sepia(0.7) saturate(0.85)'}}>
        <div style={{position: 'absolute', left: -116, top: -620, width: W, height: H}}><Gandipet t={t} lt={lt} /></div>
      </div>
      <div style={{fontFamily: brand.font, fontStyle: 'italic', fontWeight: 700, fontSize: 30, color: PAL.ink, marginTop: 22}}>Gandipet (Osman Sagar), Hyderabad</div>
      <div style={{position: 'absolute', right: 40, top: 40, width: 160, height: 160, borderRadius: 80, border: `7px double ${PAL.terra}`, color: PAL.terra, fontFamily: brand.font, fontWeight: 900, fontSize: 44, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(255,248,234,.75)', transform: `rotate(-14deg) scale(${backOut((lt - 0.8) / 0.3)})`}}>1920</div>
    </div>
    <Sticker x={540} y={240} te="1908 వరద తర్వాత కట్టారు" en="BUILT AFTER THE 1908 FLOOD" bg={PAL.ink} rot={2} o={(lt - 0.2) / 0.4} fg={PAL.hi} />
    <HeartLine lt={lt - lifeAt} t={t} y={1620} o={e01((lt - lifeAt) / 0.3)} />
  </AbsoluteFill>
);

const ThenNow: React.FC<Ctx> = ({lt}) => {
  // split screen: a few houses (then) vs a skyline (now); the demand bar rises
  const g = e01((lt - 0.3) / 2.2), need = e01((lt - 0.6) / 2.4);
  return (
    <AbsoluteFill>
      <Paper c="#F6E2BE" c2="#E8B97A" />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <rect x={0} y={1400} width={W} height={520} fill="#A8865A" />
        <path d="M540 380 L540 1400" stroke={PAL.ink} strokeWidth={6} strokeDasharray="20 14" />
        {[110, 260, 410].map((hx, i) => <g key={i} transform={`translate(${hx} 1400)`}><rect x={-45} y={-90} width={90} height={90} fill="#E8D4B0" stroke={PAL.ink} strokeWidth={5} /><path d="M-55 -90 L0 -140 L55 -90Z" fill="#B0603A" stroke={PAL.ink} strokeWidth={5} /></g>)}
        {Array.from({length: 7}).map((_, i) => { const h = (260 + rnd(i, 4) * 640) * e01((g - i * 0.06) / 0.7); return (
          <g key={i}><rect x={575 + i * 68} y={1400 - h} width={60} height={h} fill={i % 2 ? '#C77A4A' : '#9A5A34'} stroke={PAL.ink} strokeWidth={4} />
            {Array.from({length: Math.max(0, Math.floor(h / 46) - 1)}).map((_, k) => <rect key={k} x={585 + i * 68} y={1400 - h + 14 + k * 46} width={40} height={14} fill={PAL.hi} opacity={0.8} />)}</g>
        ); })}
      </svg>
      <div style={{position: 'absolute', top: 260, left: 0, width: 540, textAlign: 'center', fontFamily: TE, fontWeight: 900, fontSize: 72, color: PAL.ink}}>అప్పుడు<div style={{fontFamily: brand.font, fontSize: 30, letterSpacing: 3}}>THEN</div></div>
      <div style={{position: 'absolute', top: 260, left: 540, width: 540, textAlign: 'center', fontFamily: TE, fontWeight: 900, fontSize: 72, color: PAL.terra}}>ఇప్పుడు<div style={{fontFamily: brand.font, fontSize: 30, letterSpacing: 3}}>NOW</div></div>
      <div style={{position: 'absolute', left: 100, right: 100, top: 1560}}>
        <div style={{fontFamily: TE, fontWeight: 900, fontSize: 44, color: PAL.ink, textAlign: 'center'}}>సిటీ పెరిగింది → నీళ్ల అవసరం పెరిగింది</div>
        <div style={{height: 46, borderRadius: 23, background: '#fff', border: `5px solid ${PAL.ink}`, marginTop: 14, overflow: 'hidden'}}><div style={{width: `${8 + 92 * need}%`, height: '100%', background: `linear-gradient(90deg, ${PAL.waterL}, ${PAL.water})`}} /></div>
        <div style={{fontFamily: brand.font, fontWeight: 800, fontSize: 24, color: PAL.ink, textAlign: 'center', marginTop: 8, letterSpacing: 3}}>THE CITY GREW · SO DID ITS THIRST</div>
      </div>
    </AbsoluteFill>
  );
};

// Krishna: side section, water lifted uphill by pumps (schematic)
const PROFILE: [number, number][] = [[90, 1380], [260, 1350], [300, 1240], [470, 1215], [510, 1100], [690, 1080], [730, 960], [990, 940]];
const PUMPS: [number, number][] = [[280, 1295], [490, 1158], [710, 1020]];
const LiftSection: React.FC<Ctx> = ({t, lt}) => {
  const p = e01((lt - 0.6) / 3.6), [dx, dy] = polyAt(PROFILE, p);
  const pts = PROFILE.map((q) => q.join(',')).join(' ');
  return (
    <AbsoluteFill>
      <Paper c="#F2EAD8" c2="#DCC9A2" />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <path d="M-20 1420 L240 1400 L300 1290 L460 1265 L520 1150 L680 1130 L740 1010 L1100 990 L1100 1920 L-20 1920Z" fill="#C99A62" stroke={PAL.ink} strokeWidth={6} />
        <path d="M-20 1600 Q540 1530 1100 1600 L1100 1920 L-20 1920Z" fill="#A87A48" />
        <path d="M-20 1380 L190 1380 L165 1480 L-20 1490Z" fill={PAL.water} />
        {[0, 1].map((k) => <path key={k} d={`M${10 + ((t * 40 + k * 80) % 130)} ${1400 + k * 30} l36 0`} stroke="#fff" strokeWidth={4} opacity={0.7} />)}
        {Array.from({length: 5}).map((_, i) => { const h = 120 + rnd(i, 5) * 200; return <rect key={i} x={810 + i * 54} y={990 - h} width={48} height={h} fill={i % 2 ? '#C77A4A' : '#9A5A34'} stroke={PAL.ink} strokeWidth={4} />; })}
        <polyline points={pts} fill="none" stroke={PAL.ink} strokeWidth={36} strokeLinejoin="round" strokeLinecap="round" />
        <polyline points={pts} fill="none" stroke="#C8D2DA" strokeWidth={24} strokeLinejoin="round" strokeLinecap="round" />
        {p > 0 && <polyline points={pts} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} fill="none" stroke={C.krishna} strokeWidth={16} strokeLinejoin="round" strokeLinecap="round" />}
        {PUMPS.map(([px, py], i) => (
          <g key={i} transform={`translate(${px} ${py - 60})`}>
            <rect x={-56} y={-70} width={112} height={90} fill="#FFF6E4" stroke={PAL.ink} strokeWidth={5} />
            <path d="M-66 -70 L0 -112 L66 -70Z" fill={PAL.terra} stroke={PAL.ink} strokeWidth={5} />
            <g transform={`translate(0 -24) rotate(${t * (p > (i + 0.3) / 3.4 ? 420 : 30)})`}>{[0, 72, 144, 216, 288].map((a) => <path key={a} d="M0 0 Q14 -10 4 -28 Q-6 -14 0 0Z" fill={C.krishna} transform={`rotate(${a})`} />)}<circle r={6} fill={PAL.ink} /></g>
          </g>
        ))}
        {[0, 1, 2].map((i) => { const [px, py] = PUMPS[i]; return <path key={i} d={`M${px + 90} ${py - 20} l0 -80 M${px + 72} ${py - 78} l18 -22 l18 22`} stroke={PAL.terraD} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={e01((lt - 1 - i * 0.9) / 0.4)} />; })}
        {p > 0 && <Chukka x={dx} y={dy - 80} s={0.55} t={t} mood={p < 1 ? 'wow' : 'happy'} />}
      </svg>
      <div style={{position: 'absolute', top: 1500, left: 40, fontFamily: TE, fontWeight: 900, fontSize: 40, color: PAL.ink}}>నాగార్జునసాగర్<div style={{fontFamily: brand.font, fontSize: 20, letterSpacing: 2}}>NAGARJUNA SAGAR · ~180 m</div></div>
      <div style={{position: 'absolute', top: 1180, left: 560, fontFamily: TE, fontWeight: 900, fontSize: 30, color: PAL.ink, opacity: e01((lt - 1.4) / 0.4)}}>అక్కంపల్లి మీదుగా<div style={{fontFamily: brand.font, fontSize: 18, letterSpacing: 2}}>VIA AKKAMPALLY</div></div>
      <div style={{position: 'absolute', top: 600, right: 50, textAlign: 'right', fontFamily: TE, fontWeight: 900, fontSize: 44, color: PAL.ink}}>హైదరాబాద్<div style={{fontFamily: brand.font, fontSize: 22, letterSpacing: 2}}>HYDERABAD · ~500 m</div></div>
      <Kinetic lt={lt} at={0.1} y={220} size={68} words={[{w: 'కృష్ణా', hi: true}, {w: 'నీళ్లు'}, {w: 'కొండ'}, {w: 'ఎక్కుతాయి!'}]} />
      <Sub en="KRISHNA WATER IS PUMPED UPHILL TO THE CITY" lt={lt} at={0.6} y={400} />
      <BigPop lt={lt} at={4.2} y={1660}>
        <span style={{fontFamily: brand.font, fontWeight: 900, fontSize: 110, color: '#fff', WebkitTextStroke: `4px ${C.krishna}`, textShadow: `5px 5px 0 ${C.krishna}`}}>~270</span>
        <span style={{fontFamily: brand.font, fontWeight: 900, fontSize: 48, color: '#fff'}}> MGD</span>
        <div style={{fontFamily: TE, fontWeight: 900, fontSize: 34, color: '#fff'}}>రోజుకు దాదాపు 270 మిలియన్ గ్యాలన్లు</div>
      </BigPop>
    </AbsoluteFill>
  );
};

// a giant pipeline in perspective, with a see-through section showing the water rushing inside
const PP0: [number, number] = [170, 700], PP1: [number, number] = [1260, 1560], PR0 = 16, PR1 = 330;
const pAx = (u: number): [number, number, number] => [lerp(PP0[0], PP1[0], u), lerp(PP0[1], PP1[1], u), lerp(PR0, PR1, u)];
const PANG = Math.atan2(PP1[1] - PP0[1], PP1[0] - PP0[0]), PN: [number, number] = [-Math.sin(PANG), Math.cos(PANG)];
const pAt = (u: number, w: number): [number, number] => { const [x, y, r] = pAx(u); return [x + PN[0] * r * w, y + PN[1] * r * w]; };
const band = (u0: number, u1: number, w0: number, w1: number) => { const n = 16, a: string[] = [], b: string[] = []; for (let i = 0; i <= n; i++) { const u = lerp(u0, u1, i / n); a.push(pAt(u, w0).map((v) => v.toFixed(1)).join(',')); b.unshift(pAt(u, w1).map((v) => v.toFixed(1)).join(',')); } return 'M' + a.join(' L') + ' L' + b.join(' L') + 'Z'; };
const BigPipe: React.FC<Ctx & {from: [string, string]; to: [string, string]; color: string; km?: number; words: Wd[]; sub: string}> = ({t, lt, from, to, color, km, words, sub}) => {
  const UA = 0.38, UB = 0.86, deg = (PANG * 180) / Math.PI, fillP = e01((lt - 0.2) / 1.0);
  const rings = Array.from({length: 11}, (_, k) => (Math.pow(1.32, k) - 1) / (Math.pow(1.32, 10) - 1));
  return (
    <AbsoluteFill>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <defs>
          <linearGradient id="bp-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#F2A65A" /><stop offset="0.45" stopColor="#FFD58A" /><stop offset="1" stopColor="#FFEFC6" /></linearGradient>
          <linearGradient id="bp-w" gradientUnits="userSpaceOnUse" x1={pAt(0.6, -1)[0]} y1={pAt(0.6, -1)[1]} x2={pAt(0.6, 1)[0]} y2={pAt(0.6, 1)[1]}><stop offset="0" stopColor="#BFEFFF" /><stop offset="0.35" stopColor={PAL.waterL} /><stop offset="1" stopColor="#1559A8" /></linearGradient>
        </defs>
        <rect width={W} height={H} fill="url(#bp-sky)" />
        <circle cx={860} cy={420} r={90} fill="#FFF6D8" />
        <path d={ridge(760, 60, 7, 9)} fill="#A8B070" />
        <rect x={-20} y={760} width={1120} height={1200} fill="#9DB86A" />
        {Array.from({length: 9}).map((_, r) => <path key={r} d={`M-20 ${800 + r * r * 16} L1100 ${790 + r * r * 17}`} stroke="#B4C870" strokeWidth={4 + r} />)}
        {/* the source at the far end */}
        <ellipse cx={120} cy={712} rx={150} ry={26} fill={PAL.water} />
        <rect x={150} y={668} width={60} height={44} fill="#C9B48A" stroke={PAL.ink} strokeWidth={3} />
        {/* supports */}
        {rings.slice(1, 10).map((u, i) => { const [x, y, r] = pAx(u); return <path key={i} d={`M${x - r * 0.25} ${y + r * 0.9} L${x - r * 0.35} ${y + r * 0.9 + r * 1.3} L${x + r * 0.35} ${y + r * 0.9 + r * 1.3} L${x + r * 0.25} ${y + r * 0.9}Z`} fill="#B8A88A" stroke={PAL.ink} strokeWidth={Math.max(1, r / 40)} />; })}
        {/* steel body */}
        <path d={band(0, 1, -1, 1)} fill="#7E94A6" stroke={PAL.ink} strokeWidth={4} />
        <path d={band(0, 1, -0.75, -0.35)} fill="#C6D6E2" opacity={0.8} />
        <path d={band(0, 1, 0.45, 1)} fill="#4E6476" opacity={0.6} />
        {/* the see-through section: water rushing inside */}
        <path d={band(UA, UB, -0.86, 0.86)} fill="#123A5E" />
        <path d={band(UA, lerp(UA, UB, fillP), -0.86, 0.86)} fill="url(#bp-w)" />
        {Array.from({length: 26}).map((_, k) => { const v = (t * 0.55 + k / 26) % 1, u = lerp(UA, UB, v), w = -0.7 + 1.4 * rnd(k, 3); if (u > lerp(UA, UB, fillP)) return null; const [x, y] = pAt(u, w), r = pAx(u)[2]; const L = r * 0.5; return <path key={k} d={`M${x} ${y} l${Math.cos(PANG) * L} ${Math.sin(PANG) * L}`} stroke="#fff" strokeWidth={Math.max(2, r / 26)} strokeLinecap="round" opacity={0.75} />; })}
        {Array.from({length: 14}).map((_, k) => { const v = (t * 0.4 + rnd(k, 5)) % 1, u = lerp(UA, UB, v), w = -0.6 + 1.2 * rnd(k, 9) + Math.sin(t * 5 + k) * 0.05; if (u > lerp(UA, UB, fillP)) return null; const [x, y] = pAt(u, w), r = pAx(u)[2]; return <circle key={k} cx={x} cy={y} r={r * (0.04 + 0.04 * rnd(k, 2))} fill="none" stroke="#fff" strokeWidth={Math.max(1.5, r / 60)} opacity={0.8} />; })}
        {/* the glass and reflections */}
        <path d={band(UA, UB, -0.86, -0.55)} fill="#fff" opacity={0.18} />
        <path d={band(UA + 0.04, UB - 0.02, -0.62, -0.56)} fill="#fff" opacity={0.5} />
        {/* rings and flanges */}
        {rings.map((u, i) => { const [x, y, r] = pAx(u); const rim = Math.abs(u - UA) < 0.03 || Math.abs(u - UB) < 0.03; return <ellipse key={i} cx={x} cy={y} rx={r * 0.26} ry={r * (rim ? 1.04 : 1.01)} transform={`rotate(${deg} ${x} ${y})`} fill="none" stroke={rim ? '#3E5466' : '#5E7486'} strokeWidth={Math.max(2, r / (rim ? 9 : 18))} />; })}
        {[UA, UB].map((u, i) => { const [x, y, r] = pAx(u); return <ellipse key={`f${i}`} cx={x} cy={y} rx={r * 0.3} ry={r * 1.08} transform={`rotate(${deg} ${x} ${y})`} fill="none" stroke="#2E4050" strokeWidth={r / 7} />; })}
        {/* Chukka rides along inside */}
        {(() => { const v = e01((lt - 0.6) / 3.2), u = lerp(UA + 0.03, UB - 0.05, v), [x, y] = pAt(u, 0.05), r = pAx(u)[2]; return v > 0 && v < 1 ? <Chukka x={x} y={y} s={r / 150} t={t} mood="wow" rot={deg - 30} /> : null; })()}
        {/* flow arrows on the steel */}
        {[0.16, 0.25].map((u, i) => { const [x, y, r] = pAx(u); const ph = (t * 1.5 + i * 0.5) % 1; return <path key={i} d={`M${x - r * 0.4} ${y - r * 0.4} l${r * 0.4} ${r * 0.25} l${-r * 0.05} ${r * 0.45}`} stroke={color} strokeWidth={r / 6} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={0.5 + 0.5 * ph} />; })}
      </svg>
      <Sticker x={250} y={600} te={from[0]} en={from[1]} bg={color} rot={-4} o={(lt - 0.1) / 0.4} size={40} />
      <Sticker x={820} y={1800} te={`→ ${to[0]}`} en={to[1]} bg={PAL.ink} fg={PAL.hi} rot={-3} o={(lt - 1.2) / 0.4} size={46} />
      {km !== undefined && <div style={{position: 'absolute', left: 60, top: 1500, transform: `scale(${backOut((lt - 0.5) / 0.4)})`, transformOrigin: 'left top'}}><Odometer v={km} color={PAL.hi} /><span style={{fontFamily: brand.font, fontWeight: 900, fontSize: 56, color: PAL.ink, marginLeft: 12, verticalAlign: 'middle'}}>km</span></div>}
      <div style={{position: 'absolute', left: 0, right: 0, top: 130, height: 330, background: 'linear-gradient(rgba(242,166,90,.0), rgba(255,240,210,.0))'}} />
      <Kinetic lt={lt} at={0.2} y={170} size={60} words={words} step={0.3} />
      <Sub en={sub} lt={lt} at={0.6} y={380} />
    </AbsoluteFill>
  );
};

const Odometer: React.FC<{v: number; color: string}> = ({v, color}) => {
  const s = Math.floor(v).toString().padStart(3, '0'), frac = v - Math.floor(v);
  return (
    <div style={{display: 'inline-flex', gap: 8, verticalAlign: 'middle'}}>
      {s.split('').map((d, i) => {
        const f = i === 2 ? frac : 0;
        return (
          <div key={i} style={{width: 110, height: 150, overflow: 'hidden', background: PAL.ink, borderRadius: 14, border: '5px solid #fff', position: 'relative'}}>
            <div style={{position: 'absolute', top: -f * 150, left: 0, right: 0}}>
              {[d, String((+d + 1) % 10)].map((n, k) => <div key={k} style={{height: 150, lineHeight: '150px', textAlign: 'center', fontFamily: brand.font, fontWeight: 900, fontSize: 120, color}}>{n}</div>)}
            </div>
          </div>
        );
      })}
    </div>
  );
};

const Tank: React.FC<{x: number; v: number; max: number; fill: number; c: string; te: string; en: string}> = ({x, v, max, fill, c, te, en}) => {
  const h = 760 * (v / max), base = 1450, lvl = h * fill;
  return (
    <>
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <rect x={x - 100} y={base - h} width={200} height={h} rx={18} fill="#fff" stroke={PAL.ink} strokeWidth={6} />
        {lvl > 8 && <rect x={x - 94} y={base - lvl + 3} width={188} height={lvl - 6} rx={12} fill={c} />}
        {lvl > 8 && <path d={`M${x - 94} ${base - lvl + 6} q47 -12 94 0 q47 12 94 0`} fill="none" stroke="#fff" strokeWidth={4} opacity={0.7} />}
      </svg>
      <div style={{position: 'absolute', left: x - 120, width: 240, top: base - h - 80, textAlign: 'center', fontFamily: brand.font, fontWeight: 900, fontSize: 56, color: c, opacity: e01(fill * 2)}}>~{Math.round(v * fill)}</div>
      <div style={{position: 'absolute', left: x - 130, width: 260, top: base + 20, textAlign: 'center'}}>
        <div style={{fontFamily: TE, fontWeight: 900, fontSize: 32, color: PAL.ink, lineHeight: 1.25}}>{te}</div>
        <div style={{fontFamily: brand.font, fontWeight: 800, fontSize: 16, color: PAL.terraD, letterSpacing: 1}}>{en}</div>
      </div>
    </>
  );
};

const Gauge: React.FC<{v: number}> = ({v}) => {
  const a = (-180 + (v / 120) * 180) * Math.PI / 180, cx = 540, cy = 1120, r = 360, red = -Math.PI + (50 / 120) * Math.PI;
  return (
    <svg width={W} height={H} style={{position: 'absolute'}}>
      <path d={`M${cx - r} ${cy} A${r} ${r} 0 0 1 ${cx + r} ${cy}`} fill="none" stroke="#4A3428" strokeWidth={70} />
      <path d={`M${cx - r} ${cy} A${r} ${r} 0 0 1 ${cx + r * Math.cos(red)} ${cy + r * Math.sin(red)}`} fill="none" stroke="#E04A2E" strokeWidth={70} />
      {Array.from({length: 7}).map((_, i) => { const aa = -Math.PI + (i / 6) * Math.PI; return <g key={i}><path d={`M${cx + Math.cos(aa) * (r - 50)} ${cy + Math.sin(aa) * (r - 50)} L${cx + Math.cos(aa) * (r - 90)} ${cy + Math.sin(aa) * (r - 90)}`} stroke="#FFF6E4" strokeWidth={8} /><text x={cx + Math.cos(aa) * (r - 140)} y={cy + Math.sin(aa) * (r - 140) + 14} textAnchor="middle" fontFamily={brand.font} fontWeight={900} fontSize={38} fill="#FFF6E4">{i * 20}</text></g>; })}
      <path d={`M${cx} ${cy} L${cx + Math.cos(a) * (r - 40)} ${cy + Math.sin(a) * (r - 40)}`} stroke={PAL.hi} strokeWidth={16} strokeLinecap="round" />
      <circle cx={cx} cy={cy} r={34} fill={PAL.hi} stroke={PAL.ink} strokeWidth={6} />
    </svg>
  );
};

const SHARE = [
  {te: 'కృష్ణా', en: 'KRISHNA', v: 270, c: C.krishna},
  {te: 'గోదావరి', en: 'GODAVARI', v: 162, c: C.godavari},
  {te: 'సింగూర్ + మంజీర', en: 'SINGUR + MANJEERA', v: 109, c: C.manjeera},
  {te: 'జంట చెరువులు', en: 'TWIN LAKES', v: 35, c: C.lakes},
];
const ALL_PIPES = ['krishna', 'godavari', 'manjeera', 'osman', 'himayat'];
const HYD = xy('hyd');
const Ov: React.FC<{children: React.ReactNode}> = ({children}) => <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>{children}</svg>;

const GodavariMap: React.FC<Ctx> = ({t, lt}) => {
    const p = e01((lt - 2.2) / 5.8), [cx, cy] = polyAt(PIPE_XY.godavari, p), sw = 11.7;
    return (
      <AbsoluteFill>
        <Paper />
        <FlatMap t={t} cam={{cx: lerp(560, 470, e01(lt / 4)), cy: lerp(820, 900, e01(lt / 4)), z: 1.25}} rivers={[{id: 'godavari', p: 1}]} pipes={[{id: 'godavari', p}]} drops={lt > 8 ? [{id: 'godavari', n: 5}] : []}
          stations={[{at: xy('yellampally'), te: 'ఎల్లంపల్లి', en: 'YELLAMPALLY', o: (lt - 1.9) / 0.3, c: C.godavari}, {at: HYD, te: 'హైదరాబాద్', en: 'HYDERABAD', o: 1, big: true, side: -1}]}>
          {(map) => { const [x, y] = map(cx, cy); return p > 0 && p < 1 ? <Ov><Chukka x={x + 50} y={y - 50} s={0.6} t={t} mood="wow" rot={-20} /></Ov> : null; }}
        </FlatMap>
        <div style={{position: 'absolute', top: 1360, left: 0, right: 0, textAlign: 'center'}}>
          <Odometer v={lt > 8 ? 186 : 186 * p} color={PAL.hi} />
          <span style={{fontFamily: brand.font, fontWeight: 900, fontSize: 60, color: PAL.ink, marginLeft: 16, verticalAlign: 'middle'}}>km</span>
          <div><div style={{fontFamily: TE, fontWeight: 900, fontSize: 40, color: PAL.ink, marginTop: 12, background: lt > sw ? PAL.hi : 'transparent', display: 'inline-block', padding: '0 14px'}}>{lt < sw ? 'దాదాపు 186 కి.మీ. ప్రయాణం' : 'రోజుకు దాదాపు 160 MGD'}</div></div>
          <div style={{fontFamily: brand.font, fontWeight: 800, fontSize: 24, color: PAL.ink, letterSpacing: 2, marginTop: 4}}>{lt < sw ? 'ABOUT 186 KM JOURNEY' : 'ABOUT 160 MGD A DAY'}</div>
        </div>
        <Sticker x={540} y={300} te="రెండోది: గోదావరి నది" en="SECOND: THE GODAVARI · FROM THE NORTH" bg={C.godavari} o={(lt - 0.8) / 0.4} rot={3} />
      </AbsoluteFill>
    );
};

// NEWS HOOK A: "డిసెంబర్ 18న… మంజీరా జలాశయం నుంచి నీటి సరఫరా ఆగిపోయింది!"
const NewsManjeera: React.FC<Ctx> = ({t, lt}) => (
  <AbsoluteFill>
    <DryReservoir t={t} lt={lt + 6} level={0.12} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 560, background: 'linear-gradient(rgba(43,29,20,.85) 60%, rgba(43,29,20,0))'}} />
    <div style={{position: 'absolute', left: 70, top: 110, background: '#E04A2E', color: '#fff', fontFamily: brand.font, fontWeight: 900, fontSize: 30, letterSpacing: 3, padding: '6px 18px', borderRadius: 8, opacity: e01(lt / 0.2) * (0.75 + 0.25 * Math.sin(t * 8))}}>● తాజా వార్త · LATEST</div>
    <Kinetic lt={lt} at={0.2} y={190} size={70} color="#FFF6E4" words={[{w: 'డిసెంబర్ 18న', hi: true}, {w: 'మంజీరా'}, {w: 'నుంచి'}, {w: 'నీటి సరఫరా'}, {w: 'ఆగిపోయింది!', hi: true}]} step={0.55} />
    <div style={{position: 'absolute', left: 90, top: 640, width: 260, transform: `rotate(-5deg) scale(${backOut((lt - 0.5) / 0.35)})`, background: '#fff', borderRadius: 18, border: `6px solid ${PAL.ink}`, overflow: 'hidden', textAlign: 'center', boxShadow: '0 12px 0 rgba(0,0,0,.25)'}}>
      <div style={{background: '#E04A2E', color: '#fff', fontFamily: brand.font, fontWeight: 900, fontSize: 40, lineHeight: '64px'}}>DEC</div>
      <div style={{fontFamily: brand.font, fontWeight: 900, fontSize: 130, color: PAL.ink, lineHeight: '140px'}}>18</div>
      <div style={{fontFamily: TE, fontWeight: 900, fontSize: 34, color: PAL.ink, paddingBottom: 10}}>శుక్రవారం · 2026</div>
    </div>
    <div style={{position: 'absolute', left: 560, top: 1010, transform: `translate(-50%,-50%) rotate(-9deg) scale(${backOut((lt - 3.0) / 0.3)})`, border: '10px solid #E04A2E', color: '#E04A2E', background: 'rgba(255,255,255,.94)', borderRadius: 16, padding: '8px 30px', textAlign: 'center', whiteSpace: 'nowrap'}}>
      <div style={{fontFamily: TE, fontWeight: 900, fontSize: 64}}>సరఫరా నిలిపివేశారు</div>
      <div style={{fontFamily: brand.font, fontWeight: 900, fontSize: 30, letterSpacing: 3}}>MANJEERA → HYDERABAD · STOPPED</div>
    </div>
    <Ov><Chukka x={820} y={1620} s={1} t={t} mood="worried" /></Ov>
    <Sub en="DRINKING-WATER PUMPING FROM MANJEERA STOPPED · 18 DEC 2026" lt={lt} at={1.2} y={1840} color="#2B1D14" />
  </AbsoluteFill>
);

// NEWS HOOK B: "ఈ నెలాఖరు లేదా జనవరి మొదటి వారంలో సింగూరు నుంచి కూడా… ఆగిపోయే ప్రమాదం ఉంది"
const NewsSingur: React.FC<Ctx> = ({t, lt}) => {
  const warn = 0.5 + 0.5 * Math.sin(t * 7);
  return (
    <AbsoluteFill>
      <Paper />
      <FlatMap t={t} cam={{cx: lerp(330, 300, e01(lt / 5)), cy: 1050, z: 2.3}} rivers={[{id: 'manjira', p: 1}]} pipes={[{id: 'krishna', p: 1}, {id: 'godavari', p: 1}, {id: 'manjeera', p: 1, grey: true, o: 0.75}, {id: 'osman', p: 1, w: 12}, {id: 'himayat', p: 1, w: 12}]}
        drops={[{id: 'krishna', n: 3, speed: 0.3}, {id: 'godavari', n: 3, speed: 0.3}]}
        stations={[{at: xy('singur'), te: 'సింగూర్', en: 'SINGUR', o: 1, c: lt > 1.2 ? (warn > 0.5 ? '#E04A2E' : C.manjeera) : C.manjeera, side: -1, big: lt > 1.2}, {at: xy('manjeera'), te: 'మంజీర', en: 'MANJEERA · STOPPED', o: 1, c: '#9A8F84', dy: 60}, {at: HYD, te: 'హైదరాబాద్', en: 'HYDERABAD', o: 1, big: true}]}>
        {(map) => { const [mx, my] = map(...xy('manjeera')), [sx, sy] = map(...xy('singur')); return <>
          <div style={{position: 'absolute', left: mx, top: my, transform: 'translate(-50%,-50%)', fontFamily: brand.font, fontWeight: 900, fontSize: 130, color: '#E04A2E', textShadow: '0 4px 0 #fff'}}>✕</div>
          <div style={{position: 'absolute', left: sx + 90, top: sy - 120, transform: `translate(-50%,-50%) scale(${1 + 0.15 * warn})`, fontSize: 120, opacity: e01((lt - 1.2) / 0.3)}}>⚠️</div>
        </>; }}
      </FlatMap>
      <Kinetic lt={lt} at={0.1} y={200} size={66} words={[{w: 'సింగూరు'}, {w: 'కూడా', hi: true}, {w: 'ఆగిపోయే'}, {w: 'ప్రమాదం!'}]} step={0.45} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 1440, display: 'flex', justifyContent: 'center', gap: 28, alignItems: 'center'}}>
        {[['DEC 27–30', 'ఈ నెలాఖరు', 2.2], ['JAN · WEEK 1', 'జనవరి మొదటి వారం', 3.2]].map(([en, te, at], i) => <React.Fragment key={i}>
          {i === 1 && <div style={{fontFamily: TE, fontWeight: 900, fontSize: 46, color: PAL.ink, opacity: e01((lt - 2.9) / 0.3)}}>లేదా</div>}
          <div style={{transform: `rotate(${i ? 3 : -3}deg) scale(${backOut((lt - (at as number)) / 0.35)})`, background: '#fff', border: `6px solid ${PAL.ink}`, borderRadius: 18, overflow: 'hidden', textAlign: 'center', width: 330}}>
            <div style={{background: C.manjeera, color: '#fff', fontFamily: brand.font, fontWeight: 900, fontSize: 40, lineHeight: '66px'}}>{en}</div>
            <div style={{fontFamily: TE, fontWeight: 900, fontSize: 38, color: PAL.ink, padding: '8px 0'}}>{te}</div>
          </div>
        </React.Fragment>)}
      </div>
      <Sub en="SINGUR SUPPLY MAY ALSO STOP · END OF DEC OR FIRST WEEK OF JAN" lt={lt} at={0.8} y={1740} />
    </AbsoluteFill>
  );
};

// "నీటిని వృథా చేయకండి · చెత్త వేయకండి · నీళ్లు లేకపోతే నగరం ఎంత పెద్దదైనా ఉపయోగం లేదు"
const Conserve: React.FC<Ctx> = ({t, lt}) => {
  const card = (i: number, at: number, te: string, en: string, icon: React.ReactNode) => (
    <div key={i} style={{position: 'absolute', left: 80, right: 80, top: 330 + i * 430, height: 380, background: '#fff', borderRadius: 30, border: `6px solid ${PAL.ink}`, display: 'flex', alignItems: 'center', transform: `translateX(${(1 - backOut((lt - at) / 0.45)) * (i ? 1200 : -1200)}px) rotate(${i ? 1.5 : -1.5}deg)`, boxShadow: '0 12px 0 rgba(43,29,20,.2)'}}>
      <svg width={340} height={360} viewBox="0 0 340 360" style={{flex: 'none'}}>
        {icon}
        <g transform={`translate(170 180) scale(${backOut((lt - at - 0.9) / 0.3)})`}><circle r={140} fill="none" stroke="#E04A2E" strokeWidth={22} /><path d="M-99 -99 L99 99" stroke="#E04A2E" strokeWidth={22} /></g>
      </svg>
      <div style={{paddingRight: 30}}>
        <div style={{fontFamily: TE, fontWeight: 900, fontSize: 56, color: PAL.ink, lineHeight: 1.3}}>{te}</div>
        <div style={{fontFamily: brand.font, fontWeight: 900, fontSize: 24, color: PAL.terra, letterSpacing: 2, marginTop: 8}}>{en}</div>
      </div>
    </div>
  );
  const sp = (t * 600) % 60;
  return (
    <AbsoluteFill>
      <Paper c="#FFE3B0" c2="#E8A95A" />
      {card(0, 0.2, 'నీటిని వృథా చేయకండి', "DON'T WASTE WATER", <>
        <rect x={60} y={60} width={110} height={44} rx={10} fill="#C8D2DA" stroke={PAL.ink} strokeWidth={6} />
        <path d="M150 82 L200 82 Q220 82 220 104 L220 120" fill="none" stroke={PAL.ink} strokeWidth={30} strokeLinecap="round" />
        <path d="M150 82 L200 82 Q220 82 220 104 L220 120" fill="none" stroke="#C8D2DA" strokeWidth={18} strokeLinecap="round" />
        <rect x={210} y={130} width={20} height={150} fill={PAL.waterL} />
        {[0, 1, 2].map((k) => <circle key={k} cx={220 + (k - 1) * 26} cy={130 + ((sp + k * 20) % 60) * 2.5} r={7} fill={PAL.water} />)}
        <path d="M150 230 L290 230 L276 330 L164 330 Z" fill={PAL.water} stroke={PAL.ink} strokeWidth={6} />
        <path d={`M150 230 Q130 ${260 + 10 * Math.sin(t * 6)} 136 330`} stroke={PAL.waterL} strokeWidth={10} fill="none" />
        <path d={`M290 230 Q310 ${260 + 10 * Math.cos(t * 6)} 304 330`} stroke={PAL.waterL} strokeWidth={10} fill="none" />
      </>)}
      {card(1, 3.0, 'నదులు, చెరువుల్లో చెత్త వేయకండి', "DON'T DUMP WASTE IN RIVERS AND LAKES", <>
        <ellipse cx={170} cy={230} rx={150} ry={70} fill={PAL.water} stroke={PAL.ink} strokeWidth={6} />
        {[[110, 215, -30], [180, 245, 20], [235, 210, 60]].map(([x, y, r], k) => <g key={k} transform={`translate(${x} ${y + 4 * Math.sin(t * 3 + k)}) rotate(${r})`}><rect x={-12} y={-30} width={24} height={60} rx={8} fill="#E9F2F2" stroke={PAL.ink} strokeWidth={4} /><rect x={-6} y={-40} width={12} height={12} fill="#E04A2E" /></g>)}
        <path d="M60 120 Q80 70 120 110 Q140 60 170 100" fill="#8A8F84" stroke={PAL.ink} strokeWidth={4} />
      </>)}
      <svg width={W} height={H} style={{position: 'absolute', opacity: e01((lt - 5.8) / 0.4)}}>
        {[[120, 260], [230, 330], [340, 230], [450, 380], [580, 280], [690, 350], [800, 250], [910, 310]].map(([x, h], k) => <rect key={k} x={x - 50} y={1700 - h} width={96} height={h} fill={lerp(0, 1, e01((lt - 6.6) / 1.5)) > 0.5 ? '#9A8F84' : PAL.terraD} opacity={0.9} />)}
      </svg>
      <Kinetic lt={lt} at={6.0} y={1170} size={58} words={[{w: 'నీళ్లు'}, {w: 'లేకపోతే…', hi: true}, {w: 'నగరం'}, {w: 'ఎంత'}, {w: 'పెద్దదైనా'}, {w: 'ఉపయోగం లేదు!', hi: true}]} step={0.35} />
    </AbsoluteFill>
  );
};

const SHOTS: ShotDef[] = [
  {from: T.hook, render: (c) => <NewsManjeera {...c} />},
  {from: T.singur, tr: 'iris', at: [300, 1000], render: (c) => <NewsSingur {...c} />},
  // "మరి ఈ రెండు జలాశయాల నుంచి నీళ్లు రాకపోతే… హైదరాబాద్‌కి తాగునీరు ఎక్కడి నుంచి వస్తుంది?"
  {from: T.question, tr: 'wave', render: (c) => <RiverTap {...c} dur={T.lakes - T.question} words={[{w: 'మరి'}, {w: 'ఈ రెండూ'}, {w: 'ఆగిపోతే…'}, {w: 'తాగునీరు'}, {w: 'ఎక్కడి నుంచి?', hi: true}]} sub="IF BOTH STOP, WHERE DOES HYDERABAD'S DRINKING WATER COME FROM?" />},
  {from: T.lakes, tr: 'wave', render: ({t, lt}) => {
    const k = e01(lt / 3), cx = lerp(HYD[0], 334, k), cy = lerp(HYD[1], 1103, k), z = lerp(2.5, 9.5, k);
    const oO = (lt - 4.9) / 0.4, oH = (lt - 6.4) / 0.4;
    return (
      <AbsoluteFill style={{filter: 'sepia(0.25)'}}>
        <Paper />
        <FlatMap t={t} cam={{cx, cy, z}} rivers={[{id: 'musi', p: 1}]} stations={[{at: HYD, te: 'హైదరాబాద్', en: 'HYDERABAD', o: 1, big: true, dy: -10}, {at: xy('osman'), te: 'ఉస్మాన్ సాగర్', en: 'OSMAN SAGAR (GANDIPET)', o: oO, c: C.lakes, side: -1, dy: -110}, {at: xy('himayat'), te: 'హిమాయత్ సాగర్', en: 'HIMAYAT SAGAR', o: oH, c: C.lakes, side: -1, dy: 110}]}>
          {(map) => <Ov>{[['osman', oO, 11, 6], ['himayat', oH, 8, 7]].map(([id, o, rx, ry]) => { const [x, y] = map(...xy(id as string)); const g = backOut(o as number); return <g key={id as string}><ellipse cx={x} cy={y} rx={(rx as number) * z * g} ry={(ry as number) * z * g} fill={PAL.water} opacity={0.85} stroke="#fff" strokeWidth={5} />{(o as number) > 0 && <ellipse cx={x} cy={y} rx={(rx as number) * z * (1.2 + 0.25 * ((t * 1.2) % 1))} ry={(ry as number) * z * (1.2 + 0.25 * ((t * 1.2) % 1))} fill="none" stroke={C.lakes} strokeWidth={5} opacity={1 - ((t * 1.2) % 1)} />}</g>; })}</Ov>}
        </FlatMap>
        <LakeCard id="osman" x={290} y={1450} size={460} o={(lt - 4.9) / 0.4} t={t} rot={-4} />
        <LakeCard id="himayat" x={790} y={1500} size={460} o={(lt - 6.4) / 0.4} t={t} rot={4} />
        <Kinetic lt={lt} at={0.1} y={220} size={68} words={[{w: 'వందేళ్ల'}, {w: 'క్రితం'}, {w: 'రెండు'}, {w: 'జలాశయాలు', hi: true}]} step={0.45} />
        <Sub en="A CENTURY AGO: JUST TWO RESERVOIRS" lt={lt} at={1} y={420} />
      </AbsoluteFill>
    );
  }},
  {from: T.century, tr: 'flip', render: (c) => <VintageFlood {...c} />},
  {from: T.postcard, tr: 'slide', render: (c) => <Postcard {...c} lifeAt={2.6} />},
  {from: T.city, tr: 'wave', render: (c) => <ThenNow {...c} />},
  // two great rivers
  {from: T.rivers, tr: 'iris', at: [540, 1000], render: ({t, lt}) => (
    <AbsoluteFill>
      <Paper />
      <FlatMap t={t} cam={{cx: 540, cy: 1000, z: 0.92 + 0.05 * lt / 2.5}} rivers={[{id: 'godavari', p: e01((lt - 1.4) / 1.2)}, {id: 'krishna', p: e01((lt - 1.6) / 1.2)}]}
        stations={[{at: HYD, te: 'హైదరాబాద్', en: 'HYDERABAD', o: 1, big: true}]}>
        {(map) => { const g = map(...P(80.3, 18.85)), k = map(...P(78.4, 16.05)); return <><Sticker x={g[0]} y={g[1] - 90} te="గోదావరి" en="GODAVARI" bg={C.godavari} o={(lt - 2.2) / 0.4} rot={4} /><Sticker x={k[0]} y={k[1] + 40} te="కృష్ణా" en="KRISHNA" bg={C.krishna} o={(lt - 2.5) / 0.4} /></>; }}
      </FlatMap>
      <Kinetic lt={lt} at={1.5} y={220} size={74} words={[{w: 'రెండు'}, {w: 'పెద్ద', hi: true}, {w: 'నదులు'}]} />
      <Sub en="TWO GREAT RIVERS" lt={lt} at={1.8} y={330} />
    </AbsoluteFill>
  )},
  // Krishna from the south-east, on the map
  {from: T.krishna, tr: 'cut', render: ({t, lt}) => {
    const k = e01(lt / 2.4);
    return (
      <AbsoluteFill>
        <Paper />
        <FlatMap t={t} cam={{cx: lerp(540, 470, k), cy: lerp(1000, 1180, k), z: lerp(0.95, 1.3, k)}} rivers={[{id: 'krishna', p: 1}]} pipes={[{id: 'krishna', p: e01((lt - 2.4) / 3.6)}]} drops={lt > 5.8 ? [{id: 'krishna', n: 4}] : []}
          stations={[{at: xy('nsagar'), te: 'నాగార్జునసాగర్', en: 'NAGARJUNA SAGAR', o: (lt - 2.3) / 0.3, c: C.krishna}, {at: xy('akkampally'), te: 'అక్కంపల్లి', en: 'AKKAMPALLY (APPROX.)', o: (lt - 3.6) / 0.3, c: C.krishna, side: -1}, {at: HYD, te: 'హైదరాబాద్', en: 'HYDERABAD', o: 1, big: true, side: -1}]} />
        <Sticker x={540} y={300} te="మొదటిది: కృష్ణా నది" en="FIRST: THE KRISHNA · FROM THE SOUTH-EAST" bg={C.krishna} o={(lt - 0.6) / 0.4} />
      </AbsoluteFill>
    );
  }},
  {from: T.kpipe, tr: 'iris', at: [600, 1100], render: (c) => <BigPipe {...c} from={['అక్కంపల్లి', 'AKKAMPALLY']} to={['హైదరాబాద్', 'HYDERABAD']} color={C.krishna} words={[{w: 'పైప్‌లైన్', hi: true}, {w: 'ద్వారా'}, {w: 'హైదరాబాద్ కు'}]} sub="KRISHNA WATER THROUGH THE PIPELINE" />},
  {from: T.lift, tr: 'slide', render: (c) => <LiftSection {...c} />},
  // Godavari from the north: the line grows while the odometer rolls to 186
  {from: T.godavari, tr: 'wave', render: (c) => <GodavariMap {...c} />},
  {from: T.gpipe, tr: 'iris', at: [600, 1100], render: (c) => <BigPipe {...c} from={['ఎల్లంపల్లి', 'YELLAMPALLY']} to={['హైదరాబాద్', 'HYDERABAD']} color={C.godavari} km={186 * e01((c.lt - 0.4) / 3.4)} words={[{w: '186 కి.మీ.', hi: true}, {w: 'ప్రయాణం'}]} sub="GODAVARI WATER: A ~186 KM PIPELINE JOURNEY" />},
  {from: T.gmap2, tr: 'slide', render: (c) => <GodavariMap t={c.t} lt={c.lt + (T.gmap2 - T.godavari)} />},
  // three-quarters: a big glass fills in four parts
  {from: T.quarter, tr: 'iris', at: [540, 1000], render: ({t, lt}) => {
    const f = e01((lt - 0.4) / 2.6), wl = (y: number) => 340 - ((1500 - y) * 50) / 900;
    return (
      <AbsoluteFill>
        <Paper c={PAL.mustard} c2="#C9822A" />
        <Ov>
          <path d="M290 600 L790 600 L740 1500 L340 1500 Z" fill="#fff" opacity={0.35} stroke="#fff" strokeWidth={10} />
          {[0, 1, 2].map((q) => { const y0 = 1500 - q * 225, y1 = y0 - 225 * e01(f * 3 - q); return y1 < y0 ? <path key={q} d={`M${wl(y0) + 6} ${y0 - 4} L${1080 - wl(y0) - 6} ${y0 - 4} L${1080 - wl(y1) - 6} ${y1} L${wl(y1) + 6} ${y1}Z`} fill={q < 2 ? C.krishna : C.godavari} /> : null; })}
          {[1, 2, 3].map((q) => <path key={q} d={`M${wl(1500 - q * 225)} ${1500 - q * 225} L${1080 - wl(1500 - q * 225)} ${1500 - q * 225}`} stroke="#fff" strokeWidth={4} strokeDasharray="14 10" />)}
          <Chukka x={540} y={lerp(1400, 780, f)} s={0.9} t={t} />
        </Ov>
        <BigPop lt={lt} at={2.9} y={300}><span style={{fontFamily: brand.font, fontWeight: 900, fontSize: 220, color: '#fff', textShadow: `8px 8px 0 ${PAL.terraD}`}}>¾</span></BigPop>
        <Kinetic lt={lt} at={0.2} y={1560} size={58} words={[{w: 'కృష్ణా + గోదావరి'}, {w: '='}, {w: 'దాదాపు'}, {w: 'మూడొంతులు', hi: true}]} step={0.45} />
        <Sub en="MOST OF IT (≈ ¾) FROM THESE TWO RIVERS" lt={lt} at={1.2} y={1740} />
      </AbsoluteFill>
    );
  }},
  // the full water metro: Manjeera–Singur (north-west) + the twin lakes (west)
  {from: T.others, tr: 'slide', render: ({t, lt: lt0}) => {
    const lt = lt0 * 1.2, k = e01((lt - 12) / 2.5);
    return (
      <AbsoluteFill>
        <Paper />
        <FlatMap t={t} cam={{cx: lerp(300, 420, k), cy: lerp(1060, 960, k), z: lerp(2.2, 1.15, k)}} rivers={[{id: 'manjira', p: 1}, {id: 'musi', p: 1}]}
          pipes={[{id: 'krishna', p: 1}, {id: 'godavari', p: 1}, {id: 'manjeera', p: e01((lt - 4.4) / 1.6)}, {id: 'osman', p: e01((lt - 6.3) / 0.8), w: 12}, {id: 'himayat', p: e01((lt - 7.2) / 0.8), w: 12}]}
          drops={lt > 8 ? ALL_PIPES.map((id) => ({id, n: 3, speed: 0.3})) : []}
          stations={[{at: xy('singur'), te: 'సింగూర్', en: 'SINGUR', o: (lt - 4.4) / 0.3, c: C.manjeera, side: -1}, {at: xy('manjeera'), te: 'మంజీర', en: 'MANJEERA', o: (lt - 5.5) / 0.3, c: C.manjeera}, {at: xy('osman'), te: 'ఉస్మాన్ సాగర్', en: 'OSMAN SAGAR', o: (lt - 6.2) / 0.3 * (1 - k), c: C.lakes, side: -1, dy: -40}, {at: xy('himayat'), te: 'హిమాయత్ సాగర్', en: 'HIMAYAT SAGAR', o: (lt - 7.1) / 0.3 * (1 - k), c: C.lakes, side: -1, dy: 50}, {at: HYD, te: 'హైదరాబాద్', en: 'HYDERABAD', o: 1, big: true}]} />
        <div style={{position: 'absolute', bottom: 170, left: 70, right: 70, background: '#fff', border: `5px solid ${PAL.ink}`, borderRadius: 20, padding: '16px 22px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px 16px', opacity: e01((lt - 12.5) / 0.4)}}>
          {[['కృష్ణా', C.krishna], ['గోదావరి', C.godavari], ['సింగూర్–మంజీర', C.manjeera], ['జంట చెరువులు', C.lakes]].map(([n, c]) => <div key={n} style={{display: 'flex', alignItems: 'center', gap: 12, fontFamily: TE, fontWeight: 900, fontSize: 32, color: PAL.ink}}><div style={{width: 56, height: 16, borderRadius: 8, background: c}} />{n}</div>)}
        </div>
        <LakeCard id="osman" x={290} y={1500} size={420} o={Math.min((lt - 6.3) / 0.35, (11.6 - lt) / 0.3)} t={t} rot={-4} />
        <LakeCard id="himayat" x={790} y={1540} size={420} o={Math.min((lt - 7.2) / 0.35, (11.6 - lt) / 0.3)} t={t} rot={4} />
        <Sticker x={540} y={290} te="ఇంకా కొన్ని నీటి వనరులు" en="MORE WATER SOURCES" bg={PAL.ink} fg={PAL.hi} o={(lt - 0.3) / 0.4 * (1 - e01((lt - 8) / 0.3))} rot={-2} size={40} />
        <Sticker x={540} y={290} te="వాయువ్యం నుంచి + పాత జంట జలాశయాలు" en="NORTH-WEST + THE OLD TWIN LAKES" bg={C.manjeera} o={(lt - 8.2) / 0.4} rot={-2} size={36} />
      </AbsoluteFill>
    );
  }},
  // share as four tanks
  {from: T.share, tr: 'wave', render: ({lt}) => (
    <AbsoluteFill>
      <Paper c="#F6E8D0" c2="#E6C894" />
      {SHARE.map((s, i) => <Tank key={s.en} x={150 + i * 260} v={s.v} max={270} fill={e01((lt - 0.4 - i * 0.35) / 1.1)} c={s.c} te={s.te} en={s.en} />)}
      <Kinetic lt={lt} at={0.1} y={200} size={62} words={[{w: 'అన్నీ'}, {w: 'కలిపి'}, {w: 'రోజుకు'}, {w: 'దాదాపు'}, {w: '560 MGD', hi: true}]} step={0.7} />
      <Sub en="ALL TOGETHER ≈ 560 MGD A DAY · NORMAL SUPPLY (APPROX.)" lt={lt} at={1} y={310} />
      <div style={{position: 'absolute', bottom: 150, left: 0, right: 0, textAlign: 'center', fontFamily: brand.font, fontWeight: 800, fontSize: 24, color: PAL.ink, opacity: e01((lt - 2.5) / 0.4)}}>Total ≈ 560–580 MGD · HMWSSB figures as reported</div>
    </AbsoluteFill>
  )},
  {from: T.problem, tr: 'cut', render: (c) => <ProblemCard {...c} />},
  // "తగినంత వర్షాలు పడకపోవడంతో సింగూరు, మంజీరా జలాశయాల్లో నీటి నిల్వలు తగ్గిపోయాయి"
  {from: T.dry, tr: 'wave', render: ({t, lt}) => (
    <AbsoluteFill>
      <DryReservoir t={t} lt={lt} level={1 - 0.8 * e01((lt - 1.5) / 4)} />
      <Kinetic lt={lt} at={0.2} y={230} size={62} color={PAL.ink} words={[{w: 'వర్షాలు'}, {w: 'తక్కువ', hi: true}, {w: '→'}, {w: 'నీటి'}, {w: 'నిల్వలు'}, {w: 'తగ్గిపోయాయి', hi: true}]} step={0.45} />
      <Sub en="LESS RAIN · LEVELS AT SINGUR AND MANJEERA HAVE FALLEN" lt={lt} at={1} y={420} />
      <Sticker x={330} y={1100} te="సింగూరు" en="SINGUR" bg={C.manjeera} o={(lt - 2.2) / 0.4} rot={-5} />
      <Sticker x={720} y={1060} te="మంజీరా" en="MANJEERA" bg={C.manjeera} o={(lt - 2.9) / 0.4} rot={4} />
    </AbsoluteFill>
  )},
  // "డిసెంబర్ 2026 లో ... సాధారణంగా వచ్చే 100 MGD (124.0) నీళ్లు కేవలం 40 MGD (125.8) కి పడిపోయాయి"
  {from: T.gauge, tr: 'cut', render: ({t, lt}) => {
    const d0 = 4.3, v = lt < d0 ? 100 + 2 * Math.sin(t * 3) : lerp(100, 40, e01((lt - d0) / 1.6)) + Math.sin(t * 30) * 1.2 * (1 - e01((lt - d0 - 1.6) / 0.3)) * e01((lt - d0) / 0.2);
    const shake = lt > d0 && lt < d0 + 1.8 ? Math.sin(t * 50) * 4 : 0;
    return (
      <AbsoluteFill style={{transform: `translateX(${shake}px)`}}>
        <Paper c="#5A2A1A" c2="#2A140C" />
        {Array.from({length: 30}).map((_, i) => <div key={i} style={{position: 'absolute', left: rnd(i, 3) * W, top: 1460 + rnd(i, 5) * 440, width: 60 + rnd(i, 7) * 80, height: 4, background: '#7A4A2A', transform: `rotate(${rnd(i, 9) * 180}deg)`}} />)}
        <Gauge v={v} />
        <div style={{position: 'absolute', top: 1170, left: 0, right: 0, textAlign: 'center', fontFamily: brand.font, fontWeight: 900, fontSize: 130, color: v < 60 ? '#FF6A4A' : '#FFF6E4'}}>{Math.round(v)}<span style={{fontSize: 48}}> MGD</span></div>
        <div style={{position: 'absolute', top: 1340, left: 0, right: 0, textAlign: 'center', fontFamily: TE, fontWeight: 900, fontSize: 42, color: PAL.hi}}>{lt < d0 + 0.8 ? 'సాధారణంగా: రోజుకు ~100' : 'ఇప్పుడు: కేవలం ~40'}</div>
        <div style={{position: 'absolute', top: 1410, left: 0, right: 0, textAlign: 'center', fontFamily: brand.font, fontWeight: 800, fontSize: 26, color: '#FFF6E4', letterSpacing: 3}}>SINGUR + MANJEERA SUPPLY</div>
        <Ov><Chukka x={860} y={1640} s={1} t={t} mood={lt > d0 ? 'worried' : 'happy'} /></Ov>
        <Sticker x={540} y={300} te="డిసెంబర్ మధ్య నాటికి" en="BY MID-DECEMBER 2026" bg={PAL.hi} fg={PAL.ink} o={(lt - 0.1) / 0.4} rot={-3} size={56} />
        <Sub en="FROM THESE TWO SOURCES" lt={lt} at={1.5} y={420} color="#FFF6E4" />
        <div style={{position: 'absolute', bottom: 140, left: 70, right: 330, fontFamily: brand.font, fontWeight: 700, fontSize: 22, color: 'rgba(255,246,228,.85)', opacity: e01((lt - d0) / 0.5)}}>Per HMWSSB MD, 16 Dec 2026 · figures change daily</div>
      </AbsoluteFill>
    );
  }},
  // "డిసెంబర్ 19 నాటికి మంజీరా నుంచి ... సరఫరా నిలిపివేశారు" (127.8–132.8)
  {from: T.manjeera, tr: 'iris', at: [300, 1000], render: ({t, lt}) => (
    <AbsoluteFill>
      <Paper />
      <FlatMap t={t} cam={{cx: lerp(300, 280, e01(lt / 5)), cy: 1060, z: 2.2}} rivers={[{id: 'manjira', p: 1}]} pipes={[{id: 'krishna', p: 1}, {id: 'godavari', p: 1}, {id: 'manjeera', p: 1, grey: lt > 1.8, o: lt > 1.8 ? 0.75 : 1}, {id: 'osman', p: 1, w: 12}, {id: 'himayat', p: 1, w: 12}]}
        drops={lt < 1.8 ? [{id: 'manjeera', n: 4, speed: 0.3}] : []}
        stations={[{at: xy('singur'), te: 'సింగూర్', en: 'SINGUR', o: 1, c: C.manjeera, side: -1}, {at: xy('manjeera'), te: 'మంజీర', en: 'MANJEERA', o: 1, c: lt > 1.8 ? '#9A8F84' : C.manjeera, dy: 60}, {at: HYD, te: 'హైదరాబాద్', en: 'HYDERABAD', o: 1, big: true}]}>
        {(map) => { const [x, y] = map(...xy('manjeera')); return <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${backOut((lt - 1.8) / 0.3)})`, fontFamily: brand.font, fontWeight: 900, fontSize: 150, color: '#E04A2E', textShadow: '0 4px 0 #fff'}}>✕</div>; }}
      </FlatMap>
      <Sticker x={540} y={300} te="డిసెంబర్ 18: మంజీరా సరఫరా నిలిపివేశారు" en="MANJEERA PUMPING STOPPED · FRI 18 DEC 2026" bg="#E04A2E" o={(lt - 2.0) / 0.4} rot={-2} size={44} />
      <div style={{position: 'absolute', bottom: 150, left: 0, right: 0, textAlign: 'center', fontFamily: brand.font, fontWeight: 700, fontSize: 22, color: PAL.ink, opacity: e01((lt - 2.5) / 0.5)}}>As reported in the press, Dec 2026</div>
    </AbsoluteFill>
  )},
  // "సింగూరు నుంచి కూడా జనవరి మొదటి వారంలో సరఫరా ఆగిపోయే అవకాశం ఉందని వాటర్ బోర్డ్ అధికారులు హెచ్చరించారు"
  {from: T.cal, tr: 'flip', render: ({lt}) => {
    const flip = e01((lt - 1.2) / 0.6);
    return (
      <AbsoluteFill>
        <Paper c="#F3E6CF" c2="#E0C08C" />
        <div style={{position: 'absolute', left: 240, top: 600, width: 600, height: 640, perspective: 1400}}>
          <div style={{position: 'absolute', inset: 0, background: '#fff', borderRadius: 26, border: `6px solid ${PAL.ink}`, overflow: 'hidden'}}>
            <div style={{height: 150, background: PAL.terra, color: '#fff', fontFamily: brand.font, fontWeight: 900, fontSize: 70, textAlign: 'center', lineHeight: '150px'}}>DEC 27–30</div>
            <div style={{textAlign: 'center', fontFamily: TE, fontWeight: 900, fontSize: 52, color: PAL.ink, marginTop: 40}}>ఈ నెలాఖరు</div>
            <div style={{textAlign: 'center', fontFamily: TE, fontWeight: 900, fontSize: 44, color: PAL.terra, marginTop: 14}}>లేదా</div>
            <div style={{textAlign: 'center', fontFamily: brand.font, fontWeight: 900, fontSize: 64, color: PAL.ink, marginTop: 10}}>JAN 2027 · WEEK 1</div>
            <div style={{textAlign: 'center', fontFamily: TE, fontWeight: 900, fontSize: 40, color: PAL.ink}}>జనవరి మొదటి వారం</div>
          </div>
          {flip < 0.95 && <div style={{position: 'absolute', inset: 0, background: '#fff', borderRadius: 26, border: `6px solid ${PAL.ink}`, overflow: 'hidden', transformOrigin: '50% 0', transform: `rotateX(${flip * 100}deg)`}}>
            <div style={{height: 150, background: PAL.ink, color: '#fff', fontFamily: brand.font, fontWeight: 900, fontSize: 70, textAlign: 'center', lineHeight: '150px'}}>DEC</div>
            <div style={{textAlign: 'center', fontFamily: brand.font, fontWeight: 900, fontSize: 160, color: PAL.ink, lineHeight: '420px'}}>2026</div>
          </div>}
          <div style={{position: 'absolute', left: 300, top: 740, transform: `translate(-50%,-50%) rotate(-6deg) scale(${backOut((lt - 4.0) / 0.3)})`, border: '8px solid #E04A2E', color: '#E04A2E', fontFamily: TE, fontWeight: 900, fontSize: 46, padding: '6px 20px', borderRadius: 12, background: 'rgba(255,255,255,.92)', whiteSpace: 'nowrap', textAlign: 'center'}}>సింగూరు: ఆగిపోయే అవకాశం<div style={{fontFamily: brand.font, fontSize: 22, letterSpacing: 2}}>SINGUR SUPPLY MAY STOP</div></div>
        </div>
        <Kinetic lt={lt} at={0.1} y={240} size={62} words={[{w: 'సింగూరు'}, {w: 'కూడా?', hi: true}]} step={0.4} />
        <Sub en="OFFICIALS' WARNING, AS REPORTED · DATES MAY CHANGE" lt={lt} at={4.6} y={1360} />
      </AbsoluteFill>
    );
  }},
  // "అందుకే ఈ కొరతను భర్తీ చేయడానికి గోదావరి నుంచి అదనంగా నీటిని తీసుకురావడానికి ప్రయత్నిస్తున్నారు"
  {from: T.extra, tr: 'slide', render: ({t, lt}) => (
    <AbsoluteFill>
      <Paper />
      <FlatMap t={t} cam={{cx: 470, cy: 930, z: 1.3}} pipes={[{id: 'manjeera', p: 1, grey: true, o: 0.7}, {id: 'krishna', p: 1, o: 0.8}, {id: 'godavari', p: 1, w: lerp(16, 32, e01((lt - 2.2) / 1))}]} drops={[{id: 'godavari', n: Math.round(lerp(4, 10, e01((lt - 2.2) / 1))), speed: 0.35}]}
        stations={[{at: xy('yellampally'), te: 'గోదావరి', en: 'GODAVARI', o: 1, c: C.godavari}, {at: HYD, te: 'హైదరాబాద్', en: 'HYDERABAD', o: 1, big: true, dy: 40}, {at: xy('singur'), te: 'సింగూర్', en: 'SINGUR', o: 1, c: '#9A8F84', side: -1, dy: -70}]}>
        {(map) => { const [x, y] = map(...xy('singur')); return <div style={{position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)', fontFamily: brand.font, fontWeight: 900, fontSize: 110, color: '#E04A2E'}}>✕</div>; }}
      </FlatMap>
      <Sticker x={540} y={300} te="గోదావరి నుంచి అదనపు నీళ్లు" en="EXTRA WATER FROM THE GODAVARI" bg={C.godavari} o={(lt - 2.0) / 0.4} rot={-2} size={42} />
      <Kinetic lt={lt} at={0.1} y={1500} size={58} words={[{w: 'ఈ లోటును'}, {w: 'ఎలా'}, {w: 'భర్తీ చేస్తారు?', hi: true}]} step={0.4} />
      <Sub en="HOW WILL THE SHORTFALL BE MADE UP?" lt={lt} at={0.6} y={1680} />
    </AbsoluteFill>
  )},
  {from: T.days, tr: 'iris', at: [540, 700], render: (c) => <Days200 {...c} />},
  // close: Chukka in the glass, three possible sources
  {from: T.close, tr: 'iris', at: [540, 1100], render: ({t, lt}) => (
    <AbsoluteFill>
      <Paper c="#FFE3B0" c2="#E8A95A" />
      <Ov>
        <path d="M320 1000 L760 1000 L720 1700 L360 1700 Z" fill="#fff" opacity={0.4} stroke="#fff" strokeWidth={10} />
        <path d="M334 1150 L746 1150 L720 1696 L360 1696 Z" fill={PAL.waterL} opacity={0.85} />
        <ellipse cx={540} cy={1150} rx={206} ry={24} fill="#D8F6FF" />
        <Chukka x={540} y={1340} s={1.4} t={t} />
      </Ov>
      {([['కృష్ణా', 'KRISHNA', C.krishna, 1.8, 260, 560, -6], ['గోదావరి', 'GODAVARI', C.godavari, 2.4, 820, 640, 5], ['వందేళ్ల జంట జలాశయాలు', '100-YEAR-OLD TWIN LAKES', C.lakes, 3.0, 540, 840, -2]] as const).map(([te, en, c, at, x, y, r]) => <Sticker key={en} x={x} y={y} te={te} en={en} bg={c} rot={r} o={(lt - at) / 0.35} />)}
      <Kinetic lt={lt} at={0.3} y={240} size={58} words={[{w: 'నల్లా'}, {w: 'నీటి'}, {w: 'వెనుక…'}, {w: 'ఎంత పెద్ద'}, {w: 'ప్రయాణం!', hi: true}]} step={0.4} />
    </AbsoluteFill>
  )},
  {from: T.conserve, tr: 'slide', render: (c) => <Conserve {...c} />},
  // prompt + follow
  {from: T.prompt, tr: 'slide', render: ({t, lt}) => (
    <AbsoluteFill>
      <Paper c={PAL.terra} c2={PAL.terraD} />
      <div style={{position: 'absolute', left: 60, right: 60, top: 280, height: 780, borderRadius: 30, overflow: 'hidden', border: '8px solid #fff', background: PAL.paper}}>
        <div style={{position: 'absolute', left: -68, top: -288, width: W, height: H}}>
          <FlatMap t={t} cam={{cx: HYD[0] + 40, cy: HYD[1] + 282 / lerp(1.7, 1.2, e01(lt / 8)), z: lerp(1.7, 1.2, e01(lt / 8))}} pipes={ALL_PIPES.map((id) => ({id, p: 1}))} drops={ALL_PIPES.map((id) => ({id, n: 3, speed: 0.25}))} stations={[{at: HYD, te: 'మీ ఏరియా?', en: 'YOUR AREA?', o: 1, big: true}]} />
        </div>
      </div>
      <Kinetic lt={lt} at={0.1} y={1090} size={58} color="#FFF6E4" words={[{w: 'మీరు'}, {w: 'ఏ'}, {w: 'ఏరియా', hi: true}, {w: 'లో'}, {w: 'ఉంటారు?'}, {w: '👇'}]} step={0.25} />
      <div style={{position: 'absolute', top: 1200, left: 80, right: 80, textAlign: 'center', fontFamily: TE, fontWeight: 800, fontSize: 34, color: '#FFF6E4', lineHeight: 1.4, opacity: e01((lt - 2.0) / 0.4)}}>కామెంట్ చేయండి! మీ ఏరియా కి నీళ్లు ఏ source నుంచి వస్తాయో తెలుసుకుందాం</div>
      <div style={{position: 'absolute', bottom: 340, left: 0, right: 0, textAlign: 'center', opacity: e01((lt - 6.8) / 0.5)}}>
        <div style={{display: 'inline-block', background: '#fff', color: PAL.ink, borderRadius: 40, padding: '10px 34px', fontFamily: brand.font, fontWeight: 900, fontSize: 40}}>Indian State Stories</div>
        <div style={{marginTop: 14, fontFamily: brand.font, fontWeight: 800, fontSize: 40, color: '#FFF6E4'}}>Follow @indian.state.stories</div>
        <div style={{marginTop: 6, fontFamily: TE, fontWeight: 800, fontSize: 32, color: PAL.hi}}>ఒక రాష్ట్రం, ఒక కథ 🇮🇳</div>
      </div>
      <div style={{position: 'absolute', bottom: 130, left: 40, right: 40, textAlign: 'center', fontFamily: brand.font, fontWeight: 600, fontSize: 20, color: 'rgba(255,246,228,.85)', lineHeight: 1.4, opacity: e01((lt - 1) / 0.6)}}>
        Lake imagery: Sentinel-2 cloudless by EOX (contains modified Copernicus Sentinel data 2020) · Borders: DataMeet (CC BY 4.0) · Rivers: Natural Earth<br />Pipeline routes and pump section schematic · Figures approx., HMWSSB as reported, Dec 2026
      </div>
    </AbsoluteFill>
  )},
];

// varied transitions
const XF = 0.4;
const enter = (tr: Tr, k: number, at: [number, number] = [540, 960]): React.CSSProperties => {
  switch (tr) {
    case 'iris': return {clipPath: `circle(${k * 120}% at ${(at[0] / W) * 100}% ${(at[1] / H) * 100}%)`};
    case 'slide': return {transform: `translateX(${(1 - k) * 100}%)`, filter: k < 1 ? `blur(${(1 - k) * 12}px)` : undefined};
    case 'wave': return {clipPath: `inset(${(1 - k) * 100}% 0 0 0)`};
    case 'flip': return {transform: `perspective(1600px) rotateY(${(1 - k) * -90}deg)`, transformOrigin: '0% 50%'};
    default: return {};
  }
};
export const HydWater: React.FC = () => {
  useTeluguFont();
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  return (
    <AbsoluteFill style={{background: PAL.terraD, overflow: 'hidden'}}>
      {SHOTS.map((s, i) => {
        const tr = s.tr ?? 'cut', xf = tr === 'cut' ? 0 : XF;
        const end = i + 1 < SHOTS.length ? SHOTS[i + 1].from : T.out + 1;
        if (t < s.from - xf || t >= end) return null;
        const k = xf ? e01((t - (s.from - xf)) / xf) : 1;
        const punch = tr === 'cut' && i > 0 ? 1 + 0.08 * (1 - e01((t - s.from) / 0.3)) : 1;
        return <AbsoluteFill key={i} style={{...enter(tr, k, s.at), ...(punch !== 1 ? {transform: `scale(${punch})`} : {})}}>{s.render({t, lt: t - s.from})}</AbsoluteFill>;
      })}
      {SHOTS.map((s, i) => { if (s.tr !== 'wave') return null; const k = e01((t - (s.from - XF)) / XF); if (k <= 0 || k >= 1) return null; const y = (1 - k) * H; return <svg key={`w${i}`} width={W} height={H} style={{position: 'absolute'}}><path d={`M0 ${y} ${Array.from({length: 12}).map((_, j) => `Q${j * 90 + 45} ${y + (j % 2 ? 40 : -40)} ${(j + 1) * 90} ${y}`).join(' ')}`} fill="none" stroke={PAL.waterL} strokeWidth={26} /></svg>; })}
      <Handle from={0.3} outroSeconds={0.01} />
    </AbsoluteFill>
  );
};

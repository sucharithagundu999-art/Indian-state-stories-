import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {brand} from '../brand';
import {Handle} from '../Handle';
import {TE, W, H, e01, rnd, useTeluguFont} from '../godavari/paint';
import {STATES, LINES} from '../godavari3d/data';
import {KL} from '../krishna/data';
import {HP, PIPES} from './data';
import {Gandipet} from './Scenes';

// Video 11, v2: flat "water metro map" look with a water-drop guide (Chukka), kinetic type and gauges.
// SILENT DRAFT: timings estimated from the outline (videos/11-hyderabad-water/script.md).
// Figures approximate (HMWSSB as reported, Dec 2026). Pipeline routes and the pump section are schematic.
export const HW_FPS = 30;
export const HW_FRAMES = 86 * HW_FPS;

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
  hook: 0, title: 2.6, century: 4.2, postcard: 9.0, city: 15.0, rivers: 18.5, krishna: 21.0, godavari: 27.5, quarter: 34.5,
  others: 37.5, share: 44.0, twist: 50.0, stop: 60.0, close: 68.0, prompt: 76.0, out: 86,
};
type Ctx = {t: number; lt: number};
type Tr = 'cut' | 'iris' | 'slide' | 'wave' | 'flip';
type ShotDef = {from: number; tr?: Tr; at?: [number, number]; render: (c: Ctx) => React.ReactNode};

// ---------- scenes ----------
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

const VintageFlood: React.FC<Ctx> = ({t, lt}) => {
  // cross-section: the 1908 Musi flood, then a stone dam rises; the year flips 1908 → 1920 → 1927
  const flood = e01(lt / 1.2) * (1 - e01((lt - 2.0) / 1.0)), bund = e01((lt - 2.0) / 1.2), seg = lt < 1.9 ? 0 : lt < 3.4 ? 1 : 2;
  const yr = [1908, 1920, 1927][seg], segT = lt - [0, 1.9, 3.4][seg];
  const lvl = lerp(1330, 1000, flood);
  return (
    <AbsoluteFill style={{filter: 'sepia(0.55) contrast(1.05)'}}>
      <Paper c="#EBD9B4" c2="#C9A878" />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        {flood > 0.05 && Array.from({length: 60}).map((_, i) => { const yy = ((t * 900 + rnd(i, 3) * 1600) % 1300) + 200; return <path key={i} d={`M${rnd(i, 5) * 1080} ${yy} l-12 40`} stroke="#5A6A7A" strokeWidth={3} opacity={0.5 * flood} />; })}
        <path d="M-20 1060 L300 1060 L400 1360 L680 1360 L780 1060 L1100 1060 L1100 1920 L-20 1920Z" fill="#8A6A44" />
        {[60, 170, 900, 1010].map((hx, i) => <g key={i} transform={`translate(${hx} 1060)`}><rect x={-40} y={-70} width={80} height={70} fill="#D8C4A0" stroke={PAL.ink} strokeWidth={4} /><path d="M-50 -70 L0 -110 L50 -70Z" fill="#9A5A3A" stroke={PAL.ink} strokeWidth={4} /></g>)}
        <path d={`M${lt < 2 ? 400 - 420 * e01((1330 - lvl) / 270) : 400} ${lvl} L${lt < 2 ? 680 + 420 * e01((1330 - lvl) / 270) : 680} ${lvl} L680 1360 L400 1360Z`} fill="#5E8EA8" opacity={0.9} />
        {lvl < 1060 && <rect x={-20} y={lvl} width={1120} height={1062 - lvl} fill="#5E8EA8" opacity={0.85} />}
        <g transform={`translate(540 1360) scale(1 ${bund})`}>
          <path d="M-330 0 L-290 -330 L290 -330 L330 0Z" fill="#B8A27A" stroke={PAL.ink} strokeWidth={6} />
          {Array.from({length: 6}).map((_, r) => Array.from({length: 8}).map((_, c) => <rect key={`${r}-${c}`} x={-280 + c * 70 + (r % 2) * 35 - 35} y={-320 + r * 54} width={66} height={50} fill="none" stroke="#8A7650" strokeWidth={3} />))}
        </g>
      </svg>
      <div style={{position: 'absolute', top: 250, left: 0, right: 0, textAlign: 'center', perspective: 800}}>
        <div style={{display: 'inline-block', fontFamily: brand.font, fontWeight: 900, fontSize: 190, color: PAL.ink, transform: `rotateX(${(1 - e01(segT / 0.3)) * 90}deg)`}}>{yr}</div>
      </div>
      <Kinetic lt={segT} at={0.05} y={500} size={60} words={[[{w: 'మూసీ'}, {w: 'వరద', hi: true}], [{w: 'ఉస్మాన్ సాగర్', hi: true}, {w: '(గండిపేట)'}], [{w: 'హిమాయత్ సాగర్', hi: true}]][seg]} />
      <Sub en={['THE GREAT MUSI FLOOD', 'OSMAN SAGAR · 1920', 'HIMAYAT SAGAR · 1927'][seg]} lt={segT} at={0.2} y={600} />
    </AbsoluteFill>
  );
};

const Postcard: React.FC<Ctx> = ({t, lt}) => (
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
    <Sticker x={540} y={1600} te="అప్పట్లో సిటీకి lifeline" en="THE CITY'S LIFELINE, BACK THEN" bg={PAL.terra} rot={-3} o={(lt - 2.2) / 0.4} />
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

const SHOTS: ShotDef[] = [
  {from: T.hook, render: (c) => <DropFall {...c} />},
  // title: Chukka lands on the flat map at Hyderabad
  {from: T.title, tr: 'iris', at: [540, 1200], render: ({t, lt}) => {
    const k = e01(lt / 1.4);
    return (
      <AbsoluteFill>
        <Paper />
        <FlatMap t={t} cam={{cx: lerp(HYD[0], 540, k), cy: lerp(HYD[1], 1000, k), z: lerp(2.6, 0.95, k)}} stations={[{at: HYD, te: 'హైదరాబాద్', en: 'HYDERABAD', o: (lt - 0.2) / 0.3, big: true}]}>
          {(map) => { const [x, y] = map(...HYD); return <Ov><Chukka x={x} y={y - 110} s={0.8} t={t} /></Ov>; }}
        </FlatMap>
        <Kinetic lt={lt} at={0.1} y={220} size={72} step={0.1} words={[{w: 'హైదరాబాద్'}, {w: 'కు'}, {w: 'నీళ్లు'}, {w: 'ఎక్కడ', hi: true}, {w: 'నుండి'}, {w: 'వస్తాయి?'}]} />
        <Sub en="WHERE DOES HYDERABAD'S WATER COME FROM?" lt={lt} at={0.6} y={1640} />
      </AbsoluteFill>
    );
  }},
  {from: T.century, tr: 'flip', render: (c) => <VintageFlood {...c} />},
  {from: T.postcard, tr: 'slide', render: (c) => <Postcard {...c} />},
  {from: T.city, tr: 'wave', render: (c) => <ThenNow {...c} />},
  // two great rivers
  {from: T.rivers, tr: 'iris', at: [540, 1000], render: ({t, lt}) => (
    <AbsoluteFill>
      <Paper />
      <FlatMap t={t} cam={{cx: 540, cy: 1000, z: 0.92 + 0.05 * lt / 2.5}} rivers={[{id: 'godavari', p: e01((lt - 0.2) / 1.2)}, {id: 'krishna', p: e01((lt - 0.5) / 1.2)}]}
        stations={[{at: HYD, te: 'హైదరాబాద్', en: 'HYDERABAD', o: 1, big: true}]}>
        {(map) => { const g = map(...P(80.3, 18.85)), k = map(...P(78.4, 16.05)); return <><Sticker x={g[0]} y={g[1] - 90} te="గోదావరి" en="GODAVARI" bg={C.godavari} o={(lt - 0.9) / 0.4} rot={4} /><Sticker x={k[0]} y={k[1] + 40} te="కృష్ణా" en="KRISHNA" bg={C.krishna} o={(lt - 1.2) / 0.4} /></>; }}
      </FlatMap>
      <Kinetic lt={lt} at={0.1} y={220} size={74} words={[{w: 'రెండు'}, {w: 'పెద్ద', hi: true}, {w: 'నదులు'}]} />
      <Sub en="TWO GREAT RIVERS" lt={lt} at={0.4} y={330} />
    </AbsoluteFill>
  )},
  // Krishna from the south-east, on the map
  {from: T.krishna, tr: 'cut', render: ({t, lt}) => {
    const k = e01(lt / 2);
    return (
      <AbsoluteFill>
        <Paper />
        <FlatMap t={t} cam={{cx: lerp(540, 470, k), cy: lerp(1000, 1180, k), z: lerp(0.95, 1.3, k)}} rivers={[{id: 'krishna', p: 1}]} pipes={[{id: 'krishna', p: e01((lt - 0.3) / 1.4)}]} drops={lt > 1.6 ? [{id: 'krishna', n: 4}] : []}
          stations={[{at: xy('nsagar'), te: 'నాగార్జునసాగర్', en: 'NAGARJUNA SAGAR', o: (lt - 0.2) / 0.3, c: C.krishna}, {at: xy('akkampally'), te: 'అక్కంపల్లి', en: 'AKKAMPALLY (APPROX.)', o: (lt - 0.8) / 0.3, c: C.krishna, side: -1}, {at: HYD, te: 'హైదరాబాద్', en: 'HYDERABAD', o: 1, big: true, side: -1}]} />
        <Sticker x={540} y={300} te="ఆగ్నేయం నుంచి కృష్ణా" en="KRISHNA · FROM THE SOUTH-EAST" bg={C.krishna} o={(lt - 0.1) / 0.4} />
      </AbsoluteFill>
    );
  }},
  {from: T.krishna + 2.2, tr: 'slide', render: (c) => <LiftSection {...c} />},
  // Godavari from the north: the line grows while the odometer rolls to 186
  {from: T.godavari, tr: 'wave', render: ({t, lt}) => {
    const p = e01((lt - 0.6) / 3.2), [cx, cy] = polyAt(PIPE_XY.godavari, p);
    return (
      <AbsoluteFill>
        <Paper />
        <FlatMap t={t} cam={{cx: lerp(560, 470, e01(lt / 4)), cy: lerp(820, 900, e01(lt / 4)), z: 1.25}} rivers={[{id: 'godavari', p: 1}]} pipes={[{id: 'godavari', p}]} drops={lt > 4 ? [{id: 'godavari', n: 5}] : []}
          stations={[{at: xy('yellampally'), te: 'ఎల్లంపల్లి', en: 'YELLAMPALLY', o: (lt - 0.2) / 0.3, c: C.godavari}, {at: HYD, te: 'హైదరాబాద్', en: 'HYDERABAD', o: 1, big: true, side: -1}]}>
          {(map) => { const [x, y] = map(cx, cy); return p > 0 && p < 1 ? <Ov><Chukka x={x + 50} y={y - 50} s={0.6} t={t} mood="wow" rot={-20} /></Ov> : null; }}
        </FlatMap>
        <div style={{position: 'absolute', top: 1360, left: 0, right: 0, textAlign: 'center'}}>
          <Odometer v={lt > 4 ? 186 : 186 * p} color={PAL.hi} />
          <span style={{fontFamily: brand.font, fontWeight: 900, fontSize: 60, color: PAL.ink, marginLeft: 16, verticalAlign: 'middle'}}>km</span>
          <div><div style={{fontFamily: TE, fontWeight: 900, fontSize: 40, color: PAL.ink, marginTop: 12, background: lt > 4.6 ? PAL.hi : 'transparent', display: 'inline-block', padding: '0 14px'}}>{lt < 4.6 ? 'దాదాపు 186 కి.మీ. దూరం నుంచి' : 'రోజుకు దాదాపు 160 MGD'}</div></div>
          <div style={{fontFamily: brand.font, fontWeight: 800, fontSize: 24, color: PAL.ink, letterSpacing: 2, marginTop: 4}}>{lt < 4.6 ? 'ABOUT 186 KM AWAY' : 'ABOUT 160 MGD A DAY'}</div>
        </div>
        <Sticker x={540} y={300} te="ఉత్తరం నుంచి గోదావరి" en="GODAVARI · FROM THE NORTH" bg={C.godavari} o={(lt - 0.1) / 0.4} rot={3} />
      </AbsoluteFill>
    );
  }},
  // three-quarters: a big glass fills in four parts
  {from: T.quarter, tr: 'iris', at: [540, 1000], render: ({t, lt}) => {
    const f = e01((lt - 0.2) / 1.6), wl = (y: number) => 340 - ((1500 - y) * 50) / 900;
    return (
      <AbsoluteFill>
        <Paper c={PAL.mustard} c2="#C9822A" />
        <Ov>
          <path d="M290 600 L790 600 L740 1500 L340 1500 Z" fill="#fff" opacity={0.35} stroke="#fff" strokeWidth={10} />
          {[0, 1, 2].map((q) => { const y0 = 1500 - q * 225, y1 = y0 - 225 * e01(f * 3 - q); return y1 < y0 ? <path key={q} d={`M${wl(y0) + 6} ${y0 - 4} L${1080 - wl(y0) - 6} ${y0 - 4} L${1080 - wl(y1) - 6} ${y1} L${wl(y1) + 6} ${y1}Z`} fill={q < 2 ? C.krishna : C.godavari} /> : null; })}
          {[1, 2, 3].map((q) => <path key={q} d={`M${wl(1500 - q * 225)} ${1500 - q * 225} L${1080 - wl(1500 - q * 225)} ${1500 - q * 225}`} stroke="#fff" strokeWidth={4} strokeDasharray="14 10" />)}
          <Chukka x={540} y={lerp(1400, 780, f)} s={0.9} t={t} />
        </Ov>
        <BigPop lt={lt} at={1.6} y={300}><span style={{fontFamily: brand.font, fontWeight: 900, fontSize: 220, color: '#fff', textShadow: `8px 8px 0 ${PAL.terraD}`}}>¾</span></BigPop>
        <Kinetic lt={lt} at={0.2} y={1560} size={58} step={0.12} words={[{w: 'కృష్ణ'}, {w: '+'}, {w: 'గోదావరి'}, {w: '='}, {w: 'మూడొంతులు', hi: true}]} />
        <Sub en="KRISHNA + GODAVARI ≈ THREE-QUARTERS" lt={lt} at={0.8} y={1740} />
      </AbsoluteFill>
    );
  }},
  // the full water metro: Manjeera–Singur (north-west) + the twin lakes (west)
  {from: T.others, tr: 'slide', render: ({t, lt}) => {
    const k = e01((lt - 3) / 3);
    return (
      <AbsoluteFill>
        <Paper />
        <FlatMap t={t} cam={{cx: lerp(300, 420, k), cy: lerp(1060, 960, k), z: lerp(2.2, 1.15, k)}} rivers={[{id: 'manjira', p: 1}, {id: 'musi', p: 1}]}
          pipes={[{id: 'krishna', p: 1}, {id: 'godavari', p: 1}, {id: 'manjeera', p: e01((lt - 0.3) / 1.4)}, {id: 'osman', p: e01((lt - 2.0) / 0.8), w: 12}, {id: 'himayat', p: e01((lt - 2.3) / 0.8), w: 12}]}
          drops={lt > 1.5 ? ALL_PIPES.map((id) => ({id, n: 3, speed: 0.3})) : []}
          stations={[{at: xy('singur'), te: 'సింగూర్', en: 'SINGUR', o: (lt - 0.3) / 0.3, c: C.manjeera, side: -1}, {at: xy('manjeera'), te: 'మంజీర', en: 'MANJEERA', o: (lt - 0.9) / 0.3, c: C.manjeera}, {at: xy('osman'), te: 'ఉస్మాన్ సాగర్', en: 'OSMAN SAGAR', o: (lt - 2.0) / 0.3 * (1 - k), c: C.lakes, side: -1, dy: -40}, {at: xy('himayat'), te: 'హిమాయత్ సాగర్', en: 'HIMAYAT SAGAR', o: (lt - 2.3) / 0.3 * (1 - k), c: C.lakes, side: -1, dy: 50}, {at: HYD, te: 'హైదరాబాద్', en: 'HYDERABAD', o: 1, big: true}]} />
        <div style={{position: 'absolute', bottom: 170, left: 70, right: 70, background: '#fff', border: `5px solid ${PAL.ink}`, borderRadius: 20, padding: '16px 22px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px 16px', opacity: e01((lt - 3) / 0.4)}}>
          {[['కృష్ణా', C.krishna], ['గోదావరి', C.godavari], ['సింగూర్–మంజీర', C.manjeera], ['జంట చెరువులు', C.lakes]].map(([n, c]) => <div key={n} style={{display: 'flex', alignItems: 'center', gap: 12, fontFamily: TE, fontWeight: 900, fontSize: 32, color: PAL.ink}}><div style={{width: 56, height: 16, borderRadius: 8, background: c}} />{n}</div>)}
        </div>
        <Sticker x={540} y={290} te="వాయువ్యం నుంచి + పాత చెరువులు" en="NORTH-WEST + THE OLD LAKES" bg={C.manjeera} o={(lt - 0.1) / 0.4} rot={-2} size={38} />
      </AbsoluteFill>
    );
  }},
  // share as four tanks
  {from: T.share, tr: 'wave', render: ({lt}) => (
    <AbsoluteFill>
      <Paper c="#F6E8D0" c2="#E6C894" />
      {SHARE.map((s, i) => <Tank key={s.en} x={150 + i * 260} v={s.v} max={270} fill={e01((lt - 0.4 - i * 0.35) / 1.1)} c={s.c} te={s.te} en={s.en} />)}
      <Kinetic lt={lt} at={0.1} y={220} size={66} words={[{w: 'ఏ'}, {w: 'నది'}, {w: 'నుంచి'}, {w: 'ఎంత?', hi: true}]} />
      <Sub en="NORMAL DAILY SUPPLY · MGD (APPROX.)" lt={lt} at={0.4} y={320} />
      <div style={{position: 'absolute', bottom: 150, left: 0, right: 0, textAlign: 'center', fontFamily: brand.font, fontWeight: 800, fontSize: 24, color: PAL.ink, opacity: e01((lt - 2.5) / 0.4)}}>Total ≈ 560–580 MGD · HMWSSB figures as reported</div>
    </AbsoluteFill>
  )},
  // the twist: the gauge drops from 100 to 40
  {from: T.twist, tr: 'cut', render: ({t, lt}) => {
    const v = lt < 2.5 ? 100 * e01(lt / 1.2) : lerp(100, 40, e01((lt - 3) / 2.6)) + Math.sin(t * 30) * 1.2 * e01((lt - 3) / 0.5) * (1 - e01((lt - 5.6) / 0.3));
    const shake = lt > 3 && lt < 5.8 ? Math.sin(t * 50) * 4 : 0;
    return (
      <AbsoluteFill style={{transform: `translateX(${shake}px)`}}>
        <Paper c="#5A2A1A" c2="#2A140C" />
        {Array.from({length: 30}).map((_, i) => <div key={i} style={{position: 'absolute', left: rnd(i, 3) * W, top: 1460 + rnd(i, 5) * 440, width: 60 + rnd(i, 7) * 80, height: 4, background: '#7A4A2A', transform: `rotate(${rnd(i, 9) * 180}deg)`}} />)}
        <Gauge v={v} />
        <div style={{position: 'absolute', top: 1170, left: 0, right: 0, textAlign: 'center', fontFamily: brand.font, fontWeight: 900, fontSize: 130, color: v < 60 ? '#FF6A4A' : '#FFF6E4'}}>{Math.round(v)}<span style={{fontSize: 48}}> MGD</span></div>
        <div style={{position: 'absolute', top: 1340, left: 0, right: 0, textAlign: 'center', fontFamily: TE, fontWeight: 900, fontSize: 42, color: PAL.hi}}>{lt < 3.2 ? 'సాధారణంగా: రోజుకు ~100' : 'ఇప్పుడు: ~40 మాత్రమే'}</div>
        <div style={{position: 'absolute', top: 1410, left: 0, right: 0, textAlign: 'center', fontFamily: brand.font, fontWeight: 800, fontSize: 26, color: '#FFF6E4', letterSpacing: 3}}>SINGUR + MANJEERA SUPPLY</div>
        <Ov><Chukka x={860} y={1640} s={1} t={t} mood={lt > 3 ? 'worried' : 'happy'} /></Ov>
        <Kinetic lt={lt} at={0.1} y={250} size={68} color="#FFF6E4" words={[{w: 'కానీ'}, {w: 'ఇప్పుడు'}, {w: 'ఒక'}, {w: 'టెన్షన్', hi: true}]} />
        <Sub en="LESS RAIN · LEVELS HAVE FALLEN" lt={lt} at={1.2} y={370} color="#FFF6E4" />
        <div style={{position: 'absolute', bottom: 140, left: 70, right: 330, fontFamily: brand.font, fontWeight: 700, fontSize: 22, color: 'rgba(255,246,228,.85)', opacity: e01((lt - 3.5) / 0.5)}}>Per HMWSSB MD, 16 Dec 2026 · figures change daily</div>
      </AbsoluteFill>
    );
  }},
  // flip calendar Dec 2026 → Jan 2027?, then extra Godavari water
  {from: T.stop, tr: 'flip', render: ({t, lt}) => {
    const flip = e01((lt - 1.0) / 0.6), mapOn = e01((lt - 4.0) / 0.5);
    return (
      <AbsoluteFill>
        <Paper c="#F3E6CF" c2="#E0C08C" />
        {mapOn < 1 && (
          <div style={{position: 'absolute', left: 240, top: 560, width: 600, height: 640, opacity: 1 - mapOn, perspective: 1400}}>
            <div style={{position: 'absolute', inset: 0, background: '#fff', borderRadius: 26, border: `6px solid ${PAL.ink}`, overflow: 'hidden'}}>
              <div style={{height: 150, background: PAL.terra, color: '#fff', fontFamily: brand.font, fontWeight: 900, fontSize: 70, textAlign: 'center', lineHeight: '150px'}}>JAN 2027</div>
              <div style={{textAlign: 'center', fontFamily: brand.font, fontWeight: 900, fontSize: 260, color: PAL.ink, lineHeight: '420px'}}>?</div>
            </div>
            {flip < 0.95 && <div style={{position: 'absolute', inset: 0, background: '#fff', borderRadius: 26, border: `6px solid ${PAL.ink}`, overflow: 'hidden', transformOrigin: '50% 0', transform: `rotateX(${flip * 100}deg)`}}>
              <div style={{height: 150, background: PAL.ink, color: '#fff', fontFamily: brand.font, fontWeight: 900, fontSize: 70, textAlign: 'center', lineHeight: '150px'}}>DEC 2026</div>
              <div style={{textAlign: 'center', fontFamily: brand.font, fontWeight: 900, fontSize: 260, color: PAL.ink, lineHeight: '420px'}}>16</div>
            </div>}
            <div style={{position: 'absolute', left: 300, top: 500, transform: `translate(-50%,-50%) rotate(-10deg) scale(${backOut((lt - 1.8) / 0.3)})`, border: '8px solid #E04A2E', color: '#E04A2E', fontFamily: TE, fontWeight: 900, fontSize: 46, padding: '6px 20px', borderRadius: 12, background: 'rgba(255,255,255,.9)', whiteSpace: 'nowrap', textAlign: 'center'}}>ఆగిపోయే అవకాశం<div style={{fontFamily: brand.font, fontSize: 22, letterSpacing: 2}}>SUPPLY MAY STOP</div></div>
          </div>
        )}
        {mapOn > 0 && (
          <AbsoluteFill style={{opacity: mapOn}}>
            <FlatMap t={t} cam={{cx: 470, cy: 930, z: 1.3}} pipes={[{id: 'manjeera', p: 1, grey: true, o: 0.7}, {id: 'krishna', p: 1, o: 0.8}, {id: 'godavari', p: 1, w: lerp(16, 30, e01((lt - 4.5) / 0.8))}]} drops={[{id: 'godavari', n: 9, speed: 0.35}]}
              stations={[{at: xy('yellampally'), te: 'గోదావరి', en: 'GODAVARI', o: 1, c: C.godavari}, {at: HYD, te: 'హైదరాబాద్', en: 'HYDERABAD', o: 1, big: true, dy: 40}, {at: xy('singur'), te: 'సింగూర్', en: 'SINGUR', o: 1, c: '#9A8F84', side: -1, dy: -70}]}>
              {(map) => { const [x, y] = map(...xy('singur')); return <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${backOut((lt - 4.4) / 0.3)})`, fontFamily: brand.font, fontWeight: 900, fontSize: 120, color: '#E04A2E'}}>✕</div>; }}
            </FlatMap>
            <Sticker x={540} y={1600} te="అందుకే గోదావరి నుంచి అదనపు నీళ్లు" en="SO: EXTRA WATER FROM THE GODAVARI" bg={C.godavari} o={(lt - 4.8) / 0.4} rot={-2} size={36} />
          </AbsoluteFill>
        )}
        <Kinetic lt={lt} at={0.1} y={240} size={58} words={[{w: 'Water Board'}, {w: 'చెప్పిన'}, {w: 'ప్రకారం', hi: true}]} out={3.9} />
        <Sub en="WATER BOARD, AS REPORTED · 16 DEC 2026" lt={lt} at={0.4} y={340} out={3.9} />
      </AbsoluteFill>
    );
  }},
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
      {([['కృష్ణా?', 'KRISHNA', C.krishna, 1.0, 260, 560, -6], ['గోదావరి?', 'GODAVARI', C.godavari, 2.4, 820, 640, 5], ['100 ఏళ్ల చెరువు?', 'A 100-YEAR-OLD LAKE', C.lakes, 3.8, 540, 840, -2]] as const).map(([te, en, c, at, x, y, r]) => <Sticker key={en} x={x} y={y} te={te} en={en} bg={c} rot={r} o={(lt - at) / 0.35} />)}
      <Kinetic lt={lt} at={0.1} y={240} size={58} words={[{w: 'మీ'}, {w: 'గ్లాసులో'}, {w: 'నీళ్ల'}, {w: 'వెనుక…', hi: true}]} />
    </AbsoluteFill>
  )},
  // prompt + follow
  {from: T.prompt, tr: 'slide', render: ({t, lt}) => (
    <AbsoluteFill>
      <Paper c={PAL.terra} c2={PAL.terraD} />
      <div style={{position: 'absolute', left: 60, right: 60, top: 280, height: 780, borderRadius: 30, overflow: 'hidden', border: '8px solid #fff', background: PAL.paper}}>
        <div style={{position: 'absolute', left: -68, top: -288, width: W, height: H}}>
          <FlatMap t={t} cam={{cx: HYD[0] + 40, cy: HYD[1] + 282 / lerp(1.7, 1.2, e01(lt / 8)), z: lerp(1.7, 1.2, e01(lt / 8))}} pipes={ALL_PIPES.map((id) => ({id, p: 1}))} drops={ALL_PIPES.map((id) => ({id, n: 3, speed: 0.25}))} stations={[{at: HYD, te: 'మీ ఏరియా?', en: 'YOUR AREA?', o: 1, big: true}]} />
        </div>
      </div>
      <Kinetic lt={lt} at={0.1} y={1100} size={72} color="#FFF6E4" words={[{w: 'మీ'}, {w: 'ఏరియా'}, {w: 'ఏది?', hi: true}, {w: '👇'}]} />
      <div style={{position: 'absolute', top: 1230, left: 80, right: 80, textAlign: 'center', fontFamily: TE, fontWeight: 800, fontSize: 36, color: '#FFF6E4', lineHeight: 1.4, opacity: e01((lt - 0.8) / 0.4)}}>కామెంట్ చేయండి, మీ ఇంటికి ఏ నది నీళ్లు వస్తున్నాయో next video లో చెప్తాను!</div>
      <div style={{position: 'absolute', bottom: 340, left: 0, right: 0, textAlign: 'center', opacity: e01((lt - 4) / 0.5)}}>
        <div style={{display: 'inline-block', background: '#fff', color: PAL.ink, borderRadius: 40, padding: '10px 34px', fontFamily: brand.font, fontWeight: 900, fontSize: 40}}>Indian State Stories</div>
        <div style={{marginTop: 14, fontFamily: brand.font, fontWeight: 800, fontSize: 40, color: '#FFF6E4'}}>Follow @indian.state.stories</div>
        <div style={{marginTop: 6, fontFamily: TE, fontWeight: 800, fontSize: 32, color: PAL.hi}}>ఒక రాష్ట్రం, ఒక కథ 🇮🇳</div>
      </div>
      <div style={{position: 'absolute', bottom: 130, left: 40, right: 40, textAlign: 'center', fontFamily: brand.font, fontWeight: 600, fontSize: 20, color: 'rgba(255,246,228,.85)', lineHeight: 1.4, opacity: e01((lt - 1) / 0.6)}}>
        Borders: DataMeet (CC BY 4.0) · Rivers: Natural Earth · Pipeline routes and pump section schematic<br />Figures approx., HMWSSB as reported, Dec 2026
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

import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, spring, Easing} from 'remotion';
import {brand, Word} from '../brand';
import {Captions} from '../Captions';
import {Handle} from '../Handle';
import {TG_OUTLINE, TG_NEIGHBOURS, TG_CENTER, TG_PLACES} from '../tgMap';
import {INDIA_PATH, CAPITALS} from '../indiaPath';
import {STATE_BORDERS_PATH} from '../statePaths';
import {Person, Mother, Stadium, Pose} from './People';

// "Ravi's Map": a Nasha Mukt Yuva story (MY Bharat reel competition), faceless, in the channel's map style.
// Silent draft: fixed timings until the voice is recorded. Script: videos/nasha-mukt-yuva/script.md
export const NASHA_FPS = 30;
const T = {village: 0, map1: 5.8, trap: 10, cost: 25, bat: 30, mom: 35, turn: 40, coach: 47, help: 52, run: 55, nets: 61, map2: 66, msg: 72, card: 76.4, end: 82.5};
export const NASHA_DURATION = T.end;
export const NASHA_FRAMES = Math.round(NASHA_DURATION * NASHA_FPS);
const W = 1080, H = 1920, INK = '#1A1410', RAVI = '#F28C28';
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const e01 = (x: number) => { const c = Math.max(0, Math.min(1, x)); return c * c * (3 - 2 * c); };
const runPose = (t: number, sp = 9): Pose => { const p = Math.sin(t * sp); return {legL: 38 * p, legR: -38 * p, armL: -40 * p, armR: 40 * p, lean: 6}; };

// grey world while Ravi is trapped, colour returns at the comeback
const greyAt = (t: number) => interpolate(t, [T.trap + 3, T.trap + 11, T.run - 2, T.run + 1], [0, 0.85, 0.85, 0], clamp);

// English meaning captions (the voice will be Telugu-English)
const CAPS: [number, number, string][] = [
  [0.4, 5.4, 'Ravi had a dream…'], [5.8, 9.8, 'to play one day in a Hyderabad stadium!'],
  [10.4, 14.2, 'New friends… "Just once, it\'s nothing"'], [14.4, 18.8, '"It feels cool…"'], [19, 24.6, 'That "just once" slowly became a habit.'],
  [25.2, 29.8, 'Missed practice…'], [30, 34.8, 'failed exams…'], [35, 39.8, 'tears in Amma\'s eyes.'],
  [40.3, 46.6, 'One day Ravi saw his old photo… where did that smile go?'], [47.2, 51.8, 'Coach: "Asking for help isn\'t weakness. It\'s real strength."'],
  [52.2, 54.8, 'Talk to someone. Ask for help.'],
  [55.3, 60.8, 'Recovery isn\'t easy… but it\'s possible!'], [61.2, 65.8, 'Now Ravi\'s friends meet for net practice!'], [66.2, 71.6, 'The broken line reached the stadium again!'],
  [72.3, 76.2, 'Every state\'s story is written by its youth.'], [76.6, 82, 'Say no to drugs, say yes to dreams!'],
];
const groups: Word[][] = CAPS.map(([a, b, text]) => {
  const ws = text.split(' ');
  const tot = ws.reduce((n, w) => n + w.length + 2, 0);
  let t = a;
  return ws.map((w) => { const d = ((b - a) * (w.length + 2)) / tot; const o = {text: w, start: t, end: t + d}; t += d; return o; });
});
const words = groups.flat();

type SP = {t: number; lt: number};
// lift: moves the scene up so people stand above the captions; the floor colour fills the gap below
const Svg: React.FC<{children: React.ReactNode; lift?: number; floor?: string}> = ({children, lift = 0, floor = '#000'}) => (
  <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" style={{position: 'absolute', inset: 0}}>
    <g transform={`translate(0 ${-lift})`}>{children}</g>
    {lift > 0 && <rect x={0} y={H - lift - 2} width={W} height={lift + 4} fill={floor} />}
  </svg>
);
const Bubble: React.FC<{x: number; y: number; text: string; p: number; dark?: boolean}> = ({x, y, text, p, dark}) => (
  <g transform={`translate(${x} ${y}) scale(${p})`} opacity={Math.min(1, p * 2)}>
    <rect x={-text.length * 13 - 30} y={-50} width={text.length * 26 + 60} height={84} rx={42} fill={dark ? '#2A2D33' : '#FFFFFF'} />
    <path d="M-10 30 L0 70 L24 30 Z" fill={dark ? '#2A2D33' : '#FFFFFF'} />
    <text x={0} y={6} textAnchor="middle" fontFamily={brand.font} fontWeight={900} fontSize={44} fill={dark ? '#FFFFFF' : INK}>{text}</text>
  </g>
);

// ---------- Telangana map with Ravi's dream route ----------
const VILLAGE: [number, number] = [790, 700];
const HYD = TG_PLACES.hyderabad as [number, number];
const MAP_K = 1.25;
const mp = ([x, y]: [number, number]): [number, number] => [540 + (x - TG_CENTER[0]) * MAP_K, 900 + (y - TG_CENTER[1]) * MAP_K];
const ROUTE = (() => { const [ax, ay] = mp(VILLAGE), [bx, by] = mp(HYD); return {ax, ay, bx, by, cx: (ax + bx) / 2 + 160, cy: (ay + by) / 2 - 40}; })();
const routePt = (u: number) => {
  const {ax, ay, bx, by, cx, cy} = ROUTE;
  return [(1 - u) ** 2 * ax + 2 * (1 - u) * u * cx + u * u * bx, (1 - u) ** 2 * ay + 2 * (1 - u) * u * cy + u * u * by];
};
const DreamMap: React.FC<SP & {mode: 'draw' | 'break' | 'redraw'}> = ({t, lt, mode}) => {
  const n = 22;
  const draw = mode === 'break' ? 1 : e01((lt - 0.6) / 2.2);
  const brk = mode === 'break' ? e01((lt - 0.8) / 2.5) : 0;
  const lit = mode === 'redraw' ? e01((lt - 3.0) / 0.8) : mode === 'draw' ? 0 : 0;
  const [rx, ry] = routePt(mode === 'redraw' ? draw : 0);
  return (
    <Svg>
      <defs>
        <radialGradient id="mapbg" cx="50%" cy="45%" r="75%"><stop offset="0" stopColor="#E7623A" /><stop offset="1" stopColor="#7A1E12" /></radialGradient>
      </defs>
      <rect width={W} height={H} fill="url(#mapbg)" />
      <g transform={`translate(540 900) scale(${MAP_K * (1 + 0.03 * lt / 4)}) translate(${-TG_CENTER[0]} ${-TG_CENTER[1]})`}>
        <path d={TG_NEIGHBOURS} fill="#B8452A" stroke="#7A1E12" strokeWidth={1.5} />
        {[10, 7, 4].map((dy) => <path key={dy} d={TG_OUTLINE} fill="#B9845E" transform={`translate(0 ${dy})`} />)}
        <path d={TG_OUTLINE} fill="#F6E7C8" stroke="#7A1E12" strokeWidth={2} />
      </g>
      {Array.from({length: n}).map((_, i) => {
        const u0 = i / n, u1 = (i + 0.55) / n;
        if (u0 > draw) return null;
        const [x0, y0] = routePt(u0), [x1, y1] = routePt(Math.min(u1, draw));
        const fall = mode === 'break' ? Math.max(0, brk * 1.6 - (i % 5) * 0.12) : 0;
        return <line key={i} x1={x0} y1={y0 + fall * 400} x2={x1} y2={y1 + fall * 420} stroke={brand.accent} strokeWidth={12} strokeLinecap="round"
          opacity={1 - Math.min(1, fall)} transform={`rotate(${fall * (i % 2 ? 40 : -40)} ${x0} ${y0})`} />;
      })}
      <circle cx={ROUTE.ax} cy={ROUTE.ay} r={16} fill={INK} stroke="#FFF" strokeWidth={5} />
      <g transform={`translate(${ROUTE.ax + 30} ${ROUTE.ay - 60})`}>
        <rect x={0} y={-36} width={290} height={58} rx={14} fill="#FFF" />
        <text x={20} y={6} fontFamily={brand.font} fontWeight={900} fontSize={34} fill={INK}>Ravi's village</text>
      </g>
      <Stadium x={ROUTE.bx} y={ROUTE.by} s={1.15} lit={lit} t={t} />
      <g transform={`translate(${ROUTE.bx - 170} ${ROUTE.by + 110})`}>
        <rect x={0} y={-36} width={340} height={58} rx={14} fill="#FFF" />
        <text x={20} y={6} fontFamily={brand.font} fontWeight={900} fontSize={34} fill={INK}>Hyderabad stadium</text>
      </g>
      {mode === 'redraw' && <Person x={rx} y={ry - 10} s={0.55} pose={runPose(t)} shirt={RAVI} bat />}
      {mode === 'break' && <text x={540} y={1560} textAnchor="middle" fontFamily={brand.font} fontWeight={900} fontSize={70} fill="#FFF" opacity={e01((lt - 2) / 0.6)}>The dream route breaks…</text>}
      {lit > 0 && Array.from({length: 16}).map((_, i) => {
        const a = (i / 16) * Math.PI * 2, r = 120 + 90 * ((t * 0.8 + i * 0.13) % 1);
        return <circle key={i} cx={ROUTE.bx + r * Math.cos(a)} cy={ROUTE.by - 40 + r * Math.sin(a) * 0.6} r={8} fill="#FFE27A" opacity={lit * (1 - ((t * 0.8 + i * 0.13) % 1))} />;
      })}
    </Svg>
  );
};

// ---------- 1. the dream: village at sunrise ----------
const Village: React.FC<SP & {sunrise?: boolean}> = ({t, lt}) => {
  const rx = interpolate(lt, [0, 5.8], [-80, 1160]);
  const bubble = e01((lt - 2.2) / 0.5);
  return (
    <Svg lift={230} floor="#C79A5C">
      <defs>
        <linearGradient id="vsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FF8C5A" /><stop offset="0.55" stopColor="#FFD58A" /><stop offset="1" stopColor="#FFF0C2" /></linearGradient>
      </defs>
      <rect width={W} height={H} fill="url(#vsky)" />
      <circle cx={760} cy={interpolate(lt, [0, 6], [1080, 900])} r={120} fill="#FFF4C8" />
      <path d="M0 1120 Q260 980 520 1100 T1080 1060 L1080 1400 L0 1400 Z" fill="#9DBA6A" />
      <path d="M0 1240 Q300 1140 600 1230 T1080 1210 L1080 1500 L0 1500 Z" fill="#7FA34E" />
      {[[140, 1250], [380, 1270], [900, 1240]].map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <rect x={-80} y={-90} width={160} height={110} fill="#C98B5A" />
          <path d="M-110 -80 L0 -170 L110 -80 Z" fill="#8A5A2B" />
          <rect x={-20} y={-40} width={40} height={60} fill="#5A3A1A" />
        </g>
      ))}
      {[[640, 1290], [1010, 1300]].map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${2 * Math.sin(t + i)})`}>
          <path d="M0 0 C6 -120 -6 -200 4 -280" stroke="#6E4520" strokeWidth={16} fill="none" />
          {[-60, -20, 20, 60, 100].map((a) => <path key={a} d="M4 -280 C40 -300 90 -280 120 -240" stroke="#3E7A23" strokeWidth={16} fill="none" transform={`rotate(${a} 4 -280)`} />)}
        </g>
      ))}
      <rect y={1440} width={W} height={480} fill="#C79A5C" />
      <path d="M0 1520 L1080 1500" stroke="#B0844A" strokeWidth={10} />
      <Person x={rx} y={1560} s={1.7} pose={runPose(t)} shirt={RAVI} bat />
      <g transform={`translate(${rx + 140} 1060) scale(${bubble})`} opacity={bubble}>
        <circle cx={-90} cy={150} r={14} fill="#FFF" /><circle cx={-60} cy={110} r={22} fill="#FFF" />
        <ellipse cx={60} cy={0} rx={190} ry={120} fill="#FFF" />
        <Stadium x={60} y={30} s={1} lit={1} t={t} />
      </g>
    </Svg>
  );
};

// ---------- 2. the trap: night, friends, a glowing phone, smoke turning into chains ----------
const Trap: React.FC<SP> = ({t, lt}) => {
  const chain = e01((lt - 9) / 3.5);
  return (
    <Svg lift={220} floor="#16181C">
      <defs>
        <linearGradient id="night" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#101317" /><stop offset="1" stopColor="#2A2E35" /></linearGradient>
        <pattern id="brick" width={120} height={60} patternUnits="userSpaceOnUse">
          <rect width={120} height={60} fill="#22252B" /><rect x={3} y={3} width={114} height={26} fill="#2C3038" /><rect x={-57} y={33} width={114} height={24} fill="#2A2E35" /><rect x={63} y={33} width={114} height={24} fill="#2A2E35" />
        </pattern>
        <radialGradient id="lamp" cx="50%" cy="0%" r="100%"><stop offset="0" stopColor="#FFD58A" stopOpacity={0.55} /><stop offset="1" stopColor="#FFD58A" stopOpacity={0} /></radialGradient>
      </defs>
      <rect width={W} height={H} fill="url(#night)" />
      <rect y={500} width={W} height={1040} fill="url(#brick)" />
      <rect y={1540} width={W} height={380} fill="#16181C" />
      <line x1={880} y1={1540} x2={880} y2={420} stroke="#3B3F46" strokeWidth={16} />
      <path d="M880 420 L760 420" stroke="#3B3F46" strokeWidth={12} />
      <path d="M760 430 L520 1540 L1080 1540 L1080 1200 Z" fill="url(#lamp)" opacity={0.8 + 0.2 * Math.sin(t * 13)} />
      <circle cx={760} cy={432} r={18} fill="#FFE9A8" />
      <Person x={260} y={1540} s={1.6} pose={{armR: -60, legL: 4, legR: -4, head: -4}} />
      <Person x={820} y={1540} s={1.6} pose={{armR: -120, armL: 10, head: 6}} flip />
      <Person x={660} y={1540} s={1.55} pose={{armR: -70, head: 10}} flip />
      <Person x={460} y={1540} s={1.65} pose={{armL: 10, armR: -10, head: interpolate(lt, [0, 8], [-6, 12], clamp)}} shirt={RAVI} />
      {/* a phone glowing in a friend's hand */}
      <rect x={300} y={1240} width={34} height={56} rx={6} fill="#BFE6FF" opacity={0.95} />
      <circle cx={317} cy={1268} r={70} fill="#BFE6FF" opacity={0.18 + 0.06 * Math.sin(t * 5)} />
      <Bubble x={300} y={1000} text="Just once ra!" p={e01((lt - 0.6) / 0.35)} />
      <Bubble x={760} y={900} text="Emi kaadhu!" p={e01((lt - 2.4) / 0.35)} dark />
      <Bubble x={560} y={780} text="Cool ga untundhi!" p={e01((lt - 4.4) / 0.35)} />
      {/* smoke drifting up, then the chain closes around Ravi */}
      {Array.from({length: 6}).map((_, i) => {
        const ph = (t * 0.35 + i / 6) % 1;
        return <path key={i} d={`M${600 + 40 * Math.sin(i)} ${1250 - ph * 500} q 40 -40 0 -80 q -40 -40 0 -80`} stroke="#E3E6EA" strokeWidth={18} fill="none" strokeLinecap="round"
          opacity={(1 - chain) * 0.8 * Math.sin(ph * Math.PI) * e01((lt - 6) / 1)} />;
      })}
      {Array.from({length: 18}).map((_, i) => {
        const a = (i / 18) * Math.PI * 2 + t * 0.3;
        const r = 260 + (1 - chain) * 500;
        return <ellipse key={i} cx={460 + r * Math.cos(a)} cy={1380 + r * 1.3 * Math.sin(a)} rx={30} ry={18} fill="none" stroke="#9AA0A8" strokeWidth={10}
          transform={`rotate(${(a * 180) / Math.PI + (i % 2 ? 90 : 0)} ${460 + r * Math.cos(a)} ${1380 + r * 1.3 * Math.sin(a)})`} opacity={chain} />;
      })}
      <text x={540} y={640} textAnchor="middle" fontFamily={brand.font} fontWeight={900} fontSize={68} fill="#FFF" opacity={e01((lt - 9.5) / 0.6)}>"Just once"… became a habit</text>
    </Svg>
  );
};

// ---------- 3b. the cost: a dusty bat, failed exams ----------
const DustyRoom: React.FC<SP> = ({t, lt}) => (
  <Svg>
    <rect width={W} height={H} fill="#3A332C" />
    <rect y={1500} width={W} height={420} fill="#2A241F" />
    <rect x={120} y={420} width={300} height={380} fill="#2C2620" stroke="#55493C" strokeWidth={10} />
    <path d="M120 420 L420 800 M420 420 L120 800" stroke="#4A4036" strokeWidth={4} />
    <g transform="translate(760 1500) rotate(-14)">
      <rect x={-20} y={-560} width={40} height={180} rx={10} fill="#8A6A44" />
      <path d="M-50 -390 L50 -390 L40 0 L-40 0 Z" fill="#C9A26A" />
      {Array.from({length: 22}).map((_, i) => <circle key={i} cx={-40 + ((i * 37) % 80)} cy={-380 + ((i * 53) % 370)} r={4} fill="#EFE6D8" opacity={0.6} />)}
    </g>
    <path d="M980 120 L1080 120 M1000 120 L1080 220 M1040 120 L1080 160 M1000 160 Q1040 150 1060 190" stroke="#CFC6B8" strokeWidth={3} fill="none" opacity={0.7} />
    {Array.from({length: 30}).map((_, i) => {
      const ph = (t * 0.15 + i / 30) % 1;
      return <circle key={i} cx={100 + ((i * 137) % 880)} cy={300 + ph * 1200} r={3 + (i % 3)} fill="#EFE6D8" opacity={0.35 * Math.sin(ph * Math.PI)} />;
    })}
    {[0, 1, 2].map((i) => {
      const p = e01((lt - 0.4 - i * 0.6) / 0.9);
      return (
        <g key={i} transform={`translate(${300 + i * 190} ${interpolate(p, [0, 1], [-300, 1250 + i * 60])}) rotate(${(i - 1) * 18 + p * 20})`} opacity={p > 0 ? 1 : 0}>
          <rect x={-150} y={-190} width={300} height={380} fill="#F6F1E6" />
          {[0, 1, 2, 3, 4, 5].map((k) => <rect key={k} x={-110} y={-130 + k * 44} width={170 - (k % 2) * 50} height={10} fill="#B8B0A2" />)}
          <text x={90} y={-60} textAnchor="middle" fontFamily={brand.font} fontWeight={900} fontSize={120} fill="#D7263D">F</text>
          <circle cx={90} cy={-100} r={80} fill="none" stroke="#D7263D" strokeWidth={8} />
        </g>
      );
    })}
  </Svg>
);

// ---------- 3c. Amma waiting at the door ----------
const Door: React.FC<SP> = ({t, lt}) => (
  <Svg lift={160} floor="#1E1A17">
    <defs><radialGradient id="dl" cx="50%" cy="55%" r="45%"><stop offset="0" stopColor="#FFC56E" /><stop offset="1" stopColor="#B86A2A" /></radialGradient></defs>
    <rect width={W} height={H} fill="#2A2420" />
    <rect x={260} y={420} width={560} height={1180} fill="url(#dl)" />
    <rect x={240} y={400} width={600} height={1210} fill="none" stroke="#5A4030" strokeWidth={40} />
    <rect y={1600} width={W} height={320} fill="#1E1A17" />
    <path d="M260 1600 L820 1600 L1080 1920 L0 1920 Z" fill="#FFC56E" opacity={0.25} />
    <Mother x={540} y={1600} s={2.6} />
    {[0, 1].map((i) => {
      const ph = ((lt - 1.2 - i * 1.6) % 3.2) / 3.2;
      if (lt < 1.2 + i * 1.6) return null;
      return <path key={i} d="M0 0 C-10 16 -10 28 0 30 C10 28 10 16 0 0 Z" transform={`translate(${520 + i * 34} ${1145 + ph * 160}) scale(1.4)`} fill="#BFE6FF" opacity={1 - ph} />;
    })}
    <text x={540} y={460} textAnchor="middle" fontFamily={brand.font} fontWeight={900} fontSize={64} fill="#FFF" opacity={e01((lt - 0.8) / 0.6)}>Amma is still waiting…</text>
  </Svg>
);

// ---------- 4. the turn: the old photo, the coach, asking for help ----------
const Turn: React.FC<SP> = ({t, lt}) => {
  const coach = e01((lt - 7) / 1.2);
  const lift = e01((lt - 8.4) / 0.8);
  return (
    <Svg lift={220} floor="#221F1C">
      <rect width={W} height={H} fill="#2E2A26" />
      <rect x={640} y={300} width={300} height={420} fill="#4A443C" />
      <rect x={660} y={320} width={260} height={380} fill="#6E6556" opacity={0.6 + 0.2 * Math.sin(t)} />
      <rect y={1500} width={W} height={420} fill="#221F1C" />
      <rect x={200} y={1380} width={420} height={120} rx={14} fill="#3E3730" />
      <Person x={330} y={1500} s={1.9} pose={{sit: true, armR: -70 + 30 * lift, armL: 40, head: 28 - 30 * lift}} shirt={RAVI} />
      <g transform={`translate(${interpolate(coach, [0, 1], [1300, 720])} 1500)`}>
        <Person x={0} y={0} s={2} pose={{armR: 0, armL: interpolate(coach, [0, 1], [10, 80]), legL: 4, legR: -4}} cap="#2E7D32" flip />
      </g>
    </Svg>
  );
};
// the old photo stays in colour even while the world is grey
const OldPhoto: React.FC<{lt: number; t: number}> = ({lt, t}) => {
  const p = e01((lt - 1.2) / 0.8) * (1 - e01((lt - 6.6) / 0.5));
  if (p <= 0) return null;
  return (
    <Svg>
      <g transform={`translate(540 820) rotate(${-4 + 2 * Math.sin(t)}) scale(${0.6 + 0.4 * p})`} opacity={p}>
        <rect x={-260} y={-320} width={520} height={600} fill="#FFFFFF" />
        <rect x={-230} y={-290} width={460} height={460} fill="#FFD58A" />
        <circle cx={140} cy={-200} r={60} fill="#FFF4C8" />
        <rect x={-230} y={60} width={460} height={110} fill="#7FA34E" />
        <Person x={-20} y={150} s={1.4} pose={{armR: -150, armL: -150, legL: 14, legR: -14}} shirt={RAVI} bat />
        <path d="M-10 -170 Q 4 -158 18 -170" stroke="#FFD23F" strokeWidth={6} fill="none" />
        <text x={0} y={240} textAnchor="middle" fontFamily={brand.font} fontWeight={900} fontSize={44} fill={INK}>Under-14 champion ⭐</text>
        <text x={0} y={420} textAnchor="middle" fontFamily={brand.font} fontWeight={900} fontSize={60} fill="#FFF">Where did that smile go?</text>
      </g>
    </Svg>
  );
};
const HelpCard: React.FC<{lt: number}> = ({lt}) => {
  const coachLine = e01((lt - 8.4) / 0.4) * (1 - e01((lt - 12) / 0.4));
  const card = e01((lt - 12.2) / 0.5);
  return (
    <AbsoluteFill style={{fontFamily: brand.font}}>
      <div style={{position: 'absolute', top: 300, left: 90, right: 90, background: '#FFFFFF', borderRadius: 40, padding: '34px 40px', textAlign: 'center',
        transform: `scale(${coachLine})`, opacity: coachLine, boxShadow: '0 12px 40px rgba(0,0,0,.4)'}}>
        <div style={{fontWeight: 900, fontSize: 56, color: INK, lineHeight: 1.1}}>"Help adagadam weakness kaadhu ra… adhe asalaina strength."</div>
        <div style={{fontWeight: 800, fontSize: 34, color: '#2E7D32', marginTop: 12}}>— Coach</div>
      </div>
      <div style={{position: 'absolute', top: 360, left: 110, right: 110, background: brand.accent, borderRadius: 40, padding: '40px 40px', textAlign: 'center',
        transform: `scale(${0.8 + 0.2 * card})`, opacity: card, boxShadow: '0 12px 40px rgba(0,0,0,.4)'}}>
        <div style={{fontSize: 90}}>🤝</div>
        <div style={{fontWeight: 900, fontSize: 64, color: INK, lineHeight: 1.05}}>Ask for help</div>
        <div style={{fontWeight: 800, fontSize: 38, color: INK, marginTop: 10}}>Talk to family, a coach, a teacher or a counsellor</div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- 5. the comeback: sunrise run, net practice ----------
const Run: React.FC<SP> = ({t, lt}) => (
  <Svg lift={200} floor="#7FA34E">
    <defs><linearGradient id="rsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FF9E5E" /><stop offset="1" stopColor="#FFE7A8" /></linearGradient></defs>
    <rect width={W} height={H} fill="url(#rsky)" />
    <circle cx={540} cy={interpolate(lt, [0, 6], [1280, 1000])} r={200} fill="#FFF4C8" />
    {Array.from({length: 5}).map((_, i) => <path key={i} d={`M${(i * 230 + t * 60) % 1300 - 100} ${400 + i * 60} q 20 -16 40 0 q 20 -16 40 0`} stroke="#5A3A2A" strokeWidth={6} fill="none" />)}
    <path d="M0 1260 Q300 1160 540 1240 T1080 1220 L1080 1920 L0 1920 Z" fill="#7FA34E" />
    <path d="M440 1920 L520 1260 L560 1260 L640 1920 Z" fill="#C79A5C" />
    <g transform={`translate(${-((lt * 260) % 360)} 0)`}>{Array.from({length: 6}).map((_, i) => <rect key={i} x={i * 360} y={1500} width={18} height={120} fill="#5A3A1A" />)}</g>
    <Person x={540} y={1620} s={2.2} pose={runPose(t, 11)} shirt={RAVI} />
  </Svg>
);
const Nets: React.FC<SP> = ({t, lt}) => {
  const sw = Math.sin(Math.min(1, ((lt % 1.6) / 0.5)) * Math.PI);
  const ballP = ((lt % 1.6) - 0.25) / 1.2;
  return (
    <Svg lift={200} floor="#5EA34A">
      <defs><pattern id="net" width={40} height={40} patternUnits="userSpaceOnUse"><path d="M0 0 L40 40 M40 0 L0 40" stroke="#FFFFFF" strokeWidth={2} opacity={0.35} /></pattern>
        <linearGradient id="nsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8FD3F4" /><stop offset="1" stopColor="#E3F6FF" /></linearGradient></defs>
      <rect width={W} height={H} fill="url(#nsky)" />
      <rect y={1200} width={W} height={720} fill="#5EA34A" />
      <rect x={380} y={1200} width={320} height={720} fill="#D8B983" />
      <rect x={60} y={420} width={960} height={1180} fill="url(#net)" />
      {[60, 1020].map((x) => <rect key={x} x={x - 8} y={420} width={16} height={1180} fill="#3B3F46" />)}
      {[510, 540, 570].map((x) => <rect key={x} x={x - 6} y={1420} width={12} height={170} fill="#F6F1E6" />)}
      <Person x={470} y={1600} s={2.3} pose={{armR: -100 + 160 * sw, armL: -80 + 120 * sw, legL: 14, legR: -10, lean: -6 + 12 * sw}} shirt={RAVI} cap="#1E5AA8" bat />
      {ballP > 0 && ballP < 1 && <circle cx={500 + ballP * 600} cy={1300 - Math.sin(ballP * Math.PI) * 700} r={22} fill="#D7263D" />}
      {[[150, 1600], [930, 1600]].map(([x, y], i) => <Person key={i} x={x} y={y} s={1.5} pose={{armL: 160 + 15 * Math.sin(t * 8 + i), armR: -160 - 15 * Math.sin(t * 8 + i)}} />)}
    </Svg>
  );
};

// ---------- 6. every state's youth: dream routes light up all over India ----------
const IND_K = 1.2;
const indPt = ([x, y]: [number, number]): [number, number] => [540 + (x - 400) * IND_K, 900 + (y - 470) * IND_K];
const Message: React.FC<SP> = ({t, lt}) => {
  const states = Object.entries(CAPITALS).filter(([n]) => n !== 'Haryana');
  const icons = ['⚽', '🎵', '🏏', '🥊', '🎨', '📚', '🏃', '💻', '🏸', '🧵'];
  return (
    <Svg>
      <defs><radialGradient id="ibg" cx="50%" cy="45%" r="75%"><stop offset="0" stopColor="#2F7D52" /><stop offset="1" stopColor="#0E3320" /></radialGradient></defs>
      <rect width={W} height={H} fill="url(#ibg)" />
      <g transform={`translate(540 900) scale(${IND_K}) translate(-400 -470)`}>
        <path d={INDIA_PATH} fill="#F6E7C8" stroke="#0E3320" strokeWidth={2} />
        <path d={STATE_BORDERS_PATH} fill="none" stroke="#B9A98A" strokeWidth={1} />
      </g>
      {states.map(([n, c], i) => {
        const p = e01((lt - 0.3 - i * 0.09) / 0.5);
        const [x, y] = indPt(c);
        const tx = x + (i % 2 ? 60 : -60), ty = y - 110;
        return (
          <g key={n} opacity={p}>
            <path d={`M${x} ${y} Q ${(x + tx) / 2 + (i % 2 ? 30 : -30)} ${y - 30} ${tx} ${ty}`} stroke={brand.accent} strokeWidth={5} strokeDasharray="10 10" fill="none" />
            <circle cx={x} cy={y} r={9} fill={INK} stroke={brand.accent} strokeWidth={4} />
            <text x={tx} y={ty + 14} textAnchor="middle" fontSize={44} transform={`translate(0 ${-6 * Math.sin(t * 2 + i)})`}>{icons[i % icons.length]}</text>
          </g>
        );
      })}
    </Svg>
  );
};
const FinalCard: React.FC<{lt: number; f: number; fps: number}> = ({lt, f, fps}) => {
  const sp = (s: number) => spring({frame: f - Math.round((T.card + s) * fps), fps, config: {damping: 12, stiffness: 140}});
  if (lt < 0) return null;
  const a = sp(0), b = sp(0.5), c = sp(1.0);
  return (
    <AbsoluteFill style={{fontFamily: brand.font, alignItems: 'center'}}>
      <AbsoluteFill style={{background: 'rgba(10,30,18,.55)', opacity: a}} />
      <div style={{position: 'absolute', top: 560, left: 60, right: 60, textAlign: 'center'}}>
        <div style={{fontWeight: 800, fontSize: 46, letterSpacing: 6, color: '#FFF', opacity: a}}>NASHA FREE IS</div>
        <div style={{fontWeight: 900, fontSize: 150, lineHeight: 0.95, color: brand.accent, transform: `scale(${a})`, WebkitTextStroke: `7px ${INK}`, paintOrder: 'stroke fill'}}>THE NEW<br />TREND</div>
        <div style={{display: 'inline-block', marginTop: 34, background: '#FFF', color: INK, fontWeight: 900, fontSize: 50, padding: '12px 34px', borderRadius: 50, transform: `scale(${b})`}}>Say NO to drugs · YES to dreams</div>
        <div style={{marginTop: 30, fontWeight: 900, fontSize: 64, color: '#FFF', opacity: c, textShadow: '0 4px 18px rgba(0,0,0,.6)'}}>#NashaMuktYuva</div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- composition ----------
type Seg = {from: number; to: number; C: React.FC<SP>; grey?: boolean};
const SEGS: Seg[] = [
  {from: T.village, to: T.map1, C: Village},
  {from: T.map1, to: T.trap, C: (p) => <DreamMap {...p} mode="draw" />},
  {from: T.trap, to: T.cost, C: Trap, grey: true},
  {from: T.cost, to: T.bat, C: (p) => <DreamMap {...p} mode="break" />, grey: true},
  {from: T.bat, to: T.mom, C: DustyRoom, grey: true},
  {from: T.mom, to: T.turn, C: Door, grey: true},
  {from: T.turn, to: T.run, C: Turn, grey: true},
  {from: T.run, to: T.nets, C: Run, grey: true},
  {from: T.nets, to: T.map2, C: Nets},
  {from: T.map2, to: T.msg, C: (p) => <DreamMap {...p} mode="redraw" />},
  {from: T.msg, to: T.end + 1, C: Message},
];

export const Nasha: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const g = greyAt(t);
  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      {SEGS.map(({from, to, C, grey}, i) => {
        const o = interpolate(t, [from - 0.35, from + 0.05, to - 0.05, to + 0.35], [0, 1, 1, 0], clamp);
        if (o <= 0 || (i === 0 && t > to + 0.35)) return null;
        const lt = t - from;
        const push = 1.06 - 0.06 * e01(lt / 1.2) + 0.012 * lt;
        return (
          <AbsoluteFill key={i} style={{opacity: i === 0 ? (t < to ? 1 : o) : o, transform: `scale(${push})`, filter: grey && g > 0 ? `grayscale(${g}) brightness(${1 - 0.25 * g})` : undefined}}>
            <C t={t} lt={lt} />
          </AbsoluteFill>
        );
      })}
      {t >= T.turn && t < T.run && <OldPhoto lt={t - T.turn} t={t} />}
      {t >= T.turn && t < T.run + 0.4 && <HelpCard lt={t - T.turn} />}
      <FinalCard lt={t - T.card} f={f} fps={fps} />
      <Handle from={0.3} outroSeconds={0.01} />
      <Captions words={words} groups={groups} />
    </AbsoluteFill>
  );
};

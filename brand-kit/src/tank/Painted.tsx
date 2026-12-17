import React from 'react';
import {interpolate} from 'remotion';
import {Full, W, H, e01, rnd, Cloud, Birds, Palm, TE} from '../godavari/paint';
import {Person} from '../nasha/People';

// Painted Hyderabad scenes for "Ravi in the tank" (Kukatpally). Screen is 1080x1920.
type SP = {t: number; lt: number};
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const SKIN = '#8A5A3C', RAVI_SHIRT = '#E0A526';

// ---------- city pieces ----------
export const House: React.FC<{x: number; y: number; w: number; h: number; c: string; tank?: boolean; lit?: number; seed?: number}> = ({x, y, w, h, c, tank = true, lit = 0, seed = 1}) => (
  <g>
    <rect x={x} y={y - h} width={w} height={h} fill={c} />
    <rect x={x - 6} y={y - h - 10} width={w + 12} height={12} fill="#00000022" />
    {tank && <g><rect x={x + w * 0.62} y={y - h - 46} width={34} height={38} rx={6} fill="#1B1B1B" /><rect x={x + w * 0.62} y={y - h - 52} width={34} height={8} rx={4} fill="#2A2A2A" /></g>}
    {Array.from({length: Math.max(1, Math.floor(h / 70))}).map((_, r) => Array.from({length: Math.max(1, Math.floor(w / 60))}).map((__, k) => (
      <rect key={`${r}-${k}`} x={x + 14 + k * 60} y={y - h + 18 + r * 70} width={28} height={34} fill={rnd(seed * 31 + r * 7 + k, 3) < lit ? '#FFD98A' : '#2B2A33'} opacity={0.85} />
    )))}
  </g>
);
export const Metro: React.FC<{y: number; t: number; train?: number; c?: string}> = ({y, t, train = 1, c = '#B9B2A6'}) => (
  <g>
    {Array.from({length: 8}).map((_, i) => <rect key={i} x={i * 160 - 20} y={y} width={26} height={H} fill={c} opacity={0.9} />)}
    <rect x={-50} y={y - 34} width={W + 100} height={36} fill={c} />
    <rect x={-50} y={y - 4} width={W + 100} height={6} fill="#00000030" />
    {train > 0 && (() => {
      const x = ((t * 260) % 2600) - 1200;
      return (
        <g opacity={train}>
          <rect x={x} y={y - 78} width={900} height={46} rx={14} fill="#E9EEF0" />
          <rect x={x} y={y - 58} width={900} height={8} fill="#1E7B86" />
          {Array.from({length: 15}).map((_, i) => <rect key={i} x={x + 20 + i * 58} y={y - 72} width={36} height={14} rx={3} fill="#33414A" />)}
        </g>
      );
    })()}
  </g>
);
// the Kukatpally overhead tank on pillars
export const OHT: React.FC<{x: number; y: number; s?: number; tone?: string; band?: string; name?: string}> = ({x, y, s = 1, tone = '#EDE3CF', band = '#2E8C8A', name = 'కూకట్‌పల్లి'}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[-150, -75, 0, 75, 150].map((px, i) => <rect key={i} x={px - 13 + (i - 2) * -10} y={-620} width={26} height={620} fill={i % 2 ? '#D6CCB6' : '#CFC4AC'} />)}
    {[-120, -320, -520].map((by) => <rect key={by} x={-190} y={by} width={380} height={16} fill="#C7BBA2" />)}
    <path d="M-250 -620 L250 -620 L220 -680 L-220 -680 Z" fill="#CDBFA4" />
    <rect x={-240} y={-1000} width={480} height={330} fill={tone} />
    <rect x={-240} y={-1000} width={480} height={330} fill="url(#oht-shade)" />
    <rect x={-240} y={-860} width={480} height={30} fill={band} />
    <text x={0} y={-740} textAnchor="middle" fontFamily={TE} fontWeight={800} fontSize={58} fill={band} opacity={0.9}>{name}</text>
    <path d="M-250 -1000 L250 -1000 L230 -1030 L-230 -1030 Z" fill="#D9CDB4" />
    {/* railing + hatch on top */}
    {Array.from({length: 13}).map((_, i) => <rect key={i} x={-230 + i * 38} y={-1068} width={5} height={40} fill="#6A6A6A" />)}
    <rect x={-232} y={-1070} width={464} height={6} fill="#6A6A6A" />
    <rect x={-30} y={-1042} width={60} height={14} fill="#2A2622" />
    {/* side ladder */}
    {[200, 228].map((lx) => <rect key={lx} x={lx} y={-1030} width={5} height={1030} fill="#7A5A3A" />)}
    {Array.from({length: 34}).map((_, i) => <rect key={i} x={200} y={-1010 + i * 30} width={33} height={4} fill="#7A5A3A" />)}
  </g>
);
export const Defs: React.FC = () => (
  <defs>
    <linearGradient id="oht-shade" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#000" stopOpacity={0.25} /><stop offset="0.35" stopColor="#fff" stopOpacity={0.15} /><stop offset="0.7" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={0.3} /></linearGradient>
  </defs>
);
export const COLONY = ['#E8B04A', '#D9785A', '#8FB8A8', '#E6D3B3', '#C98FA0', '#A8C66C', '#E59C6C'];
export const Colony: React.FC<{y: number; lit?: number; dark?: number}> = ({y, lit = 0, dark = 0}) => (
  <g>
    {Array.from({length: 9}).map((_, i) => <House key={i} x={i * 130 - 40} y={y} w={120} h={150 + rnd(i, 3) * 140} c={COLONY[i % COLONY.length]} lit={lit} seed={i + 1} />)}
    {dark > 0 && <rect x={0} y={y - 400} width={W} height={400} fill="#0A0E14" opacity={dark} />}
  </g>
);

// ---------- 1. exterior: Ravi slips into the hatch ----------
export const Exterior: React.FC<SP & {mode: 'fall'}> = ({t, lt}) => {
  const z = 1 + 1.6 * e01((lt - 0.2) / 2.2);
  const slip = e01((lt - 1.9) / 0.5);
  const fx = 540, fy = 560; // focus: top of the tank
  return (
    <Full>
      <Defs />
      <defs><linearGradient id="ex-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7EC4E6" /><stop offset="1" stopColor="#F6E6C8" /></linearGradient></defs>
      <g transform={`translate(${fx} ${interpolate(z, [1, 2.6], [fy, 760])}) scale(${z}) translate(${-fx} ${-fy})`}>
        <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="url(#ex-sky)" />
        <Cloud x={200} y={260} s={0.8} o={0.9} shade="#E5ECEF" /><Cloud x={880} y={180} s={0.6} o={0.85} shade="#E5ECEF" />
        <Birds t={t} y={380} n={5} c="#3A3A3A" />
        {/* KPHB apartment blocks */}
        {Array.from({length: 7}).map((_, i) => <House key={i} x={i * 160 - 30} y={1240} w={130} h={420 + rnd(i, 9) * 220} c={i % 2 ? '#D8D2C6' : '#C9C2B6'} tank={false} seed={i + 20} />)}
        <Metro y={1180} t={t} />
        <OHT x={540} y={1560} s={1} />
        {/* Ravi on top, near the hatch */}
        {slip < 1 && <g transform={`translate(${540 + 40 * slip} ${530 + 30 * slip}) rotate(${70 * slip})`} opacity={1 - slip}><Person x={0} y={0} s={0.42} body={SKIN} shirt={RAVI_SHIRT} pose={{armL: 30 + 60 * slip, armR: -40 - 60 * slip, legL: 10, legR: -14}} /></g>}
        {lt > 2.3 && Array.from({length: 14}).map((_, i) => {
          const p = e01((lt - 2.3) / 0.8), a = -Math.PI / 2 + (rnd(i, 3) - 0.5) * 1.6, v = 40 + rnd(i, 5) * 60;
          return <circle key={i} cx={540 + Math.cos(a) * v * p} cy={540 + Math.sin(a) * v * p + 120 * p * p} r={4 + rnd(i, 7) * 4} fill="#CFF4FF" opacity={1 - p} />;
        })}
        <Colony y={1700} />
        {[[80, 1760], [990, 1790]].map(([x, y], i) => <Palm key={i} x={x} y={y} s={0.9} c="#2F4A2A" t={t} />)}
        <rect x={-200} y={1700} width={W + 400} height={500} fill="#8C8069" />
      </g>
    </Full>
  );
};

// ---------- 2. colony: the water goes out, bucket by bucket ----------
export const Tap: React.FC<{x: number; y: number; t: number; flow?: number; len?: number}> = ({x, y, t, flow = 1, len = 160}) => (
  <g>
    <rect x={x - 50} y={y - 14} width={60} height={14} rx={6} fill="#B8BEC4" />
    <rect x={x - 6} y={y - 14} width={14} height={26} rx={4} fill="#A2A8AE" />
    <rect x={x - 14} y={y - 30} width={30} height={10} rx={4} fill="#C9CED3" />
    {flow > 0 && <path d={`M${x + 1} ${y + 12} L${x + 1} ${y + 12 + len}`} stroke="#BFEFFF" strokeWidth={12} strokeDasharray="22 10" strokeDashoffset={-t * 300} opacity={0.85 * flow} />}
  </g>
);
export const Bucket: React.FC<{x: number; y: number; c?: string; s?: number; t: number}> = ({x, y, c = '#D9463B', s = 1, t}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-70 -120 L70 -120 L55 0 L-55 0 Z" fill={c} />
    <ellipse cx={0} cy={-120} rx={70} ry={16} fill="#8FD8E8" />
    <ellipse cx={0} cy={-120} rx={70} ry={16} fill="none" stroke={c} strokeWidth={8} />
    {[0, 1].map((k) => <ellipse key={k} cx={0} cy={-120} rx={20 + ((t * 40 + k * 25) % 50)} ry={5 + ((t * 10 + k * 6) % 12)} fill="none" stroke="#fff" strokeWidth={2} opacity={0.5} />)}
    <path d="M-70 -120 Q0 -200 70 -120" fill="none" stroke="#555" strokeWidth={5} />
  </g>
);
export const Bath: React.FC<SP> = ({t, lt}) => {
  const pour = Math.sin(t * 3.2), mugA = -60 + 60 * Math.max(0, pour);
  return (
    <Full>
      <rect width={W} height={H} fill="#BFD9D2" />
      {Array.from({length: 14}).map((_, r) => Array.from({length: 8}).map((__, k) => <rect key={`${r}-${k}`} x={k * 140 + (r % 2) * 70 - 70} y={r * 140} width={136} height={136} fill={(r + k) % 3 ? '#CFE5DF' : '#B4D2CA'} />))}
      <rect x={0} y={1500} width={W} height={420} fill="#7A9A93" />
      {/* clock on the wall: half an hour flies */}
      <g transform="translate(830 330)">
        <circle r={86} fill="#FFF" stroke="#333" strokeWidth={8} />
        {Array.from({length: 12}).map((_, i) => <rect key={i} x={-3} y={-76} width={6} height={14} fill="#333" transform={`rotate(${i * 30})`} />)}
        <rect x={-4} y={-60} width={8} height={62} fill="#222" transform={`rotate(${lt * 300})`} />
        <rect x={-5} y={-40} width={10} height={42} fill="#222" transform={`rotate(${120 + lt * 25})`} />
      </g>
      {/* window with steam */}
      <rect x={90} y={200} width={300} height={260} rx={10} fill="#E9F4F7" stroke="#8EA6A3" strokeWidth={12} />
      {Array.from({length: 6}).map((_, i) => <ellipse key={i} cx={300 + Math.sin(t + i) * 60} cy={900 - ((t * 60 + i * 120) % 700)} rx={140} ry={60} fill="#FFFFFF" opacity={0.12} />)}
      <Tap x={760} y={1180} t={t} len={170} />
      <Bucket x={760} y={1510} t={t} />
      {/* uncle with a mug, pouring again and again */}
      <Person x={430} y={1560} s={3.4} body={SKIN} shirt="#F4F1EA" pose={{armR: -150 - 20 * Math.max(0, pour), armL: 12, legL: 4, legR: -4, head: -6}} />
      <g transform={`translate(${430 + 160} ${1560 - 3.4 * 215}) rotate(${mugA})`}>
        <rect x={-30} y={-30} width={60} height={60} rx={8} fill="#3A7BD5" />
        {pour > 0.2 && <path d="M-30 0 Q-90 40 -120 160" stroke="#CFF4FF" strokeWidth={14} fill="none" opacity={0.8} strokeDasharray="20 8" strokeDashoffset={-t * 200} />}
      </g>
      {Array.from({length: 20}).map((_, i) => <circle key={i} cx={300 + rnd(i, 3) * 300} cy={1540 - ((t * 200 + i * 37) % 600)} r={4 + rnd(i, 5) * 4} fill="#DFF7FF" opacity={0.7} />)}
      <ellipse cx={500} cy={1560} rx={360} ry={40} fill="#9FD6E0" opacity={0.55} />
    </Full>
  );
};
export const Washing: React.FC<SP> = ({t}) => {
  const scrub = Math.sin(t * 6);
  return (
    <Full>
      <defs><linearGradient id="wa-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#F2C98A" /><stop offset="1" stopColor="#FBE8C8" /></linearGradient></defs>
      <rect width={W} height={H} fill="url(#wa-sky)" />
      <rect x={0} y={420} width={W} height={900} fill="#E7B98A" />
      <rect x={0} y={420} width={W} height={20} fill="#C99A6C" />
      {/* clothes line with saris */}
      <path d="M0 520 Q540 590 1080 520" stroke="#555" strokeWidth={4} fill="none" />
      {[['#C0392B', 60], ['#1F7A6E', 300], ['#E0A526', 560], ['#7D3C98', 800]].map(([c, x], i) => (
        <path key={i} d={`M${x} ${545 + (i % 2) * 8} l180 6 l${-10 + 8 * Math.sin(t * 2 + i)} 420 l-170 -6 Z`} fill={c as string} opacity={0.9} />
      ))}
      <rect x={0} y={1300} width={W} height={620} fill="#9B8B78" />
      {Array.from({length: 8}).map((_, i) => <rect key={i} x={i * 140} y={1300} width={136} height={620} fill={i % 2 ? '#A39380' : '#968672'} />)}
      <Tap x={260} y={1060} t={t} len={290} />
      <Bucket x={260} y={1500} c="#2E86C1" t={t} />
      {/* washing stone */}
      <path d="M560 1520 L960 1480 L980 1560 L580 1600 Z" fill="#6F6A62" />
      <path d="M560 1520 L960 1480 L960 1470 L560 1508 Z" fill="#8A857C" />
      <Person x={720} y={1700} s={3.0} body={SKIN} shirt="#2E8B57" pose={{armL: 120 + 25 * scrub, armR: 140 - 25 * scrub, legL: 70, legR: -10, lean: 22, head: 18}} />
      <rect x={760 + 40 * scrub} y={1440} width={150} height={44} rx={10} fill="#E8E2F0" transform={`rotate(-6 830 1462)`} />
      {Array.from({length: 18}).map((_, i) => <circle key={i} cx={640 + rnd(i, 3) * 340 + 20 * Math.sin(t * 3 + i)} cy={1470 - rnd(i, 5) * 120 - ((t * 40 + i * 10) % 60)} r={6 + rnd(i, 7) * 12} fill="#FFFFFF" opacity={0.75} />)}
      <path d={`M260 1510 Q500 1560 ${700 + 40 * Math.sin(t)} 1620 Q900 1700 1100 1680`} stroke="#9FD6E0" strokeWidth={26} fill="none" opacity={0.6} />
    </Full>
  );
};
export const Bike: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[-170, 170].map((wx) => <g key={wx}><circle cx={wx} cy={0} r={78} fill="#1A1A1A" /><circle cx={wx} cy={0} r={46} fill="#8C9196" /><circle cx={wx} cy={0} r={14} fill="#333" /></g>)}
    <path d="M-170 0 L-40 -40 L90 -40 L170 0" stroke="#555" strokeWidth={14} fill="none" />
    <path d="M-120 -70 L60 -95 Q120 -100 130 -70 L90 -40 L-60 -30 Z" fill="#B3261E" />
    <path d="M-150 -95 L40 -110 L40 -95 L-150 -80 Z" fill="#1E1E1E" />
    <rect x={-30} y={-55} width={90} height={50} rx={10} fill="#5E6266" />
    <path d="M130 -70 L150 -170 L120 -180" stroke="#333" strokeWidth={12} fill="none" />
    <circle cx={160} cy={-120} r={22} fill="#F2E6B8" />
    <path d="M-170 0 L-120 -70" stroke="#333" strokeWidth={10} />
  </g>
);
export const BikeWash: React.FC<SP> = ({t}) => (
  <Full>
    <defs><linearGradient id="bw-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#F7B267" /><stop offset="1" stopColor="#FFE2B8" /></linearGradient></defs>
    <rect width={W} height={H} fill="url(#bw-sky)" />
    <House x={-40} y={1260} w={560} h={760} c="#D9785A" seed={5} />
    <House x={560} y={1260} w={560} h={640} c="#8FB8A8" seed={9} />
    {/* gate */}
    {Array.from({length: 10}).map((_, i) => <rect key={i} x={80 + i * 46} y={980} width={12} height={290} fill="#2C2C2C" />)}
    <rect x={70} y={980} width={470} height={12} fill="#2C2C2C" />
    <rect x={0} y={1260} width={W} height={660} fill="#A8A090" />
    <Bike x={540} y={1560} s={1.25} />
    <Person x={900} y={1700} s={3.0} body={SKIN} shirt="#3B5BA9" pose={{armL: -80, armR: -100, legL: 8, legR: -8, head: 10}} flip />
    {/* hose spray */}
    <path d="M1060 1900 Q1000 1700 840 1450" stroke="#3E8E41" strokeWidth={14} fill="none" />
    {Array.from({length: 26}).map((_, i) => {
      const p = (t * 1.8 + i / 26) % 1, a = 3.4 + (rnd(i, 3) - 0.5) * 0.5;
      return <circle key={i} cx={830 + Math.cos(a) * 520 * p} cy={1440 + Math.sin(a) * 300 * p + 300 * p * p} r={6 + rnd(i, 5) * 6} fill="#CFF4FF" opacity={0.9 * (1 - p)} />;
    })}
    <ellipse cx={540} cy={1660} rx={420} ry={40} fill="#7FB8C4" opacity={0.6} />
    {Array.from({length: 8}).map((_, i) => <ellipse key={i} cx={300 + i * 70} cy={1660} rx={30 + ((t * 30 + i * 15) % 40)} ry={6} fill="none" stroke="#fff" strokeWidth={2} opacity={0.5} />)}
  </Full>
);

// ---------- 3. evening cut-away: the hatch is now two storeys up ----------
export const CrossSection: React.FC<SP> = ({t, lt}) => {
  const grow = e01((lt - 0.3) / 1.2), lines = e01((lt - 1.2) / 0.8);
  const top = 420, water = 1420, wall = 300;
  return (
    <Full>
      <defs><linearGradient id="cs-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#E0703A" /><stop offset="0.6" stopColor="#F7B267" /><stop offset="1" stopColor="#FCE0B0" /></linearGradient></defs>
      <rect width={W} height={H} fill="url(#cs-sky)" />
      <circle cx={830} cy={560} r={110} fill="#FFE7B0" opacity={0.9} />
      {/* tank section */}
      <rect x={540 - wall} y={top} width={wall * 2} height={1300} fill="#3A3833" />
      <rect x={540 - wall + 30} y={top + 30} width={wall * 2 - 60} height={1240} fill="#5C574E" />
      <rect x={540 - wall + 30} y={water} width={wall * 2 - 60} height={1670 - water} fill="#1E8C8A" />
      <rect x={540 - wall + 30} y={water} width={wall * 2 - 60} height={10} fill="#8FE0DA" />
      <rect x={540 - wall + 30} y={top + 120} width={wall * 2 - 60} height={6} fill="#2C2A24" opacity={0.7} />
      <rect x={515} y={top} width={50} height={30} fill="#FFE7B0" />
      <g transform={`translate(540 ${water + 6})`}><Person x={0} y={0} s={0.4} body={SKIN} shirt={RAVI_SHIRT} pose={{armL: 160, armR: -160}} /></g>
      {/* two-storey house for scale */}
      <g transform={`translate(${880} ${1670}) scale(1 ${grow})`}>
        <rect x={-110} y={-(water - top - 30) * 1} width={220} height={water - top - 30} fill="#E8B04A" />
        <rect x={-110} y={-(water - top - 30) / 2} width={220} height={10} fill="#C98E2C" />
        {[0, 1].map((f) => [0, 1].map((k) => <rect key={`${f}${k}`} x={-80 + k * 100} y={-(water - top - 30) + 60 + f * ((water - top - 30) / 2)} width={60} height={90} fill="#5A3E2B" />))}
      </g>
      <g opacity={lines}>
        <line x1={540 - wall} y1={top + 15} x2={1000} y2={top + 15} stroke="#FFFFFF" strokeWidth={5} strokeDasharray="18 12" />
        <line x1={540 + wall} y1={water} x2={1000} y2={water} stroke="#FFFFFF" strokeWidth={5} strokeDasharray="18 12" />
        <path d={`M1010 ${top + 30} L1010 ${water - 10}`} stroke="#FFFFFF" strokeWidth={6} />
        <path d={`M995 ${top + 50} L1010 ${top + 25} L1025 ${top + 50} M995 ${water - 30} L1010 ${water - 5} L1025 ${water - 30}`} stroke="#FFFFFF" strokeWidth={6} fill="none" />
      </g>
      <rect x={0} y={1670} width={W} height={250} fill="#6E6152" />
      <Birds t={t} y={300} n={4} c="#5A2A1A" speed={40} />
    </Full>
  );
};

// ---------- 4. midnight: the city sleeps, the pumps wake ----------
export const Night: React.FC<SP> = ({t, lt}) => {
  const lit = 0.75 * (1 - e01((lt - 0.2) / 1.6));
  const on = e01((lt - 2.0) / 0.3), flow = e01((lt - 2.3) / 0.6), fill = e01((lt - 2.6) / 1.8);
  return (
    <Full>
      <defs><linearGradient id="nt-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#05080C" /><stop offset="1" stopColor="#1B2A30" /></linearGradient></defs>
      <rect width={W} height={H} fill="url(#nt-sky)" />
      {Array.from({length: 60}).map((_, i) => <circle key={i} cx={rnd(i, 3) * W} cy={rnd(i, 5) * 700} r={1.5 + rnd(i, 7) * 1.5} fill="#fff" opacity={0.4 + 0.4 * Math.sin(t * 2 + i)} />)}
      <circle cx={820} cy={300} r={70} fill="#F4F1E0" />
      <circle cx={845} cy={285} r={70} fill="url(#nt-sky)" opacity={0.0} />
      {Array.from({length: 8}).map((_, i) => <House key={i} x={i * 140 - 40} y={1020} w={120} h={300 + rnd(i, 9) * 300} c="#1E2630" tank={false} lit={lit} seed={i + 40} />)}
      <Metro y={1000} t={t} train={1 - e01((lt - 0.4) / 0.8)} c="#3A4048" />
      {/* tank cut-away on the right */}
      <g transform="translate(800 1080)">
        <rect x={-150} y={0} width={300} height={420} fill="#4A4F58" />
        <rect x={-130} y={20} width={260} height={380} fill="#2A2E36" />
        <rect x={-130} y={400 - 380 * (0.25 + 0.7 * fill)} width={260} height={380 * (0.25 + 0.7 * fill)} fill="#1E8C8A" />
        <rect x={-130} y={400 - 380 * (0.25 + 0.7 * fill)} width={260} height={6} fill="#8FE0DA" />
        {[0, 1].map((k) => <rect key={k} x={-120 + k * 220} y={420} width={20} height={400} fill="#3E434C" />)}
      </g>
      {/* pump house */}
      <g transform="translate(250 1500)">
        <rect x={-170} y={-200} width={340} height={260} fill="#3A3F47" />
        <path d="M-190 -200 L0 -280 L190 -200 Z" fill="#2E333A" />
        <rect x={-110} y={-120} width={150} height={110} rx={12} fill="#556070" transform={`translate(${on * 2 * Math.sin(t * 60)} 0)`} />
        <circle cx={-35} cy={-65} r={34} fill="#6E7C8E" transform={`rotate(${t * 900 * on} -35 -65)`} />
        <rect x={80} y={-150} width={50} height={70} rx={6} fill="#22262C" />
        <circle cx={105} cy={-115} r={14} fill={on > 0.5 ? '#3BE06A' : '#5A1E1E'} />
        {on > 0.5 && <circle cx={105} cy={-115} r={30} fill="#3BE06A" opacity={0.3} />}
      </g>
      {/* pipe from pump to tank */}
      <path d="M420 1430 L600 1430 L600 1520 L800 1520 L800 1500" stroke="#4A4F58" strokeWidth={30} fill="none" />
      <path d="M420 1430 L600 1430 L600 1520 L800 1520 L800 1500" stroke="#7FE8FF" strokeWidth={12} fill="none" strokeDasharray="30 20" strokeDashoffset={-t * 260} opacity={flow} />
      <rect x={0} y={1600} width={W} height={320} fill="#0E1216" />
    </Full>
  );
};

// ---------- 5. dawn on the tank top: out… then the phone ----------
export const TankTop: React.FC<SP> = ({t, lt}) => {
  // 0-1.2 hands, head; 1.2-2.0 pulls out and sits; 2.0-2.9 bends to the phone; 2.9-3.3 slips back in
  const rise = e01(lt / 1.2), out = e01((lt - 1.1) / 0.8), bend = e01((lt - 2.0) / 0.8), slip = e01((lt - 2.85) / 0.4);
  const hx = 540, hy = 1300;
  const bodyY = hy + 210 - 260 * rise - 120 * out + 300 * slip * slip;
  return (
    <Full>
      <defs>
        <linearGradient id="tt-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#F2A07A" /><stop offset="0.5" stopColor="#FFD2A6" /><stop offset="1" stopColor="#FFEBD0" /></linearGradient>
        <clipPath id="tt-clip"><rect x={0} y={0} width={W} height={hy + 6} /></clipPath>
      </defs>
      <rect width={W} height={H} fill="url(#tt-sky)" />
      <circle cx={300} cy={900} r={120} fill="#FFF2D0" opacity={0.9} />
      {Array.from({length: 10}).map((_, i) => <House key={i} x={i * 120 - 40} y={1110} w={110} h={180 + rnd(i, 9) * 340} c="#C9A58E" tank={false} seed={i + 60} lit={0.1} />)}
      <Metro y={1080} t={t} c="#C9B8A8" />
      {/* roof slab of the tank, seen from above at an angle */}
      <path d="M-50 1200 L1130 1200 L1130 1920 L-50 1920 Z" fill="#CFC4AC" />
      <path d="M-50 1200 L1130 1200 L1130 1230 L-50 1230 Z" fill="#B8AC92" />
      {Array.from({length: 13}).map((_, i) => <rect key={i} x={i * 90} y={1130} width={6} height={80} fill="#6A6A6A" />)}
      <rect x={0} y={1128} width={W} height={8} fill="#6A6A6A" />
      {/* hatch opening */}
      <path d={`M${hx - 170} ${hy} L${hx + 170} ${hy} L${hx + 200} ${hy + 120} L${hx - 200} ${hy + 120} Z`} fill="#141210" />
      <path d={`M${hx - 170} ${hy} L${hx + 170} ${hy} L${hx + 200} ${hy + 120} L${hx - 200} ${hy + 120} Z`} fill="none" stroke="#8A7E66" strokeWidth={12} />
      {/* phone near the edge */}
      <g transform={`translate(${hx + 300} ${hy + 180}) rotate(-12)`} opacity={1 - slip}>
        <rect x={-40} y={-22} width={80} height={44} rx={8} fill="#111" />
        <rect x={-34} y={-17} width={68} height={34} rx={5} fill="#6FC3FF" opacity={0.5 + 0.4 * Math.sin(t * 6)} />
      </g>
      {/* Ravi */}
      <g clipPath={out < 1 || slip > 0 ? 'url(#tt-clip)' : undefined}>
        <g transform={`translate(${hx + 60 * out + 120 * bend} ${bodyY}) rotate(${50 * bend + 40 * slip})`}>
          <Person x={0} y={0} s={1.9} body={SKIN} shirt={RAVI_SHIRT} pose={{armL: 170 - 120 * out + 60 * bend, armR: -170 + 130 * out + 40 * bend, legL: 6, legR: -6, head: -10 + 30 * bend}} />
        </g>
      </g>
      {/* hands gripping the rim while climbing */}
      {rise > 0.2 && out < 0.6 && [-110, 110].map((dx) => <ellipse key={dx} cx={hx + dx} cy={hy + 4} rx={26} ry={14} fill={SKIN} />)}
      {/* splash back out of the hatch */}
      {slip > 0.6 && Array.from({length: 16}).map((_, i) => {
        const p = e01((lt - 3.1) / 0.5), a = -Math.PI / 2 + (rnd(i, 3) - 0.5) * 1.8, v = 80 + rnd(i, 5) * 120;
        return <circle key={i} cx={hx + Math.cos(a) * v * p} cy={hy + 40 + Math.sin(a) * v * p + 200 * p * p} r={6 + rnd(i, 7) * 6} fill="#CFF4FF" opacity={1 - p} />;
      })}
    </Full>
  );
};

import React from 'react';
import {Full, Sparkles, SceneProps, W, H, ease, clamp01, Flame, rnd} from './kit';

// Full-screen food & farm scenes. Stylised drawings made for this channel.

// ---------- 12. Hyderabad Haleem: a giant degh over a wood fire, bubbling, steam pouring up ----------
const SteamPuff: React.FC<{x: number; y: number; t: number; i: number}> = ({x, y, t, i}) => {
  const ph = (t * 0.45 + rnd(i, 3)) % 1;
  const yy = y - ph * 1100, xx = x + 60 * Math.sin(ph * 5 + i);
  const r = 50 + ph * 150;
  return <circle cx={xx} cy={yy} r={r} fill="#FFFFFF" opacity={0.55 * Math.sin(ph * Math.PI)} />;
};
export const HaleemScene: React.FC<SceneProps> = ({t, lt, u}) => (
  <Full>
    <defs>
      <pattern id={`bk-${u}`} width={160} height={80} patternUnits="userSpaceOnUse">
        <rect width={160} height={80} fill="#3A1C12" />
        <rect x={4} y={4} width={152} height={34} rx={3} fill="#6B2E1C" /><rect x={-76} y={44} width={152} height={34} rx={3} fill="#5E2817" /><rect x={84} y={44} width={152} height={34} rx={3} fill="#5E2817" />
      </pattern>
      <filter id={`blur-${u}`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="22" /></filter>
      <radialGradient id={`kl-${u}`} cx="50%" cy="80%" r="70%"><stop offset="0" stopColor="#FF9A3C" stopOpacity={0.7} /><stop offset="1" stopColor="#000" stopOpacity={0.4} /></radialGradient>
      <linearGradient id={`cp-${u}`} x1="0" x2="1"><stop offset="0" stopColor="#5E2A10" /><stop offset="0.35" stopColor="#C8642A" /><stop offset="0.6" stopColor="#E8925A" /><stop offset="1" stopColor="#4A200A" /></linearGradient>
      <radialGradient id={`hl-${u}`} cx="45%" cy="40%" r="60%"><stop offset="0" stopColor="#B98652" /><stop offset="1" stopColor="#7A4A24" /></radialGradient>
    </defs>
    <g transform={`translate(540 1200) scale(${1.04 + lt * 0.03}) translate(-540 -1200)`}>
      <rect width={W} height={H} fill={`url(#bk-${u})`} />
      {/* Ramzan night window with crescent + hanging lanterns */}
      <rect x={340} y={170} width={400} height={330} rx={200} fill="#0E1430" stroke="#2A140C" strokeWidth={16} />
      <circle cx={590} cy={290} r={60} fill="#FFE9A8" /><circle cx={620} cy={270} r={56} fill="#0E1430" />
      {[[150, 200], [930, 230]].map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${6 * Math.sin(t * 1.4 + i)})`}>
          <line x1={0} y1={-200} x2={0} y2={0} stroke="#2A140C" strokeWidth={4} />
          <path d="M-40 0 L40 0 L56 90 L0 140 L-56 90 Z" fill="#F2B134" stroke="#7A4A10" strokeWidth={5} />
          <circle cy={70} r={24} fill="#FFF3C4" opacity={0.85 + 0.15 * Math.sin(t * 8 + i)} />
        </g>
      ))}
      <rect width={W} height={H} fill={`url(#kl-${u})`} />
      {/* fire */}
      <rect x={140} y={1700} width={800} height={60} rx={20} fill="#2A140C" />
      {[200, 300, 400, 500, 600, 700, 800, 880].map((x, i) => <Flame key={x} x={x} y={1760} size={2 + (i % 3) * 0.5} t={t} ph={i * 1.3} />)}
      {/* the degh */}
      <path d="M40 980 C20 1300 160 1640 540 1660 C920 1640 1060 1300 1040 980 Z" fill={`url(#cp-${u})`} stroke="#2A100A" strokeWidth={10} />
      <path d="M90 1100 C140 1120 940 1120 990 1100" stroke="#3A160A" strokeWidth={14} fill="none" />
      <ellipse cx={540} cy={980} rx={520} ry={110} fill="#8A3E18" stroke="#2A100A" strokeWidth={12} />
      <ellipse cx={540} cy={990} rx={470} ry={86} fill={`url(#hl-${u})`} />
      {/* bubbles on the haleem */}
      {Array.from({length: 14}).map((_, i) => {
        const ph = (t * 0.9 + rnd(i, 7)) % 1;
        const x = 140 + rnd(i, 9) * 800, y = 950 + rnd(i, 11) * 70;
        return <ellipse key={i} cx={x} cy={y} rx={10 + ph * 26} ry={5 + ph * 12} fill="#C99A64" stroke="#6E4020" strokeWidth={3} opacity={ph < 0.85 ? 1 : (1 - ph) * 6} />;
      })}
      {/* toppings: fried onions, mint, lemon */}
      {Array.from({length: 18}).map((_, i) => <path key={i} d={`M${200 + rnd(i, 2) * 680} ${960 + rnd(i, 4) * 60} q10 -8 20 0`} stroke="#7A3A0C" strokeWidth={6} fill="none" opacity={ease((lt - 0.8) / 0.5)} />)}
      {[[440, 985], [640, 975]].map(([x, y], i) => <g key={i} opacity={ease((lt - 1) / 0.4)}><ellipse cx={x} cy={y} rx={26} ry={12} fill="#3FA34D" /><circle cx={x + 50} cy={y + 6} r={18} fill="#F7E463" stroke="#C9B21C" strokeWidth={3} /></g>)}
      {/* ladle stirring */}
      <g transform={`translate(${540 + 220 * Math.cos(t * 1.8)} ${990 + 40 * Math.sin(t * 1.8)}) rotate(${-25 + 8 * Math.sin(t * 1.8)})`}>
        <rect x={-10} y={-620} width={20} height={620} rx={8} fill="#6B4A2A" />
        <ellipse cx={0} cy={0} rx={50} ry={18} fill="#9A9A9A" />
      </g>
      <g filter={`url(#blur-${u})`}>{Array.from({length: 18}).map((_, i) => <SteamPuff key={i} x={160 + rnd(i, 1) * 760} y={940} t={t} i={i} />)}</g>
    </g>
  </Full>
);

// ---------- 13. Banaganapalle mangoes: an orchard full of hanging golden mangoes ----------
const Mango: React.FC<{x: number; y: number; s?: number; t: number; ph: number; u: string}> = ({x, y, s = 1, t, ph, u}) => (
  <g transform={`translate(${x} ${y}) rotate(${6 * Math.sin(t * 1.5 + ph)}) scale(${s})`}>
    <line x1={0} y1={-40} x2={0} y2={0} stroke="#4A3A1A" strokeWidth={5} />
    <path d="M0 -6 C36 -6 46 40 34 76 C24 104 -24 104 -32 70 C-40 36 -30 -6 0 -6 Z" fill={`url(#mg-${u})`} />
    <ellipse cx={-10} cy={22} rx={8} ry={16} fill="#FFF" opacity={0.35} />
    <path d="M0 -30 C30 -50 60 -40 70 -24 C40 -14 20 -20 0 -30 Z" fill="#2F7D32" />
  </g>
);
const Tree: React.FC<{x: number; y: number; s: number; c: string; t: number; i: number}> = ({x, y, s, c, t, i}) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${1.5 * Math.sin(t + i)})`}>
    <rect x={-14} y={0} width={28} height={140} fill="#5A3A1A" />
    {[[-70, -20, 90], [70, -20, 90], [0, -80, 110], [-40, -130, 80], [50, -130, 80]].map(([cx, cy, r], k) => <circle key={k} cx={cx} cy={cy} r={r} fill={c} />)}
    {Array.from({length: 6}).map((_, k) => <ellipse key={k} cx={-80 + rnd(k + i * 7, 2) * 160} cy={-140 + rnd(k + i * 7, 3) * 170} rx={9} ry={13} fill="#F4B41A" />)}
  </g>
);
export const MangoScene: React.FC<SceneProps> = ({t, lt, u}) => {
  const fall = (lt % 2.2) / 2.2;
  return (
    <Full>
      <defs>
        <linearGradient id={`sk-${u}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFB347" /><stop offset="0.6" stopColor="#FFE3A3" /><stop offset="1" stopColor="#E7F0B0" /></linearGradient>
        <linearGradient id={`gr-${u}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7DB043" /><stop offset="1" stopColor="#3E7A23" /></linearGradient>
        <radialGradient id={`mg-${u}`} cx="35%" cy="30%" r="80%"><stop offset="0" stopColor="#FFE066" /><stop offset="0.6" stopColor="#F4B41A" /><stop offset="1" stopColor="#D9822B" /></radialGradient>
      </defs>
      <g transform={`translate(540 1100) scale(${1.04 + lt * 0.04}) translate(-540 -1100)`}>
        <rect width={W} height={H} fill={`url(#sk-${u})`} />
        <circle cx={760} cy={560} r={110} fill="#FFF4C2" opacity={0.9} />
        <path d="M0 820 Q200 700 420 790 T820 760 T1080 800 L1080 1000 L0 1000 Z" fill="#8FB46A" />
        <rect y={900} width={W} height={1020} fill={`url(#gr-${u})`} />
        {Array.from({length: 7}).map((_, i) => <Tree key={`f${i}`} x={-20 + i * 180} y={880} s={0.45} c="#3E7A23" t={t} i={i} />)}
        {Array.from({length: 5}).map((_, i) => <Tree key={`m${i}`} x={60 + i * 250} y={1020} s={0.75} c="#2F6B1E" t={t} i={i + 10} />)}
        {Array.from({length: 6}).map((_, i) => <path key={i} d={`M${i * 220 - 100} 1920 L540 960`} stroke="#5E8F33" strokeWidth={30} opacity={0.35} />)}
        {/* basket full of mangoes */}
        <g transform="translate(540 1640)">
          {Array.from({length: 11}).map((_, i) => <Mango key={i} x={-200 + (i % 6) * 80 + (i > 5 ? 40 : 0)} y={i > 5 ? -110 : -60} s={0.95} t={0} ph={0} u={u} />)}
          <path d="M-280 -40 L280 -40 L230 200 L-230 200 Z" fill="#B5793A" stroke="#6E4520" strokeWidth={8} />
          {Array.from({length: 5}).map((_, i) => <line key={i} x1={-270 + i * 10} y1={i * 48} x2={270 - i * 10} y2={i * 48} stroke="#6E4520" strokeWidth={5} />)}
        </g>
      </g>
      {/* big near branches framing the top, heavy with mangoes */}
      <g transform={`rotate(${1.5 * Math.sin(t * 0.9)} 0 0)`}>
        <path d="M-40 120 C200 160 420 140 700 260" stroke="#4A3A1A" strokeWidth={30} fill="none" />
        {Array.from({length: 16}).map((_, i) => <ellipse key={i} cx={-20 + i * 50} cy={110 + rnd(i, 3) * 140} rx={70} ry={30} fill={i % 2 ? '#2F7D32' : '#3E9142'} transform={`rotate(${-30 + rnd(i, 5) * 60} ${-20 + i * 50} ${110 + rnd(i, 3) * 140})`} />)}
        {[[120, 250], [260, 300], [400, 280], [560, 360], [190, 380]].map(([x, y], i) => <Mango key={i} x={x} y={y} s={1.5} t={t} ph={i} u={u} />)}
      </g>
      <g transform={`rotate(${-1.5 * Math.sin(t * 0.8)} 1080 0)`}>
        <path d="M1120 300 C900 330 760 420 640 560" stroke="#4A3A1A" strokeWidth={26} fill="none" />
        {Array.from({length: 12}).map((_, i) => <ellipse key={i} cx={1100 - i * 45} cy={280 + rnd(i, 7) * 200} rx={64} ry={28} fill={i % 2 ? '#2F7D32' : '#3E9142'} transform={`rotate(${-40 + rnd(i, 9) * 80} ${1100 - i * 45} ${280 + rnd(i, 7) * 200})`} />)}
        {[[960, 440], [820, 500], [700, 620]].map(([x, y], i) => <Mango key={i} x={x} y={y} s={1.4} t={t} ph={i + 3} u={u} />)}
      </g>
      {/* one mango dropping into the basket */}
      <g opacity={fall < 0.9 ? 1 : 0}><Mango x={560 + fall * 20} y={640 + ease(fall / 0.9) * 900} s={1.2} t={t * 3} ph={0} u={u} /></g>
    </Full>
  );
};

// ---------- 14. Tandur Redgram: pigeon-pea fields on black soil, pods swaying ----------
const Pod: React.FC<{x: number; y: number; a: number}> = ({x, y, a}) => (
  <g transform={`translate(${x} ${y}) rotate(${a})`}>
    <path d="M0 0 C16 -6 70 -8 90 4 C70 16 16 14 0 0 Z" fill="#6FA83A" stroke="#3E6B1E" strokeWidth={3} />
    {[20, 40, 60].map((px) => <ellipse key={px} cx={px} cy={2} rx={8} ry={6} fill="#88C04C" />)}
    <path d="M30 -4 L60 -4" stroke="#7A2E4A" strokeWidth={4} opacity={0.6} />
  </g>
);
const Bush: React.FC<{x: number; y: number; s: number; t: number; i: number}> = ({x, y, s, t, i}) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${2 * Math.sin(t * 1.3 + i)})`}>
    {[[-50, -40], [50, -40], [0, -90], [-30, -140], [30, -150]].map(([cx, cy], k) => <circle key={k} cx={cx} cy={cy} r={60} fill={k % 2 ? '#4E8A2E' : '#5E9E36'} />)}
    {Array.from({length: 7}).map((_, k) => <circle key={k} cx={-70 + rnd(k + i, 2) * 140} cy={-180 + rnd(k + i, 4) * 150} r={9} fill="#F4C430" />)}
  </g>
);
export const RedgramScene: React.FC<SceneProps> = ({t, lt, u}) => (
  <Full>
    <defs>
      <linearGradient id={`rs-${u}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#F79D5C" /><stop offset="1" stopColor="#FFE2A8" /></linearGradient>
      <linearGradient id={`so-${u}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3A2E28" /><stop offset="1" stopColor="#1A1410" /></linearGradient>
    </defs>
    <g transform={`translate(540 1000) scale(${1.04 + lt * 0.04}) translate(-540 -1000)`}>
      <rect width={W} height={H} fill={`url(#rs-${u})`} />
      <circle cx={300} cy={520} r={90} fill="#FFF2C6" />
      <rect y={700} width={W} height={1220} fill={`url(#so-${u})`} />
      {[0, 1, 2, 3, 4, 5].map((r) => {
        const y = 760 + r * r * 34 + r * 70, s = 0.3 + r * 0.22, n = Math.ceil(W / (190 * s)) + 2;
        return <g key={r}>{Array.from({length: n}).map((_, i) => <Bush key={i} x={-60 + i * 190 * s + (r % 2) * 60 * s} y={y} s={s} t={t} i={i + r * 10} />)}</g>;
      })}
    </g>
    {/* close-up branch with pods across the bottom */}
    <g transform={`translate(0 ${1450 + 10 * Math.sin(t * 1.4)}) rotate(${-8 + 2 * Math.sin(t * 1.2)})`}>
      <path d="M-40 120 C300 60 600 40 1120 -60" stroke="#4E6B2A" strokeWidth={18} fill="none" />
      {Array.from({length: 11}).map((_, i) => <Pod key={i} x={60 + i * 95} y={90 - i * 15} a={i % 2 ? 30 : -40} />)}
      {Array.from({length: 9}).map((_, i) => <ellipse key={i} cx={100 + i * 110} cy={60 - i * 14} rx={40} ry={18} fill="#5E9E36" transform={`rotate(${i % 2 ? -30 : 20} ${100 + i * 110} ${60 - i * 14})`} />)}
    </g>
    <Sparkles t={t} n={6} seed={21} c="#FFF2C6" box={[100, 300, 880, 400]} />
  </Full>
);

// ---------- 15. Warangal Chapata Chilli: a drying yard carpeted with round red chillies ----------
const Chilli: React.FC<{x: number; y: number; s?: number; r?: number}> = ({x, y, s = 1, r = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <ellipse cx={0} cy={0} rx={30} ry={24} fill="#C8102E" />
    <ellipse cx={-4} cy={4} rx={24} ry={18} fill="#A80C25" opacity={0.6} />
    <ellipse cx={-10} cy={-8} rx={9} ry={5} fill="#FF8A8A" opacity={0.8} />
    <path d="M10 -20 C14 -32 24 -36 30 -34" stroke="#2F7D32" strokeWidth={6} fill="none" strokeLinecap="round" />
  </g>
);
export const ChilliScene: React.FC<SceneProps> = ({t, lt, u}) => (
  <Full>
    <defs>
      <pattern id={`cy-${u}`} width={100} height={90} patternUnits="userSpaceOnUse" patternTransform="scale(2.1)">
        <rect width={100} height={90} fill="#8E0B20" />
        <Chilli x={25} y={22} r={20} /><Chilli x={75} y={30} r={-30} /><Chilli x={50} y={68} r={60} /><Chilli x={95} y={80} r={10} /><Chilli x={4} y={70} r={-60} />
      </pattern>
      <linearGradient id={`cs-${u}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFB75E" /><stop offset="1" stopColor="#FFE9B8" /></linearGradient>
    </defs>
    <g transform={`translate(540 1000) scale(${1.05 + lt * 0.04}) translate(-540 -1000)`}>
      <rect width={W} height={480} fill={`url(#cs-${u})`} />
      {Array.from({length: 7}).map((_, i) => <path key={i} d={`M${i * 170 - 60} 520 Q${i * 170 + 30} ${400 - (i % 2) * 30} ${i * 170 + 120} 520 Z`} fill="#B3122A" />)}
      
      <g transform="translate(0 600)"><rect width={W} height={1320} fill={`url(#cy-${u})`} /></g>
      <rect y={480} width={W} height={300} fill="#000" opacity={0.12} />
    </g>
    {/* basket heaped with chillies, a few tossed up */}
    <g transform="translate(540 1650)">
      {Array.from({length: 22}).map((_, i) => <Chilli key={i} x={-230 + (i % 8) * 64 + (Math.floor(i / 8) % 2) * 30} y={-30 - Math.floor(i / 8) * 50} s={2} r={i * 37} />)}
      <path d="M-300 -20 L300 -20 L250 250 L-250 250 Z" fill="#C49A5A" stroke="#7A5A2A" strokeWidth={8} />
      {Array.from({length: 6}).map((_, i) => <line key={i} x1={-290 + i * 8} y1={i * 45} x2={290 - i * 8} y2={i * 45} stroke="#7A5A2A" strokeWidth={5} />)}
      {Array.from({length: 4}).map((_, i) => {
        const ph = (lt * 0.9 + i * 0.25) % 1;
        return <Chilli key={i} x={-150 + i * 100} y={-120 - Math.sin(ph * Math.PI) * 420} s={2.4} r={ph * 360} />;
      })}
    </g>
    <Sparkles t={t} n={8} seed={23} c="#FFE9B8" box={[60, 700, 960, 800]} />
  </Full>
);

export {clamp01};

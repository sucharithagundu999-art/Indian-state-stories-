import React from 'react';
import {W, H, rnd} from '../godavari/paint';

// Warm "cinema" art for Ep14: golden sunset, marigolds, petals, a detailed queen, palace court, crowd, army.
// All people are illustrations (no real likeness).
export const C = {ink: '#2A1414', skin: '#D59A6E', skinD: '#B87A50', skinL: '#E8B58C', red: '#C4182C', redD: '#8A0E1E', gold: '#F2B33D', goldL: '#FFE08A', goldD: '#A8741C', hair: '#1E1412', stone: '#A89A8C', stoneD: '#7A6C60', stoneL: '#CFC2B4', marigold: '#F58A12', marigoldL: '#FFB53A', leaf: '#4E7A32', leafD: '#355A22', cream: '#FFF3E6'};
const S = 4; // outline width

// gradients shared by every scene: put <CineDefs/> once inside each <svg>
export const CineDefs: React.FC = () => (
  <defs>
    <linearGradient id="cg-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5A7FB8" /><stop offset="0.28" stopColor="#E89A9A" /><stop offset="0.55" stopColor="#F7B26A" /><stop offset="0.75" stopColor="#FFD98A" /><stop offset="1" stopColor="#FFE7B0" /></linearGradient>
    <linearGradient id="cg-dust" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#F3D9A8" /><stop offset="0.45" stopColor="#F7C680" /><stop offset="0.62" stopColor="#E8B070" /><stop offset="1" stopColor="#B88450" /></linearGradient>
    <radialGradient id="cg-sun" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#FFFBE6" /><stop offset="0.25" stopColor="#FFE9A0" stopOpacity="0.9" /><stop offset="1" stopColor="#FFC060" stopOpacity="0" /></radialGradient>
    <radialGradient id="cg-vig" cx="0.5" cy="0.45" r="0.75"><stop offset="0.55" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#2A0A08" stopOpacity="0.55" /></radialGradient>
    <linearGradient id="cg-saree" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor={C.redD} /><stop offset="0.45" stopColor={C.red} /><stop offset="1" stopColor="#9A1022" /></linearGradient>
    <linearGradient id="cg-goldb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={C.goldL} /><stop offset="0.5" stopColor={C.gold} /><stop offset="1" stopColor={C.goldD} /></linearGradient>
    <radialGradient id="cg-skin" cx="0.45" cy="0.4" r="0.65"><stop offset="0" stopColor={C.skinL} /><stop offset="0.7" stopColor={C.skin} /><stop offset="1" stopColor={C.skinD} /></radialGradient>
    <linearGradient id="cg-palace" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4A1A14" /><stop offset="0.5" stopColor="#8A3A22" /><stop offset="1" stopColor="#C2703A" /></linearGradient>
    <linearGradient id="cg-pillar" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#6A3A1E" /><stop offset="0.4" stopColor="#C88A4A" /><stop offset="0.6" stopColor="#E0A860" /><stop offset="1" stopColor="#5A2E16" /></linearGradient>
    <linearGradient id="cg-ray" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FFF4D0" stopOpacity="0.55" /><stop offset="1" stopColor="#FFF4D0" stopOpacity="0" /></linearGradient>
    <linearGradient id="cg-stone" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor={C.stoneD} /><stop offset="0.5" stopColor={C.stoneL} /><stop offset="1" stopColor={C.stoneD} /></linearGradient>
  </defs>
);

// ---------- light and atmosphere ----------
export const SunsetSky: React.FC<{t: number; sunX?: number; sunY?: number}> = ({t, sunX = 240, sunY = 980}) => (
  <g>
    <rect width={W} height={H} fill="url(#cg-sky)" />
    {/* pink-gold clouds drifting */}
    {Array.from({length: 7}).map((_, i) => { const x = ((rnd(i, 2) * 1400 + t * (8 + i * 2)) % 1500) - 250, y = 120 + i * 95; return (
      <g key={i} opacity={0.85}>
        <ellipse cx={x} cy={y} rx={170 + rnd(i, 4) * 120} ry={34 + rnd(i, 6) * 18} fill="#F7B8A8" />
        <ellipse cx={x + 60} cy={y - 18} rx={120} ry={30} fill="#FFD6B8" />
        <ellipse cx={x - 40} cy={y + 14} rx={140} ry={18} fill="#E8908A" opacity={0.7} />
      </g>); })}
    <circle cx={sunX} cy={sunY} r={360} fill="url(#cg-sun)" />
    <circle cx={sunX} cy={sunY} r={80} fill="#FFFBEA" />
  </g>
);
export const Rays: React.FC<{x: number; y: number; t: number; n?: number; o?: number}> = ({x, y, t, n = 6, o = 1}) => (
  <g opacity={o} style={{mixBlendMode: 'screen'}}>
    {Array.from({length: n}).map((_, i) => { const a = 20 + i * 9 + 2 * Math.sin(t * 0.6 + i); return <path key={i} d={`M${x} ${y} L${x + Math.cos((a * Math.PI) / 180) * 2400} ${y + Math.sin((a * Math.PI) / 180) * 2400} L${x + Math.cos(((a + 3.5) * Math.PI) / 180) * 2400} ${y + Math.sin(((a + 3.5) * Math.PI) / 180) * 2400}Z`} fill="url(#cg-ray)" opacity={0.35 + 0.15 * Math.sin(t + i * 2)} />; })}
  </g>
);
export const Petals: React.FC<{t: number; n?: number; seed?: number}> = ({t, n = 26, seed = 1}) => (
  <g>
    {Array.from({length: n}).map((_, i) => { const sp = 60 + rnd(i, seed + 3) * 80, y = ((rnd(i, seed) * H + t * sp) % (H + 100)) - 50, x = rnd(i, seed + 1) * W + 40 * Math.sin(t * 1.2 + i); const c = i % 3 === 0 ? '#F7A8B8' : i % 3 === 1 ? C.marigoldL : '#E8506A'; return <ellipse key={i} cx={x} cy={y} rx={9} ry={5} fill={c} transform={`rotate(${t * 90 + i * 40} ${x} ${y})`} opacity={0.9} />; })}
  </g>
);
export const Vignette: React.FC = () => <rect width={W} height={H} fill="url(#cg-vig)" />;

// a marigold bush with glowing orange flowers
export const Marigolds: React.FC<{x: number; y: number; s?: number; t: number; seed?: number}> = ({x, y, s = 1, t, seed = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={0} rx={200} ry={120} fill={C.leafD} />
    {Array.from({length: 18}).map((_, i) => <ellipse key={i} cx={(rnd(i, seed + 2) - 0.5) * 360} cy={(rnd(i, seed + 3) - 0.7) * 160} rx={40} ry={16} fill={C.leaf} transform={`rotate(${rnd(i, seed + 4) * 180} ${(rnd(i, seed + 2) - 0.5) * 360} ${(rnd(i, seed + 3) - 0.7) * 160})`} />)}
    {Array.from({length: 14}).map((_, i) => { const fx = (rnd(i, seed + 7) - 0.5) * 340, fy = (rnd(i, seed + 8) - 0.75) * 170 + 3 * Math.sin(t * 2 + i), r = 22 + rnd(i, seed + 9) * 14; return (
      <g key={i}><circle cx={fx} cy={fy} r={r} fill={C.marigold} />{[0, 1, 2, 3, 4, 5, 6, 7].map((k) => <circle key={k} cx={fx + Math.cos(k * 0.785) * r * 0.6} cy={fy + Math.sin(k * 0.785) * r * 0.6} r={r * 0.42} fill={k % 2 ? C.marigoldL : '#FF9E20'} />)}<circle cx={fx} cy={fy} r={r * 0.35} fill="#E06A00" /></g>); })}
  </g>
);

// the carved stone Kala Thoranam gateway (illustration), with detailed pillars
export const Gate: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[-1, 1].map((d) => <g key={d}>
      <rect x={d * 210 - 44} y={-640} width={88} height={640} fill="url(#cg-stone)" stroke={C.ink} strokeWidth={S} />
      {Array.from({length: 6}).map((_, k) => <g key={k}><rect x={d * 210 - 54} y={-600 + k * 100} width={108} height={20} fill={C.stoneD} stroke={C.ink} strokeWidth={2} /><path d={`M${d * 210 - 30} ${-570 + k * 100} q30 30 60 0 M${d * 210 - 24} ${-545 + k * 100} q24 -20 48 0`} stroke={C.stoneD} strokeWidth={5} fill="none" /></g>)}
      <path d={`M${d * 210 - 44} -640 L${d * 210 + d * 110} -690 L${d * 210 + d * 110} -660 L${d * 210 + d * 44} -610Z`} fill={C.stoneL} stroke={C.ink} strokeWidth={S} />
      <g transform={`translate(${d * 280} -730) scale(${d} 1)`}><ellipse rx={48} ry={28} fill={C.stoneL} stroke={C.ink} strokeWidth={S} /><path d="M36 -8 Q66 -46 44 -72 Q68 -68 64 -42" fill="none" stroke={C.ink} strokeWidth={9} strokeLinecap="round" /><path d="M-40 -8 q-30 -16 -24 -40 q14 12 28 16" fill={C.stoneL} stroke={C.ink} strokeWidth={S} /></g>
    </g>)}
    <rect x={-330} y={-690} width={660} height={60} fill={C.stoneD} stroke={C.ink} strokeWidth={S} />
    {Array.from({length: 12}).map((_, i) => <circle key={i} cx={-300 + i * 55} cy={-660} r={10} fill={C.stoneL} />)}
    <path d="M-290 -690 Q-220 -800 -130 -780 Q-66 -868 0 -846 Q66 -868 130 -780 Q220 -800 290 -690Z" fill="url(#cg-stone)" stroke={C.ink} strokeWidth={S} />
    <path d="M-220 -700 Q-160 -770 -90 -760 Q-44 -814 0 -802 Q44 -814 90 -760 Q160 -770 220 -700" fill="none" stroke={C.stoneD} strokeWidth={7} />
    <circle cx={0} cy={-790} r={26} fill={C.stoneL} stroke={C.ink} strokeWidth={S} />
  </g>
);

// ---------- people ----------
// a young queen's face: big eyes, lashes, bindi, maang tikka
export const QFace: React.FC<{cx: number; cy: number; r: number; look?: number; smile?: number; blink?: number}> = ({cx, cy, r, look = 0, smile = 0.5, blink = 0}) => {
  const ey = cy - r * 0.02, eo = r * 0.33, open = 1 - blink;
  return (
    <g>
      <path d={`M${cx - r * 0.82} ${cy - r * 0.2} Q${cx - r * 0.86} ${cy + r * 0.55} ${cx} ${cy + r * 1.0} Q${cx + r * 0.86} ${cy + r * 0.55} ${cx + r * 0.82} ${cy - r * 0.2} Q${cx + r * 0.8} ${cy - r * 0.95} ${cx} ${cy - r * 0.95} Q${cx - r * 0.8} ${cy - r * 0.95} ${cx - r * 0.82} ${cy - r * 0.2}Z`} fill="url(#cg-skin)" stroke={C.ink} strokeWidth={S} />
      {[-1, 1].map((d) => <ellipse key={d} cx={cx + d * r * 0.5} cy={cy + r * 0.38} rx={r * 0.16} ry={r * 0.09} fill="#F08A8A" opacity={0.45} />)}
      {[-1, 1].map((d) => (
        <g key={d}>
          <path d={`M${cx + d * r * 0.14} ${cy - r * 0.32} Q${cx + d * eo} ${cy - r * 0.46} ${cx + d * r * 0.6} ${cy - r * 0.3}`} stroke={C.hair} strokeWidth={r * 0.06} fill="none" strokeLinecap="round" />
          <ellipse cx={cx + d * eo} cy={ey} rx={r * 0.22} ry={r * 0.16 * open} fill="#fff" stroke={C.ink} strokeWidth={3} />
          {open > 0.3 && <><circle cx={cx + d * eo + look * r * 0.06} cy={ey + r * 0.01} r={r * 0.13} fill="#5A3418" /><circle cx={cx + d * eo + look * r * 0.06} cy={ey + r * 0.01} r={r * 0.07} fill="#140A06" /><circle cx={cx + d * eo + look * r * 0.06 + r * 0.05} cy={ey - r * 0.05} r={r * 0.04} fill="#fff" /></>}
          <path d={`M${cx + d * (eo - r * 0.24)} ${ey - r * 0.02} Q${cx + d * eo} ${ey - r * 0.2 * open - r * 0.02} ${cx + d * (eo + r * 0.26)} ${ey - r * 0.06}`} stroke={C.hair} strokeWidth={r * 0.05} fill="none" strokeLinecap="round" />
          <path d={`M${cx + d * (eo + r * 0.24)} ${ey - r * 0.06} l${d * r * 0.07} ${-r * 0.05}`} stroke={C.hair} strokeWidth={r * 0.035} strokeLinecap="round" />
        </g>))}
      <path d={`M${cx} ${cy - r * 0.05} Q${cx - r * 0.06} ${cy + r * 0.25} ${cx - r * 0.08} ${cy + r * 0.32} Q${cx} ${cy + r * 0.37} ${cx + r * 0.08} ${cy + r * 0.32}`} stroke={C.skinD} strokeWidth={3} fill="none" strokeLinecap="round" />
      <path d={`M${cx - r * 0.2} ${cy + r * 0.56} Q${cx} ${cy + r * (0.56 + 0.14 * smile)} ${cx + r * 0.2} ${cy + r * 0.56} Q${cx} ${cy + r * 0.66} ${cx - r * 0.2} ${cy + r * 0.56}Z`} fill="#B8303A" stroke={C.ink} strokeWidth={2} />
      <circle cx={cx} cy={cy - r * 0.5} r={r * 0.06} fill={C.red} />
      <path d={`M${cx} ${cy - r * 0.95} L${cx} ${cy - r * 0.74}`} stroke={C.gold} strokeWidth={r * 0.03} />
      <circle cx={cx} cy={cy - r * 0.7} r={r * 0.07} fill={C.gold} stroke={C.ink} strokeWidth={2} /><circle cx={cx} cy={cy - r * 0.7} r={r * 0.03} fill={C.red} />
    </g>
  );
};
const Crown: React.FC<{cx: number; cy: number; r: number}> = ({cx, cy, r}) => (
  <g>
    <path d={`M${cx - r * 0.62} ${cy} L${cx - r * 0.66} ${cy - r * 0.34} L${cx - r * 0.36} ${cy - r * 0.2} L${cx - r * 0.2} ${cy - r * 0.6} L${cx} ${cy - r * 0.32} L${cx + r * 0.2} ${cy - r * 0.6} L${cx + r * 0.36} ${cy - r * 0.2} L${cx + r * 0.66} ${cy - r * 0.34} L${cx + r * 0.62} ${cy}Z`} fill="url(#cg-goldb)" stroke={C.ink} strokeWidth={S} />
    <path d={`M${cx - r * 0.5} ${cy - r * 0.12} L${cx + r * 0.5} ${cy - r * 0.12}`} stroke={C.goldD} strokeWidth={4} />
    <circle cx={cx} cy={cy - r * 0.24} r={r * 0.09} fill={C.red} stroke={C.ink} strokeWidth={2} />
    {[-1, 1].map((d) => <circle key={d} cx={cx + d * r * 0.3} cy={cy - r * 0.1} r={r * 0.05} fill="#3A9A6A" />)}
    {[-0.2, 0, 0.2].map((d) => <circle key={d} cx={cx + d * r} cy={cy - r * (d ? 0.6 : 0.36)} r={r * 0.05} fill="#fff" />)}
  </g>
);

// the queen, full figure (about 960 px tall at s=1, feet at 0): red saree with gold border, sword
export const Queen2: React.FC<{x: number; y: number; s?: number; t: number; raise?: number; look?: number; sword?: boolean; flip?: boolean}> = ({x, y, s = 1, t, raise = 0, look = 0, sword = true, flip}) => {
  const br = Math.sin(t * 1.6) * 3, bl = (t % 4.2) > 4.05 ? 1 : 0;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      {/* braid behind */}
      <path d={`M40 -820 Q${110 + br} -640 ${70 + br} -420`} stroke={C.hair} strokeWidth={40} fill="none" strokeLinecap="round" />
      {Array.from({length: 7}).map((_, i) => <circle key={i} cx={74 + br + Math.sin(i) * 14} cy={-760 + i * 50} r={9} fill="#FFF6E8" />)}
      {/* skirt with pleats and border */}
      <path d="M-120 -430 L120 -430 L170 0 L-170 0Z" fill="url(#cg-saree)" stroke={C.ink} strokeWidth={S} />
      {Array.from({length: 6}).map((_, i) => <path key={i} d={`M${-40 + i * 16} -400 L${-70 + i * 28} -10`} stroke={C.redD} strokeWidth={4} opacity={0.7} />)}
      <path d="M-170 0 L170 0 L162 -70 L-162 -70Z" fill="url(#cg-goldb)" stroke={C.ink} strokeWidth={3} />
      {Array.from({length: 8}).map((_, i) => <g key={i} transform={`translate(${-140 + i * 40} -36)`}><ellipse rx={13} ry={9} fill={C.goldD} /><rect x={-10} y={2} width={4} height={10} fill={C.goldD} /><rect x={6} y={2} width={4} height={10} fill={C.goldD} /><path d="M12 -4 q10 4 6 14" stroke={C.goldD} strokeWidth={3} fill="none" /></g>)}
      {/* gold waist belt (vaddanam) */}
      <path d="M-124 -450 L124 -450 L120 -416 L-120 -416Z" fill="url(#cg-goldb)" stroke={C.ink} strokeWidth={3} />
      <circle cx={0} cy={-433} r={16} fill={C.red} stroke={C.goldD} strokeWidth={5} />
      {/* blouse, midriff, pallu over left shoulder */}
      <path d="M-98 -640 Q0 -672 98 -640 L108 -452 L-108 -452Z" fill="url(#cg-skin)" stroke={C.ink} strokeWidth={S} />
      <path d="M-100 -650 Q0 -690 100 -650 L104 -560 Q0 -530 -104 -560Z" fill={C.red} stroke={C.ink} strokeWidth={S} />
      <path d="M-110 -660 Q-30 -620 20 -452 L110 -452 Q60 -560 -40 -680Z" fill="url(#cg-saree)" stroke={C.ink} strokeWidth={S} />
      <path d="M-40 -680 Q60 -560 110 -452" stroke="url(#cg-goldb)" strokeWidth={20} fill="none" />
      <path d={`M-110 -660 Q-180 -500 ${-160 + br * 2} -300`} stroke="url(#cg-goldb)" strokeWidth={14} fill="none" />
      <path d={`M-110 -660 Q-170 -520 ${-150 + br * 2} -300 L-120 -300 Q-130 -500 -70 -640Z`} fill={C.red} stroke={C.ink} strokeWidth={3} />
      {/* necklaces */}
      <path d="M-50 -690 Q0 -620 50 -690" fill="none" stroke="url(#cg-goldb)" strokeWidth={14} />
      <path d="M-62 -694 Q0 -580 62 -694" fill="none" stroke={C.gold} strokeWidth={7} />
      <path d="M-5 -600 L5 -600 L0 -570Z" fill={C.red} /><circle cx={0} cy={-605} r={12} fill={C.gold} stroke={C.ink} strokeWidth={2} />
      {/* left arm hanging */}
      <path d="M-100 -640 Q-140 -540 -130 -430 L-100 -430 Q-104 -540 -78 -620Z" fill="url(#cg-skin)" stroke={C.ink} strokeWidth={3} />
      <rect x={-136} y={-470} width={40} height={12} rx={5} fill={C.gold} /><rect x={-134} y={-452} width={38} height={10} rx={5} fill={C.red} />
      {/* right arm with the sword: down at the side, or raised high */}
      <g transform={`rotate(${-160 * raise} 90 -630)`}>
        <path d="M84 -640 Q130 -560 122 -440 L94 -440 Q96 -540 64 -620Z" fill="url(#cg-skin)" stroke={C.ink} strokeWidth={3} />
        <rect x={90} y={-480} width={36} height={12} rx={5} fill={C.gold} /><rect x={92} y={-462} width={34} height={10} rx={5} fill={C.red} />
        <circle cx={108} cy={-430} r={18} fill="url(#cg-skin)" stroke={C.ink} strokeWidth={3} />
        {sword && <g><rect x={88} y={-450} width={40} height={14} rx={4} fill="url(#cg-goldb)" stroke={C.ink} strokeWidth={2} /><rect x={102} y={-500} width={12} height={56} fill={C.goldD} /><circle cx={108} cy={-504} r={10} fill={C.gold} /><path d="M101 -436 L115 -436 L118 -70 L108 -40 L98 -70Z" fill="#E8ECF2" stroke={C.ink} strokeWidth={3} /><path d="M108 -430 L108 -70" stroke="#fff" strokeWidth={3} opacity={0.7} /></g>}
      </g>
      {/* neck, hair behind head, face */}
      <path d="M-26 -730 L26 -730 L30 -680 L-30 -680Z" fill="url(#cg-skin)" stroke={C.ink} strokeWidth={3} />
      <ellipse cx={0} cy={-836} rx={86} ry={70} fill={C.hair} />
      <QFace cx={0} cy={-800} r={76} look={look} blink={bl} />
      <path d="M-78 -820 Q-70 -890 0 -886 Q70 -890 78 -820 Q50 -866 0 -868 Q-50 -866 -78 -820Z" fill={C.hair} />
      {[-1, 1].map((d) => <g key={d}><circle cx={d * 70} cy={-762} r={11} fill={C.gold} stroke={C.ink} strokeWidth={2} /><path d={`M${d * 70} -750 l0 20`} stroke={C.gold} strokeWidth={4} /><circle cx={d * 70} cy={-726} r={7} fill={C.red} /></g>)}
      <Crown cx={0} cy={-876} r={80} />
    </g>
  );
};

// close-up: the queen from the chest up, face filling the frame
export const QueenBust: React.FC<{x: number; y: number; s?: number; t: number; look?: number; smile?: number}> = ({x, y, s = 1, t, look = 0, smile = 0.5}) => {
  const bl = (t % 3.7) > 3.58 ? 1 : 0, br = Math.sin(t * 1.4) * 2;
  return (
    <g transform={`translate(${x} ${y + br}) scale(${s})`}>
      <path d="M90 -120 Q200 200 150 700" stroke={C.hair} strokeWidth={80} fill="none" strokeLinecap="round" />
      {Array.from({length: 8}).map((_, i) => <circle key={i} cx={130 + Math.sin(i * 1.3) * 20} cy={-40 + i * 90} r={16} fill="#FFF6E8" />)}
      <path d="M-420 700 Q-400 340 -200 280 Q0 250 200 280 Q400 340 420 700Z" fill={C.red} stroke={C.ink} strokeWidth={S} />
      <path d="M-300 300 Q-60 420 80 700 L320 700 Q200 440 -140 270Z" fill="url(#cg-saree)" stroke={C.ink} strokeWidth={S} />
      <path d="M-140 270 Q200 440 320 700" stroke="url(#cg-goldb)" strokeWidth={40} fill="none" />
      <path d="M-70 110 L70 110 L84 250 L-84 250Z" fill="url(#cg-skin)" stroke={C.ink} strokeWidth={S} />
      <path d="M-130 250 Q0 420 130 250" fill="none" stroke="url(#cg-goldb)" strokeWidth={30} />
      <path d="M-160 260 Q0 520 160 260" fill="none" stroke={C.gold} strokeWidth={14} />
      {[-0.6, -0.3, 0, 0.3, 0.6].map((k) => <circle key={k} cx={k * 150} cy={330 + (1 - Math.abs(k)) * 60} r={14} fill={k === 0 ? C.red : '#3A9A6A'} stroke={C.goldD} strokeWidth={4} />)}
      <ellipse cx={0} cy={-110} rx={226} ry={186} fill={C.hair} />
      <QFace cx={0} cy={-10} r={200} look={look} smile={smile} blink={bl} />
      <path d="M-204 -60 Q-190 -240 0 -232 Q190 -240 204 -60 Q140 -186 0 -190 Q-140 -186 -204 -60Z" fill={C.hair} />
      {[-1, 1].map((d) => <g key={d}><circle cx={d * 184} cy={90} r={26} fill={C.gold} stroke={C.ink} strokeWidth={3} /><path d={`M${d * 184} 116 l0 40`} stroke={C.gold} strokeWidth={8} /><circle cx={d * 184} cy={166} r={16} fill={C.red} stroke={C.goldD} strokeWidth={3} /></g>)}
      <Crown cx={0} cy={-220} r={200} />
    </g>
  );
};

// the old king: white beard, white and gold robes
export const OldKing2: React.FC<{x: number; y: number; s?: number; t: number; hand?: number}> = ({x, y, s = 1, t, hand = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-150 0 L-130 -620 Q0 -660 130 -620 L150 0Z" fill="#F4EEE2" stroke={C.ink} strokeWidth={S} />
    <path d="M-150 0 L150 0 L146 -50 L-146 -50Z" fill="url(#cg-goldb)" stroke={C.ink} strokeWidth={3} />
    <path d="M-130 -620 Q-40 -520 -60 0 L-110 0 Q-100 -400 -150 -560Z" fill={C.gold} opacity={0.7} />
    <path d="M-70 -660 Q0 -560 70 -660" fill="none" stroke="url(#cg-goldb)" strokeWidth={16} />
    <path d="M-80 -650 Q0 -500 80 -650" fill="none" stroke={C.gold} strokeWidth={8} />
    {/* arm reaching to her shoulder */}
    <g transform={`rotate(${-40 * hand} 110 -600)`}><path d="M100 -620 Q200 -560 240 -470 L214 -452 Q170 -530 86 -570Z" fill="#F4EEE2" stroke={C.ink} strokeWidth={3} /><circle cx={232} cy={-456} r={22} fill="url(#cg-skin)" stroke={C.ink} strokeWidth={3} /></g>
    <path d="M-24 -740 L24 -740 L28 -680 L-28 -680Z" fill="url(#cg-skin)" stroke={C.ink} strokeWidth={3} />
    <ellipse cx={0} cy={-800} rx={70} ry={82} fill="url(#cg-skin)" stroke={C.ink} strokeWidth={S} />
    {[-1, 1].map((d) => <g key={d}><path d={`M${d * 16} -822 Q${d * 36} -836 ${d * 52} -824`} stroke="#F4F1EA" strokeWidth={9} fill="none" strokeLinecap="round" /><path d={`M${d * 14} -800 Q${d * 30} -812 ${d * 46} -800`} stroke={C.ink} strokeWidth={5} fill="none" strokeLinecap="round" /></g>)}
    <path d="M-66 -780 Q-80 -640 0 -610 Q80 -640 66 -780 Q40 -740 0 -750 Q-40 -740 -66 -780Z" fill="#F4F1EA" stroke={C.ink} strokeWidth={3} />
    <path d="M-40 -760 Q0 -784 40 -760" stroke="#F4F1EA" strokeWidth={14} fill="none" strokeLinecap="round" />
    <path d="M-20 -740 Q0 -728 20 -740" stroke="#8A4A3A" strokeWidth={4} fill="none" />
    <Crown cx={0} cy={-864} r={84} />
  </g>
);

// a courtier: turban, beard, kurta and shawl; hands folded or thrown up in surprise
export const Courtier2: React.FC<{x: number; y: number; s?: number; tur: string; robe: string; pose?: 'fold' | 'shock'; beard?: boolean; t: number}> = ({x, y, s = 1, tur, robe, pose = 'fold', beard = true, t}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-100 0 L-86 -420 Q0 -452 86 -420 L100 0Z" fill={robe} stroke={C.ink} strokeWidth={S} />
    <path d="M-86 -420 Q-20 -300 -40 0 L-70 0 Q-60 -300 -100 -400Z" fill="#fff" opacity={0.25} />
    {pose === 'fold'
      ? <><path d="M-70 -400 Q-40 -300 -6 -300 M70 -400 Q40 -300 6 -300" stroke={robe} strokeWidth={34} fill="none" strokeLinecap="round" /><path d="M-14 -290 L0 -352 L14 -290Z" fill="url(#cg-skin)" stroke={C.ink} strokeWidth={3} /></>
      : <>{[-1, 1].map((d) => <g key={d}><path d={`M${d * 70} -400 Q${d * 130} -480 ${d * 120} -${560 + 10 * Math.sin(t * 6)}`} stroke={robe} strokeWidth={30} fill="none" strokeLinecap="round" /><circle cx={d * 120} cy={-574 - 10 * Math.sin(t * 6)} r={18} fill="url(#cg-skin)" stroke={C.ink} strokeWidth={3} /></g>)}</>}
    <ellipse cx={0} cy={-500} rx={54} ry={62} fill="url(#cg-skin)" stroke={C.ink} strokeWidth={S} />
    {[-1, 1].map((d) => <g key={d}><ellipse cx={d * 20} cy={-506} rx={pose === 'shock' ? 9 : 7} ry={pose === 'shock' ? 11 : 6} fill="#fff" stroke={C.ink} strokeWidth={2} /><circle cx={d * 20} cy={-505} r={4} fill={C.ink} /><path d={`M${d * 10} -526 Q${d * 22} ${pose === 'shock' ? -542 : -532} ${d * 34} -526`} stroke={C.ink} strokeWidth={4} fill="none" /></g>)}
    {beard ? <path d="M-50 -490 Q-56 -420 0 -412 Q56 -420 50 -490 Q26 -468 0 -474 Q-26 -468 -50 -490Z" fill="#3A2A22" /> : null}
    {pose === 'shock' ? <ellipse cx={0} cy={-466} rx={10} ry={14} fill="#5A1A1A" /> : <path d="M-14 -470 Q0 -460 14 -470" stroke="#5A1A1A" strokeWidth={4} fill="none" />}
    <path d="M-60 -530 Q-70 -610 0 -616 Q70 -610 60 -530 Q30 -552 0 -546 Q-30 -552 -60 -530Z" fill={tur} stroke={C.ink} strokeWidth={3} />
    <path d="M-50 -570 Q0 -590 50 -560 M-56 -548 Q0 -574 56 -546" stroke="#000" strokeWidth={3} opacity={0.2} fill="none" />
  </g>
);

// palace court: carved pillars, drapes, a golden sun medallion, chandeliers, window light
export const Palace: React.FC<{t: number}> = ({t}) => (
  <g>
    <rect width={W} height={H} fill="url(#cg-palace)" />
    <circle cx={540} cy={760} r={230} fill="url(#cg-goldb)" stroke={C.goldD} strokeWidth={10} />
    {Array.from({length: 24}).map((_, i) => <path key={i} d="M540 500 l-14 -70 l28 0z" fill={C.gold} transform={`rotate(${i * 15 + t * 4} 540 760)`} />)}
    <circle cx={540} cy={760} r={150} fill="none" stroke={C.goldD} strokeWidth={6} />
    <circle cx={540} cy={760} r={70} fill={C.goldD} />
    {/* arches between pillars */}
    {[[160, 380], [700, 920]].map(([a, b], i) => <path key={i} d={`M${a} 1400 L${a} 560 Q${(a + b) / 2} 380 ${b} 560 L${b} 1400`} fill="#3A120C" opacity={0.5} />)}
    {[70, 410, 670, 1010].map((x, i) => <g key={i}>
      <rect x={x - 46} y={240} width={92} height={1240} fill="url(#cg-pillar)" stroke={C.ink} strokeWidth={S} />
      {Array.from({length: 8}).map((_, k) => <rect key={k} x={x - 56} y={300 + k * 150} width={112} height={22} fill={C.goldD} stroke={C.ink} strokeWidth={2} />)}
      <path d={`M${x - 80} 240 L${x + 80} 240 L${x + 50} 290 L${x - 50} 290Z`} fill={C.gold} stroke={C.ink} strokeWidth={3} />
    </g>)}
    {/* red drapes swagged along the top */}
    {Array.from({length: 5}).map((_, i) => <path key={i} d={`M${i * 240 - 40} 120 Q${i * 240 + 80} ${300 + 8 * Math.sin(t + i)} ${i * 240 + 200} 120Z`} fill={C.red} stroke={C.redD} strokeWidth={6} />)}
    <rect x={0} y={60} width={W} height={70} fill={C.redD} /><rect x={0} y={122} width={W} height={12} fill={C.gold} />
    {[250, 830].map((x, i) => <g key={i} transform={`translate(${x} 180) rotate(${2 * Math.sin(t + i)})`}><path d="M0 0 L0 120" stroke={C.goldD} strokeWidth={4} /><path d="M-60 120 Q0 180 60 120 Z" fill={C.gold} stroke={C.ink} strokeWidth={3} />{[-50, -25, 0, 25, 50].map((k) => <circle key={k} cx={k} cy={150} r={7} fill="#FFF0B0" />)}<circle cx={0} cy={150} r={40} fill="#FFE8A0" opacity={0.3 + 0.1 * Math.sin(t * 7 + i)} /></g>)}
    {/* floor and red carpet */}
    <rect x={0} y={1400} width={W} height={H - 1400} fill="#6A2E1A" />
    <path d="M400 1400 L680 1400 L900 1920 L180 1920Z" fill={C.red} />
    <path d="M420 1400 L660 1400 L870 1920 L210 1920Z" fill="none" stroke={C.gold} strokeWidth={8} />
  </g>
);

// people of the kingdom greeting her with folded hands
export const Crowd: React.FC<{t: number; y: number}> = ({t, y}) => (
  <g>
    {[[130, 0.95, '#2E8A7A', '#E0DCD0', true], [360, 1.05, C.marigold, '#F4EEE2', true], [960, 0.95, '#C4182C', '#E8D0A0', true]].map(([x, s, tu, ro, b], i) => <Courtier2 key={i} x={x as number} y={y} s={s as number} tur={tu as string} robe={ro as string} beard={b as boolean} t={t} />)}
    {/* an old woman in a yellow saree, smiling, hands folded */}
    <g transform={`translate(740 ${y}) scale(1.1)`}>
      <path d="M-100 0 L-86 -400 Q0 -440 86 -400 L100 0Z" fill="#E8B030" stroke={C.ink} strokeWidth={S} />
      <path d="M-86 -400 Q20 -300 60 0 L100 0 L86 -400Z" fill="#8A3A6A" />
      <path d="M-60 -390 Q-30 -300 -6 -300 M60 -390 Q30 -300 6 -300" stroke="#E8B030" strokeWidth={30} fill="none" strokeLinecap="round" />
      <path d="M-14 -290 L0 -350 L14 -290Z" fill="url(#cg-skin)" stroke={C.ink} strokeWidth={3} />
      <ellipse cx={0} cy={-500} rx={60} ry={66} fill={'#9A9490'} />
      <ellipse cx={0} cy={-484} rx={52} ry={58} fill="url(#cg-skin)" stroke={C.ink} strokeWidth={S} />
      {[-1, 1].map((d) => <path key={d} d={`M${d * 12} -494 Q${d * 22} -504 ${d * 32} -494`} stroke={C.ink} strokeWidth={4} fill="none" strokeLinecap="round" />)}
      <path d="M-18 -460 Q0 -446 18 -460" stroke="#5A1A1A" strokeWidth={4} fill="none" />
      <circle cx={0} cy={-516} r={6} fill={C.red} />
      <path d="M-56 -520 Q0 -566 56 -520" stroke="#9A9490" strokeWidth={14} fill="none" />
      <circle cx={48} cy={-530} r={12} fill="#FFF6E8" /><circle cx={60} cy={-516} r={8} fill={C.marigold} />
    </g>
    {/* a child */}
    <g transform={`translate(560 ${y + 20}) scale(0.7)`}><path d="M-80 0 L-70 -340 Q0 -370 70 -340 L80 0Z" fill="#2E7A8A" stroke={C.ink} strokeWidth={S} /><ellipse cx={0} cy={-420} rx={56} ry={60} fill="url(#cg-skin)" stroke={C.ink} strokeWidth={S} /><path d="M-56 -430 Q-60 -490 0 -490 Q60 -490 56 -430 Q30 -460 0 -456 Q-30 -460 -56 -430Z" fill={C.hair} />{[-1, 1].map((d) => <circle key={d} cx={d * 20} cy={-424} r={6} fill={C.ink} />)}<path d="M-16 -396 Q0 -384 16 -396" stroke="#5A1A1A" strokeWidth={4} fill="none" /><path d="M-50 -320 Q-30 -260 -6 -260 M50 -320 Q30 -260 6 -260" stroke="#2E7A8A" strokeWidth={24} fill="none" strokeLinecap="round" /></g>
  </g>
);

// galloping white horse with the queen, sword high
export const Rider2: React.FC<{x: number; y: number; s?: number; t: number}> = ({x, y, s = 1, t}) => {
  const g = Math.sin(t * 9), b = 12 * Math.abs(g);
  return (
    <g transform={`translate(${x} ${y - b}) scale(${s})`}>
      <path d={`M-230 -300 Q${-330 - 30 * g} -280 ${-320 - 40 * g} -170`} stroke="#E8E2DA" strokeWidth={30} fill="none" strokeLinecap="round" />
      {[[-160, 1], [-110, -1], [130, -1], [180, 1]].map(([lx, d], i) => <path key={i} d={`M${lx} -200 L${lx + d * 60 * g} -100 L${lx + d * 36 * g} 0`} stroke={i % 2 ? '#DCD4CA' : '#F6F2EC'} strokeWidth={34} fill="none" strokeLinecap="round" />)}
      {[[-160, 1], [-110, -1], [130, -1], [180, 1]].map(([lx, d], i) => <rect key={i} x={lx + d * 36 * g - 18} y={-8} width={36} height={18} rx={6} fill="#4A3A34" />)}
      <ellipse cx={0} cy={-280} rx={240} ry={110} fill="#F6F2EC" stroke={C.ink} strokeWidth={S} />
      <ellipse cx={-40} cy={-240} rx={170} ry={50} fill="#D8D0C6" opacity={0.6} />
      <path d="M180 -330 Q250 -480 330 -500 Q370 -490 380 -450 Q350 -420 320 -400 Q300 -330 220 -250Z" fill="#F6F2EC" stroke={C.ink} strokeWidth={S} />
      <path d="M330 -500 l8 -46 l22 40" fill="#F6F2EC" stroke={C.ink} strokeWidth={3} />
      <circle cx={344} cy={-468} r={7} fill={C.ink} />
      <path d={`M200 -430 Q160 -400 ${150 - 30 * g} -330 M230 -460 Q190 -420 ${180 - 30 * g} -350 M260 -480 Q220 -450 ${210 - 20 * g} -390`} stroke="#E8E2DA" strokeWidth={16} fill="none" strokeLinecap="round" />
      <path d="M260 -440 L380 -450 M300 -400 L120 -330" stroke={C.red} strokeWidth={6} />
      {/* saddle cloth */}
      <path d="M-120 -370 L100 -370 L124 -220 L-140 -220Z" fill={C.red} stroke={C.ink} strokeWidth={S} />
      <path d="M-140 -232 L124 -232" stroke="url(#cg-goldb)" strokeWidth={16} />
      {/* rider */}
      <path d="M-50 -360 L50 -360 L90 -240 L-20 -210Z" fill="url(#cg-saree)" stroke={C.ink} strokeWidth={S} />
      <path d={`M-40 -560 Q${-200 - 30 * g} -500 ${-260 - 30 * g} -380 L-40 -400Z`} fill={C.red} stroke={C.redD} strokeWidth={3} />
      <path d="M-56 -560 Q0 -590 56 -560 L50 -360 L-50 -360Z" fill={C.red} stroke={C.ink} strokeWidth={S} />
      <path d="M-50 -570 Q20 -480 50 -360" stroke="url(#cg-goldb)" strokeWidth={14} fill="none" />
      <g transform="rotate(-140 40 -550)"><path d="M34 -560 L60 -550 L60 -420 L34 -420Z" fill="url(#cg-skin)" stroke={C.ink} strokeWidth={3} /><rect x={30} y={-424} width={36} height={12} fill={C.gold} /><path d="M41 -412 L53 -412 L56 -140 L47 -112 L38 -140Z" fill="#E8ECF2" stroke={C.ink} strokeWidth={3} /></g>
      <path d={`M40 -640 Q${-80 - 20 * g} -600 ${-150 - 30 * g} -520`} stroke={C.hair} strokeWidth={22} fill="none" strokeLinecap="round" />
      <ellipse cx={4} cy={-668} rx={62} ry={54} fill={C.hair} />
      <QFace cx={6} cy={-642} r={56} look={1} smile={0.2} />
      <path d="M-56 -660 Q-50 -712 6 -710 Q62 -712 62 -660 Q40 -696 6 -694 Q-30 -696 -56 -660Z" fill={C.hair} />
      <Crown cx={6} cy={-700} r={60} />
    </g>
  );
};
// a Kakatiya banner (saffron, with a sun): illustration
export const Banner: React.FC<{x: number; y: number; s?: number; t: number; h?: number}> = ({x, y, s = 1, t, h = 420}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-5} y={-h} width={10} height={h} fill="#4A2A1A" />
    <path d={`M5 ${-h + 4} Q60 ${-h - 10 + 8 * Math.sin(t * 4)} 130 ${-h + 10} L130 ${-h + 100} Q60 ${-h + 86 + 8 * Math.sin(t * 4 + 1)} 5 ${-h + 96}Z`} fill={C.marigold} stroke={C.ink} strokeWidth={3} />
    <circle cx={66} cy={-h + 52} r={20} fill={C.red} />
  </g>
);

// young Italian traveller writing with a quill
export const Traveller: React.FC<{x: number; y: number; s?: number; t: number}> = ({x, y, s = 1, t}) => {
  const q = Math.sin(t * 6) * 14;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-220 0 Q-220 -300 -60 -360 Q0 -380 60 -360 Q220 -300 220 0Z" fill="#2A4A6A" stroke={C.ink} strokeWidth={S} />
      <path d="M-220 0 Q-230 -280 -80 -370 L-40 -300 Q-160 -200 -140 0Z" fill="#9A2A2A" stroke={C.ink} strokeWidth={3} />
      <path d="M-40 -360 L40 -360 L30 -300 L-30 -300Z" fill="#E8D8B8" />
      <path d="M-28 -440 L28 -440 L32 -360 L-32 -360Z" fill="url(#cg-skin)" stroke={C.ink} strokeWidth={3} />
      <ellipse cx={0} cy={-520} rx={92} ry={100} fill="url(#cg-skin)" stroke={C.ink} strokeWidth={S} />
      {[-1, 1].map((d) => <g key={d}><path d={`M${d * 22} -520 Q${d * 38} -510 ${d * 54} -520`} stroke={C.ink} strokeWidth={6} fill="none" strokeLinecap="round" /><path d={`M${d * 18} -552 Q${d * 38} -566 ${d * 58} -552`} stroke="#5A2E14" strokeWidth={8} fill="none" strokeLinecap="round" /></g>)}
      <path d="M-4 -520 Q-14 -480 0 -470" stroke={C.skinD} strokeWidth={4} fill="none" />
      <path d="M-20 -446 Q0 -436 20 -446" stroke="#8A3A2A" strokeWidth={4} fill="none" />
      {/* wavy auburn hair */}
      <path d="M-98 -520 Q-120 -640 -20 -650 Q40 -680 100 -620 Q130 -570 96 -500 Q90 -570 40 -590 Q-10 -560 -60 -590 Q-90 -560 -98 -520Z" fill="#8A3A1E" stroke={C.ink} strokeWidth={3} />
      {Array.from({length: 5}).map((_, i) => <path key={i} d={`M${-80 + i * 36} -620 q14 -20 30 0`} stroke="#B85A2A" strokeWidth={6} fill="none" />)}
      {/* desk with scroll, ink pot and quill hand */}
      <rect x={-380} y={-40} width={760} height={60} fill="#6A4222" stroke={C.ink} strokeWidth={S} />
      <path d="M-300 -60 L260 -60 L280 -20 L-320 -20Z" fill="#F4E4C0" stroke={C.ink} strokeWidth={3} />
      <rect x={-330} y={-80} width={40} height={80} rx={20} fill="#D8C090" stroke={C.ink} strokeWidth={3} /><rect x={250} y={-80} width={40} height={80} rx={20} fill="#D8C090" stroke={C.ink} strokeWidth={3} />
      {Array.from({length: 3}).map((_, i) => <path key={i} d={`M-250 ${-50 + i * 10} L${-50 + i * 40} ${-50 + i * 10}`} stroke="#6A4A2A" strokeWidth={3} />)}
      <path d="M300 -60 L340 -60 L336 -110 L304 -110Z" fill="#2A2A3A" stroke={C.ink} strokeWidth={3} />
      <path d={`M120 -300 Q160 -180 ${60 + q} -60`} stroke="#2A4A6A" strokeWidth={50} fill="none" strokeLinecap="round" />
      <circle cx={60 + q} cy={-64} r={26} fill="url(#cg-skin)" stroke={C.ink} strokeWidth={3} />
      <path d={`M${56 + q} -60 Q${100 + q} -200 ${180 + q} -290 Q${130 + q} -170 ${64 + q} -56Z`} fill="#FFFDF6" stroke={C.ink} strokeWidth={3} />
    </g>
  );
};

import React from 'react';
import {W, H, rnd} from '../godavari/paint';

// Full-frame devotional illustrations for video 13: Shiva (Rudreshwara), Vishnu (Vasudeva), Surya.
// Drawn in traditional iconography (attributes, posture, colours), respectful and simple; 1080×1920 coordinates.
const INK = '#2A1A1A', GOLD = '#F2B33D', GOLDL = '#FFE27A';

export const Face: React.FC<{cx: number; cy: number; r: number; skin: string; closed?: boolean; namam?: boolean; vibhuti?: boolean; eye3?: boolean}> = ({cx, cy, r, skin, closed, namam, vibhuti, eye3}) => (
  <g>
    <ellipse cx={cx} cy={cy} rx={r * 0.86} ry={r} fill={skin} stroke={INK} strokeWidth={5} />
    {/* ears with earrings */}
    <ellipse cx={cx - r * 0.86} cy={cy + r * 0.05} rx={r * 0.14} ry={r * 0.26} fill={skin} stroke={INK} strokeWidth={4} />
    <ellipse cx={cx + r * 0.86} cy={cy + r * 0.05} rx={r * 0.14} ry={r * 0.26} fill={skin} stroke={INK} strokeWidth={4} />
    <circle cx={cx - r * 0.88} cy={cy + r * 0.42} r={r * 0.12} fill={GOLD} stroke={INK} strokeWidth={3} />
    <circle cx={cx + r * 0.88} cy={cy + r * 0.42} r={r * 0.12} fill={GOLD} stroke={INK} strokeWidth={3} />
    {/* brows, eyes, nose, smile */}
    <path d={`M${cx - r * 0.55} ${cy - r * 0.22} Q${cx - r * 0.32} ${cy - r * 0.36} ${cx - r * 0.1} ${cy - r * 0.24} M${cx + r * 0.1} ${cy - r * 0.24} Q${cx + r * 0.32} ${cy - r * 0.36} ${cx + r * 0.55} ${cy - r * 0.22}`} stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
    {closed
      ? <path d={`M${cx - r * 0.52} ${cy - r * 0.04} Q${cx - r * 0.32} ${cy + r * 0.1} ${cx - r * 0.12} ${cy - r * 0.04} M${cx + r * 0.12} ${cy - r * 0.04} Q${cx + r * 0.32} ${cy + r * 0.1} ${cx + r * 0.52} ${cy - r * 0.04}`} stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
      : <>{[-1, 1].map((d) => <g key={d}><path d={`M${cx + d * r * 0.12} ${cy - r * 0.04} Q${cx + d * r * 0.32} ${cy - r * 0.2} ${cx + d * r * 0.55} ${cy - r * 0.06} Q${cx + d * r * 0.32} ${cy + r * 0.1} ${cx + d * r * 0.12} ${cy - r * 0.04}Z`} fill="#fff" stroke={INK} strokeWidth={4} /><circle cx={cx + d * r * 0.32} cy={cy - r * 0.06} r={r * 0.08} fill={INK} /></g>)}</>}
    <path d={`M${cx} ${cy - r * 0.02} L${cx - r * 0.08} ${cy + r * 0.3} Q${cx} ${cy + r * 0.36} ${cx + r * 0.08} ${cy + r * 0.3}`} stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />
    <path d={`M${cx - r * 0.26} ${cy + r * 0.52} Q${cx} ${cy + r * 0.66} ${cx + r * 0.26} ${cy + r * 0.52}`} stroke="#8A2A2A" strokeWidth={6} fill="none" strokeLinecap="round" />
    {vibhuti && [0, 1, 2].map((i) => <path key={i} d={`M${cx - r * 0.5} ${cy - r * 0.78 + i * r * 0.11} L${cx + r * 0.5} ${cy - r * 0.78 + i * r * 0.11}`} stroke="#F4F1EA" strokeWidth={7} strokeLinecap="round" />)}
    {eye3 && <ellipse cx={cx} cy={cy - r * 0.56} rx={r * 0.06} ry={r * 0.12} fill="#C8322D" />}
    {namam && <><path d={`M${cx - r * 0.2} ${cy - r * 0.9} L${cx - r * 0.12} ${cy - r * 0.2} Q${cx} ${cy - r * 0.1} ${cx + r * 0.12} ${cy - r * 0.2} L${cx + r * 0.2} ${cy - r * 0.9}`} stroke="#fff" strokeWidth={8} fill="none" /><path d={`M${cx} ${cy - r * 0.9} L${cx} ${cy - r * 0.22}`} stroke="#D93030" strokeWidth={7} /></>}
  </g>
);

const Halo: React.FC<{cx: number; cy: number; r: number; t: number; c?: string}> = ({cx, cy, r, t, c = GOLDL}) => (
  <g>
    <circle cx={cx} cy={cy} r={r * 1.25} fill={c} opacity={0.25 + 0.08 * Math.sin(t * 2)} />
    <circle cx={cx} cy={cy} r={r} fill={c} opacity={0.75} stroke={GOLD} strokeWidth={10} />
    {Array.from({length: 24}).map((_, i) => <path key={i} d={`M${cx} ${cy - r} l0 -26`} stroke={GOLD} strokeWidth={6} transform={`rotate(${i * 15 + t * 6} ${cx} ${cy})`} />)}
  </g>
);

// Shiva in meditation on Kailash: jata with crescent and Ganga, serpent, rudraksha, tiger skin, trishul with damaru
export const ShivaFig: React.FC<{t: number}> = ({t}) => {
  const skin = '#8FB3C4', skinD = '#6E93A6';
  return (
    <g>
      <defs><linearGradient id="dv-sh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#F3B3A0" /><stop offset="0.6" stopColor="#FFE1CC" /><stop offset="1" stopColor="#FFF4E8" /></linearGradient></defs>
      <rect width={W} height={H} fill="url(#dv-sh)" />
      {/* Kailash */}
      <path d="M-80 1250 L300 560 L420 700 L560 380 L760 720 L860 620 L1160 1250Z" fill="#E9EEF4" stroke="#B9C4D2" strokeWidth={6} />
      <path d="M560 380 L500 620 L560 560 L610 700 L760 720Z" fill="#C9D3DF" />
      <path d="M300 560 L260 760 L330 700Z M860 620 L900 820 L830 760Z" fill="#C9D3DF" />
      <rect x={0} y={1240} width={W} height={H - 1240} fill="#C9B59E" />
      {Array.from({length: 14}).map((_, i) => <ellipse key={i} cx={rnd(i, 3) * W} cy={1300 + rnd(i, 5) * 560} rx={40 + rnd(i, 7) * 50} ry={14} fill="#B39E86" />)}
      <Halo cx={540} cy={760} r={250} t={t} />
      {/* trishul with damaru, planted at his side */}
      <g transform="translate(870 0)">
        <rect x={-8} y={480} width={16} height={1020} fill="#6B4A2A" stroke={INK} strokeWidth={3} />
        <path d="M-70 560 Q-70 470 -40 430 Q-50 500 -12 520 L-10 400 L0 360 L10 400 L12 520 Q50 500 40 430 Q70 470 70 560 Q30 540 0 560 Q-30 540 -70 560Z" fill="#C9CED6" stroke={INK} strokeWidth={4} />
        <g transform={`rotate(${6 * Math.sin(t * 3)} 0 610)`}><path d="M-34 600 L34 600 L4 640 L34 680 L-34 680 L-4 640Z" fill="#B4482F" stroke={INK} strokeWidth={4} /><path d="M-34 640 L-70 660" stroke={INK} strokeWidth={3} /></g>
      </g>
      {/* seated body */}
      <path d="M390 1000 Q380 920 450 900 L630 900 Q700 920 690 1000 L700 1180 L380 1180Z" fill={skin} stroke={INK} strokeWidth={6} />
      {/* arms resting on knees in dhyana */}
      <path d="M400 960 Q330 1060 350 1190 L400 1200 Q400 1100 440 1020Z" fill={skin} stroke={INK} strokeWidth={5} />
      <path d="M680 960 Q750 1060 730 1190 L680 1200 Q680 1100 640 1020Z" fill={skin} stroke={INK} strokeWidth={5} />
      {/* crossed legs with tiger skin */}
      <path d="M220 1290 Q260 1150 420 1160 L660 1160 Q820 1150 860 1290 Q700 1340 540 1330 Q380 1340 220 1290Z" fill="#E59A3A" stroke={INK} strokeWidth={6} />
      {Array.from({length: 9}).map((_, i) => <path key={i} d={`M${270 + i * 64} ${1200 + (i % 2) * 20} q14 30 4 64`} stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" />)}
      <ellipse cx={360} cy={1205} rx={46} ry={26} fill={skin} stroke={INK} strokeWidth={4} /><ellipse cx={720} cy={1205} rx={46} ry={26} fill={skin} stroke={INK} strokeWidth={4} />
      <circle cx={350} cy={1192} r={20} fill={skinD} /><circle cx={730} cy={1192} r={20} fill={skinD} />
      {/* rudraksha */}
      {Array.from({length: 15}).map((_, i) => { const a = Math.PI * (0.15 + 0.7 * (i / 14)); return <circle key={i} cx={540 + Math.cos(a) * 120} cy={900 + Math.sin(a) * 130} r={11} fill="#7A3A22" stroke={INK} strokeWidth={2} />; })}
      {/* serpent round the neck, hood raised */}
      <path d="M430 900 Q540 980 650 900" stroke="#4E8A4A" strokeWidth={22} fill="none" strokeLinecap="round" />
      <path d="M650 900 Q690 860 676 810" stroke="#4E8A4A" strokeWidth={20} fill="none" strokeLinecap="round" />
      <ellipse cx={676} cy={790} rx={30} ry={34} fill="#4E8A4A" stroke={INK} strokeWidth={4} /><circle cx={668} cy={784} r={4} fill={INK} /><circle cx={684} cy={784} r={4} fill={INK} />
      {/* neck and head */}
      <rect x={505} y={820} width={70} height={90} fill={skin} stroke={INK} strokeWidth={5} />
      <Face cx={540} cy={730} r={110} skin={skin} closed vibhuti eye3 />
      {/* matted hair bun with crescent moon and Ganga */}
      <path d="M440 650 Q420 540 540 520 Q660 540 640 650 Q600 600 540 600 Q480 600 440 650Z" fill="#4A2E22" stroke={INK} strokeWidth={5} />
      {[0, 1, 2].map((i) => <ellipse key={i} cx={540} cy={500 - i * 50} rx={70 - i * 14} ry={32} fill="#4A2E22" stroke={INK} strokeWidth={4} />)}
      <path d="M600 430 Q640 470 606 520 Q630 470 590 440Z" fill="#FFF6D0" stroke={INK} strokeWidth={3} />
      <path d={`M520 380 Q${500 + 10 * Math.sin(t * 2)} 300 540 220`} stroke="#9ED8F2" strokeWidth={14} fill="none" strokeLinecap="round" opacity={0.9} />
    </g>
  );
};

// Vishnu standing on a lotus before the milky ocean, under Adishesha's hoods: chakra, shankha, gada, padma
export const VishnuFig: React.FC<{t: number}> = ({t}) => {
  const skin = '#5E86B8';
  return (
    <g>
      <defs><linearGradient id="dv-vi" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#F6C86A" /><stop offset="0.55" stopColor="#FFE6B0" /><stop offset="1" stopColor="#FFF6E2" /></linearGradient></defs>
      <rect width={W} height={H} fill="url(#dv-vi)" />
      {/* milky ocean */}
      <rect x={0} y={1380} width={W} height={H - 1380} fill="#FFF8EE" />
      {Array.from({length: 8}).map((_, i) => <path key={i} d={`M${-100 + ((i * 190 + t * 40) % 1300)} ${1420 + i * 60} q60 -30 120 0 t120 0`} stroke="#E8DCC8" strokeWidth={8} fill="none" />)}
      {/* seven-hooded Adishesha behind */}
      {Array.from({length: 7}).map((_, i) => { const a = Math.PI * (1.15 + 0.7 * (i / 6)); const x = 540 + Math.cos(a) * 250, y = 640 + Math.sin(a) * 250; return <g key={i}><path d={`M540 820 Q${(540 + x) / 2} ${(820 + y) / 2 + 40} ${x} ${y}`} stroke="#3F7A5A" strokeWidth={40} fill="none" /><ellipse cx={x} cy={y} rx={62} ry={74} fill="#4E8A6A" stroke={INK} strokeWidth={5} /><path d={`M${x - 24} ${y + 10} q24 20 48 0`} stroke="#F2E6C0" strokeWidth={6} fill="none" /><circle cx={x - 18} cy={y - 14} r={6} fill="#C8322D" /><circle cx={x + 18} cy={y - 14} r={6} fill="#C8322D" /></g>; })}
      <Halo cx={540} cy={660} r={170} t={t} />
      {/* lotus pedestal */}
      {Array.from({length: 9}).map((_, i) => <path key={i} d={`M540 1420 Q${400 + i * 35} 1340 ${330 + i * 52} 1400 Q${420 + i * 30} 1430 540 1420Z`} fill={i % 2 ? '#F29BB0' : '#F7B9C8'} stroke={INK} strokeWidth={3} />)}
      {/* yellow pitambara and legs */}
      <path d="M430 1060 L650 1060 L700 1380 L380 1380Z" fill="#F2C12E" stroke={INK} strokeWidth={6} />
      <path d="M540 1070 L540 1380" stroke="#D99A1A" strokeWidth={6} />
      <ellipse cx={480} cy={1392} rx={50} ry={18} fill={skin} stroke={INK} strokeWidth={4} /><ellipse cx={600} cy={1392} rx={50} ry={18} fill={skin} stroke={INK} strokeWidth={4} />
      {/* torso */}
      <path d="M440 800 Q540 770 640 800 L660 1070 L420 1070Z" fill={skin} stroke={INK} strokeWidth={6} />
      {/* four arms: upper pair hold chakra (right) and shankha (left); lower pair gada and padma */}
      <path d="M640 820 Q760 760 790 640 L830 650 Q810 800 660 880Z" fill={skin} stroke={INK} strokeWidth={5} />
      <path d="M440 820 Q320 760 290 640 L250 650 Q270 800 420 880Z" fill={skin} stroke={INK} strokeWidth={5} />
      <path d="M650 900 Q740 960 760 1060 L720 1070 Q700 990 640 960Z" fill={skin} stroke={INK} strokeWidth={5} />
      <path d="M430 900 Q340 960 320 1060 L360 1070 Q380 990 440 960Z" fill={skin} stroke={INK} strokeWidth={5} />
      <g transform={`translate(810 600) rotate(${t * 60})`}><circle r={64} fill="none" stroke={GOLD} strokeWidth={14} />{Array.from({length: 12}).map((_, i) => <path key={i} d="M0 0 L0 -58" stroke={GOLD} strokeWidth={7} transform={`rotate(${i * 30})`} />)}<circle r={14} fill={GOLD} /></g>
      <g transform="translate(270 600)"><path d="M-30 50 Q-64 0 -16 -60 Q40 -70 44 -14 Q46 34 -30 50Z" fill="#FFF8EE" stroke={INK} strokeWidth={5} /><path d="M-10 -44 Q20 -30 18 0" fill="none" stroke={INK} strokeWidth={4} /></g>
      <g transform="translate(770 1080)"><rect x={-10} y={-40} width={20} height={260} fill={GOLD} stroke={INK} strokeWidth={4} /><circle cx={0} cy={-60} r={44} fill={GOLD} stroke={INK} strokeWidth={5} /></g>
      <g transform="translate(310 1080)">{Array.from({length: 6}).map((_, i) => <path key={i} d="M0 0 Q-24 -40 0 -76 Q24 -40 0 0Z" fill="#F7B9C8" stroke={INK} strokeWidth={3} transform={`rotate(${-50 + i * 20})`} />)}</g>
      {/* vanamala garland and jewels */}
      <path d="M450 820 Q540 1080 630 820" stroke="#E85A7A" strokeWidth={16} fill="none" strokeDasharray="4 18" strokeLinecap="round" />
      <path d="M470 820 Q540 900 610 820" stroke={GOLD} strokeWidth={10} fill="none" />
      <rect x={505} y={700} width={70} height={100} fill={skin} stroke={INK} strokeWidth={5} />
      <Face cx={540} cy={620} r={100} skin={skin} namam />
      {/* kireeta crown */}
      <path d="M450 560 L440 400 Q540 330 640 400 L630 560 Q540 520 450 560Z" fill={GOLD} stroke={INK} strokeWidth={5} />
      {[0, 1, 2].map((i) => <path key={i} d={`M450 ${520 - i * 45} Q540 ${490 - i * 45} 630 ${520 - i * 45}`} stroke="#C8322D" strokeWidth={6} fill="none" />)}
      <path d="M510 360 L540 290 L570 360Z" fill={GOLD} stroke={INK} strokeWidth={4} /><circle cx={540} cy={440} r={14} fill="#C8322D" stroke={INK} strokeWidth={3} />
    </g>
  );
};

// Surya on his chariot of seven horses, holding two lotuses, before the blazing sun
export const SuryaFig: React.FC<{t: number}> = ({t}) => {
  const skin = '#E2A75E';
  return (
    <g>
      <defs><radialGradient id="dv-su" cx="0.5" cy="0.36" r="0.8"><stop offset="0" stopColor="#FFF4C2" /><stop offset="0.35" stopColor="#FFC24A" /><stop offset="1" stopColor="#E0602A" /></radialGradient></defs>
      <rect width={W} height={H} fill="url(#dv-su)" />
      {Array.from({length: 36}).map((_, i) => <path key={i} d="M540 700 L560 -400 L520 -400Z" fill="#FFF1B0" opacity={0.18} transform={`rotate(${i * 10 + t * 8} 540 700)`} />)}
      <circle cx={540} cy={700} r={330} fill="#FFD75A" stroke="#F2A03A" strokeWidth={14} />
      <circle cx={540} cy={700} r={270} fill="#FFE98A" />
      {/* clouds under the chariot */}
      {Array.from({length: 9}).map((_, i) => <circle key={i} cx={i * 135} cy={1640 + Math.sin(i) * 30} r={120} fill="#FFE4C8" />)}
      {/* seven horses galloping */}
      {Array.from({length: 7}).map((_, i) => { const x = 130 + i * 136, y = 1560 + Math.abs(i - 3) * 14, b = 8 * Math.sin(t * 8 + i); return <g key={i} transform={`translate(${x} ${y + b})`}>
        <ellipse cx={0} cy={0} rx={56} ry={34} fill="#FFF8EE" stroke={INK} strokeWidth={4} />
        <path d="M40 -10 Q70 -60 60 -100 L88 -96 Q96 -60 64 0Z" fill="#FFF8EE" stroke={INK} strokeWidth={4} />
        <path d="M62 -96 l6 -20 l10 18" fill="#FFF8EE" stroke={INK} strokeWidth={3} />
        <path d="M50 -80 Q40 -60 44 -30" stroke={GOLD} strokeWidth={8} fill="none" />
        <path d={`M-30 26 l${-10 + b} 50 M30 26 l${10 - b} 50`} stroke={INK} strokeWidth={8} strokeLinecap="round" />
        <path d="M-56 -6 q-30 10 -24 40" stroke="#FFF8EE" strokeWidth={10} fill="none" />
      </g>; })}
      {/* chariot */}
      <path d="M280 1380 L800 1380 L760 1520 L320 1520Z" fill={GOLD} stroke={INK} strokeWidth={6} />
      {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={320 + i * 96} y={1400} width={60} height={90} fill="#C8322D" stroke={INK} strokeWidth={3} />)}
      <g transform={`translate(540 1530) rotate(${t * 80})`}><circle r={70} fill="none" stroke={INK} strokeWidth={10} />{Array.from({length: 8}).map((_, i) => <path key={i} d="M0 0 L0 -64" stroke={INK} strokeWidth={6} transform={`rotate(${i * 45})`} />)}</g>
      {/* standing figure holding two lotuses */}
      <path d="M440 1000 L640 1000 L670 1380 L410 1380Z" fill="#F2C12E" stroke={INK} strokeWidth={6} />
      <path d="M450 770 Q540 740 630 770 L650 1010 L430 1010Z" fill={skin} stroke={INK} strokeWidth={6} />
      <path d="M450 800 Q350 860 330 740 L370 720 Q380 800 440 860Z" fill={skin} stroke={INK} strokeWidth={5} />
      <path d="M630 800 Q730 860 750 740 L710 720 Q700 800 640 860Z" fill={skin} stroke={INK} strokeWidth={5} />
      {[340, 740].map((x) => <g key={x} transform={`translate(${x} 700)`}>{Array.from({length: 7}).map((_, i) => <path key={i} d="M0 0 Q-26 -44 0 -84 Q26 -44 0 0Z" fill="#F7B9C8" stroke={INK} strokeWidth={3} transform={`rotate(${-60 + i * 20})`} />)}<circle r={12} fill={GOLD} /></g>)}
      <path d="M460 790 Q540 900 620 790" stroke={GOLD} strokeWidth={12} fill="none" />
      <rect x={505} y={680} width={70} height={90} fill={skin} stroke={INK} strokeWidth={5} />
      <Face cx={540} cy={600} r={100} skin={skin} />
      <path d="M450 540 L444 400 Q540 340 636 400 L630 540 Q540 500 450 540Z" fill={GOLD} stroke={INK} strokeWidth={5} />
      <path d="M510 370 L540 300 L570 370Z" fill={GOLD} stroke={INK} strokeWidth={4} /><circle cx={540} cy={450} r={14} fill="#C8322D" stroke={INK} strokeWidth={3} />
    </g>
  );
};

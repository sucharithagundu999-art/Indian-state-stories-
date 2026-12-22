import React from 'react';
import {Full, W, H, e01, rnd, ridge, smooth, Water, Cloud, Palm, RoundTree, Birds} from '../godavari/paint';
import {Charminar} from '../krishna/Story';

// Painted scenes for video 11: where Hyderabad's water comes from. 1080x1920.
type SP = {t: number; lt: number};
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

// 1. a kitchen tap pouring into a steel tumbler
export const TapScene: React.FC<SP & {zoom?: number}> = ({t, lt, zoom = 0}) => {
  const z = 1 + zoom, fill = e01(lt / 3);
  return (
    <Full>
      <defs>
        <linearGradient id="tp-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#F4E3C2" /><stop offset="1" stopColor="#E8CFA4" /></linearGradient>
        <linearGradient id="tp-steel" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#8A9096" /><stop offset="0.35" stopColor="#E8ECEF" /><stop offset="0.6" stopColor="#B8BEC4" /><stop offset="1" stopColor="#6E747A" /></linearGradient>
        <linearGradient id="tp-water" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#9FDCF0" stopOpacity={0.6} /><stop offset="0.5" stopColor="#E8FBFF" stopOpacity={0.95} /><stop offset="1" stopColor="#9FDCF0" stopOpacity={0.6} /></linearGradient>
      </defs>
      <g transform={`translate(540 1000) scale(${z}) translate(-540 -1000)`}>
        <rect width={W} height={H} fill="url(#tp-wall)" />
        {Array.from({length: 9}).map((_, r) => Array.from({length: 6}).map((_, c) => <rect key={`${r}-${c}`} x={c * 190 - 20} y={r * 190 - 40} width={184} height={184} rx={6} fill={(r + c) % 2 ? '#F7EBD2' : '#F1DFBE'} stroke="#E2C9A0" strokeWidth={3} />))}
        {/* the sink counter */}
        <rect x={-100} y={1420} width={1300} height={600} fill="#5A6066" />
        <rect x={-100} y={1400} width={1300} height={40} fill="#7A8086" />
        {/* the tap */}
        <rect x={500} y={560} width={80} height={260} rx={20} fill="url(#tp-steel)" />
        <path d="M540 760 Q540 640 680 640 L760 640 L760 700 L690 700 Q600 700 600 790 Z" fill="url(#tp-steel)" />
        <rect x={720} y={690} width={70} height={46} rx={10} fill="url(#tp-steel)" />
        <g transform={`translate(540 560) rotate(${-25 * e01(lt / 0.6)})`}><rect x={-90} y={-20} width={180} height={34} rx={17} fill="url(#tp-steel)" /></g>
        {/* the stream */}
        <rect x={738} y={736} width={34} height={1180 - 736 - 220 * fill} fill="url(#tp-water)" />
        {Array.from({length: 8}).map((_, i) => <rect key={i} x={742 + (i % 2) * 14} y={736 + ((t * 600 + i * 70) % (440 - 220 * fill))} width={10} height={40} rx={5} fill="#FFFFFF" opacity={0.8} />)}
        {/* steel tumbler */}
        <path d="M620 1060 L900 1060 L870 1410 L650 1410 Z" fill="url(#tp-steel)" />
        <path d={`M${lerp(650, 628, fill)} ${lerp(1400, 1120, fill)} L${lerp(870, 892, fill)} ${lerp(1400, 1120, fill)} L870 1405 L650 1405 Z`} fill="#7FD0EA" opacity={0.55} />
        <ellipse cx={760} cy={1060} rx={140} ry={22} fill="#C8CED4" stroke="#8A9096" strokeWidth={4} />
        <ellipse cx={760} cy={lerp(1400, 1120, fill)} rx={lerp(110, 132, fill)} ry={16} fill="#BFEFFF" />
        {[0, 1, 2].map((k) => { const ph = (t * 1.2 + k / 3) % 1; return <ellipse key={k} cx={755} cy={lerp(1400, 1120, fill)} rx={20 + 90 * ph} ry={5 + 10 * ph} fill="none" stroke="#FFFFFF" strokeWidth={3} opacity={1 - ph} />; })}
      </g>
    </Full>
  );
};

// 2. the twin reservoirs a century ago: Gandipet (Osman Sagar), stone bund and pavilion
export const Gandipet: React.FC<SP> = ({t, lt}) => {
  const z = 1.08 - 0.08 * e01(lt / 6);
  return (
    <Full>
      <defs>
        <linearGradient id="gp-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#E8B070" /><stop offset="0.6" stopColor="#F4D49A" /><stop offset="1" stopColor="#F8E8C4" /></linearGradient>
        <linearGradient id="gp-w" gradientUnits="userSpaceOnUse" x1="0" y1="980" x2="0" y2="1400"><stop offset="0" stopColor="#7FB8A8" /><stop offset="1" stopColor="#3E8478" /></linearGradient>
      </defs>
      <rect width={W} height={H} fill="url(#gp-sky)" />
      <rect width={W} height={H} fill="#8A6A3A" opacity={0.12} />
      <g transform={`translate(540 1100) scale(${z}) translate(-540 -1100)`}>
        <circle cx={300} cy={560} r={90} fill="#FFF2D0" />
        <Cloud x={780} y={440} s={0.6} shade="#E8B888" />
        <path d={ridge(940, 70, 3, 8)} fill="#9AA070" />
        {/* the lake */}
        <rect x={-100} y={980} width={1300} height={420} fill="url(#gp-w)" />
        {Array.from({length: 10}).map((_, i) => <path key={i} d={`M${((t * 30 + i * 200) % 1400) - 150} ${1010 + (i % 5) * 70} l90 0`} stroke="#E8FBFF" strokeWidth={4} opacity={0.4} />)}
        {/* the stone bund with a pavilion */}
        <path d="M-100 1400 L1200 1400 L1200 1520 L-100 1520 Z" fill="#B8A27A" />
        {Array.from({length: 26}).map((_, i) => <rect key={i} x={-100 + i * 52} y={1400 + (i % 2) * 30} width={50} height={30} fill="none" stroke="#9A8460" strokeWidth={2} />)}
        <g transform="translate(540 1400)">
          <rect x={-110} y={-150} width={220} height={150} fill="#E8D8B8" />
          {[-80, -27, 27, 80].map((px) => <path key={px} d={`M${px - 22} 0 L${px - 22} -90 Q${px} -122 ${px + 22} -90 L${px + 22} 0 Z`} fill="#8A6A4A" />)}
          <rect x={-124} y={-168} width={248} height={22} fill="#D8C49C" />
          <path d="M-70 -168 Q0 -270 70 -168 Z" fill="#E8D8B8" />
          <path d="M0 -258 L0 -290" stroke="#B89A66" strokeWidth={6} />
          {[-110, 110].map((mx) => <g key={mx}><rect x={mx - 10} y={-230} width={20} height={70} fill="#E8D8B8" /><path d={`M${mx - 14} -230 Q${mx} -262 ${mx + 14} -230 Z`} fill="#D8C49C" /></g>)}
        </g>
        <rect x={-100} y={1520} width={1300} height={500} fill="#7A9A4A" />
        {Array.from({length: 7}).map((_, i) => <RoundTree key={i} x={i * 170 - 20} y={1560} s={0.9} c="#3E6A2E" hl="#5E8A3E" t={t} />)}
        {[60, 1020].map((px) => <Palm key={px} x={px} y={1560} s={0.9} c="#2E4A22" t={t} />)}
      </g>
      <Birds t={t} y={640} n={5} c="#6A3A2A" />
    </Full>
  );
};

// 3. the city grows: buildings rise behind Charminar
export const CityGrow: React.FC<SP> = ({t, lt}) => {
  const g = e01((lt - 0.2) / 2.6);
  return (
    <Full>
      <defs><linearGradient id="cg-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#F29A50" /><stop offset="0.6" stopColor="#FFD68E" /><stop offset="1" stopColor="#FFEFC8" /></linearGradient></defs>
      <rect width={W} height={H} fill="url(#cg-sky)" />
      <circle cx={820} cy={520} r={100} fill="#FFF4D0" />
      <Birds t={t} y={600} n={5} c="#6A3A2A" />
      {Array.from({length: 16}).map((_, i) => {
        const h = (180 + rnd(i, 3) * 520) * e01((g - (i % 5) * 0.08) / 0.6), x = i * 72 - 40;
        return (
          <g key={i}>
            <rect x={x} y={1300 - h} width={64} height={h} fill={i % 3 ? '#C99A6A' : '#B88A5E'} />
            {Array.from({length: Math.floor(h / 50)}).map((_, k) => <rect key={k} x={x + 12} y={1300 - h + 16 + k * 50} width={40} height={14} fill="#FFE7A0" opacity={0.75} />)}
          </g>
        );
      })}
      <svg x={0} y={0} width={W} height={H} viewBox="0 0 1080 1920"><Charminar x={540} y={1520} s={1.1} c="#E0BC8A" /></svg>
      <rect x={0} y={1500} width={W} height={420} fill="#8A7A64" />
      {Array.from({length: 4}).map((_, i) => { const x = ((t * (120 + i * 40) + i * 300) % 1400) - 200; return <rect key={i} x={x} y={1600 + i * 60} width={90} height={36} rx={10} fill={['#D8432E', '#F2C14E', '#2E9B6A', '#FFFFFF'][i]} />; })}
    </Full>
  );
};

// 4. the giant pipeline across the fields, with a pumping station
export const Pipeline: React.FC<SP & {color?: string}> = ({t, lt, color = '#2E9BFF'}) => {
  const z = 1.12 - 0.12 * e01(lt / 4);
  return (
    <Full>
      <defs>
        <linearGradient id="pl-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#F2A65A" /><stop offset="0.6" stopColor="#FFD58A" /><stop offset="1" stopColor="#FFEFC6" /></linearGradient>
        <linearGradient id="pl-pipe" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6E8EA8" /><stop offset="0.4" stopColor="#B8CCDA" /><stop offset="1" stopColor="#4E6A80" /></linearGradient>
      </defs>
      <rect width={W} height={H} fill="url(#pl-sky)" />
      <g transform={`translate(540 1200) scale(${z}) translate(-540 -1200)`}>
        <circle cx={260} cy={520} r={90} fill="#FFF6D8" />
        <path d={ridge(900, 80, 6, 9)} fill="#9AA86A" />
        <rect x={-100} y={900} width={1300} height={1100} fill="#9DB86A" />
        {Array.from({length: 8}).map((_, r) => <path key={r} d={`M-100 ${960 + r * 110} L1200 ${940 + r * 116}`} stroke="#B4C870" strokeWidth={10} />)}
        {/* pumping station */}
        <g transform="translate(860 980)">
          <rect x={-120} y={-160} width={240} height={160} fill="#E8E0CC" />
          <path d="M-140 -160 L0 -230 L140 -160 Z" fill="#B85A3A" />
          {[-70, 0, 70].map((wx) => <rect key={wx} x={wx - 18} y={-120} width={36} height={50} fill="#5A7A9A" />)}
          <rect x={-30} y={-60} width={60} height={60} fill="#5A3A1A" />
        </g>
        {/* two big pipes running toward the city, in perspective */}
        {[0, 1].map((k) => (
          <g key={k}>
            <path d={`M${700 + k * 90} 990 L${-200 + k * 380} 2000 L${-40 + k * 380} 2000 L${740 + k * 90} 990 Z`} fill="url(#pl-pipe)" />
            {Array.from({length: 7}).map((_, i) => { const f = ((i / 7) + 0) ; const y = 990 + f * f * 1010, x0 = lerp(700 + k * 90, -200 + k * 380, f * f), x1 = lerp(740 + k * 90, -40 + k * 380, f * f); return <path key={i} d={`M${x0} ${y} L${x1} ${y}`} stroke="#3E5A70" strokeWidth={3 + 6 * f} />; })}
            {Array.from({length: 6}).map((_, i) => { const f = ((t * 0.35 + i / 6) % 1), y = 990 + f * f * 1010, x = lerp(720 + k * 90, -120 + k * 380, f * f); return <path key={i} d={`M${x - 14 - 30 * f} ${y - 10 - 20 * f} l${14 + 30 * f} ${20 + 40 * f} l${14 + 30 * f} ${-20 - 40 * f}`} stroke={color} strokeWidth={6 + 10 * f} fill="none" strokeLinecap="round" opacity={0.9} />; })}
          </g>
        ))}
        {Array.from({length: 8}).map((_, i) => <RoundTree key={i} x={i < 4 ? rnd(i, 2) * 200 + 900 : rnd(i, 2) * 160} y={1100 + rnd(i, 5) * 500} s={0.7 + rnd(i, 7) * 0.4} c="#3E6A2E" hl="#5E8A3E" t={t} />)}
      </g>
      <Birds t={t} y={560} n={4} c="#6A3A2A" />
    </Full>
  );
};

// 5. Singur in a dry year: cracked bed, a shrunken pool, the level gauge
export const DryReservoir: React.FC<SP & {level: number}> = ({t, lt, level}) => {
  const surf = lerp(1420, 1180, level);
  return (
    <Full>
      <defs><linearGradient id="dr-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#E8823E" /><stop offset="0.6" stopColor="#F7B866" /><stop offset="1" stopColor="#FFE3A8" /></linearGradient></defs>
      <rect width={W} height={H} fill="url(#dr-sky)" />
      <circle cx={760} cy={500} r={120} fill="#FFF0C0" />
      <path d={ridge(960, 80, 4, 8)} fill="#A89A6A" />
      {/* the old full-tank line on the far bank */}
      <rect x={-100} y={1000} width={1300} height={900} fill="#C9A878" />
      <path d="M-100 1180 L1200 1180" stroke="#8A7A5A" strokeWidth={6} strokeDasharray="30 18" />
      {/* cracked bed */}
      {Array.from({length: 60}).map((_, i) => { const x = rnd(i, 3) * 1080, y = 1200 + rnd(i, 5) * 700; return <path key={i} d={`M${x} ${y} l${30 - rnd(i, 7) * 60} ${20 + rnd(i, 9) * 20} l${20 - rnd(i, 11) * 40} ${24} M${x} ${y} l${40} ${-10}`} stroke="#8A6A44" strokeWidth={3} fill="none" />; })}
      {/* the remaining pool */}
      <ellipse cx={560} cy={1640} rx={lerp(220, 620, level)} ry={lerp(60, 200, level)} fill="#5E9E92" />
      {Array.from({length: 4}).map((_, i) => <path key={i} d={`M${440 + ((t * 30 + i * 90) % 260)} ${1620 + i * 18} l50 0`} stroke="#E8FBFF" strokeWidth={3} opacity={0.5} />)}
      {/* level gauge */}
      <g transform="translate(220 1100)">
        <rect x={-14} y={0} width={28} height={600} fill="#F4F4F4" />
        {Array.from({length: 12}).map((_, k) => <g key={k}><rect x={-14} y={k * 50} width={28} height={25} fill={k % 2 ? '#D8432E' : '#F4F4F4'} /><path d={`M14 ${k * 50} l24 0`} stroke="#333" strokeWidth={3} /></g>)}
        <rect x={-30} y={surf - 1100 - 4} width={60} height={8} fill="#2E9BFF" />
      </g>
      {/* a dead tree */}
      <g transform="translate(900 1240)" stroke="#5A3A22" strokeWidth={14} fill="none" strokeLinecap="round"><path d="M0 0 L0 -220 M0 -120 L-60 -200 M0 -160 L50 -240 M-30 -160 L-70 -170" /></g>
      <Birds t={t} y={640} n={3} c="#5A2E1E" />
    </Full>
  );
};

// 6. the closing glass of water, with its three possible sources
export const Glass: React.FC<SP> = ({t, lt}) => (
  <Full>
    <defs>
      <radialGradient id="gl-bg" cx="0.5" cy="0.45" r="0.7"><stop offset="0" stopColor="#F4D49A" /><stop offset="1" stopColor="#C98A4A" /></radialGradient>
      <linearGradient id="gl-w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#BFEFFF" stopOpacity={0.85} /><stop offset="1" stopColor="#5EB8D8" stopOpacity={0.85} /></linearGradient>
    </defs>
    <rect width={W} height={H} fill="url(#gl-bg)" />
    <g transform={`translate(540 1150) scale(${1 + 0.04 * Math.sin(t)})`}>
      <path d="M-230 -420 L230 -420 L190 300 L-190 300 Z" fill="#FFFFFF" opacity={0.25} stroke="#FFFFFF" strokeWidth={8} />
      <path d="M-215 -260 L215 -260 L190 296 L-190 296 Z" fill="url(#gl-w)" />
      <ellipse cx={0} cy={-260} rx={215} ry={30} fill="#D8F6FF" />
      {Array.from({length: 10}).map((_, i) => { const k = (t * 0.3 + rnd(i, 4)) % 1; return <circle key={i} cx={-150 + rnd(i, 2) * 300} cy={280 - k * 520} r={6 + rnd(i, 6) * 10} fill="none" stroke="#FFFFFF" strokeWidth={3} opacity={0.8 * (1 - k)} />; })}
      <path d="M-170 -380 L-140 260" stroke="#FFFFFF" strokeWidth={14} opacity={0.35} strokeLinecap="round" />
    </g>
  </Full>
);
export {smooth, Water};

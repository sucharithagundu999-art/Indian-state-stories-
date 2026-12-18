import React from 'react';
import {Full, W, H, e01, rnd, smooth, ribbon, centre, Cloud, Palm, RoundTree, Birds} from '../godavari/paint';
import {Farmer} from '../godavari/Farmer';
import {Kid, Elder} from './Kid';

// Painted village scenes for the Krishna video (summer holidays at grandma's). 1080x1920.
type SP = {t: number; lt: number};

const MangoTree: React.FC<{x: number; y: number; s?: number; t: number; swing?: boolean}> = ({x, y, s = 1, t, swing}) => {
  const sway = 1.2 * Math.sin(t * 0.9);
  const blobs: [number, number, number, string][] = [
    [-300, -520, 170, '#1F5A2A'], [-120, -640, 200, '#22652E'], [100, -620, 210, '#1F5A2A'], [280, -500, 170, '#22652E'],
    [-200, -400, 160, '#2A7434'], [20, -460, 200, '#2A7434'], [220, -380, 150, '#2F7E38'], [-60, -760, 150, '#2F7E38'],
  ];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-60 0 C-40 -120 -50 -240 -30 -330 L30 -330 C40 -240 40 -120 70 0 Z" fill="#5A3A22" />
      <path d="M-60 0 C-40 -120 -50 -240 -30 -330 L-10 -330 C-20 -230 -16 -120 -30 0 Z" fill="#4A2E1A" />
      <path d="M-10 -300 C-80 -360 -160 -380 -240 -400" stroke="#5A3A22" strokeWidth={34} fill="none" strokeLinecap="round" />
      <path d="M10 -310 C80 -380 170 -400 250 -420" stroke="#5A3A22" strokeWidth={30} fill="none" strokeLinecap="round" />
      <g transform={`rotate(${sway} 0 -330)`}>
        {blobs.map(([bx, by, r, c], i) => <circle key={i} cx={bx} cy={by} r={r} fill={c} />)}
        {blobs.map(([bx, by, r], i) => <circle key={`h${i}`} cx={bx - r * 0.3} cy={by - r * 0.35} r={r * 0.45} fill="#4C9A3C" opacity={0.45} />)}
        {Array.from({length: 26}).map((_, i) => {
          const mx = -360 + rnd(i, 3) * 700, my = -760 + rnd(i, 5) * 420, k = Math.sin(t * 2 + i) * 3;
          return (
            <g key={i} transform={`translate(${mx} ${my}) rotate(${k})`}>
              <path d="M0 -14 L0 -2" stroke="#3A5A22" strokeWidth={3} />
              <ellipse cx={0} cy={12} rx={13} ry={18} fill={i % 3 ? '#F2B134' : '#E8892E'} />
              <ellipse cx={-4} cy={6} rx={4} ry={7} fill="#FFF0B0" opacity={0.6} />
            </g>
          );
        })}
      </g>
      {swing && null}
    </g>
  );
};

const House: React.FC<{x: number; y: number; s?: number; lamp?: number; t?: number}> = ({x, y, s = 1, lamp = 0, t = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-230} y={-300} width={460} height={300} fill="#F6EFE2" />
    <rect x={-230} y={-60} width={460} height={60} fill="#D98B3A" />
    <rect x={-230} y={-300} width={30} height={300} fill="#EBDFCB" />
    <path d="M-280 -290 L0 -470 L280 -290 Z" fill="#B8462E" />
    {Array.from({length: 9}).map((_, i) => <path key={i} d={`M${-250 + i * 60} -300 L${-120 + i * 30} -400`} stroke="#9A3624" strokeWidth={5} opacity={0.6} />)}
    <path d="M-280 -290 L280 -290" stroke="#7E2C1C" strokeWidth={14} />
    {/* door + steps + windows */}
    <rect x={-50} y={-200} width={100} height={200} fill="#6E4520" />
    <rect x={-50} y={-200} width={100} height={200} fill="none" stroke="#E0A526" strokeWidth={8} />
    <path d="M-50 -210 Q0 -240 50 -210" stroke="#2E8B57" strokeWidth={6} fill="none" />
    {[-36, -12, 12, 36].map((k) => <path key={k} d={`M${k} -212 l-6 14 l12 0 Z`} fill="#3E9A4A" />)}
    {[-150, 150].map((wx) => <g key={wx}><rect x={wx - 45} y={-210} width={90} height={90} fill={lamp ? `rgba(255,200,90,${0.5 + 0.4 * lamp})` : '#3A2A1A'} /><path d={`M${wx} -210 L${wx} -120 M${wx - 45} -165 L${wx + 45} -165`} stroke="#6E4520" strokeWidth={6} /></g>)}
    <rect x={-120} y={0} width={240} height={18} fill="#D8C8A8" />
    <rect x={-90} y={18} width={180} height={18} fill="#CDBA96" />
    {/* rangoli */}
    <g transform="translate(0 110)">
      <ellipse cx={0} cy={0} rx={130} ry={42} fill="#FFFFFF" opacity={0.85} />
      <ellipse cx={0} cy={0} rx={96} ry={30} fill="#E84A5F" />
      <ellipse cx={0} cy={0} rx={64} ry={20} fill="#F2C14E" />
      <ellipse cx={0} cy={0} rx={30} ry={9} fill="#2E8B57" />
      {Array.from({length: 12}).map((_, i) => <circle key={i} cx={Math.cos((i / 12) * 6.283) * 116} cy={Math.sin((i / 12) * 6.283) * 36} r={5} fill="#E8892E" />)}
    </g>
    {lamp > 0 && <circle cx={0} cy={-100} r={160} fill="#FFC864" opacity={0.18 * lamp * (0.9 + 0.1 * Math.sin(t * 7))} />}
  </g>
);

const Tulasi: React.FC<{x: number; y: number}> = ({x, y}) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-40} y={-90} width={80} height={90} fill="#E8D2A8" />
    <rect x={-48} y={-104} width={96} height={18} fill="#C0392B" />
    <rect x={-20} y={-60} width={40} height={36} fill="#F2C14E" />
    {[-30, -14, 0, 14, 30].map((k) => <path key={k} d={`M${k * 0.4} -104 q${k} -40 ${k * 1.4} -70`} stroke="#2E7D32" strokeWidth={6} fill="none" />)}
    {[-30, -14, 0, 14, 30].map((k) => <circle key={`l${k}`} cx={k * 1.4} cy={-176} r={10} fill="#3E9A4A" />)}
  </g>
);

const Butterflies: React.FC<{t: number; n?: number; y?: number}> = ({t, n = 3, y = 1100}) => (
  <>
    {Array.from({length: n}).map((_, i) => {
      const x = ((t * 60 + i * 380) % 1300) - 100, yy = y + 120 * Math.sin(t * 0.8 + i * 2) + i * 70, f = Math.abs(Math.sin(t * 12 + i));
      return (
        <g key={i} transform={`translate(${x} ${yy})`}>
          <ellipse cx={-10} cy={0} rx={12 * f + 2} ry={10} fill={['#F2B134', '#E84A5F', '#FFFFFF'][i % 3]} />
          <ellipse cx={10} cy={0} rx={12 * f + 2} ry={10} fill={['#F2B134', '#E84A5F', '#FFFFFF'][i % 3]} />
          <rect x={-2} y={-8} width={4} height={16} fill="#3A2A1A" />
        </g>
      );
    })}
  </>
);

// 1. summer holidays: children playing in grandma's garden under the mango tree
export const KidsGarden: React.FC<SP & {zoom?: number; dusk?: number}> = ({t, lt, zoom = 0, dusk = 0}) => {
  const z = 1 + 0.55 * zoom, cx = 760, cy = 1150;
  const swingA = 24 * Math.sin(t * 2.2);
  const ballU = (lt * 0.16 + 0.25) % 1, ballX = 330 + ballU * 700, ballY = 1660 - 60 * Math.abs(Math.sin(lt * 4));
  return (
    <Full>
      <defs>
        <linearGradient id="kg-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFC56B" /><stop offset="0.55" stopColor="#FFE3A3" /><stop offset="1" stopColor="#FFF4D6" /></linearGradient>
        <radialGradient id="kg-sun" cx="50%" cy="50%" r="50%"><stop offset="0" stopColor="#FFFBEA" /><stop offset="0.4" stopColor="#FFE7A0" stopOpacity={0.8} /><stop offset="1" stopColor="#FFD58A" stopOpacity={0} /></radialGradient>
        <linearGradient id="kg-grass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8DBF4A" /><stop offset="1" stopColor="#5E9A34" /></linearGradient>
      </defs>
      <rect width={W} height={H} fill="url(#kg-sky)" />
      <g transform={`translate(${cx} ${cy}) scale(${z}) translate(${-cx} ${-cy})`}>
        <circle cx={260} cy={360} r={320} fill="url(#kg-sun)" />
        <circle cx={260} cy={360} r={90} fill="#FFF6D8" />
        <Cloud x={760} y={300} s={0.8} shade="#F7D9A8" />
        <Cloud x={140} y={560} s={0.55} shade="#F7D9A8" o={0.9} />
        {/* far trees and fields */}
        <path d="M-100 900 Q200 840 520 880 T1180 860 L1180 1000 L-100 1000 Z" fill="#7FA84A" opacity={0.8} />
        {Array.from({length: 9}).map((_, i) => <RoundTree key={i} x={i * 140 - 30} y={920} s={0.7 + 0.2 * rnd(i, 7)} c="#4E7E36" hl="#6E9E46" t={t} />)}
        {[60, 980].map((px) => <Palm key={px} x={px} y={940} s={0.8} c="#3F6A2E" t={t} />)}
        <rect x={-100} y={960} width={1300} height={1000} fill="url(#kg-grass)" />
        {/* courtyard */}
        <path d="M-100 1080 L700 1060 L900 1300 L-100 1360 Z" fill="#E8C58E" />
        {/* compound wall */}
        <rect x={-100} y={990} width={1300} height={46} fill="#EADBC0" />
        {Array.from({length: 14}).map((_, i) => <rect key={i} x={-90 + i * 100} y={980} width={60} height={14} fill="#C9B48E" />)}
        <House x={290} y={1170} s={0.95} />
        <Tulasi x={560} y={1220} />
        <MangoTree x={820} y={1260} s={0.95} t={t} />
        {/* rope swing hanging from the branch */}
        <g transform={`rotate(${swingA} 640 880)`}>
          <path d="M600 880 L600 1180 M680 880 L680 1180" stroke="#C8A070" strokeWidth={5} />
          <rect x={586} y={1176} width={108} height={14} rx={5} fill="#7A4A22" />
          <Kid x={640} y={1240} s={0.62} kind="girl" pose="swing" t={t} seed={2} shirt="#F2C14E" bottom="#2E8B57" ribbon="#E84A5F" />
        </g>
        {/* grandma at the door */}
        <Farmer x={330} y={1160} s={0.66} kind="woman" pose="stand" t={t} seed={9} cloth="#F2EDE3" cloth2="#B8462E" flip />
        {/* kid reaching for a mango */}
        <Kid x={930} y={1360} s={0.62} kind="boy" pose="reach" t={t} seed={5} shirt="#FFFFFF" bottom="#C0392B" />
        {/* chickens */}
        {[[160, 1320], [230, 1350]].map(([hx, hy], i) => (
          <g key={i} transform={`translate(${hx + 10 * Math.sin(t + i)} ${hy}) scale(${i ? -1 : 1} 1)`}>
            <ellipse cx={0} cy={0} rx={26} ry={20} fill="#F4EDE0" /><circle cx={22} cy={-18} r={12} fill="#F4EDE0" /><path d="M20 -32 l4 -8 l4 8 Z" fill="#D63A2A" /><path d="M33 -18 l9 3 l-9 3 Z" fill="#E0A526" />
            <path d={`M30 -12 l0 0`} /><path d="M-6 20 l0 12 M6 20 l0 12" stroke="#E0A526" strokeWidth={4} />
          </g>
        ))}
      </g>
      {/* foreground: running and jumping children with a ball */}
      <g transform={`translate(540 1700) scale(${1 + 0.25 * zoom}) translate(-540 -1830)`}>
        <ellipse cx={ballX} cy={1700} rx={22} ry={6} fill="#000" opacity={0.15} />
        <circle cx={ballX} cy={ballY - 22} r={24} fill="#E84A5F" />
        <path d={`M${ballX - 24} ${ballY - 22} Q${ballX} ${ballY - 6} ${ballX + 24} ${ballY - 22}`} stroke="#FFFFFF" strokeWidth={5} fill="none" />
        <Kid x={ballX - 150} y={1720} s={0.95} kind="boy" pose="run" t={t} seed={1} shirt="#F2C14E" bottom="#2F5D8A" look={1} />
        <Kid x={ballX - 330} y={1760} s={0.92} kind="girl" pose="run" t={t} seed={3} shirt="#E85D75" bottom="#E85D75" ribbon="#F2C14E" look={1} />
        <Kid x={170} y={1600} s={0.8} kind="boy" pose="jump" t={t} seed={4} shirt="#2E8B57" bottom="#5A3A22" />
        <Kid x={900} y={1640} s={0.78} kind="girl" pose="jump" t={t} seed={6} shirt="#F2B134" bottom="#C0392B" ribbon="#2E8B57" />
      </g>
      <Butterflies t={t} />
      {Array.from({length: 6}).map((_, i) => {
        const fy = ((t * 50 + i * 300) % 1500) + 500, fx = 500 + rnd(i, 9) * 600 + 40 * Math.sin(t + i);
        return <ellipse key={i} cx={fx} cy={fy} rx={10} ry={5} fill="#4C9A3C" transform={`rotate(${t * 60 + i * 40} ${fx} ${fy})`} opacity={0.8} />;
      })}
      <Birds t={t} y={440} n={4} c="#7A4A2A" />
      {dusk > 0 && <rect width={W} height={H} fill="#F08A3A" opacity={0.25 * dusk} />}
    </Full>
  );
};

// 2. grandpa's stories under the tree at dusk
export const Stories: React.FC<SP> = ({t, lt}) => {
  const z = 1.06 - 0.06 * e01(lt / 6);
  const bubble = e01((lt - 0.4) / 0.6);
  return (
    <Full>
      <defs>
        <linearGradient id="st-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5A2E1E" /><stop offset="0.45" stopColor="#C8603A" /><stop offset="0.8" stopColor="#F2A65A" /><stop offset="1" stopColor="#F7C98A" /></linearGradient>
        <radialGradient id="st-lamp" cx="50%" cy="50%" r="50%"><stop offset="0" stopColor="#FFE7A0" stopOpacity={0.85} /><stop offset="1" stopColor="#FFB050" stopOpacity={0} /></radialGradient>
      </defs>
      <rect width={W} height={H} fill="url(#st-sky)" />
      {Array.from({length: 30}).map((_, i) => <circle key={i} cx={rnd(i, 2) * W} cy={rnd(i, 4) * 600} r={2 + rnd(i, 6) * 2} fill="#FFF4D6" opacity={0.4 + 0.5 * Math.abs(Math.sin(t * 2 + i))} />)}
      <circle cx={860} cy={300} r={60} fill="#FFF1C8" />
      <g transform={`translate(540 1300) scale(${z}) translate(-540 -1300)`}>
        <path d="M-100 1000 Q300 940 700 980 T1180 960 L1180 1960 L-100 1960 Z" fill="#4A3A22" />
        {Array.from({length: 7}).map((_, i) => <RoundTree key={i} x={i * 190 - 20} y={1000} s={0.9} c="#2A2A18" hl="#3A3A22" t={t} />)}
        <rect x={-100} y={1040} width={1300} height={1000} fill="#6A4E2E" />
        <path d="M-100 1040 L1200 1040 L1200 1100 L-100 1100 Z" fill="#5A4026" />
        {/* lantern glow */}
        <circle cx={540} cy={1180} r={520} fill="url(#st-lamp)" opacity={0.75 + 0.1 * Math.sin(t * 8)} />
        {/* cot */}
        <g transform="translate(540 1330)">
          <rect x={-240} y={-40} width={480} height={50} fill="#8A5A2E" />
          {Array.from({length: 16}).map((_, i) => <path key={i} d={`M${-230 + i * 30} -40 l15 50 M${-215 + i * 30} -40 l-15 50`} stroke="#E8D2A0" strokeWidth={3} />)}
          <rect x={-250} y={-50} width={500} height={16} fill="#6E4520" />
          {[-240, 230].map((lx) => <rect key={lx} x={lx} y={-40} width={16} height={130} fill="#5A3A1E" />)}
        </g>
        <Elder x={540} y={1300} s={1.05} t={t} />
        {/* hanging lantern */}
        <g transform={`translate(840 ${1020}) rotate(${3 * Math.sin(t * 1.5)})`}>
          <path d="M0 -140 L0 -40" stroke="#3A2A1A" strokeWidth={4} />
          <rect x={-26} y={-44} width={52} height={10} fill="#3A2A1A" />
          <path d="M-24 -34 L24 -34 L30 30 L-30 30 Z" fill="#FFD27A" opacity={0.9} />
          <rect x={-30} y={30} width={60} height={10} fill="#3A2A1A" />
        </g>
        {/* children sitting, listening */}
        {([[200, 1560, 'girl', '#E85D75', 0.95, 1], [380, 1640, 'boy', '#F2C14E', 1.0, 1], [700, 1640, 'boy', '#2E8B57', 1.0, -1], [880, 1560, 'girl', '#F2B134', 0.95, -1]] as const).map(([kx, ky, kd, c, ks, lk], i) => (
          <Kid key={i} x={kx} y={ky} s={ks} kind={kd} pose="sit" t={t} seed={i + 11} shirt={c} bottom={kd === 'girl' ? c : '#3A4A6A'} look={lk} />
        ))}
      </g>
      {/* the story: a river flowing from the hills, in a thought bubble */}
      <g opacity={bubble} transform={`translate(540 640) scale(${0.85 + 0.15 * bubble})`}>
        <circle cx={-40} cy={290} r={14} fill="#FFF6E0" /><circle cx={-10} cy={240} r={22} fill="#FFF6E0" />
        <ellipse cx={0} cy={0} rx={330} ry={200} fill="#FFF6E0" />
        <clipPath id="st-clip"><ellipse cx={0} cy={0} rx={310} ry={182} /></clipPath>
        <g clipPath="url(#st-clip)">
          <rect x={-320} y={-200} width={640} height={400} fill="#FFE3A3" />
          <path d="M-320 -20 L-200 -140 L-90 -40 L20 -160 L150 -30 L320 -120 L320 200 L-320 200 Z" fill="#6E9E46" />
          <path d="M-200 -140 L-170 -110 L-230 -110 Z M20 -160 L50 -128 L-10 -128 Z" fill="#FFFFFF" />
          <path d={ribbon(smooth([[20, -140, 6], [-20, -40, 18], [60, 40, 34], [-40, 120, 52], [40, 220, 70]], 8))} fill="#58B8C8" />
          <path d={centre(smooth([[20, -140, 6], [-20, -40, 18], [60, 40, 34], [-40, 120, 52], [40, 220, 70]], 8))} fill="none" stroke="#FFFFFF" strokeWidth={4} strokeDasharray="30 60" strokeDashoffset={-t * 80} />
        </g>
      </g>
      {/* fireflies */}
      {Array.from({length: 14}).map((_, i) => <circle key={i} cx={(rnd(i, 3) * W + 30 * Math.sin(t + i)) % W} cy={1000 + rnd(i, 8) * 700 + 20 * Math.cos(t * 1.3 + i)} r={4} fill="#FFF08A" opacity={Math.abs(Math.sin(t * 2.5 + i * 1.7))} />)}
    </Full>
  );
};

// 3. evening at the river with friends
const BANK = smooth([[-100, 1180, 0], [300, 1160, 0], [700, 1190, 0], [1180, 1170, 0]], 6);
export const RiverFun: React.FC<SP> = ({t, lt}) => {
  const dive = ((lt + 0.8) % 2.6) / 2.6;
  const jx = 300 + 260 * dive, jy = 1330 - 360 * Math.sin(Math.PI * Math.min(1, dive * 1.2)) + (dive > 0.83 ? 200 : 0);
  return (
    <Full>
      <defs>
        <linearGradient id="rf-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#E0703A" /><stop offset="0.5" stopColor="#F7A85A" /><stop offset="1" stopColor="#FFD98A" /></linearGradient>
        <linearGradient id="rf-water" gradientUnits="userSpaceOnUse" x1="0" y1="1040" x2="0" y2="1920"><stop offset="0" stopColor="#F2B064" /><stop offset="0.25" stopColor="#5FA8A0" /><stop offset="1" stopColor="#2E7468" /></linearGradient>
      </defs>
      <rect width={W} height={H} fill="url(#rf-sky)" />
      <circle cx={640} cy={960} r={150} fill="#FFE7A0" opacity={0.6} />
      <circle cx={640} cy={980} r={90} fill="#FFF1C8" />
      <path d="M-100 1000 Q250 930 560 980 T1180 950 L1180 1060 L-100 1060 Z" fill="#9A6A3A" opacity={0.7} />
      {Array.from({length: 8}).map((_, i) => <Palm key={i} x={i * 160 - 20} y={1040} s={0.55} c="#5A3A22" t={t} />)}
      <rect x={-100} y={1040} width={1300} height={900} fill="url(#rf-water)" />
      {/* sun's reflection */}
      {Array.from({length: 10}).map((_, i) => <rect key={i} x={640 - (60 - i * 4) + 14 * Math.sin(t * 2 + i)} y={1070 + i * 34} width={(120 - i * 8)} height={8} rx={4} fill="#FFE7A0" opacity={0.65 - i * 0.05} />)}
      {Array.from({length: 12}).map((_, i) => <path key={i} d={`M${((t * 30 + i * 190) % 1300) - 100} ${1200 + (i % 5) * 120} l80 0`} stroke="#FFFFFF" strokeWidth={4} opacity={0.35} />)}
      {/* stone ghat steps (left) */}
      <g>
        {Array.from({length: 6}).map((_, i) => <path key={i} d={`M-100 ${1250 + i * 70} L${420 - i * 40} ${1250 + i * 70} L${440 - i * 40} ${1320 + i * 70} L-100 ${1320 + i * 70} Z`} fill={i % 2 ? '#C9A97A' : '#D8BC8E'} />)}
        <path d="M-100 1250 L420 1250" stroke="#E8D2A8" strokeWidth={6} />
      </g>
      {/* friends sitting on the steps */}
      <Kid x={110} y={1330} s={0.8} kind="girl" pose="sit" t={t} seed={21} shirt="#E85D75" bottom="#E85D75" look={1} />
      <Kid x={250} y={1400} s={0.8} kind="boy" pose="sit" t={t} seed={22} shirt="#FFFFFF" bottom="#3A4A6A" look={1} />
      {/* splashing in the water */}
      {([[680, 1500, 'boy', '#F2C14E', 23], [900, 1560, 'girl', '#2E8B57', 24]] as const).map(([kx, ky, kd, c, sd]) => (
        <g key={sd}>
          <Kid x={kx} y={ky} s={0.95} kind={kd} pose="splash" t={t} seed={sd} shirt={c} bottom={c} />
          <ellipse cx={kx} cy={ky - 92} rx={80} ry={16} fill="#2E7468" />
          <ellipse cx={kx} cy={ky - 92} rx={84 + 8 * Math.sin(t * 4 + sd)} ry={18} fill="none" stroke="#FFFFFF" strokeWidth={4} opacity={0.6} />
          {Array.from({length: 7}).map((_, k) => {
            const a = (k / 7) * Math.PI, d = ((t * 1.8 + k * 0.13 + sd) % 1);
            return <circle key={k} cx={kx + Math.cos(a) * (40 + 80 * d)} cy={ky - 100 - Math.sin(a) * 120 * d * (1 - d) * 3} r={6 * (1 - d) + 2} fill="#E8FBFF" opacity={1 - d} />;
          })}
          <rect x={kx - 110} y={ky - 92} width={220} height={140} fill="url(#rf-water)" />
        </g>
      ))}
      {/* jumping in from the steps */}
      {dive < 0.85 && <Kid x={jx} y={jy} s={0.85} kind="boy" pose="jump" t={t} seed={25} shirt="#C0392B" bottom="#2F5D8A" />}
      {dive > 0.8 && Array.from({length: 9}).map((_, k) => {
        const a = (k / 9) * Math.PI, d = (dive - 0.8) / 0.2;
        return <circle key={k} cx={540 + Math.cos(a) * 90 * d} cy={1480 - Math.sin(a) * 140 * d} r={9 * (1 - d) + 3} fill="#E8FBFF" opacity={1 - d} />;
      })}
      {/* paper boat */}
      <g transform={`translate(${200 + 40 * lt} ${1700 + 8 * Math.sin(t * 3)}) rotate(${4 * Math.sin(t * 2)})`}>
        <path d="M-50 0 L50 0 L34 20 L-34 20 Z" fill="#FFFFFF" /><path d="M-10 0 L0 -44 L20 0 Z" fill="#F2F2F2" /><path d="M-34 0 L-10 0 L-20 -24 Z M10 0 L34 0 L22 -22 Z" fill="#E8E8E8" />
      </g>
      <Birds t={t} y={560} n={5} c="#5A2E1E" />
    </Full>
  );
};

// 4. the green village from above: rising up reveals the river behind it
const RIV = smooth([[1250, -100, 200], [900, 300, 230], [1060, 700, 250], [760, 1100, 270], [960, 1500, 290], [700, 1950, 320]], 12);
export const GreenAerial: React.FC<SP> = ({t, lt}) => {
  const z = 2.4 - 1.4 * e01(lt / 4.5), fx = 360, fy = 1100;
  return (
    <Full>
      <rect width={W} height={H} fill="#6E9E3E" />
      <g transform={`translate(${fx} ${fy}) scale(${z}) translate(${-fx} ${-fy})`}>
        {/* patchwork fields */}
        {Array.from({length: 9}).map((_, r) => Array.from({length: 6}).map((__, c) => {
          const x = c * 190 - 40 + (r % 2) * 40, y = r * 230 - 60, k = rnd(r * 7 + c, 3);
          return <rect key={`${r}-${c}`} x={x} y={y} width={180} height={220} rx={10} fill={k < 0.4 ? '#7DB043' : k < 0.7 ? '#9CC24A' : k < 0.85 ? '#C9C25A' : '#5E9A34'} transform={`rotate(${(k - 0.5) * 8} ${x + 90} ${y + 110})`} />;
        }))}
        {Array.from({length: 9}).map((_, r) => <path key={r} d={`M-100 ${r * 230 - 66} L1200 ${r * 230 - 50}`} stroke="#B89A5A" strokeWidth={8} opacity={0.6} />)}
        {/* canals leading from the river */}
        {[[1000, 400, -100, 520], [900, 1200, -100, 1350], [860, 1700, -100, 1640]].map(([a, b, c2, d], i) => <path key={i} d={`M${a} ${b} C600 ${b + 60} 300 ${d - 40} ${c2} ${d}`} stroke="#5FB0A8" strokeWidth={14} fill="none" />)}
        {/* village cluster */}
        <g>
          <rect x={220} y={940} width={360} height={300} rx={30} fill="#D8C49A" />
          {Array.from({length: 12}).map((_, i) => {
            const hx = 240 + (i % 4) * 85, hy = 960 + Math.floor(i / 4) * 92;
            return <g key={i}><rect x={hx} y={hy} width={66} height={56} fill="#F2E6CC" /><path d={`M${hx} ${hy} L${hx + 66} ${hy} L${hx + 56} ${hy + 22} L${hx + 10} ${hy + 22} Z`} fill={i % 3 ? '#B8462E' : '#9A3624'} /></g>;
          })}
          {[[200, 900], [600, 1260], [190, 1260], [610, 920]].map(([tx, ty], i) => <circle key={i} cx={tx} cy={ty} r={48} fill="#2F6B2E" />)}
          <circle cx={400} cy={1300} r={56} fill="#22652E" />
          {Array.from({length: 6}).map((_, i) => <circle key={i} cx={370 + rnd(i, 4) * 60} cy={1280 + rnd(i, 6) * 40} r={7} fill="#F2B134" />)}
        </g>
        {/* tree belts */}
        {Array.from({length: 26}).map((_, i) => <circle key={i} cx={rnd(i, 11) * 1100} cy={rnd(i, 13) * 1900} r={28 + rnd(i, 5) * 22} fill="#2F6B2E" opacity={0.9} />)}
        {/* the river */}
        <path d={ribbon(RIV.map(([x, y, w]) => [x, y, w * 1.25]))} fill="#D8C08A" />
        <path d={ribbon(RIV)} fill="#3E9C9A" />
        <path d={ribbon(RIV.map(([x, y, w]) => [x, y, w * 0.4]))} fill="#7FD6CF" opacity={0.4} />
        {[0, 1, 2].map((k) => <path key={k} d={centre(RIV.map(([x, y, w]) => [x + (k - 1) * w * 0.25, y, w]))} fill="none" stroke="#FFFFFF" strokeWidth={5} strokeDasharray="60 160" strokeDashoffset={-t * (140 + k * 40)} opacity={0.5} />)}
      </g>
      <rect width={W} height={H} fill="#FFD27A" opacity={0.12} />
    </Full>
  );
};
export const riverAerialPoint = (lt: number, u: number): [number, number] => {
  const z = 2.4 - 1.4 * e01(lt / 4.5), fx = 360, fy = 1100;
  const f = Math.max(0, Math.min(1, u)) * (RIV.length - 1), i = Math.min(RIV.length - 2, Math.floor(f)), k = f - i;
  const x = RIV[i][0] + (RIV[i + 1][0] - RIV[i][0]) * k, y = RIV[i][1] + (RIV[i + 1][1] - RIV[i][1]) * k;
  return [fx + (x - fx) * z, fy + (y - fy) * z];
};

import React from 'react';
import {Full, Folds, Shine, Sparkles, SceneProps, W, H, ease, clamp01} from './kit';

// Full-screen cloth scenes. Stylised designs drawn for this channel, not copies of any particular piece.

const Diamond: React.FC<{cx: number; cy: number; r: number; fill: string; feather?: number}> = ({cx, cy, r, fill, feather = 0}) => (
  <>
    {feather > 0 && [-feather, feather].map((dx) => (
      <polygon key={dx} points={`${cx + dx},${cy - r} ${cx + r + dx},${cy} ${cx + dx},${cy + r} ${cx - r + dx},${cy}`} fill={fill} opacity={0.4} />
    ))}
    <polygon points={`${cx},${cy - r} ${cx + r},${cy} ${cx},${cy + r} ${cx - r},${cy}`} fill={fill} />
  </>
);

// cloth that drifts and sways a little, so the whole screen breathes
const Drape: React.FC<{t: number; lt: number; rot?: number; children: React.ReactNode}> = ({t, lt, rot = 0, children}) => (
  <g transform={`translate(540 960) rotate(${rot + 1.2 * Math.sin(t * 0.9)}) skewX(${1.6 * Math.sin(t * 1.3)}) scale(${1.35 + 0.04 * ease(lt / 3)}) translate(-540 -960) translate(0 ${-lt * 14})`}>
    {children}
  </g>
);

// 1. Pochampally Ikat: feathered diamonds (the yarn is tie-dyed before weaving)
export const IkatScene: React.FC<SceneProps> = ({t, lt, u}) => (
  <Full>
    <defs>
      <pattern id={`ik-${u}`} width={180} height={180} patternUnits="userSpaceOnUse">
        <rect width={180} height={180} fill="#7A1E2C" />
        <Diamond cx={90} cy={90} r={84} fill="#1C1A2E" feather={8} />
        <Diamond cx={90} cy={90} r={54} fill="#F3E2C0" feather={6} />
        <Diamond cx={90} cy={90} r={28} fill="#D7263D" feather={5} />
        <Diamond cx={90} cy={90} r={9} fill="#1C1A2E" />
        {[[0, 0], [180, 0], [0, 180], [180, 180]].map(([x, y]) => <Diamond key={`${x}${y}`} cx={x} cy={y} r={22} fill="#F2B134" feather={5} />)}
      </pattern>
      <pattern id={`ikb-${u}`} width={60} height={60} patternUnits="userSpaceOnUse">
        <rect width={60} height={60} fill="#1C1A2E" />
        <Diamond cx={30} cy={30} r={22} fill="#F3E2C0" feather={4} />
      </pattern>
    </defs>
    <Drape t={t} lt={lt} rot={-6}>
      <rect x={-600} y={-600} width={W + 1200} height={H + 1200} fill={`url(#ik-${u})`} />
      <rect x={-600} y={1500} width={W + 1200} height={120} fill={`url(#ikb-${u})`} />
      <rect x={-600} y={1490} width={W + 1200} height={10} fill="#F2B134" />
      <rect x={-600} y={1620} width={W + 1200} height={10} fill="#F2B134" />
    </Drape>
    <Folds t={t} u={u} />
  </Full>
);

// 2. Gadwal: cotton body with small zari butis + a wide silk border with temple (kumbham) motifs
export const GadwalScene: React.FC<SceneProps> = ({t, lt, u}) => (
  <Full>
    <defs>
      <pattern id={`gb-${u}`} width={110} height={110} patternUnits="userSpaceOnUse">
        <rect width={110} height={110} fill="#0F5C4A" />
        <path d="M0 55 H110 M55 0 V110" stroke="#0B4A3B" strokeWidth={3} />
        {[[27, 27], [82, 82]].map(([x, y]) => (
          <g key={x} transform={`translate(${x} ${y})`}>
            <circle r={8} fill="#E9C46A" />
            {[0, 90, 180, 270].map((a) => <circle key={a} r={3.5} cx={14} fill="#E9C46A" transform={`rotate(${a + 45})`} />)}
          </g>
        ))}
      </pattern>
      <linearGradient id={`gz-${u}`} x1="0" x2="1">
        <stop offset="0" stopColor="#8A6A1E" /><stop offset="0.5" stopColor="#F6DA86" /><stop offset="1" stopColor="#8A6A1E" />
      </linearGradient>
      <pattern id={`gt-${u}`} width={90} height={80} patternUnits="userSpaceOnUse">
        <rect width={90} height={80} fill="#7A0F2A" />
        <path d="M6 80 L45 8 L84 80 Z" fill={`url(#gz-${u})`} />
        <path d="M26 80 L45 40 L64 80 Z" fill="#7A0F2A" />
      </pattern>
      <pattern id={`gzp-${u}`} width={60} height={60} patternUnits="userSpaceOnUse">
        <rect width={60} height={60} fill={`url(#gz-${u})`} />
        <path d="M0 30 L30 0 L60 30 L30 60 Z" fill="none" stroke="#7A5418" strokeWidth={3} />
        <circle cx={30} cy={30} r={6} fill="#7A0F2A" />
      </pattern>
    </defs>
    <Drape t={t} lt={lt} rot={-12}>
      <rect x={-600} y={-600} width={W + 1200} height={H + 1200} fill={`url(#gb-${u})`} />
      <g transform="translate(-600 0)">
        <rect x={0} y={1180} width={W + 1200} height={700} fill="#7A0F2A" />
        <rect x={0} y={1200} width={W + 1200} height={14} fill={`url(#gz-${u})`} />
        <rect x={0} y={1226} width={W + 1200} height={80} fill={`url(#gt-${u})`} />
        <rect x={0} y={1318} width={W + 1200} height={14} fill="#E9C46A" />
        <rect x={0} y={1350} width={W + 1200} height={240} fill={`url(#gzp-${u})`} />
        <rect x={0} y={1606} width={W + 1200} height={14} fill="#E9C46A" />
        <rect x={0} y={1640} width={W + 1200} height={80} fill={`url(#gt-${u})`} transform="translate(0 3360) scale(1 -1)" />
      </g>
    </Drape>
    <Folds t={t} u={u} />
    <Shine t={t} u={u} o={0.3} />
  </Full>
);

// 3. Narayanpet: checked body, contrast border with temple triangles, striped pallu
export const NarayanpetScene: React.FC<SceneProps> = ({t, lt, u}) => (
  <Full>
    <defs>
      <pattern id={`nc-${u}`} width={64} height={64} patternUnits="userSpaceOnUse">
        <rect width={64} height={64} fill="#B0123A" />
        <rect y={26} width={64} height={12} fill="#0E6B3A" opacity={0.85} />
        <rect x={26} width={12} height={64} fill="#0E6B3A" opacity={0.85} />
        <rect x={26} y={26} width={12} height={12} fill="#F2C14E" />
      </pattern>
      <pattern id={`nt-${u}`} width={70} height={70} patternUnits="userSpaceOnUse">
        <rect width={70} height={70} fill="#0E4D2E" />
        <path d="M0 70 L35 8 L70 70 Z" fill="#F2C14E" />
        <path d="M18 70 L35 38 L52 70 Z" fill="#B0123A" />
      </pattern>
    </defs>
    <Drape t={t} lt={lt} rot={8}>
      <rect x={-600} y={-600} width={W + 1200} height={H + 1200} fill={`url(#nc-${u})`} />
      <rect x={760} y={-600} width={330} height={H + 1200} fill="#0E4D2E" />
      <rect x={780} y={-600} width={70} height={H + 1200} fill={`url(#nt-${u})`} transform="translate(1630 0) scale(-1 1)" />
      {[880, 920, 990, 1040].map((x, i) => <rect key={x} x={x} y={-600} width={i % 2 ? 10 : 22} height={H + 1200} fill={i % 2 ? '#F2C14E' : '#B0123A'} />)}
      {Array.from({length: 12}).map((_, i) => (
        <rect key={i} x={-600} y={1380 + i * 46} width={W + 1200} height={i % 3 === 2 ? 8 : 30} fill={['#B0123A', '#F6E7C8', '#F2C14E'][i % 3]} />
      ))}
    </Drape>
    <Folds t={t} u={u} />
  </Full>
);

// 4. Siddipet Gollabhama: cream cotton with rows of milkmaids carrying pots
const Milkmaid: React.FC<{x: number; y: number; c: string}> = ({x, y, c}) => (
  <g transform={`translate(${x} ${y})`} fill={c}>
    <ellipse cx={0} cy={-62} rx={18} ry={14} />
    <rect x={-10} y={-76} width={20} height={6} />
    <circle cx={0} cy={-36} r={11} />
    <path d="M-6 -24 L6 -24 L30 52 L-30 52 Z" />
    <path d="M-5 -22 L-22 -54 L-15 -58 L2 -26 Z" />
    <path d="M5 -20 L22 6 L16 10 L0 -14 Z" />
    <rect x={-24} y={52} width={48} height={6} fill="#B5651D" />
  </g>
);
export const GollabamaScene: React.FC<SceneProps> = ({t, lt, u}) => (
  <Full>
    <defs>
      <pattern id={`gl-${u}`} width={200} height={260} patternUnits="userSpaceOnUse">
        <rect width={200} height={260} fill="#F4EBD9" />
        <Milkmaid x={50} y={100} c="#7A1E2C" />
        <Milkmaid x={150} y={230} c="#1F2A44" />
        {[[150, 70], [50, 200]].map(([x, y]) => <circle key={x} cx={x} cy={y} r={5} fill="#C8102E" />)}
      </pattern>
    </defs>
    <Drape t={t} lt={lt} rot={-4}>
      <rect x={-600} y={-600} width={W + 1200} height={H + 1200} fill={`url(#gl-${u})`} />
      <rect x={-600} y={1520} width={W + 1200} height={200} fill="#1F1A17" />
      {[1540, 1580, 1680].map((y, i) => <rect key={y} x={-600} y={y} width={W + 1200} height={i === 1 ? 60 : 12} fill={i === 1 ? '#7A1E2C' : '#E9C46A'} />)}
    </Drape>
    <Folds t={t} u={u} o={0.8} />
  </Full>
);

// 16. Warangal Durrie: a carpet of geometric bands unrolling, fringes at the edge
const DurrieBand: React.FC<{y: number; h: number; kind: number; u: string}> = ({y, h, kind, u}) => {
  const cols = ['#B3202A', '#F3E2C0', '#1D1A1A', '#E0A526', '#2E6B4F'];
  if (kind === 0) return <>{Array.from({length: 6}).map((_, i) => <rect key={i} x={0} y={y + (i * h) / 6} width={W} height={h / 6} fill={cols[i % 5]} />)}</>;
  if (kind === 1) return (
    <>
      <rect x={0} y={y} width={W} height={h} fill="#1D1A1A" />
      {Array.from({length: 9}).map((_, i) => (
        <g key={i}>
          <polygon points={`${i * 135 + 67},${y + 12} ${i * 135 + 128},${y + h / 2} ${i * 135 + 67},${y + h - 12} ${i * 135 + 6},${y + h / 2}`} fill="#B3202A" />
          <polygon points={`${i * 135 + 67},${y + 40} ${i * 135 + 100},${y + h / 2} ${i * 135 + 67},${y + h - 40} ${i * 135 + 34},${y + h / 2}`} fill="#E0A526" />
          <rect x={i * 135 + 59} y={y + h / 2 - 8} width={16} height={16} fill="#F3E2C0" />
        </g>
      ))}
    </>
  );
  if (kind === 2) return (
    <>
      <rect x={0} y={y} width={W} height={h} fill="#F3E2C0" />
      <polyline points={Array.from({length: 19}).map((_, i) => `${i * 60},${y + (i % 2 ? 20 : h - 20)}`).join(' ')} fill="none" stroke="#B3202A" strokeWidth={22} />
      <polyline points={Array.from({length: 19}).map((_, i) => `${i * 60},${y + (i % 2 ? 20 : h - 20)}`).join(' ')} fill="none" stroke="#1D1A1A" strokeWidth={6} />
    </>
  );
  // kind 3: shatranji checks
  return (
    <>
      {Array.from({length: Math.ceil(W / 45)}).map((_, i) => Array.from({length: Math.ceil(h / 45)}).map((__, j) => (
        <rect key={`${i}-${j}`} x={i * 45} y={y + j * 45} width={45} height={Math.min(45, h - j * 45)} fill={(i + j) % 2 ? '#2E6B4F' : '#E0A526'} />
      )))}
    </>
  );
};
export const DurrieScene: React.FC<SceneProps> = ({t, lt, u}) => {
  const bands: [number, number][] = [[150, 0], [220, 1], [120, 2], [180, 3], [150, 0], [220, 1], [120, 2], [180, 3], [150, 0], [220, 1], [120, 2]];
  const roll = 120 + ease(lt / 0.9) * 1900; // the carpet unrolls downwards
  let y = 0;
  return (
    <Full>
      <defs>
        <linearGradient id={`fl-${u}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#6B4226" /><stop offset="1" stopColor="#3B2414" /></linearGradient>
        <clipPath id={`dc-${u}`}><rect x={0} y={0} width={W} height={roll} /></clipPath>
      </defs>
      <rect width={W} height={H} fill={`url(#fl-${u})`} />
      {Array.from({length: 12}).map((_, i) => <rect key={i} x={0} y={i * 170} width={W} height={4} fill="#2A180C" opacity={0.6} />)}
      <g transform={`translate(540 960) rotate(${-3 + Math.sin(t * 0.8)}) scale(${1.06 + 0.03 * Math.sin(t * 0.6)}) translate(-540 -960)`}>
        <g clipPath={`url(#dc-${u})`}>
          {bands.map(([h, kind], i) => { const el = <DurrieBand key={i} y={y} h={h} kind={kind} u={u} />; y += h; return el; })}
          {Array.from({length: 54}).map((_, i) => <line key={i} x1={i * 20 + 10} y1={0} x2={i * 20 + 10 + 3 * Math.sin(t * 3 + i)} y2={40} stroke="#F3E2C0" strokeWidth={6} />)}
        </g>
        {lt < 1.1 && <rect x={-20} y={roll - 50} width={W + 40} height={100} rx={50} fill="#B3202A" stroke="#1D1A1A" strokeWidth={8} opacity={1 - clamp01((lt - 0.8) / 0.3)} />}
      </g>
      <Folds t={t} u={u} o={0.5} w={420} speed={20} />
    </Full>
  );
};

// 18. Telia Rumal: red, black & white double-ikat squares, fluttering
export const TeliaScene: React.FC<SceneProps> = ({t, lt, u}) => (
  <Full>
    <defs>
      <pattern id={`tr-${u}`} width={240} height={240} patternUnits="userSpaceOnUse">
        <rect width={240} height={240} fill="#A80F1E" />
        <rect x={12} y={12} width={216} height={216} fill="none" stroke="#141414" strokeWidth={14} />
        <rect x={34} y={34} width={172} height={172} fill="#141414" />
        <Diamond cx={120} cy={120} r={80} fill="#F5F0E6" feather={6} />
        <Diamond cx={120} cy={120} r={50} fill="#A80F1E" feather={5} />
        <Diamond cx={120} cy={120} r={22} fill="#141414" />
        {[[52, 52], [188, 52], [52, 188], [188, 188]].map(([x, y]) => <Diamond key={`${x}${y}`} cx={x} cy={y} r={12} fill="#F5F0E6" feather={3} />)}
        {Array.from({length: 8}).map((_, i) => <rect key={i} x={i * 30 + 10} y={0} width={10} height={6} fill="#F5F0E6" />)}
      </pattern>
    </defs>
    <Drape t={t * 1.4} lt={lt} rot={4}>
      <rect x={-600} y={-600} width={W + 1200} height={H + 1200} fill={`url(#tr-${u})`} />
    </Drape>
    <Folds t={t} u={u} w={260} speed={70} />
  </Full>
);

export {Sparkles};

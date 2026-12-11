import React from 'react';
import {brand} from './brand';
// Icons draw in currentColor: set `color` on a parent (default brand yellow in the callers).

// Small yellow pictures, drawn in a 100x100 box centred on 0,0. `c` is the cut-out colour.
export const Charminar: React.FC<{c: string}> = ({c}) => (
  <g fill="currentColor">
    <rect x="-30" y="-12" width="60" height="50" />
    <rect x="-38" y="-18" width="76" height="7" />
    {[-38, 28].map((x) => <g key={x}><rect x={x} y="-42" width="10" height="80" /><circle cx={x + 5} cy="-44" r="7" /></g>)}
    <path d="M-13 38 V8 A13 13 0 0 1 13 8 V38 Z" fill={c} />
  </g>
);
export const Taj: React.FC<{c: string}> = ({c}) => (
  <g fill="currentColor">
    <rect x="-46" y="32" width="92" height="7" />
    <rect x="-28" y="0" width="56" height="32" />
    <path d="M-19 0 C-27 -24 -7 -32 0 -46 C7 -32 27 -24 19 0 Z" />
    <circle cx="-22" cy="-4" r="7" /><circle cx="22" cy="-4" r="7" />
    {[-44, 39].map((x) => <g key={x}><rect x={x} y="-26" width="5" height="58" /><circle cx={x + 2.5} cy="-28" r="4.5" /></g>)}
    <path d="M-9 32 V14 A9 9 0 0 1 9 14 V32 Z" fill={c} />
  </g>
);
export const Camel: React.FC = () => (
  <g fill="currentColor">
    <ellipse cx="-6" cy="2" rx="30" ry="14" />
    <ellipse cx="-9" cy="-12" rx="16" ry="14" />
    <path d="M16 -4 L30 -32 L38 -29 L27 6 Z" />
    <ellipse cx="38" cy="-32" rx="10" ry="5.5" />
    {[-30, -20, 6, 16].map((x) => <rect key={x} x={x} y="8" width="5" height="34" rx="2" />)}
    <path d="M-35 0 Q-44 10 -40 22" stroke="currentColor" strokeWidth="3" fill="none" />
  </g>
);
export const Palm: React.FC = () => (
  <g fill="currentColor">
    <path d="M8 44 Q-8 6 4 -24" stroke="currentColor" strokeWidth="8" fill="none" strokeLinecap="round" />
    {[[-40, 4], [-30, 20], [-14, -36], [40, 4], [30, 20], [18, -34]].map(([dx, dy]) => (
      <path key={`${dx}${dy}`} d={`M4 -24 Q${4 + dx * 0.55} ${-24 + Math.min(dy, 0) - 18} ${4 + dx} ${-24 + dy}`} stroke="currentColor" strokeWidth="7" fill="none" strokeLinecap="round" />
    ))}
    <circle cx="-2" cy="-17" r="5" /><circle cx="9" cy="-16" r="5" />
  </g>
);
export const Tea: React.FC<{c: string}> = ({c}) => (
  <g fill="currentColor">
    {[[-14, 6, -35], [14, 8, 35]].map(([x, y, a]) => (
      <g key={a} transform={`translate(${x} ${y}) rotate(${a})`}>
        <path d="M0 -34 C20 -16 20 16 0 34 C-20 16 -20 -16 0 -34 Z" />
        <path d="M0 -26 V28" stroke={c} strokeWidth="3" />
      </g>
    ))}
    <path d="M0 -10 C8 -24 6 -36 0 -46 C-6 -36 -8 -24 0 -10 Z" />
    <rect x="-2" y="30" width="4" height="14" />
  </g>
);

// ---- Topic pictures (same 100x100 box, yellow on dark) ----
const T_ = {fontFamily: brand.font, fontWeight: 900} as const;
export const TagIcon: React.FC<{c: string}> = ({c}) => (
  <g fill="currentColor" transform="rotate(-12)">
    <path d="M-28 -28 L0 -46 L28 -28 V44 H-28 Z" />
    <circle cy="-26" r="7" fill={c} />
    <text y="24" textAnchor="middle" fontSize="30" fill={c} style={T_}>GI</text>
  </g>
);
export const PinIcon: React.FC<{c: string}> = ({c}) => (
  <g fill="currentColor">
    <path d="M0 46 C-10 26 -34 8 -34 -14 A34 34 0 1 1 34 -14 C34 8 10 26 0 46 Z" />
    <circle cy="-14" r="14" fill={c} />
  </g>
);
export const FoodIcon: React.FC<{c: string}> = ({c}) => (
  <g fill="currentColor">
    {[-14, 0, 14].map((x) => <path key={x} d={`M${x} -40 q-6 -6 0 -12`} stroke="currentColor" strokeWidth="4" fill="none" strokeLinecap="round" />)}
    <path d="M-34 -12 C-30 -32 30 -32 34 -12 Z" />
    <circle cy="-32" r="5" />
    <rect x="-44" y="-12" width="88" height="10" rx="5" />
    <path d="M-40 -2 H40 C40 30 22 42 0 42 C-22 42 -40 30 -40 -2 Z" />
    <rect x="-38" y="8" width="76" height="5" fill={c} />
  </g>
);
export const DamIcon: React.FC<{c: string}> = ({c}) => (
  <g fill="currentColor">
    <path d="M-46 -34 H46 V10 H-46 Z" />
    {[-31, -7, 17].map((x) => <rect key={x} x={x} y="-26" width="14" height="28" rx="3" fill={c} />)}
    {[-24, 0, 24].map((x) => <path key={x} d={`M${x} 10 V30`} stroke="currentColor" strokeWidth="6" strokeLinecap="round" />)}
    <path d="M-46 38 q11.5 -8 23 0 t23 0 t23 0 t23 0" stroke="currentColor" strokeWidth="6" fill="none" strokeLinecap="round" />
  </g>
);
export const RiverIcon: React.FC = () => (
  <g>
    {[-24, 0, 24].map((y) => (
      <path key={y} d={`M-44 ${y} q11 -12 22 0 t22 0 t22 0 t22 0`} stroke="currentColor" strokeWidth="9" fill="none" strokeLinecap="round" />
    ))}
  </g>
);
export const TempleIcon: React.FC<{c: string}> = ({c}) => (
  <g fill="currentColor">
    <rect x="-42" y="30" width="84" height="14" rx="2" />
    <path d="M-36 30 L-29 8 H29 L36 30 Z" />
    <path d="M-27 6 L-21 -12 H21 L27 6 Z" />
    <path d="M-19 -14 L-14 -30 H14 L19 -14 Z" />
    <rect x="-16" y="-40" width="32" height="9" rx="4.5" />
    <path d="M0 -50 C6 -46 6 -42 0 -40 C-6 -42 -6 -46 0 -50 Z" />
    <path d="M-9 44 V30 A9 9 0 0 1 9 30 V44 Z" fill={c} />
  </g>
);
// Bathukamma: Telangana's flower festival (stacked tiers of flowers on a plate).
export const BathukammaIcon: React.FC = () => {
  const w = [44, 36, 28, 20, 12, 5];
  return (
    <g fill="currentColor">
      <ellipse cy="40" rx="48" ry="6" />
      {w.slice(0, 5).map((b, i) => {
        const y0 = 32 - i * 15, y1 = y0 - 12;
        return <path key={i} d={`M${-b} ${y0} Q0 ${y0 + 6} ${b} ${y0} L${w[i + 1]} ${y1} Q0 ${y1 + 5} ${-w[i + 1]} ${y1} Z`} />;
      })}
      <circle cy="-46" r="7" />
    </g>
  );
};
export const CropIcon: React.FC = () => (
  <g fill="currentColor">
    <path d="M0 46 V-36" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
    {[-34, -24, -14, -4, 6].map((y) => (
      <g key={y}>
        <ellipse cx="-8" cy={y} rx="6" ry="10" transform={`rotate(-35 -8 ${y})`} />
        <ellipse cx="8" cy={y} rx="6" ry="10" transform={`rotate(35 8 ${y})`} />
      </g>
    ))}
    <ellipse cy="-46" rx="5.5" ry="9" />
    <path d="M0 40 C-14 28 -26 26 -40 30 C-26 18 -10 22 0 32 Z" />
    <path d="M0 36 C14 24 26 22 40 26 C26 14 10 18 0 28 Z" />
  </g>
);
export const EconomyIcon: React.FC = () => (
  <g fill="currentColor">
    <rect x="-42" y="18" width="20" height="24" rx="3" />
    <rect x="-14" y="2" width="20" height="40" rx="3" />
    <rect x="14" y="-16" width="20" height="58" rx="3" />
    <path d="M-44 -4 L-18 -24 L2 -14 L30 -40" stroke="currentColor" strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M40 -48 L36 -26 L20 -42 Z" />
  </g>
);
export const BookIcon: React.FC<{c: string}> = ({c}) => (
  <g fill="currentColor">
    <path d="M-2 -28 C-16 -36 -32 -36 -46 -30 V32 C-32 26 -16 26 -2 34 Z" />
    <path d="M2 -28 C16 -36 32 -36 46 -30 V32 C32 26 16 26 2 34 Z" />
    {[-16, -4, 8].map((y) => (
      <g key={y} stroke={c} strokeWidth="3" strokeLinecap="round">
        <path d={`M-38 ${y} C-28 ${y - 4} -18 ${y - 4} -10 ${y}`} fill="none" />
        <path d={`M10 ${y} C18 ${y - 4} 28 ${y - 4} 38 ${y}`} fill="none" />
      </g>
    ))}
  </g>
);
export const FortIcon: React.FC<{c: string}> = ({c}) => (
  <g fill="currentColor">
    <path d="M-30 42 V-8 H-24 V-16 H-16 V-8 H-8 V-16 H0 V-8 H8 V-16 H16 V-8 H24 V-16 H30 V42 Z" transform="translate(0 4)" />
    {[-38, 38].map((x) => (
      <path key={x} d={`M${x - 10} 46 V-26 H${x - 10} V-34 H${x - 4} V-28 H${x + 4} V-34 H${x + 10} V-26 V46 Z`} />
    ))}
    <path d="M-11 46 V22 A11 11 0 0 1 11 22 V46 Z" fill={c} />
  </g>
);
export const LeaderIcon: React.FC<{c: string}> = ({c}) => (
  <g fill="currentColor">
    <circle cy="-24" r="16" />
    <path d="M-34 42 C-34 4 34 4 34 42 Z" />
    <path d="M0 8 L-6 18 L0 40 L6 18 Z" fill={c} />
  </g>
);
export const TrophyIcon: React.FC<{c: string}> = ({c}) => (
  <g fill="currentColor">
    <path d="M-28 -40 H28 V-14 C28 6 14 16 0 16 C-14 16 -28 6 -28 -14 Z" />
    <path d="M-28 -32 C-46 -32 -46 -6 -24 -2 M28 -32 C46 -32 46 -6 24 -2" stroke="currentColor" strokeWidth="6" fill="none" />
    <rect x="-5" y="14" width="10" height="14" />
    <rect x="-22" y="28" width="44" height="14" rx="3" />
    <text y="4" textAnchor="middle" fontSize="38" fill={c} style={T_}>1</text>
  </g>
);
export const GeoIcon: React.FC<{c: string}> = ({c}) => (
  <g fill="currentColor">
    <circle cx="26" cy="-30" r="11" />
    <path d="M-48 40 L-14 -22 L4 8 L18 -10 L48 40 Z" />
    <path d="M-14 -22 L-6 -8 L-12 -4 L-20 -10 Z" fill={c} />
  </g>
);

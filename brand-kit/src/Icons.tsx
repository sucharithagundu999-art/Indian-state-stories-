import React from 'react';
import {brand} from './brand';
const Y = brand.accent;

// Small yellow pictures, drawn in a 100x100 box centred on 0,0. `c` is the cut-out colour.
export const Charminar: React.FC<{c: string}> = ({c}) => (
  <g fill={Y}>
    <rect x="-30" y="-12" width="60" height="50" />
    <rect x="-38" y="-18" width="76" height="7" />
    {[-38, 28].map((x) => <g key={x}><rect x={x} y="-42" width="10" height="80" /><circle cx={x + 5} cy="-44" r="7" /></g>)}
    <path d="M-13 38 V8 A13 13 0 0 1 13 8 V38 Z" fill={c} />
  </g>
);
export const Taj: React.FC<{c: string}> = ({c}) => (
  <g fill={Y}>
    <rect x="-46" y="32" width="92" height="7" />
    <rect x="-28" y="0" width="56" height="32" />
    <path d="M-19 0 C-27 -24 -7 -32 0 -46 C7 -32 27 -24 19 0 Z" />
    <circle cx="-22" cy="-4" r="7" /><circle cx="22" cy="-4" r="7" />
    {[-44, 39].map((x) => <g key={x}><rect x={x} y="-26" width="5" height="58" /><circle cx={x + 2.5} cy="-28" r="4.5" /></g>)}
    <path d="M-9 32 V14 A9 9 0 0 1 9 14 V32 Z" fill={c} />
  </g>
);
export const Camel: React.FC = () => (
  <g fill={Y}>
    <ellipse cx="-6" cy="2" rx="30" ry="14" />
    <ellipse cx="-9" cy="-12" rx="16" ry="14" />
    <path d="M16 -4 L30 -32 L38 -29 L27 6 Z" />
    <ellipse cx="38" cy="-32" rx="10" ry="5.5" />
    {[-30, -20, 6, 16].map((x) => <rect key={x} x={x} y="8" width="5" height="34" rx="2" />)}
    <path d="M-35 0 Q-44 10 -40 22" stroke={Y} strokeWidth="3" fill="none" />
  </g>
);
export const Palm: React.FC = () => (
  <g fill={Y}>
    <path d="M8 44 Q-8 6 4 -24" stroke={Y} strokeWidth="8" fill="none" strokeLinecap="round" />
    {[[-40, 4], [-30, 20], [-14, -36], [40, 4], [30, 20], [18, -34]].map(([dx, dy]) => (
      <path key={`${dx}${dy}`} d={`M4 -24 Q${4 + dx * 0.55} ${-24 + Math.min(dy, 0) - 18} ${4 + dx} ${-24 + dy}`} stroke={Y} strokeWidth="7" fill="none" strokeLinecap="round" />
    ))}
    <circle cx="-2" cy="-17" r="5" /><circle cx="9" cy="-16" r="5" />
  </g>
);
export const Tea: React.FC<{c: string}> = ({c}) => (
  <g fill={Y}>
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

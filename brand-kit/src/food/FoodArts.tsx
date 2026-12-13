import React from 'react';
import {interpolateColors} from 'remotion';
import {TG_OUTLINE, AP_OUTLINE, TG_PLACES} from '../tgMap';

// Food & crop pictures, drawn in viewBox -300 -300 600 600. `s` is the step progress: 0 = nothing yet,
// 1 = step 1 done, 2.5 = halfway through step 3, and so on. `t` (seconds) drives small idle motion (steam, flames, sparkle).
export type ArtProps = {s: number; t: number; uid?: string};
const k = (s: number, i: number) => Math.max(0, Math.min(1, s - i));
const mix = (a: string, b: string, p: number) => interpolateColors(p, [0, 1], [a, b]);
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const FONT = '"Inter Display", Inter, sans-serif';

const Flame: React.FC<{x: number; y: number; size?: number; t: number}> = ({x, y, size = 1, t}) => {
  const f = 1 + 0.08 * Math.sin(t * 19) + 0.05 * Math.sin(t * 31);
  return (
    <g transform={`translate(${x} ${y}) scale(${size} ${size * f})`}>
      <path d="M0 0 C-26 -10 -24 -44 0 -78 C24 -44 26 -10 0 0 Z" fill="#FF8A1F" />
      <path d="M0 -4 C-13 -10 -12 -32 0 -52 C12 -32 13 -10 0 -4 Z" fill="#FFD23F" />
    </g>
  );
};
const Sparkle: React.FC<{x: number; y: number; t: number; ph?: number; r?: number}> = ({x, y, t, ph = 0, r = 14}) => {
  const a = Math.max(0, Math.sin(t * 4 + ph));
  return <path transform={`translate(${x} ${y}) scale(${a})`} d={`M0 ${-r} L${r * 0.25} ${-r * 0.25} L${r} 0 L${r * 0.25} ${r * 0.25} L0 ${r} L${-r * 0.25} ${r * 0.25} L${-r} 0 L${-r * 0.25} ${-r * 0.25} Z`} fill="#FFFFFF" />;
};
const Steam: React.FC<{x: number; y: number; t: number; o: number; n?: number; h?: number}> = ({x, y, t, o, n = 3, h = 90}) => (
  <g opacity={o}>
    {Array.from({length: n}).map((_, i) => {
      const ph = (t * 0.7 + i / n) % 1;
      const xx = x + (i - (n - 1) / 2) * 34;
      return <path key={i} d={`M${xx} ${y} C${xx - 18} ${y - h * 0.3} ${xx + 18} ${y - h * 0.6} ${xx} ${y - h}`} stroke="#FFFFFF" strokeWidth="8"
        strokeLinecap="round" fill="none" opacity={0.7 * Math.sin(ph * Math.PI)} transform={`translate(0 ${-ph * 30})`} />;
    })}
  </g>
);
// Round GI stamp with the year it was registered.
export const GIBadge: React.FC<{p: number; year: string; x: number; y: number; r?: number}> = ({p, year, x, y, r = 78}) => (
  <g transform={`translate(${x} ${y}) scale(${p}) rotate(${(1 - p) * -40})`} opacity={Math.min(1, p * 2)}>
    <circle r={r} fill="#FFD23F" stroke="#13240F" strokeWidth={8} />
    <circle r={r - 14} fill="none" stroke="#13240F" strokeWidth={3} strokeDasharray="6 6" />
    <text y={-2} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={r * 0.62} fill="#13240F">GI</text>
    <text y={r * 0.42} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={r * 0.3} fill="#13240F">{year}</text>
  </g>
);

// 1. Hyderabad Haleem: Ramzan night -> ingredients -> hours of slow cooking in a degh -> served with toppings -> GI 2010.
export const HaleemArt: React.FC<ArtProps> = ({s, t}) => {
  const k0 = k(s, 0), k1 = k(s, 1), k2 = k(s, 2), k3 = k(s, 3), k4 = k(s, 4);
  const into = k2; // ingredients drop into the pot
  const items: [number, number, React.ReactNode][] = [
    [-200, -40, <g key="m"><path d="M-30 -22 C-10 -50 40 -40 44 -6 C48 26 6 40 -18 24 L-46 44 C-58 56 -74 40 -62 30 Z" fill="#B5462E" /><circle cx="-64" cy="40" r="10" fill="#F4E6D0" /></g>],
    [-100, -120, <g key="w"><path d="M0 60 V-40" stroke="#C9952E" strokeWidth="6" />{[-30, -14, 2, 18].map((y) => <g key={y}><ellipse cx="-10" cy={y} rx="9" ry="15" transform={`rotate(-30 -10 ${y})`} fill="#E2B34A" /><ellipse cx="10" cy={y} rx="9" ry="15" transform={`rotate(30 10 ${y})`} fill="#E2B34A" /></g>)}</g>],
    [0, -150, <g key="l">{[[-24, 8], [0, 8], [24, 8], [-12, -10], [12, -10], [0, -26]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="13" fill="#F2A93B" stroke="#C97C1C" strokeWidth="3" />)}</g>],
    [100, -120, <g key="s"><path d="M-30 20 C-24 -20 10 -40 34 -36 C20 -16 0 10 -30 20 Z" fill="#D7262E" /><path d="M30 -36 l12 -10" stroke="#2E9E4F" strokeWidth="6" />
      <g transform="translate(-6 34)">{[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <path key={i} d="M0 0 L0 -20" stroke="#6B3A1E" strokeWidth="9" strokeLinecap="round" transform={`rotate(${i * 45})`} />)}</g></g>],
    [200, -40, <g key="g"><path d="M-34 -30 H34 L40 40 C40 50 -40 50 -40 40 Z" fill="#E9D7A0" stroke="#B48A3A" strokeWidth="4" /><rect x="-38" y="-44" width="76" height="18" rx="6" fill="#B48A3A" />
      <text y="18" textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize="22" fill="#8A6420">GHEE</text></g>],
  ];
  return (
    <g>
      {/* Ramzan night: crescent moon, star, lantern */}
      <g opacity={k0} transform={`translate(-190 -205) scale(${0.6 + 0.4 * k0})`}>
        <path d="M30 -54 A60 60 0 1 0 30 54 A46 46 0 1 1 30 -54 Z" fill="#FFD23F" />
        <path transform="translate(52 -30) scale(.9)" d="M0 -18 L5 -6 L18 -6 L8 2 L12 15 L0 7 L-12 15 L-8 2 L-18 -6 L-5 -6 Z" fill="#FFD23F" />
      </g>
      <g opacity={k0} transform={`translate(205 -210) rotate(${4 * Math.sin(t * 2)})`}>
        <path d="M0 -70 V-40" stroke="#E9C46A" strokeWidth="4" />
        <path d="M-26 -40 H26 L34 30 H-34 Z" fill="#2F6B2A" stroke="#E9C46A" strokeWidth="5" />
        <ellipse cx="0" cy="-4" rx="14" ry="22" fill="#FFD23F" opacity={0.6 + 0.3 * Math.sin(t * 6)} />
        <path d="M-34 30 H34 L22 46 H-22 Z" fill="#E9C46A" />
      </g>
      {/* the degh (pot) */}
      <g opacity={k1 * (1 - k3)} transform={`translate(0 120) scale(${0.85 + 0.15 * k1})`}>
        {k2 > 0 && [-90, -30, 30, 90].map((x, i) => <Flame key={x} x={x} y={150} size={0.9 * k2} t={t + i} />)}
        <path d="M-170 -40 C-190 60 -130 130 0 130 C130 130 190 60 170 -40 Z" fill="#B36A35" />
        <path d="M-150 10 C-90 40 90 40 150 10" stroke="#8A4C22" strokeWidth="8" fill="none" />
        <ellipse cx="0" cy="-40" rx="176" ry="40" fill="#8A4C22" />
        <ellipse cx="0" cy="-40" rx="150" ry="28" fill={mix('#3A2414', '#8A5A2B', into)} />
        <rect x="-200" y="-52" width="34" height="22" rx="8" fill="#8A4C22" /><rect x="166" y="-52" width="34" height="22" rx="8" fill="#8A4C22" />
        <Steam x={0} y={-60} t={t} o={k2} n={4} h={110} />
        {/* clock: hours of slow cooking */}
        <g opacity={k2} transform="translate(200 70)">
          <circle r="44" fill="#FFFFFF" stroke="#13240F" strokeWidth="6" />
          <path d="M0 0 V-28" stroke="#13240F" strokeWidth="6" strokeLinecap="round" transform={`rotate(${t * 240})`} />
          <path d="M0 0 H20" stroke="#13240F" strokeWidth="6" strokeLinecap="round" transform={`rotate(${t * 20})`} />
        </g>
      </g>
      {/* ingredients, then into the pot */}
      {items.map(([x, y, node], i) => {
        const a = Math.max(0, Math.min(1, k1 * 1.6 - i * 0.15));
        const px = lerp(x, 0, into), py = lerp(y, 60, into);
        return <g key={i} transform={`translate(${px} ${py}) scale(${a * (1 - into)})`}>{node}</g>;
      })}
      {/* served: bowl with fried onions, mint and lemon */}
      <g opacity={k3} transform={`translate(0 ${60 + (1 - k3) * 40})`}>
        <path d="M-210 -10 C-200 120 -100 170 0 170 C100 170 200 120 210 -10 Z" fill="#F3EEE4" />
        <path d="M-200 40 C-120 70 120 70 200 40" stroke="#2F6B2A" strokeWidth="10" fill="none" />
        <ellipse cx="0" cy="-10" rx="212" ry="44" fill="#E6DED0" />
        <ellipse cx="0" cy="-12" rx="194" ry="34" fill="#8A5A2B" />
        <path d="M-120 -16 C-80 -28 -40 -4 0 -16 C40 -28 80 -4 120 -16" stroke="#6E4520" strokeWidth="6" fill="none" />
        <ellipse cx="0" cy="-14" rx="60" ry="12" fill="#E9B949" opacity={0.85} />
        {[[-130, -18], [-90, -4], [-50, -26], [20, -6], [60, -24], [110, -10], [-10, -30]].map(([x, y], i) => (
          <path key={i} d={`M${x} ${y} q 12 -10 24 0`} stroke="#B5651D" strokeWidth="7" fill="none" strokeLinecap="round" />
        ))}
        {[[-60, -10, -30], [80, -14, 20], [140, -22, 50]].map(([x, y, r], i) => (
          <path key={i} transform={`translate(${x} ${y}) rotate(${r})`} d="M0 -16 C14 -10 14 10 0 16 C-14 10 -14 -10 0 -16 Z" fill="#2E9E4F" />
        ))}
        <g transform="translate(190 -40) rotate(20)">
          <path d="M-40 0 A40 40 0 0 0 40 0 Z" fill="#F7E04B" stroke="#D9B92A" strokeWidth="5" />
          {[-24, 0, 24].map((x) => <path key={x} d={`M0 0 L${x} 30`} stroke="#E8CB3A" strokeWidth="4" />)}
        </g>
        <Steam x={0} y={-50} t={t} o={k3 * (1 - k4 * 0.5)} n={3} h={80} />
      </g>
      <GIBadge p={k4} year="2010" x={-185} y={200} />
    </g>
  );
};

// 2. Banaganapalle mangoes: orchard -> one golden mango -> grown in Telangana & Andhra Pradesh -> juices & desserts -> GI 2017.
const MINI = {cx: 984, cy: 1098, k: 0.36}; // Telangana + Andhra Pradesh fit in ~440 px
const Mango: React.FC<{x: number; y: number; sc: number; uid: string}> = ({x, y, sc, uid}) => (
  <g transform={`translate(${x} ${y}) scale(${sc})`}>
    <defs>
      <radialGradient id={`mg-${uid}`} cx="40%" cy="35%" r="70%">
        <stop offset="0%" stopColor="#FFE680" /><stop offset="55%" stopColor="#F7B32B" /><stop offset="100%" stopColor="#E08A12" />
      </radialGradient>
    </defs>
    <path d="M10 -150 C120 -140 160 -20 120 70 C80 150 -40 170 -110 110 C-160 60 -140 -40 -90 -90 C-50 -130 -20 -150 10 -150 Z" fill={`url(#mg-${uid})`} />
    <path d="M90 -60 C120 -10 110 50 80 80" stroke="#E5532F" strokeWidth="26" fill="none" opacity=".25" strokeLinecap="round" />
    <ellipse cx="-50" cy="-70" rx="26" ry="40" fill="#FFFFFF" opacity=".35" transform="rotate(30 -50 -70)" />
    <path d="M10 -150 C14 -170 18 -184 26 -192" stroke="#6B4A1E" strokeWidth="10" strokeLinecap="round" />
    <path d="M24 -186 C70 -220 130 -210 150 -186 C110 -166 60 -166 24 -186 Z" fill="#2E9E4F" />
    <path d="M24 -186 C70 -196 110 -192 150 -186" stroke="#1E7B3C" strokeWidth="4" fill="none" />
  </g>
);
export const MangoArt: React.FC<ArtProps> = ({s, t, uid = 'm'}) => {
  const k0 = k(s, 0), k1 = k(s, 1), k2 = k(s, 2), k3 = k(s, 3);
  const tree = 1 - k0;
  const mx = lerp(0, -175, k1), my = lerp(10, -185, k1), ms = lerp(0.3 + 0.7 * k0, 0.42, k1);
  const g = `translate(${-MINI.cx * MINI.k + 40} ${-MINI.cy * MINI.k + 50}) scale(${MINI.k})`;
  const map = k1 * (1 - k2);
  const [bx, by] = TG_PLACES.banaganapalle;
  return (
    <g>
      {/* orchard tree */}
      <g opacity={tree} transform="translate(0 20)">
        <rect x="-26" y="40" width="52" height="200" rx="14" fill="#7A4A26" />
        <path d="M0 120 L-70 60 M0 100 L70 50" stroke="#7A4A26" strokeWidth="18" strokeLinecap="round" />
        {[[-120, -20, 110], [110, -30, 110], [0, -110, 130], [-60, 40, 90], [70, 40, 90]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill={i % 2 ? '#2E8B3E' : '#3AA34C'} />)}
        {[[-140, 40], [-40, -60], [60, -120], [130, 20], [20, 70], [-100, -110]].map(([x, y], i) => (
          <ellipse key={i} cx={x} cy={y + 4 * Math.sin(t * 2 + i)} rx="18" ry="26" fill="#F7B32B" stroke="#E08A12" strokeWidth="3" />
        ))}
      </g>
      {/* Telangana + Andhra Pradesh, mangoes on both */}
      <g opacity={map}>
        <g transform={g}>
          <path d={AP_OUTLINE} fill="#F7D774" stroke="#13240F" strokeWidth={6} />
          <path d={TG_OUTLINE} fill="#FFE9A8" stroke="#13240F" strokeWidth={6} />
          <circle cx={bx} cy={by} r={22} fill="#13240F" stroke="#FFFFFF" strokeWidth={8} />
        </g>
        <text x={-35} y={-30} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={30} fill="#13240F">TELANGANA</text>
        <text x={120} y={140} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={30} fill="#13240F">ANDHRA</text>
        <text x={120} y={172} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={30} fill="#13240F">PRADESH</text>
        {[[-90, -60], [-20, -20], [40, 60], [150, 20], [80, 210]].map(([x, y], i) => (
          <ellipse key={i} cx={x} cy={y} rx={14 * k1} ry={20 * k1} fill="#F7B32B" stroke="#C46A12" strokeWidth="3" />
        ))}
      </g>
      {/* juice + dessert */}
      <g opacity={k2} transform={`translate(0 ${(1 - k2) * 40})`}>
        <g transform="translate(150 -170)" opacity={k2}>
          <circle r="44" fill="#FFD23F" />
          {Array.from({length: 8}).map((_, i) => <path key={i} d="M0 -58 V-74" stroke="#FFD23F" strokeWidth="8" strokeLinecap="round" transform={`rotate(${i * 45 + t * 20})`} />)}
        </g>
        <g transform="translate(-100 60)">
          <path d="M-70 -110 H70 L52 130 H-52 Z" fill="#FFFFFF" opacity=".55" stroke="#FFFFFF" strokeWidth="6" />
          <path d="M-62 -60 H62 L50 124 H-50 Z" fill="#F7A21B" />
          <path d="M20 -170 L-6 -20" stroke="#E5532F" strokeWidth="12" strokeLinecap="round" />
          <circle cx="54" cy="-100" r="26" fill="#F7B32B" stroke="#E08A12" strokeWidth="4" />
        </g>
        <g transform="translate(120 110)">
          <path d="M-100 -10 C-96 70 -50 100 0 100 C50 100 96 70 100 -10 Z" fill="#F3EEE4" />
          <ellipse cy="-10" rx="100" ry="22" fill="#E6DED0" />
          <circle cx="-30" cy="-30" r="34" fill="#FFC94A" /><circle cx="26" cy="-34" r="34" fill="#F9B233" /><circle cx="0" cy="-62" r="30" fill="#FFD866" />
          {[[-40, -54], [20, -70], [36, -40]].map(([x, y], i) => <rect key={i} x={x} y={y} width="16" height="16" rx="3" fill="#F08A12" transform={`rotate(20 ${x} ${y})`} />)}
        </g>
      </g>
      <Mango x={mx} y={my} sc={ms} uid={uid} />
      {k0 >= 1 && k1 < 0.2 && [[-170, -120], [180, -60], [-140, 150]].map(([x, y], i) => <Sparkle key={i} x={x} y={y} t={t} ph={i * 2} />)}
      <GIBadge p={k3} year="2017" x={185} y={-190} />
    </g>
  );
};

// 3. Tandur redgram: a bowl of kandi pappu -> the redgram plant -> the growing areas -> deep black soil -> GI 2022.
export const RedgramArt: React.FC<ArtProps> = ({s, t}) => {
  const k0 = k(s, 0), k1 = k(s, 1), k2 = k(s, 2), k3 = k(s, 3), k4 = k(s, 4);
  const bx = lerp(0, 160, k1), by = lerp(20, 190, k1), bs = lerp(0.4 + 0.6 * k0, 0.42, k1);
  const grow = k1;
  const areas = ['Tandur', 'Basheerabad', 'Peddemul', 'Yalal'];
  return (
    <g>
      {/* deep black soil */}
      <g opacity={k3} transform={`translate(0 ${(1 - k3) * 60})`}>
        <path d="M-280 150 C-180 130 -80 160 0 145 C90 130 190 160 280 145 V290 H-280 Z" fill="#1E1A17" />
        {[[-200, 200], [-90, 230], [30, 190], [150, 240], [220, 190]].map(([x, y], i) => (
          <path key={i} d={`M${x} ${y} l14 10 l-8 14 l16 8`} stroke="#3A332D" strokeWidth="4" fill="none" />
        ))}
      </g>
      {/* redgram plant */}
      <g opacity={grow} transform={`translate(-40 150) scale(${0.3 + 0.7 * grow})`}>
        <path d="M0 0 C-6 -120 6 -220 0 -330" stroke="#5E7F2A" strokeWidth="14" fill="none" strokeLinecap="round" />
        {[[-1, -90], [1, -150], [-1, -210], [1, -260]].map(([d, y], i) => (
          <g key={i} transform={`translate(0 ${y}) scale(${d} 1)`}>
            <path d="M0 0 C40 -10 80 -30 110 -60" stroke="#5E7F2A" strokeWidth="8" fill="none" />
            {[[70, -60, -20], [118, -66, 10], [96, -96, -50]].map(([x, yy, r], j) => (
              <ellipse key={j} cx={x} cy={yy} rx="30" ry="14" transform={`rotate(${r} ${x} ${yy})`} fill="#4E9A3A" />
            ))}
          </g>
        ))}
        {[[-34, -120], [30, -180], [-30, -240], [20, -300]].map(([x, y], i) => (
          <g key={i} transform={`translate(${x} ${y}) rotate(${x > 0 ? 30 : -30})`}>
            <path d="M-12 0 C-12 -50 12 -50 12 0 C12 20 -12 20 -12 0 Z" fill="#7E5A2E" transform="scale(1.1 1.2)" />
            {[-26, -10, 6].map((yy) => <circle key={yy} cx="0" cy={yy} r="7" fill="#A8743C" />)}
          </g>
        ))}
        {[[60, -300], [-70, -200], [80, -120]].map(([x, y], i) => (
          <g key={i} transform={`translate(${x} ${y})`}>{[0, 72, 144, 216, 288].map((r) => <ellipse key={r} cx="0" cy="-10" rx="7" ry="11" fill="#F2C12E" transform={`rotate(${r})`} />)}<circle r="6" fill="#D9861C" /></g>
        ))}
      </g>
      {/* seeds */}
      <g opacity={grow} transform="translate(170 60)">
        {[[-30, 0], [0, -8], [30, 2], [-14, 22], [16, 22], [-44, 24], [44, 26], [0, 44]].map(([x, y], i) => (
          <ellipse key={i} cx={x} cy={y} rx={14 * grow} ry={12 * grow} fill="#B06A3B" stroke="#7A4524" strokeWidth="3" />
        ))}
      </g>
      {/* growing areas */}
      {areas.map((a, i) => {
        const p = Math.max(0, Math.min(1, k2 * 1.8 - i * 0.25));
        const x = [-150, 120, -150, 120][i], y = [-250, -250, -175, -175][i];
        const w = a.length * 19 + 40;
        return (
          <g key={a} transform={`translate(${x} ${y}) scale(${p})`} opacity={Math.min(1, p * 2)}>
            <rect x={-w / 2} y={-28} width={w} height={56} rx={28} fill="#FFFFFF" stroke="#13240F" strokeWidth={4} />
            <circle cx={-w / 2 + 26} cy={0} r={9} fill="#13240F" />
            <text x={10} y={11} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={30} fill="#13240F">{a}</text>
          </g>
        );
      })}
      {/* bowl of kandi pappu */}
      <g transform={`translate(${bx} ${by}) scale(${bs})`} opacity={Math.min(1, k0 * 2)}>
        <path d="M-200 -20 C-190 100 -100 150 0 150 C100 150 190 100 200 -20 Z" fill="#C9CED3" />
        <path d="M-160 60 C-80 90 80 90 160 60" stroke="#A7AEB5" strokeWidth="8" fill="none" />
        <ellipse cy="-20" rx="202" ry="44" fill="#DDE1E5" />
        <ellipse cy="-22" rx="184" ry="34" fill="#F2B533" />
        {[[-80, -24], [-20, -34], [50, -20], [110, -30], [10, -12]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="8" fill="#E39A1F" />)}
        <path d="M-60 -30 q10 -8 20 0 M40 -34 q10 -8 20 0" stroke="#2E9E4F" strokeWidth="6" fill="none" />
        <Steam x={0} y={-60} t={t} o={k0 * (1 - k1)} n={3} h={90} />
      </g>
      <GIBadge p={k4} year="2022" x={200} y={-60} />
    </g>
  );
};

// 4. Warangal Chapata ('Tomato') chilli: round, flat chilli -> not long like others -> bright red, mild heat -> pickles & colour -> GI 2025.
const Chapata: React.FC<{x: number; y: number; sc: number}> = ({x, y, sc}) => (
  <g transform={`translate(${x} ${y}) scale(${sc})`}>
    <path d="M-150 10 C-160 -70 -80 -110 0 -96 C80 -110 160 -70 150 10 C140 90 70 110 0 100 C-70 110 -140 90 -150 10 Z" fill="#D7262E" />
    <path d="M-80 -90 C-100 -20 -96 60 -70 100 M80 -90 C100 -20 96 60 70 100 M0 -96 V100" stroke="#A91B22" strokeWidth="8" fill="none" opacity=".6" />
    <ellipse cx="-70" cy="-40" rx="30" ry="18" fill="#FFFFFF" opacity=".3" transform="rotate(-20 -70 -40)" />
    <path d="M-50 -100 C-30 -130 30 -130 50 -100 C20 -110 -20 -110 -50 -100 Z" fill="#3B7A2E" />
    <path d="M0 -118 C4 -150 20 -170 40 -176" stroke="#3B7A2E" strokeWidth="14" fill="none" strokeLinecap="round" />
  </g>
);
export const ChilliArt: React.FC<ArtProps> = ({s, t}) => {
  const k0 = k(s, 0), k1 = k(s, 1), k2 = k(s, 2), k3 = k(s, 3), k4 = k(s, 4);
  const cx = lerp(0, 90, k1) + lerp(0, -90, k3), cy = lerp(0, -40, k1) + lerp(0, -40, k3);
  const cs = (0.5 + 0.5 * k0) * lerp(1, 0.8, k1) * lerp(1, 0.75, k3);
  const bars = k2 * (1 - k3);
  return (
    <g>
      {/* a tomato for comparison */}
      <g opacity={k0 * (1 - k1)} transform="translate(190 140) scale(.55)">
        <circle r="100" fill="#E5402F" /><path d="M-40 -90 L0 -60 L40 -90 L20 -100 L0 -80 L-20 -100 Z" fill="#3B7A2E" />
        <ellipse cx="-36" cy="-30" rx="20" ry="12" fill="#FFFFFF" opacity=".3" />
        <text x="-260" y="20" fontFamily={FONT} fontWeight={900} fontSize="80" fill="#FFFFFF">≈</text>
      </g>
      {/* a long chilli, crossed out */}
      <g opacity={k1 * (1 - k3)} transform={`translate(-170 ${-30 + (1 - k1) * 40}) rotate(-60)`}>
        <path d="M-150 0 C-60 -30 60 -26 150 10 C70 20 -60 30 -150 0 Z" fill="#E03A2F" />
        <path d="M-150 0 C-170 -6 -186 -20 -190 -40" stroke="#3B7A2E" strokeWidth="12" fill="none" strokeLinecap="round" />
      </g>
      <g opacity={k1 * (1 - k3)} transform="translate(-170 -30)">
        <path d="M-70 -70 L70 70 M70 -70 L-70 70" stroke="#FFFFFF" strokeWidth="22" strokeLinecap="round" />
        <path d="M-70 -70 L70 70 M70 -70 L-70 70" stroke="#13240F" strokeWidth="10" strokeLinecap="round" />
      </g>
      {/* colour vs heat meters */}
      <g opacity={bars} transform={`translate(0 ${190 + (1 - k2) * 30})`}>
        {[['COLOUR', 0.95, '#D7262E', -20], ['HEAT', 0.3, '#FF8A1F', 60]].map(([label, v, c, y]) => (
          <g key={label as string} transform={`translate(0 ${y})`}>
            <text x={-250} y={12} fontFamily={FONT} fontWeight={900} fontSize={30} fill="#FFFFFF" stroke="#13240F" strokeWidth={6} paintOrder="stroke">{label}</text>
            <rect x={-90} y={-18} width={340} height={36} rx={18} fill="#FFFFFF" opacity=".85" />
            <rect x={-90} y={-18} width={340 * (v as number) * k2} height={36} rx={18} fill={c as string} />
          </g>
        ))}
        <g transform="translate(250 60)">{[0, 1, 2].map((i) => <g key={i} opacity={i === 0 ? 1 : 0.25}><Flame x={-60 + i * 34} y={14} size={0.45} t={t + i} /></g>)}</g>
      </g>
      {/* pickle jar + chilli powder */}
      <g opacity={k3} transform={`translate(0 ${(1 - k3) * 40})`}>
        <g transform="translate(-150 120)">
          <rect x="-80" y="-110" width="160" height="200" rx="30" fill="#FFFFFF" opacity=".5" stroke="#FFFFFF" strokeWidth="6" />
          <rect x="-70" y="-60" width="140" height="144" rx="24" fill="#B3201E" />
          {[[-30, -30], [20, -10], [-10, 30], [30, 50], [-40, 60]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="10" fill="#E8752A" />)}
          <rect x="-90" y="-140" width="180" height="40" rx="12" fill="#2F6B2A" />
        </g>
        <g transform="translate(150 170)">
          <path d="M-110 -10 C-100 60 -50 90 0 90 C50 90 100 60 110 -10 Z" fill="#F3EEE4" />
          <ellipse cy="-10" rx="110" ry="24" fill="#E6DED0" />
          <path d="M-90 -14 C-60 -70 60 -70 90 -14 Z" fill="#E0311F" />
        </g>
      </g>
      <Chapata x={cx} y={cy} sc={cs} />
      {k0 >= 1 && k1 < 0.3 && [[-170, -140], [170, -150], [-160, 120]].map(([x, y], i) => <Sparkle key={i} x={x} y={y} t={t} ph={i * 2} />)}
      {/* badge + "18th GI" ribbon */}
      <GIBadge p={k4} year="2025" x={200} y={-180} />
      <g opacity={k4} transform={`translate(100 -60) scale(${k4})`}>
        <rect x="0" y="-30" width="200" height="60" rx="14" fill="#13240F" />
        <text x="100" y="12" textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize="32" fill="#FFD23F">18th GI</text>
      </g>
    </g>
  );
};

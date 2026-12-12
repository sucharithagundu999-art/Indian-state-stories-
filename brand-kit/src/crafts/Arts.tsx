import React from 'react';
import {interpolate, interpolateColors} from 'remotion';

// Craft pictures, drawn in viewBox -300 -300 600 600. `s` is the step progress: 0 = nothing yet,
// 1 = step 1 done, 2.5 = halfway through step 3, and so on. `t` (seconds) drives small idle motion (flames, sparkle).
export type ArtProps = {s: number; t: number; uid?: string}; // uid keeps SVG ids unique when a picture appears twice
const k = (s: number, i: number) => Math.max(0, Math.min(1, s - i)); // progress through step i (0..1)
const mix = (a: string, b: string, p: number) => interpolateColors(p, [0, 1], [a, b]);
const dash = (p: number) => ({pathLength: 1, strokeDasharray: '1 1', strokeDashoffset: 1 - p});

const Flame: React.FC<{x: number; y: number; size?: number; t: number; o?: number}> = ({x, y, size = 1, t, o = 1}) => {
  const f = 1 + 0.08 * Math.sin(t * 19) + 0.05 * Math.sin(t * 31);
  return (
    <g transform={`translate(${x} ${y}) scale(${size} ${size * f})`} opacity={o}>
      <path d="M0 0 C-26 -10 -24 -44 0 -78 C24 -44 26 -10 0 0 Z" fill="#FF8A1F" />
      <path d="M0 -4 C-13 -10 -12 -32 0 -52 C12 -32 13 -10 0 -4 Z" fill="#FFD23F" />
    </g>
  );
};
const Sparkle: React.FC<{x: number; y: number; t: number; ph?: number; r?: number}> = ({x, y, t, ph = 0, r = 14}) => {
  const a = Math.max(0, Math.sin(t * 4 + ph));
  return <path transform={`translate(${x} ${y}) scale(${a})`} d={`M0 ${-r} L${r * 0.25} ${-r * 0.25} L${r} 0 L${r * 0.25} ${r * 0.25} L0 ${r} L${-r * 0.25} ${r * 0.25} L${-r} 0 L${-r * 0.25} ${-r * 0.25} Z`} fill="#FFFFFF" />;
};

// 1. Nirmal toys: Poniki wood block -> cut & joined parrot -> tamarind-seed paste -> painted; then more designs.
export const NirmalArt: React.FC<ArtProps> = ({s, t}) => {
  const k0 = k(s, 0), k1 = k(s, 1), k2 = k(s, 2), k3 = k(s, 3), k4 = k(s, 4);
  const WOOD = '#D9A86C', PASTE = '#EFE3CB';
  const c = (paint: string) => mix(mix(WOOD, PASTE, k2), paint, k3);
  const gap = (1 - k1) * 26;
  return (
    <g>
      {/* wood block */}
      <g opacity={k0 * (1 - k1)} transform={`scale(${0.6 + 0.4 * k0})`}>
        <rect x="-120" y="-170" width="240" height="340" rx="18" fill={WOOD} />
        {[-120, -60, 0, 60, 120].map((y) => <path key={y} d={`M-110 ${y} C-40 ${y - 14} 40 ${y + 14} 110 ${y}`} stroke="#B9844A" strokeWidth="5" fill="none" />)}
      </g>
      {/* parrot on a perch */}
      <g opacity={k1} transform="translate(-10 -10)">
        <rect x="-190" y="170" width="380" height="24" rx="12" fill={c('#8E3B1F')} />
        <path transform={`translate(${-gap} ${gap})`} d="M-30 95 L-120 265 L-78 278 L18 120 Z" fill={c('#2E9E4F')} />
        <path transform={`translate(${-gap} ${gap})`} d="M-62 170 L-92 230 M-48 160 L-70 215" stroke={c('#F2B705')} strokeWidth="9" opacity={k3} />
        <ellipse cx="0" cy="25" rx="82" ry="122" transform="rotate(-14)" fill={c('#2E9E4F')} />
        <ellipse transform={`translate(${-gap} 0) rotate(-14 -18 35)`} cx="-18" cy="35" rx="52" ry="96" fill={c('#1E7B3C')} />
        <path transform={`translate(${-gap} 0)`} d="M-54 -20 C-60 30 -50 90 -20 120" stroke={c('#F2B705')} strokeWidth="9" fill="none" opacity={k3} />
        <circle transform={`translate(${gap} ${-gap})`} cx="42" cy="-112" r="64" fill={c('#38B259')} />
        <path transform={`translate(${gap * 1.6} ${-gap})`} d="M96 -126 Q146 -112 124 -66 Q108 -84 92 -90 Z" fill={c('#D7262E')} />
        <g transform={`translate(${gap} ${-gap})`} opacity={0.4 + 0.6 * k3}>
          <circle cx="58" cy="-128" r="13" fill="#FFFFFF" /><circle cx="61" cy="-128" r="7" fill="#1A1A1A" />
        </g>
        <path transform={`translate(${gap} ${-gap})`} d="M-10 -70 C20 -55 70 -60 96 -86" stroke={c('#D7262E')} strokeWidth="8" fill="none" opacity={k3} />
        {[-30, 30].map((x) => <path key={x} d={`M${x} 140 v28`} stroke={c('#E9A23B')} strokeWidth="10" strokeLinecap="round" />)}
      </g>
      {k3 >= 1 && [[-150, -160], [150, -40], [-120, 60]].map(([x, y], i) => <Sparkle key={i} x={x} y={y} t={t} ph={i * 2} />)}
      {/* more designs: mango and elephant */}
      <g opacity={k4} transform={`translate(-210 120) scale(${0.9 * k4})`}>
        <path d="M0 -50 C50 -50 62 14 26 48 C-12 74 -56 36 -50 0 C-46 -30 -26 -50 0 -50 Z" fill="#F7B32B" />
        <path d="M20 -38 C40 -30 46 0 30 26" stroke="#E5532F" strokeWidth="14" fill="none" opacity=".7" strokeLinecap="round" />
        <path d="M0 -50 C10 -76 40 -82 56 -70 C40 -56 20 -50 0 -50 Z" fill="#2E9E4F" />
      </g>
      <g opacity={k4} transform={`translate(215 140) scale(${0.85 * k4})`}>
        <ellipse cx="-10" cy="0" rx="70" ry="46" fill="#7C8DA6" />
        <circle cx="52" cy="-22" r="36" fill="#7C8DA6" />
        <path d="M80 -14 C100 10 96 44 78 56" stroke="#7C8DA6" strokeWidth="16" fill="none" strokeLinecap="round" />
        <ellipse cx="34" cy="-20" rx="20" ry="28" fill="#6A7A92" />
        {[-58, -30, 10, 36].map((x) => <rect key={x} x={x} y="30" width="18" height="40" rx="6" fill="#7C8DA6" />)}
        <path d="M-60 -30 Q-10 -60 30 -38" stroke="#F2B705" strokeWidth="8" fill="none" />
        <circle cx="62" cy="-30" r="5" fill="#1A1A1A" />
      </g>
    </g>
  );
};

// 2. Cheriyal scroll: khadi cloth unrolls -> red background -> story panels with figures -> storyteller.
const Figure: React.FC<{x: number; y: number; skin: string; robe: string; crown?: boolean; p: number}> = ({x, y, skin, robe, crown, p}) => (
  <g transform={`translate(${x} ${y}) scale(${p})`}>
    <path d="M-28 52 L0 -6 L28 52 Z" fill={robe} />
    <path d="M-24 10 L-44 34 M24 10 L44 30" stroke={skin} strokeWidth="8" strokeLinecap="round" />
    <circle cy="-22" r="18" fill={skin} />
    <circle cx="6" cy="-24" r="3" fill="#1A1A1A" />
    {crown && <path d="M-16 -36 L-12 -54 L-4 -42 L0 -58 L4 -42 L12 -54 L16 -36 Z" fill="#F2B705" />}
  </g>
);
export const CheriyalArt: React.FC<ArtProps> = ({s, t, uid = 'm'}) => {
  const k0 = k(s, 0), k1 = k(s, 1), k2 = k(s, 2), k3 = k(s, 3);
  const H = 500 * (0.08 + 0.92 * k0), top = -255;
  const panels = [0, 1, 2];
  const PH = 500 / 3;
  return (
    <g transform={k3 > 0 ? `translate(${40 * k3} 0)` : undefined}>
      <defs><clipPath id={`scroll-${uid}`}><rect x="-150" y={top} width="300" height={H} /></clipPath></defs>
      <g clipPath={`url(#scroll-${uid})`}>
        <rect x="-150" y={top} width="300" height="500" fill="#F3E6C8" />
        {panels.map((i) => {
          const pk = Math.max(0, Math.min(1, k1 * 3 - i));
          return <rect key={i} x="-138" y={top + 10 + i * PH} width="276" height={PH - 20} fill="#C62828" opacity={pk} />;
        })}
        {panels.map((i) => <path key={`b${i}`} d={`M-138 ${top + i * PH + 4} H138`} stroke="#F2B705" strokeWidth="5" strokeDasharray="10 8" opacity={k1} />)}
        {panels.map((i) => {
          const pk = Math.max(0, Math.min(1, k2 * 3 - i));
          const y = top + 10 + i * PH + PH / 2 - 4;
          const figs = [
            [{x: -60, skin: '#3F6FB5', robe: '#F2B705', crown: true}, {x: 50, skin: '#F2C38B', robe: '#2E7D32'}],
            [{x: -55, skin: '#F2C38B', robe: '#1565C0', crown: true}, {x: 55, skin: '#F2C38B', robe: '#F2B705'}],
            [{x: -60, skin: '#F2C38B', robe: '#2E7D32'}, {x: 52, skin: '#3F6FB5', robe: '#E91E63', crown: true}],
          ][i];
          return (
            <g key={`f${i}`} opacity={pk}>
              {figs.map((f, j) => <Figure key={j} x={f.x} y={y} skin={f.skin} robe={f.robe} crown={f.crown} p={0.7 + 0.3 * pk} />)}
              <path d={`M0 ${y + 40} V${y - 20} M-12 ${y - 6} Q0 ${y - 40} 12 ${y - 6}`} stroke="#2E7D32" strokeWidth="6" fill="none" />
            </g>
          );
        })}
      </g>
      {/* wooden rods */}
      {[top - 14, top + H - 10].map((y, i) => (
        <g key={i}>
          <rect x="-172" y={y} width="344" height="24" rx="12" fill="#7A4A26" />
          <circle cx="-172" cy={y + 12} r="15" fill="#5C3418" /><circle cx="172" cy={y + 12} r="15" fill="#5C3418" />
        </g>
      ))}
      {/* storyteller */}
      <g opacity={k3} transform={`translate(${-250 - 30 * (1 - k3)} 150)`}>
        <path d="M-50 140 C-50 40 50 40 50 140 Z" fill="#F2B705" />
        <circle cy="0" r="38" fill="#C98A55" />
        <path d="M-40 -14 C-40 -50 40 -50 40 -14 C20 -26 -20 -26 -40 -14 Z" fill="#D32F2F" />
        <path d="M30 60 L150 -150" stroke="#5C3418" strokeWidth="7" strokeLinecap="round" />
        {[0, 1, 2].map((i) => <path key={i} d={`M58 ${-26 - i * 4} q14 ${-10 - i * 6} 0 ${-20 - i * 12}`} stroke="#FFFFFF" strokeWidth="5" fill="none" opacity={0.4 + 0.6 * Math.max(0, Math.sin(t * 5 - i))} />)}
      </g>
    </g>
  );
};

// 3. Karimnagar silver filigree: thin wire -> twisted & curled spirals -> flower, leaves -> fine detail.
const spiral = (cx: number, cy: number, r: number, turns: number, rot = 0) => {
  const pts: string[] = [];
  const n = 60;
  for (let i = 0; i <= n; i++) {
    const a = rot + (i / n) * turns * Math.PI * 2, rr = r * (1 - i / n);
    pts.push(`${(cx + Math.cos(a) * rr).toFixed(1)} ${(cy + Math.sin(a) * rr).toFixed(1)}`);
  }
  return 'M' + pts.join(' L');
};
export const FiligreeArt: React.FC<ArtProps> = ({s, t}) => {
  const k0 = k(s, 0), k1 = k(s, 1), k2 = k(s, 2), k3 = k(s, 3);
  const SIL = '#E4EAEE', SH = '#8E9AA4';
  const wire = (d: string, p: number, w = 5) => (
    <g>
      <path d={d} stroke={SH} strokeWidth={w + 3} fill="none" strokeLinecap="round" {...dash(p)} transform="translate(2 3)" />
      <path d={d} stroke={SIL} strokeWidth={w} fill="none" strokeLinecap="round" {...dash(p)} />
    </g>
  );
  const petals = [0, 1, 2, 3, 4, 5];
  return (
    <g>
      <circle r="268" fill="#3A1414" opacity={0.85 * Math.min(1, k0 * 2)} />
      <circle r="268" fill="none" stroke="#D9A86C" strokeWidth="6" opacity={k0} />
      {/* spool + wire */}
      <g opacity={k0 * (1 - k1)}>
        <rect x="-190" y="-60" width="70" height="120" rx="10" fill="#9AA6B0" />
        {[-40, -20, 0, 20, 40].map((y) => <path key={y} d={`M-190 ${y} H-120`} stroke={SIL} strokeWidth="6" />)}
        {wire('M-120 0 C-40 -40 40 40 190 0', k0)}
      </g>
      {/* curls forming a flower */}
      <g opacity={k1}>
        {petals.map((i) => (
          <g key={i} transform={`rotate(${i * 60})`}>
            {wire(spiral(0, -95, 42, 2.4, i), k1)}
            {wire('M0 -40 C46 -70 46 -150 0 -186 C-46 -150 -46 -70 0 -40 Z', k2, 6)}
            {wire(spiral(0, -160, 16, 1.6, i + 2), k2, 4)}
          </g>
        ))}
        <circle r={26 * k1} fill={SIL} />
        <circle r={12 * k1} fill={SH} />
      </g>
      {/* leaves */}
      {[-1, 1].map((d) => (
        <g key={d} transform={`translate(${d * 190} 170) rotate(${d * 40})`} opacity={k2}>
          {wire('M0 50 C40 10 40 -40 0 -70 C-40 -40 -40 10 0 50 Z', k2, 5)}
          {wire('M0 46 V-60', k2, 3)}
        </g>
      ))}
      {/* fine detail: magnifier */}
      <g opacity={k3} transform={`translate(${130 + 20 * Math.sin(t * 1.2)} ${-150 + 10 * Math.cos(t * 1.2)})`}>
        <circle r="62" fill="#FFFFFF" opacity=".15" stroke="#F2B705" strokeWidth="10" />
        <path d="M44 44 L96 96" stroke="#F2B705" strokeWidth="16" strokeLinecap="round" />
      </g>
      {k2 >= 1 && [[-120, -170], [160, 60], [-60, 200], [200, -120]].map(([x, y], i) => <Sparkle key={i} x={x} y={y} t={t} ph={i * 1.7} r={16} />)}
    </g>
  );
};

// 4. Adilabad Dokra (lost-wax casting): wax horse -> clay mould -> wax melts out -> molten metal poured -> mould broken.
const HORSE = {
  body: 'M-120 0 C-120 -50 110 -60 120 -10 C125 30 -110 50 -120 0 Z',
  neck: 'M70 -30 C90 -80 100 -110 120 -140 L150 -120 C130 -90 120 -50 112 -6 Z',
  head: 'M110 -150 C130 -176 196 -150 196 -126 C190 -110 150 -110 128 -112 Z',
  legs: [-92, -58, 52, 86].map((x) => `M${x} 20 L${x - 6} 168 L${x + 12} 168 L${x + 16} 20 Z`).join(' '),
  tail: 'M-118 -8 C-170 -20 -176 60 -150 90',
};
const Horse: React.FC<{fill: string; line: string; textured?: boolean}> = ({fill, line, textured}) => (
  <g>
    <path d={HORSE.legs} fill={fill} />
    <path d={HORSE.body} fill={fill} />
    <path d={HORSE.neck} fill={fill} />
    <path d={HORSE.head} fill={fill} />
    <path d={HORSE.tail} stroke={fill} strokeWidth="14" fill="none" strokeLinecap="round" />
    {textured && (
      <g stroke={line} strokeWidth="4" fill="none">
        {[-80, -40, 0, 40, 80].map((x) => <circle key={x} cx={x} cy="-4" r="14" />)}
        <path d="M-110 24 C-40 34 40 30 112 14" />
        <path d="M86 -60 L132 -120" strokeDasharray="8 7" />
        <circle cx="160" cy="-134" r="6" fill={line} />
      </g>
    )}
  </g>
);
export const DokraArt: React.FC<ArtProps> = ({s, t, uid = 'm'}) => {
  const k0 = k(s, 0), k1 = k(s, 1), k2 = k(s, 2), k3 = k(s, 3), k4 = k(s, 4), k5 = k(s, 5);
  const WAX = '#F2D38A', CLAY = '#8D5A3B', HOT = '#FF7A1A', BRONZE = '#B5651D';
  const fillTop = interpolate(k3, [0, 1], [200, -200]);
  const shards = [[-1, -1], [1, -1], [-1, 1], [1, 1]];
  return (
    <g transform="translate(-20 10)">
      <defs><clipPath id={`rise-${uid}`}><rect x="-260" y={fillTop} width="520" height="500" /></clipPath></defs>
      {/* wax model (fades as it melts) */}
      <g opacity={k0 * (1 - k2)} transform={`scale(${0.8 + 0.2 * k0})`}><Horse fill={WAX} line="#C9A55A" textured /></g>
      {/* empty cavity, then metal rising into it */}
      {k2 > 0 && k4 < 1 && <g opacity={k2 * (1 - k4)}><Horse fill="#2A1A10" line="#2A1A10" /></g>}
      {k3 > 0 && <g clipPath={`url(#rise-${uid})`}><Horse fill={mix(HOT, BRONZE, k4)} line="#7A3E12" textured={k4 > 0.5} /></g>}
      {/* clay mould: see-through once the wax is out, then breaks apart */}
      {k1 > 0 && shards.map(([dx, dy], i) => (
        <g key={i} opacity={k1 * (1 - k4) * (k2 > 0 ? 0.55 + 0.45 * (1 - k2) : 1)}
          transform={`translate(${dx * 140 * k4} ${dy * 110 * k4}) rotate(${dx * dy * 25 * k4})`}>
          <clipPath id={`q${i}-${uid}`}><rect x={dx < 0 ? -300 : 0} y={dy < 0 ? -300 : 0} width="300" height="300" /></clipPath>
          <path clipPath={`url(#q${i}-${uid})`} d="M-230 -40 C-240 -170 -80 -230 20 -220 C160 -210 250 -120 240 10 C232 140 140 200 10 205 C-130 210 -225 120 -230 -40 Z" fill={CLAY} />
        </g>
      ))}
      {k1 > 0 && k4 < 1 && <path d="M-26 -250 L26 -250 L12 -212 L-12 -212 Z" fill="#6B3F25" opacity={k1 * (1 - k4)} />}
      {/* fire + wax dripping out */}
      {k2 > 0 && k3 < 1 && (
        <g opacity={Math.min(k2 * 3, 1 - k3)}>
          {[-90, -30, 30, 90].map((x, i) => <Flame key={x} x={x} y={260} size={0.9} t={t + i} />)}
          {[0, 1, 2].map((i) => {
            const y = 210 + ((t * 90 + i * 30) % 60);
            return <ellipse key={i} cx={-40 + i * 40} cy={y} rx="8" ry="12" fill={WAX} />;
          })}
        </g>
      )}
      {/* ladle pouring molten metal */}
      {k3 > 0 && k4 < 1 && (
        <g opacity={Math.min(k3 * 4, 1 - k4)}>
          <path d="M40 -300 C80 -310 140 -300 150 -270 C120 -250 70 -255 40 -270 Z" fill="#555" />
          <path d="M150 -280 L260 -330" stroke="#555" strokeWidth="12" strokeLinecap="round" />
          <path d="M44 -272 C20 -262 4 -250 0 -214" stroke={HOT} strokeWidth="12" fill="none" />
        </g>
      )}
      {k4 >= 1 && [[-170, -120], [190, -170], [120, 120]].map(([x, y], i) => <Sparkle key={i} x={x} y={y} t={t} ph={i * 2.2} />)}
      {/* more Dokra figures */}
      <g opacity={k5} transform={`translate(-215 200) scale(${0.32 * k5})`}><Horse fill={BRONZE} line="#7A3E12" textured /></g>
      <g opacity={k5} transform={`translate(210 210) scale(${0.3 * k5}) scale(-1 1)`}><Horse fill={BRONZE} line="#7A3E12" textured /></g>
    </g>
  );
};

// 5. Pembarthi brass: plain brass sheet -> hand-worked pattern -> temple lamp.
export const PembarthiArt: React.FC<ArtProps> = ({s, t, uid = 'm'}) => {
  const k0 = k(s, 0), k1 = k(s, 1), k2 = k(s, 2);
  const L = '#7A4B00', HI = '#FFE58A';
  const ring = (r: number, p: number, w = 6) => <circle r={r} fill="none" stroke={L} strokeWidth={w} {...dash(p)} />;
  return (
    <g>
      <g transform={`translate(${-70 * k2} ${-20 * k2}) scale(${(0.7 + 0.3 * k0) * (1 - 0.18 * k2)})`} opacity={k0}>
        <defs>
          <radialGradient id={`brass-${uid}`} cx="40%" cy="35%" r="70%">
            <stop offset="0%" stopColor="#FFE07A" /><stop offset="55%" stopColor="#E0A526" /><stop offset="100%" stopColor="#9C6A0E" />
          </radialGradient>
        </defs>
        <circle r="240" fill="#5A3A08" transform="translate(8 12)" opacity=".5" />
        <circle r="240" fill={`url(#brass-${uid})`} />
        <circle r="226" fill="none" stroke={HI} strokeWidth="4" opacity=".7" />
        {ring(205, k1)}
        {ring(150, Math.max(0, k1 * 1.3 - 0.15), 5)}
        {ring(60, Math.max(0, k1 * 1.4 - 0.3), 5)}
        {Array.from({length: 12}).map((_, i) => (
          <path key={i} transform={`rotate(${i * 30})`} d="M0 -64 C28 -90 28 -130 0 -148 C-28 -130 -28 -90 0 -64 Z"
            fill="none" stroke={L} strokeWidth="5" {...dash(Math.max(0, Math.min(1, k1 * 2 - 0.5 - i * 0.03)))} />
        ))}
        {Array.from({length: 24}).map((_, i) => {
          const a = (i / 24) * Math.PI * 2;
          return <circle key={i} cx={Math.sin(a) * 178} cy={-Math.cos(a) * 178} r={7 * Math.max(0, Math.min(1, k1 * 3 - 1.5 - i * 0.02))} fill={L} />;
        })}
        {Array.from({length: 8}).map((_, i) => (
          <path key={i} transform={`rotate(${i * 45})`} d="M0 0 L10 -40 L0 -54 L-10 -40 Z" fill={L} opacity={Math.max(0, k1 * 2 - 1)} />
        ))}
      </g>
      {/* lamp */}
      <g opacity={k2} transform={`translate(${200 + 40 * (1 - k2)} 60)`}>
        <ellipse cx="0" cy="210" rx="80" ry="18" fill="#9C6A0E" />
        <path d="M-60 210 C-40 170 40 170 60 210 Z" fill="#E0A526" />
        <rect x="-12" y="20" width="24" height="160" fill="#E0A526" />
        {[60, 110].map((y) => <ellipse key={y} cx="0" cy={y} rx="26" ry="10" fill="#C98E1E" />)}
        <path d="M-70 0 C-60 30 60 30 70 0 Z" fill="#E0A526" />
        <path d="M60 -2 L96 -14 L70 10 Z" fill="#E0A526" />
        <Flame x={92} y={-12} size={0.55} t={t} />
      </g>
      {k1 >= 1 && [[-200, -170], [150, -190], [-160, 190]].map(([x, y], i) => <Sparkle key={i} x={x} y={y} t={t} ph={i * 2} />)}
    </g>
  );
};

// 6. Hyderabad lac bangles: lac heated -> colours mixed -> bangles shaped -> stones & beads.
export const LacArt: React.FC<ArtProps> = ({s, t}) => {
  const k0 = k(s, 0), k1 = k(s, 1), k2 = k(s, 2), k3 = k(s, 3);
  const COLS = ['#D32F2F', '#2E7D32', '#E91E63', '#F2B705', '#D32F2F', '#2E7D32', '#E91E63', '#F2B705'];
  const pan = Math.min(k0 * 2, 1) * (1 - k2);
  return (
    <g>
      {/* pan, flame and lac */}
      <g opacity={pan}>
        {[-60, 0, 60].map((x, i) => <Flame key={x} x={x} y={190} size={0.9} t={t + i} />)}
        <path d="M-170 60 L170 60 L140 120 L-140 120 Z" fill="#2B2B2B" />
        <path d="M170 70 L270 40" stroke="#2B2B2B" strokeWidth="16" strokeLinecap="round" />
        {k1 < 0.05 ? (
          <ellipse cx="0" cy="54" rx={110 * Math.min(1, k0 * 1.5)} ry="34" fill="#7B2D12" />
        ) : (
          COLS.slice(0, 4).map((c, i) => (
            <ellipse key={c} cx={-90 + i * 60} cy={50 - 10 * Math.sin(t * 3 + i)} rx={34 + 8 * k1} ry="28" fill={mix('#7B2D12', c, k1)} />
          ))
        )}
        {[0, 1, 2].map((i) => <path key={i} d={`M${-60 + i * 60} 10 q14 -24 0 -48 q-14 -24 0 -48`} stroke="#FFFFFF" strokeWidth="5" fill="none" opacity={0.35 * (0.5 + 0.5 * Math.sin(t * 3 + i))} />)}
      </g>
      {/* bangle stand + stacked bangles */}
      <g opacity={k2}>
        <path d="M-60 250 L-34 -230 L34 -230 L60 250 Z" fill="#2B140C" />
        <ellipse cx="0" cy="250" rx="130" ry="26" fill="#2B140C" />
        <ellipse cx="0" cy="-232" rx="36" ry="10" fill="#F2B705" />
        {COLS.map((c, i) => {
          const p = Math.max(0, Math.min(1, k2 * 8 - i));
          const y = 190 - i * 50;
          return (
            <g key={i} opacity={p} transform={`translate(0 ${y - 60 * (1 - p)})`}>
              <ellipse rx="135" ry="34" fill="none" stroke={c} strokeWidth="24" />
              <ellipse rx="135" ry="34" fill="none" stroke="#FFFFFF" strokeOpacity=".35" strokeWidth="5" transform="translate(0 -8)" />
              {Array.from({length: 9}).map((_, j) => {
                const a = Math.PI * (0.12 + (j / 8) * 0.76);
                const sp = Math.max(0, Math.min(1, k3 * 3 - i * 0.2 - j * 0.03));
                return <circle key={j} cx={Math.cos(a) * 135} cy={Math.sin(a) * 34} r={6 * sp}
                  fill={j % 3 === 0 ? '#FFFFFF' : j % 3 === 1 ? '#F2B705' : '#4FC3F7'} />;
              })}
            </g>
          );
        })}
      </g>
      {k3 >= 1 && [[-190, -150], [180, -60], [-170, 100], [170, 170]].map(([x, y], i) => <Sparkle key={i} x={x} y={y} t={t} ph={i * 1.5} r={18} />)}
    </g>
  );
};

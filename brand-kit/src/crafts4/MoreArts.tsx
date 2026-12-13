import React from 'react';
import {interpolateColors, useCurrentFrame} from 'remotion';

// Episode 4 pictures, drawn in viewBox -300 -300 600 600. `s` is step progress (0 = nothing, 1 = step 1 done, ...);
// `t` (seconds) drives the idle motion: spinning spools, a moving shuttle, a fluttering scarf, a swinging brush.
export type ArtProps = {s: number; t: number; uid?: string};
const k = (s: number, i: number) => Math.max(0, Math.min(1, s - i));
const mix = (a: string, b: string, p: number) => interpolateColors(p, [0, 1], [a, b]);
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const dash = (p: number) => ({pathLength: 1, strokeDasharray: '1 1', strokeDashoffset: 1 - p});
const FONT = '"Inter Display", Inter, sans-serif';

const Sparkle: React.FC<{x: number; y: number; t: number; ph?: number; r?: number}> = ({x, y, t, ph = 0, r = 14}) => {
  const a = Math.max(0, Math.sin(t * 4 + ph));
  return <path transform={`translate(${x} ${y}) scale(${a})`} d={`M0 ${-r} L${r * 0.25} ${-r * 0.25} L${r} 0 L${r * 0.25} ${r * 0.25} L0 ${r} L${-r * 0.25} ${r * 0.25} L${-r} 0 L${-r * 0.25} ${-r * 0.25} Z`} fill="#FFFFFF" />;
};
export const GIBadge: React.FC<{p: number; year: string; x: number; y: number; r?: number}> = ({p, year, x, y, r = 78}) => (
  <g transform={`translate(${x} ${y}) scale(${p}) rotate(${(1 - p) * -40})`} opacity={Math.min(1, p * 2)}>
    <circle r={r} fill="#FFD23F" stroke="#2A0610" strokeWidth={8} />
    <circle r={r - 14} fill="none" stroke="#2A0610" strokeWidth={3} strokeDasharray="6 6" />
    <text y={-2} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={r * 0.62} fill="#2A0610">GI</text>
    <text y={r * 0.42} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={r * 0.3} fill="#2A0610">{year}</text>
  </g>
);

// ---------- 1. Warangal durries: dyed cotton -> hand-woven on a loom -> red & blue geometric pattern -> the finished rug unrolls -> GI 2018
const RED = '#C8283A', BLUE = '#1F4E9A', CREAMY = '#F3E3C3', GOLD = '#E8A93A';
// Durrie pattern in a w x h box centred on 0,0. `pat` 0..1 reveals the geometric design from left to right.
const DurrieCloth: React.FC<{w: number; h: number; pat: number; uid: string}> = ({w, h, pat, uid}) => {
  const rows = 9;
  const dmd = [-2, -1, 0, 1, 2].map((i) => i * (w / 5.2));
  return (
    <g>
      <defs><clipPath id={`pat-${uid}`}><rect x={-w / 2} y={-h / 2} width={w * pat} height={h} /></clipPath></defs>
      {Array.from({length: rows}).map((_, i) => (
        <rect key={i} x={-w / 2} y={-h / 2 + (i * h) / rows} width={w} height={h / rows + 0.5} fill={i % 2 ? '#E9D4AE' : CREAMY} />
      ))}
      <g clipPath={`url(#pat-${uid})`}>
        <rect x={-w / 2} y={-h / 2} width={w} height={h} fill={BLUE} />
        <rect x={-w / 2 + 14} y={-h / 2 + 14} width={w - 28} height={h - 28} fill={RED} />
        {[-1, 1].map((d) => <rect key={d} x={-w / 2 + 14} y={d < 0 ? -h / 2 + 30 : h / 2 - 42} width={w - 28} height={12} fill={CREAMY} />)}
        {dmd.map((x, i) => (
          <g key={i} transform={`translate(${x} 0)`}>
            <path d={`M0 ${-h * 0.3} L${w * 0.08} 0 L0 ${h * 0.3} L${-w * 0.08} 0 Z`} fill={i % 2 ? BLUE : CREAMY} />
            <path d={`M0 ${-h * 0.17} L${w * 0.045} 0 L0 ${h * 0.17} L${-w * 0.045} 0 Z`} fill={i % 2 ? GOLD : BLUE} />
            <circle r={w * 0.012} fill={RED} />
          </g>
        ))}
      </g>
    </g>
  );
};
export const DurrieArt: React.FC<ArtProps> = ({s, t, uid = 'd'}) => {
  const k0 = k(s, 0), k1 = k(s, 1), k2 = k(s, 2), k3 = k(s, 3), k4 = k(s, 4);
  const loom = k1 * (1 - k3);
  const wovenH = 220 * k1;
  // cloth: on the loom (380 x 220, bottom-anchored) -> displayed rug (520 x 300) unrolling
  const cw = lerp(380, 520, k3), ch = lerp(220, 300, k3), cy = lerp(90, 0, k3);
  const unroll = k3 > 0 ? k3 : 1;
  const shuttleX = 170 * Math.sin(t * 3.2);
  return (
    <g>
      {/* dyed cotton spools */}
      <g opacity={k0 * (1 - k3)} transform={`translate(${lerp(0, -205, k1)} ${lerp(40, 250, k1)}) scale(${lerp(0.6 + 0.4 * k0, 0.42, k1)})`}>
        {[[RED, -150], [BLUE, 0], [CREAMY, 150]].map(([c, x], i) => (
          <g key={i} transform={`translate(${x} 0)`}>
            <rect x="-48" y="-90" width="96" height="16" rx="6" fill="#8A5A2B" /><rect x="-48" y="74" width="96" height="16" rx="6" fill="#8A5A2B" />
            <rect x="-40" y="-74" width="80" height="148" fill={c as string} />
            {[-50, -20, 10, 40].map((yy) => (
              <path key={yy} d={`M-40 ${yy + ((t * 60 + i * 13) % 30)} H40`} stroke="#00000033" strokeWidth="5" />
            ))}
          </g>
        ))}
        {/* cotton bolls */}
        {[-230, 230].map((x) => (
          <g key={x} transform={`translate(${x} 40)`}>
            {[[-14, -10], [14, -10], [0, 10]].map(([a, b], j) => <circle key={j} cx={a} cy={b} r="22" fill="#FFFFFF" />)}
            <path d="M-20 26 L0 44 L20 26" fill="#6B4A2A" />
          </g>
        ))}
      </g>
      {/* loom */}
      <g opacity={loom}>
        <rect x="-230" y="-250" width="24" height="460" rx="8" fill="#8A5A2B" /><rect x="206" y="-250" width="24" height="460" rx="8" fill="#8A5A2B" />
        <rect x="-240" y="-250" width="480" height="26" rx="10" fill="#6E4420" /><rect x="-240" y="190" width="480" height="26" rx="10" fill="#6E4420" />
        {Array.from({length: 24}).map((_, i) => {
          const x = -184 + i * 16;
          return <path key={i} d={`M${x} -224 V190`} stroke="#F7EBD2" strokeWidth="3" {...dash(Math.min(1, k1 * 2))} />;
        })}
        {/* reed / beater swinging */}
        <rect x="-200" y={190 - wovenH - 18 + 6 * Math.sin(t * 6.4)} width="400" height="12" rx="6" fill="#B0773C" />
      </g>
      {/* the cloth itself */}
      {k1 > 0 && (
        <g transform={`translate(0 ${cy})`}>
          <defs><clipPath id={`grow-${uid}`}><rect x={-cw / 2 - 20} y={k3 > 0 ? -ch / 2 - 20 : ch / 2 - wovenH} width={(cw + 40) * unroll} height={k3 > 0 ? ch + 40 : wovenH} /></clipPath></defs>
          <g clipPath={`url(#grow-${uid})`}>
            <DurrieCloth w={cw} h={ch} pat={k2} uid={uid} />
            {/* fringes once off the loom */}
            {k3 > 0 && [-1, 1].map((d) => (
              <g key={d}>{Array.from({length: 26}).map((_, i) => <path key={i} d={`M${-cw / 2 + 10 + i * (cw - 20) / 25} ${d * ch / 2} v${d * 18 * k3}`} stroke={CREAMY} strokeWidth="4" />)}</g>
            ))}
          </g>
          {/* rolled part of the rug */}
          {k3 > 0 && k3 < 1 && (
            <g transform={`translate(${-cw / 2 + (cw + 40) * unroll - 20} 0)`}>
              <rect x="-22" y={-ch / 2 - 10} width="44" height={ch + 20} rx="22" fill={RED} stroke={BLUE} strokeWidth="6" />
              <ellipse cy={-ch / 2 - 10} rx="22" ry="8" fill={BLUE} />
            </g>
          )}
        </g>
      )}
      {/* shuttle */}
      {loom > 0 && k1 < 1 && <g transform={`translate(${shuttleX} ${190 - wovenH + 90 - 10})`} opacity={loom}>
        <path d="M-44 0 C-30 -14 30 -14 44 0 C30 14 -30 14 -44 0 Z" fill="#D9A86C" stroke="#6E4420" strokeWidth="4" />
        <path d="M-200 0 H-44" stroke={RED} strokeWidth="3" opacity={0.7} />
      </g>}
      {k3 >= 1 && [[-230, -190], [240, -170], [-200, 200], [230, 190]].map(([x, y], i) => <Sparkle key={i} x={x} y={y} t={t} ph={i * 1.5} />)}
      <GIBadge p={k4} year="2018" x={190} y={-205} />
    </g>
  );
};

// ---------- 2. Nirmal furniture: teak planks -> cut & shaped into a cabinet -> dark varnish -> golden florals by hand -> GI 2008
const TEAK = '#B8743A', LACQ = '#2A1208', GOLDP = '#F2C14E';
const Flower: React.FC<{x: number; y: number; r: number; p: number; rot?: number}> = ({x, y, r, p, rot = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${p})`} opacity={Math.min(1, p * 2)}>
    {[0, 60, 120, 180, 240, 300].map((a) => <ellipse key={a} cy={-r * 0.55} rx={r * 0.26} ry={r * 0.5} fill={GOLDP} transform={`rotate(${a})`} />)}
    <circle r={r * 0.28} fill="#C0392B" /><circle r={r * 0.12} fill={GOLDP} />
  </g>
);
export const FurnitureArt: React.FC<ArtProps> = ({s, t}) => {
  const k0 = k(s, 0), k1 = k(s, 1), k2 = k(s, 2), k3 = k(s, 3), k4 = k(s, 4);
  const body = mix(TEAK, LACQ, k2);
  const planks = [-120, -60, 0, 60, 120];
  const brushY = lerp(-220, 180, k2);
  const vine = 'M-40 120 C-60 60 -20 20 -36 -40 C-50 -100 -10 -120 -24 -150';
  const door = (d: number) => (
    <g transform={`translate(${d * 76} 0)`}>
      <rect x="-70" y="-170" width="140" height="300" rx="10" fill={body} stroke={mix('#8A4C22', '#C99A3A', k3)} strokeWidth="6" />
      <rect x="-54" y="-154" width="108" height="268" rx="8" fill="none" stroke={mix('#8A4C22', GOLDP, k3)} strokeWidth="3" opacity={0.6 + 0.4 * k3} />
      <path d={vine} transform={`scale(${d} 1)`} stroke={GOLDP} strokeWidth="5" fill="none" {...dash(k3)} />
      <Flower x={0} y={-60} r={44} p={Math.max(0, Math.min(1, k3 * 2 - 0.3))} rot={t * 10 * d} />
      <Flower x={-20} y={50} r={26} p={Math.max(0, Math.min(1, k3 * 2 - 0.7))} />
      <Flower x={24} y={-130} r={20} p={Math.max(0, Math.min(1, k3 * 2 - 0.9))} />
      {[[-30, 0], [30, 90], [22, 20]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx="10" ry="18" fill="#3E8E4A" opacity={k3} transform={`rotate(${30 * d} ${x} ${y})`} />)}
      <circle cx={-d * 52} cy="0" r="7" fill={GOLDP} />
    </g>
  );
  return (
    <g>
      {/* teak planks */}
      <g opacity={k0 * (1 - k1)} transform={`scale(${0.6 + 0.4 * k0})`}>
        {planks.map((y, i) => (
          <g key={y} transform={`translate(${(i % 2 ? 1 : -1) * 20 * (1 - k0)} ${y})`}>
            <rect x="-230" y="-24" width="460" height="48" rx="8" fill={TEAK} stroke="#8A4C22" strokeWidth="4" />
            {[-160, -40, 80, 180].map((x) => <path key={x} d={`M${x} -18 C${x + 20} -6 ${x - 20} 6 ${x} 18`} stroke="#8A4C22" strokeWidth="3" fill="none" />)}
          </g>
        ))}
        <g transform="translate(200 -200)">
          <path d="M0 0 C-50 -40 -40 -100 0 -120 C40 -100 50 -40 0 0 Z" fill="#3E8E4A" /><path d="M0 0 V-110" stroke="#2C6B36" strokeWidth="4" />
        </g>
      </g>
      {/* saw cutting */}
      {k1 > 0 && k1 < 1 && (
        <g transform={`translate(${lerp(-200, 200, k1)} ${-230 + 14 * Math.sin(t * 20)})`}>
          <path d="M-60 0 H60 L60 26 L-60 26 Z" fill="#C9CED3" />
          {Array.from({length: 12}).map((_, i) => <path key={i} d={`M${-60 + i * 10} 26 l5 10 l5 -10`} fill="#C9CED3" />)}
          <rect x="60" y="-10" width="50" height="40" rx="10" fill="#8A4C22" />
        </g>
      )}
      {/* the cabinet */}
      <g opacity={k1} transform={`translate(0 10) scale(${0.85 + 0.15 * k1})`}>
        <path d="M-190 -210 H190 L170 -180 H-170 Z" fill={body} stroke={mix('#8A4C22', GOLDP, k3)} strokeWidth="5" />
        <rect x="-170" y="-180" width="340" height="320" fill={body} />
        {door(-1)}{door(1)}
        <rect x="-180" y="140" width="360" height="30" rx="6" fill={body} stroke={mix('#8A4C22', GOLDP, k3)} strokeWidth="4" />
        {[-150, 150].map((x) => <path key={x} d={`M${x - 14} 170 L${x + 14} 170 L${x + 8} 230 L${x - 8} 230 Z`} fill={body} />)}
        {/* gold trim dots on the cornice */}
        {Array.from({length: 9}).map((_, i) => <circle key={i} cx={-160 + i * 40} cy={-196} r={6 * k3} fill={GOLDP} />)}
        {/* varnish sheen */}
        {k2 > 0 && <rect x="-170" y="-180" width="340" height={(brushY + 180) * (k2 < 1 ? 1 : 0)} fill="#FFFFFF" opacity={0.12} />}
        {k2 >= 1 && <path d={`M${-150 + ((t * 120) % 420)} -180 l60 0 l-120 320 l-60 0 Z`} fill="#FFFFFF" opacity={0.08} />}
      </g>
      {/* varnish brush, then the paint brush */}
      {k2 > 0 && k2 < 1 && (
        <g transform={`translate(${120 + 30 * Math.sin(t * 9)} ${brushY})`}>
          <rect x="-50" y="-14" width="100" height="28" rx="6" fill="#6E4420" />
          <rect x="-46" y="14" width="92" height="22" fill={LACQ} />
          <rect x="-10" y="-90" width="20" height="80" rx="8" fill="#D9A86C" />
        </g>
      )}
      {k3 > 0 && k3 < 1 && (
        <g transform={`translate(${-60 + 120 * Math.sin(t * 2.4)} ${-120 + 160 * k3}) rotate(-30)`}>
          <rect x="-6" y="-130" width="12" height="110" rx="5" fill="#C0392B" />
          <path d="M-8 -20 L8 -20 L4 10 L0 22 L-4 10 Z" fill={GOLDP} />
        </g>
      )}
      {k3 >= 1 && [[-230, -150], [230, -120], [-220, 160]].map(([x, y], i) => <Sparkle key={i} x={x} y={y} t={t} ph={i * 2} />)}
      <GIBadge p={k4} year="2008" x={205} y={190} />
    </g>
  );
};

// ---------- 3. Telia Rumal: oil-treated yarn -> tie-dyed hanks -> warp & weft matched on the loom -> the finished double-ikat rumal -> GI 2021
const TR = '#B5121B', TB = '#161616', TW = '#F4EEDF';
// Ikat grid: diamonds with feathered (stepped) edges. p reveals rows from the bottom; `blur` jitters the edges like ikat.
const IkatGrid: React.FC<{w: number; n: number; p: number; t: number}> = ({w, n, p, t}) => {
  const c = w / n;
  const rows = Math.ceil(n * p);
  return (
    <g>
      <rect x={-w / 2} y={-w / 2} width={w} height={w} fill={TR} />
      {Array.from({length: n}).map((_, i) => Array.from({length: n}).map((__, j) => {
        if (n - 1 - j >= rows) return null;
        const x = -w / 2 + i * c + c / 2, y = -w / 2 + j * c + c / 2;
        const sh = Math.sin(i * 1.7 + j * 2.3) * 2;
        return (
          <g key={`${i}-${j}`} transform={`translate(${x + sh} ${y})`}>
            <path d={`M0 ${-c * 0.46} L${c * 0.46} 0 L0 ${c * 0.46} L${-c * 0.46} 0 Z`} fill={(i + j) % 2 ? TB : TW} />
            <path d={`M0 ${-c * 0.2} L${c * 0.2} 0 L0 ${c * 0.2} L${-c * 0.2} 0 Z`} fill={(i + j) % 2 ? TW : TB} />
            {[-1, 1].map((d) => <rect key={d} x={d * c * 0.46 - 3} y={-3} width={6} height={6} fill={TW} opacity={0.8} />)}
          </g>
        );
      }))}
    </g>
  );
};
export const TeliaArt: React.FC<ArtProps> = ({s: sAll, t, uid = 'r'}) => {
  // step 1 is a preview: the finished rumal turning over (same design on both sides); then the process from the oil onwards
  const pre = k(sAll, 0) * (1 - k(sAll, 1));
  const s = Math.max(0, sAll - 1);
  const k0 = k(s, 0), k1 = k(s, 1), k2 = k(s, 2), k3 = k(s, 3), k4 = k(s, 4);
  const pf = Math.cos(t * 1.8);
  const preX = Math.sign(pf || 1) * Math.max(0.08, Math.abs(pf));
  const yarn = mix(TW, '#EAD49A', k0); // oil gives the yarn its sheen and colour
  const flutter = Math.sin(t * 2.2) * 4 * k3;
  const fc = k4 > 0 ? 1 : lerp(1, Math.cos(t * 1.3), Math.max(0, Math.min(1, (k3 - 0.7) / 0.3))); // turning over
  const flipX = Math.sign(fc || 1) * Math.max(0.08, Math.abs(fc));
  return (
    <g>
      {/* preview: the finished cloth turning over */}
      {pre > 0 && (
        <g opacity={pre} transform={`scale(${(0.7 + 0.3 * pre) * preX} ${0.7 + 0.3 * pre})`}>
          <rect x="-200" y="-200" width="400" height="400" fill={TB} /><rect x="-188" y="-188" width="376" height="376" fill={TR} />
          <g transform="scale(.75)"><IkatGrid w={440} n={6} p={1} t={t} /></g>
          <text y="-215" textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill="#FFFFFF" opacity={0.9} transform={`scale(${1 / preX} 1)`}>{pf >= 0 ? 'FRONT' : 'BACK'}</text>
        </g>
      )}
      {/* oil pot dripping on a hank of yarn */}
      <g opacity={k0 * (1 - k1)} transform={`scale(${0.6 + 0.4 * k0})`}>
        <g transform="translate(-120 -150) rotate(25)">
          <path d="M-70 -30 C-90 40 -50 90 0 90 C50 90 90 40 70 -30 Z" fill="#A0522D" />
          <ellipse cy="-30" rx="74" ry="20" fill="#7A3E1E" /><ellipse cy="-30" rx="56" ry="12" fill="#E8B23A" />
        </g>
        {[0, 1, 2].map((i) => {
          const y = -80 + ((t * 140 + i * 50) % 150);
          return <ellipse key={i} cx={-30 + i * 6} cy={y} rx="9" ry="13" fill="#E8B23A" />;
        })}
        <g transform="translate(40 120)">
          {Array.from({length: 9}).map((_, i) => (
            <ellipse key={i} rx={170 - i * 4} ry={60 - i * 3} fill="none" stroke={yarn} strokeWidth="9" />
          ))}
          <ellipse rx="160" ry="54" fill="none" stroke="#FFFFFF" strokeWidth="4" opacity={0.5 * k0} strokeDasharray="40 260" strokeDashoffset={-t * 200} />
        </g>
      </g>
      {/* tie-dyed hanks stretched out: tied (resist) bands stay white, the rest takes red and black */}
      <g opacity={k1 * (1 - k2)}>
        {[-150, -50, 50, 150].map((y, r) => (
          <g key={y} transform={`translate(${(1 - k1) * (r % 2 ? 300 : -300)} ${y})`}>
            <rect x="-250" y="-26" width="500" height="52" rx="10" fill={yarn} />
            {Array.from({length: 10}).map((_, i) => {
              const x = -250 + i * 50;
              const col = (i + r) % 3 === 0 ? TW : (i + r) % 3 === 1 ? TR : TB;
              return <rect key={i} x={x} y={-26} width={50} height={52} fill={col} opacity={col === TW ? 1 : k1} />;
            })}
            {Array.from({length: 10}).map((_, i) => ((i + r) % 3 === 0 ? (
              <g key={i}>{[-14, 0, 14].map((d) => <rect key={d} x={-250 + i * 50 + 22 + d * 0.6} y={-30} width={5} height={60} fill="#5A3A1A" opacity={1 - k1 * 0.4} />)}</g>
            ) : null))}
          </g>
        ))}
      </g>
      {/* loom: warp threads with dyed segments, weft rows building the pattern */}
      <g opacity={k2 * (1 - k3)}>
        <rect x="-250" y="-260" width="500" height="22" rx="8" fill="#6E4420" /><rect x="-250" y="238" width="500" height="22" rx="8" fill="#6E4420" />
        {Array.from({length: 30}).map((_, i) => {
          const x = -232 + i * 16;
          return <path key={i} d={`M${x} -238 V238`} stroke={i % 3 === 0 ? TR : i % 3 === 1 ? TB : TW} strokeWidth="5" opacity={0.85} />;
        })}
        <g transform="translate(0 0)"><IkatGrid w={440} n={8} p={k2} t={t} /></g>
        <g transform={`translate(${190 * Math.sin(t * 3)} ${220 - 440 * k2})`}>
          <path d="M-40 0 C-28 -12 28 -12 40 0 C28 12 -28 12 -40 0 Z" fill="#D9A86C" stroke="#6E4420" strokeWidth="4" />
        </g>
      </g>
      {/* the finished Telia Rumal, gently fluttering; once done it turns over to show the same design on the back (double ikat) */}
      <g opacity={k3} transform={`translate(0 ${(1 - k3) * 40}) rotate(${-4 + flutter * 0.4}) skewX(${flutter}) scale(${(0.85 + 0.15 * k3) * flipX} ${0.85 + 0.15 * k3})`}>
        <rect x="-240" y="-240" width="480" height="480" fill={TB} />
        <rect x="-226" y="-226" width="452" height="452" fill={TW} />
        <rect x="-214" y="-214" width="428" height="428" fill={TR} />
        {[-1, 1].map((d) => Array.from({length: 14}).map((_, i) => (
          <path key={`${d}-${i}`} d={`M${-200 + i * 31} ${d * 200} l12 ${-d * 10} l12 ${d * 10}`} fill={TW} />
        )))}
        <g transform="scale(0.8)"><IkatGrid w={440} n={6} p={1} t={t} /></g>
        {Array.from({length: 24}).map((_, i) => <path key={i} d={`M${-232 + i * 20} 240 v${16 + 4 * Math.sin(t * 5 + i)}`} stroke={TW} strokeWidth="4" />)}
      </g>
      {k3 >= 1 && [[-250, -250], [250, -200], [-240, 220]].map(([x, y], i) => <Sparkle key={i} x={x} y={y} t={t} ph={i * 2.1} />)}
      <GIBadge p={k4} year="2021" x={205} y={205} />
    </g>
  );
};

// ---------- small side pictures (viewBox -100 -100 200 200) ----------
export const ThoranamIcon: React.FC = () => ( // Kakatiya Kala Thoranam, Warangal
  <g fill="#F3E3C3" stroke="#2A0610" strokeWidth="4">
    {[-60, 60].map((x) => <g key={x}><rect x={x - 12} y="-50" width="24" height="120" /><rect x={x - 20} y="66" width="40" height="14" /></g>)}
    <rect x="-80" y="-62" width="160" height="16" />
    <path d="M-60 -62 C-60 -110 60 -110 60 -62" fill="none" strokeWidth="10" />
    <path d="M-40 -80 q-14 -20 -2 -30 q10 8 2 30 Z M40 -80 q14 -20 2 -30 q-10 8 -2 30 Z" />
    <circle cy="-100" r="8" />
  </g>
);
export const PrayerRugIcon: React.FC = () => (
  <g>
    <rect x="-56" y="-80" width="112" height="160" fill="#1F4E9A" />
    <rect x="-46" y="-70" width="92" height="140" fill="#C8283A" />
    <path d="M-30 60 V-20 C-30 -50 0 -62 0 -62 C0 -62 30 -50 30 -20 V60 Z" fill="#F3E3C3" />
    <path d="M0 -40 L10 -20 L0 0 L-10 -20 Z" fill="#1F4E9A" />
    {Array.from({length: 8}).map((_, i) => <path key={i} d={`M${-50 + i * 14} 80 v12 M${-50 + i * 14} -80 v-12`} stroke="#F3E3C3" strokeWidth="3" />)}
  </g>
);
export const WeaverIcon: React.FC = () => (
  <g>
    <rect x="-90" y="20" width="180" height="12" fill="#6E4420" />
    {Array.from({length: 7}).map((_, i) => <path key={i} d={`M${10 + i * 12} -70 V20`} stroke="#F3E3C3" strokeWidth="3" />)}
    <rect x="0" y="-78" width="90" height="10" fill="#6E4420" />
    <circle cx="-40" cy="-46" r="20" fill="#8D5524" />
    <path d="M-56 -60 C-50 -76 -26 -76 -22 -58 Z" fill="#FFFFFF" />
    <path d="M-66 20 C-66 -20 -56 -26 -40 -26 C-24 -26 -14 -20 -14 20 Z" fill="#F3E3C3" />
    <path d="M-20 -10 L10 -2" stroke="#8D5524" strokeWidth="10" strokeLinecap="round" />
    <path d="M-80 32 L-10 32 L-10 60 L-80 60 Z" fill="#C8283A" />
  </g>
);
export const TeakIcon: React.FC = () => (
  <g>
    <rect x="-80" y="0" width="140" height="60" rx="30" fill="#B8743A" />
    <ellipse cx="60" cy="30" rx="22" ry="30" fill="#E0A96B" stroke="#8A4C22" strokeWidth="4" />
    {[8, 16].map((r) => <ellipse key={r} cx="60" cy="30" rx={r * 0.7} ry={r} fill="none" stroke="#8A4C22" strokeWidth="3" />)}
    <path d="M-30 -10 C-80 -40 -70 -100 -20 -100 C20 -90 30 -40 -30 -10 Z" fill="#3E8E4A" />
    <path d="M-30 -10 C-40 -50 -30 -80 -20 -96" stroke="#2C6B36" strokeWidth="4" fill="none" />
  </g>
);
export const CrownIcon: React.FC = () => (
  <g>
    <path d="M-70 40 L-80 -40 L-40 0 L0 -60 L40 0 L80 -40 L70 40 Z" fill="#F2C14E" stroke="#8A5A10" strokeWidth="5" />
    <rect x="-72" y="40" width="144" height="26" rx="6" fill="#F2C14E" stroke="#8A5A10" strokeWidth="5" />
    {[-40, 0, 40].map((x) => <circle key={x} cx={x} cy="53" r="7" fill="#C0392B" />)}
    {[-80, 0, 80].map((x, i) => <circle key={i} cx={x} cy={i === 1 ? -60 : -40} r="9" fill="#FFFFFF" />)}
  </g>
);
export const BrushIcon: React.FC = () => (
  <g>
    <rect x="-90" y="-70" width="120" height="150" rx="10" fill="#2A1208" />
    <g transform="translate(-30 0)">{[0, 60, 120, 180, 240, 300].map((a) => <ellipse key={a} cy="-22" rx="10" ry="20" fill="#F2C14E" transform={`rotate(${a})`} />)}<circle r="11" fill="#C0392B" /></g>
    <g transform="translate(50 -10) rotate(30)"><rect x="-7" y="-90" width="14" height="100" rx="6" fill="#C0392B" /><path d="M-9 10 L9 10 L4 40 L0 52 L-4 40 Z" fill="#F2C14E" /></g>
  </g>
);
export const VillageIcon: React.FC = () => (
  <g>
    <rect x="-100" y="40" width="200" height="60" fill="#7FA650" />
    {[[-50, 1], [30, 0.8]].map(([x, sc], i) => (
      <g key={i} transform={`translate(${x} 40) scale(${sc})`}>
        <rect x="-40" y="-60" width="80" height="60" fill="#F3E3C3" />
        <path d="M-52 -58 L0 -100 L52 -58 Z" fill="#B5121B" />
        <rect x="-10" y="-34" width="20" height="34" fill="#6E4420" />
      </g>
    ))}
    <circle cx="70" cy="-60" r="16" fill="#FFD23F" />
  </g>
);
export const IkatIcon: React.FC = () => (
  <g>
    <rect x="-80" y="-80" width="160" height="160" fill="#B5121B" />
    {[[-40, -40], [40, -40], [-40, 40], [40, 40], [0, 0]].map(([x, y], i) => (
      <g key={i} transform={`translate(${x} ${y})`}>
        <path d="M0 -34 L34 0 L0 34 L-34 0 Z" fill={i % 2 ? '#F4EEDF' : '#161616'} />
        <path d="M0 -14 L14 0 L0 14 L-14 0 Z" fill={i % 2 ? '#161616' : '#F4EEDF'} />
      </g>
    ))}
  </g>
);
// Double ikat: the same design on both sides, so the little cloth keeps flipping over.
export const FlipIkatIcon: React.FC = () => {
  const t = useCurrentFrame() / 30;
  const sx = Math.cos(t * 2);
  return <g transform={`scale(${Math.abs(sx) < 0.06 ? 0.06 : sx} 1)`}><IkatIcon /></g>;
};

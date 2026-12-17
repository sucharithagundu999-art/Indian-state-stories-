import React from 'react';
import {Full, W, H, rnd} from '../godavari/paint';

// Ravi's face, close up, inside the tank. Expressive: fear / think / joy, eyes that look around, blink,
// tremble and breathe. Water at his chin. Screen 1080x1920.
export type Expr = {
  fear?: number;   // 0..1 wide eyes, small pupils, worried brows, open mouth, trembling
  think?: number;  // 0..1 one brow up, eyes up-left, pursed mouth
  joy?: number;    // 0..1 smile, soft eyes
  lookX?: number; lookY?: number; // -1..1 (+y = down)
  shout?: number;  // 0..1 extra mouth opening
  tilt?: number;   // head tilt in degrees
};
const SKIN = '#8A5A3C', SHADE = '#5E3923', HI = '#B07D55', LIP = '#5E3022', HAIR = '#120D0B';
const CX = 540;
const HEAD = 'M540 455 C735 455 812 600 812 800 C812 985 748 1120 650 1196 C610 1226 575 1240 540 1240 C505 1240 470 1226 430 1196 C332 1120 268 985 268 800 C268 600 345 455 540 455 Z';

const Eye: React.FC<{cx: number; cy: number; side: -1 | 1; open: number; fear: number; joy: number; lx: number; ly: number; id: string}> = ({cx, cy, side, open, fear, joy, lx, ly, id}) => {
  const up = (40 + 30 * fear - 12 * joy) * open, lo = (26 + 16 * fear - 14 * joy) * open;
  const inner = cx - side * 72, outer = cx + side * 74;
  const shape = `M${inner} ${cy} C${cx - side * 46} ${cy - up} ${cx + side * 40} ${cy - up * 1.02} ${outer} ${cy - 4} C${cx + side * 44} ${cy + lo} ${cx - side * 44} ${cy + lo} ${inner} ${cy} Z`;
  const ix = cx + lx * 30, iy = cy + ly * 14 - 2;
  return (
    <g>
      <defs><clipPath id={id}><path d={shape} /></clipPath></defs>
      {/* socket shadow */}
      <ellipse cx={cx} cy={cy - 6} rx={98} ry={62} fill={SHADE} opacity={0.35} />
      {open > 0.05 && (
        <g clipPath={`url(#${id})`}>
          <rect x={cx - 90} y={cy - 90} width={180} height={180} fill="#F3EEE4" />
          <circle cx={ix} cy={iy} r={33} fill="#3B2314" />
          <circle cx={ix} cy={iy} r={33} fill="none" stroke="#1C0F08" strokeWidth={5} />
          <circle cx={ix} cy={iy} r={26} fill="#5A3620" opacity={0.6} />
          <circle cx={ix} cy={iy} r={16 - 7 * fear + 3 * joy} fill="#080404" />
          <circle cx={ix - 10} cy={iy - 12} r={8} fill="#FFFFFF" />
          <circle cx={ix + 11} cy={iy + 9} r={3.5} fill="#FFFFFF" opacity={0.8} />
          {/* lid shadow on the white */}
          <path d={`M${cx - 90} ${cy - 90} L${cx + 90} ${cy - 90} L${cx + 90} ${cy - up + 12} Q${cx} ${cy - up - 4} ${cx - 90} ${cy - up + 12} Z`} fill="#3A2416" opacity={0.28} />
        </g>
      )}
      {/* upper lid + lashes */}
      <path d={`M${inner - side * 4} ${cy + 2} C${cx - side * 46} ${cy - up - 2} ${cx + side * 40} ${cy - up * 1.02 - 2} ${outer + side * 8} ${cy - 10}`} fill="none" stroke="#1E110A" strokeWidth={10} strokeLinecap="round" />
      <path d={`M${outer - side * 4} ${cy - 8} l${side * 20} ${-12}`} stroke="#1E110A" strokeWidth={6} strokeLinecap="round" />
      {/* crease above the eye */}
      <path d={`M${inner + side * 6} ${cy - up - 16} Q${cx} ${cy - up - 34} ${outer - side * 6} ${cy - up - 14}`} fill="none" stroke={SHADE} strokeWidth={4} opacity={0.6} />
      {/* lower lid */}
      <path d={`M${inner + side * 8} ${cy + 4} C${cx - side * 40} ${cy + lo + 4} ${cx + side * 40} ${cy + lo + 4} ${outer - side * 6} ${cy}`} fill="none" stroke={SHADE} strokeWidth={4} opacity={0.75} />
      {fear > 0.3 && <path d={`M${inner + side * 16} ${cy + lo * 0.7} Q${cx} ${cy + lo + 2} ${outer - side * 14} ${cy + lo * 0.5}`} fill="none" stroke="#FFFFFF" strokeWidth={3} opacity={0.55 * fear * open} />}
      {joy > 0.2 && <path d={`M${inner + side * 14} ${cy + lo + 18} Q${cx} ${cy + lo + 30} ${outer - side * 10} ${cy + lo + 10}`} fill="none" stroke={SHADE} strokeWidth={4} opacity={0.5 * joy} />}
    </g>
  );
};

const Brow: React.FC<{cx: number; side: -1 | 1; y: number; inner: number; outer: number; arch: number}> = ({cx, side, y, inner, outer, arch}) => {
  const ix = cx - side * 70, ox = cx + side * 86, mx = cx + side * 6;
  const iy = y - inner, oy = y - outer + 10, my = (iy + oy) / 2 - 16 - arch;
  return <path d={`M${ix} ${iy + 2} Q${mx} ${my} ${ox} ${oy} L${ox - side * 6} ${oy + 12} Q${mx} ${my + 24} ${ix} ${iy + 24} Z`} fill={HAIR} />;
};

export const RaviFace: React.FC<{t: number; e: Expr; light?: number; hatch?: string; water?: number; zoom?: number}> = ({t, e, light = 1, hatch = '#FFF6DE', water = 1335, zoom = 1.18}) => {
  const fear = e.fear ?? 0, think = e.think ?? 0, joy = e.joy ?? 0, shout = e.shout ?? 0;
  // blink every ~3.3 s, and a quick double blink now and then
  const bp = (t + 0.7) % 3.3, blink = bp < 0.16 ? Math.sin((bp / 0.16) * Math.PI) : 0;
  const open = 1 - 0.95 * blink;
  const tr = fear * (1 - joy);
  const dx = Math.sin(t * 47) * 3 * tr + Math.sin(t * 1.3) * 6, dy = Math.cos(t * 39) * 2.5 * tr + Math.sin(t * 2.6) * 6;
  const lx = (e.lookX ?? 0) - 0.5 * think, ly = (e.lookY ?? 0) - 0.6 * think;
  const breath = 0.5 + 0.5 * Math.sin(t * (3 + 3 * fear));
  // mouth
  const my = 1080, mw = 84 - 22 * fear - 40 * think + 40 * joy, mox = 22 * think;
  const mh = 6 + (46 + 34 * breath) * fear * (1 - think) * (1 - joy) + 70 * shout + 34 * joy;
  const cornerY = my - 30 * joy + 14 * fear * (1 - joy);
  const mouth = `M${CX - mw + mox} ${cornerY} Q${CX + mox} ${my - mh * 0.55 - 4} ${CX + mw + mox} ${cornerY - 6 * think} Q${CX + mox} ${my + mh + 40 * joy} ${CX - mw + mox} ${cornerY} Z`;
  return (
    <Full>
      <defs>
        <linearGradient id="rf-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3C4A44" /><stop offset="0.6" stopColor="#1E2B28" /><stop offset="1" stopColor="#0B1514" /></linearGradient>
        <radialGradient id="rf-hatch" cx="0.5" cy="0.05" r="0.6"><stop offset="0" stopColor={hatch} stopOpacity={0.55 * light} /><stop offset="1" stopColor={hatch} stopOpacity={0} /></radialGradient>
        <linearGradient id="rf-top" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={hatch} stopOpacity={0.35 * light} /><stop offset="0.45" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={0.45} /></linearGradient>
        <linearGradient id="rf-side" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#000" stopOpacity={0.5} /><stop offset="0.28" stopColor="#000" stopOpacity={0} /><stop offset="0.72" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={0.55} /></linearGradient>
        <radialGradient id="rf-cheek" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#C2704E" stopOpacity={0.35} /><stop offset="1" stopColor="#C2704E" stopOpacity={0} /></radialGradient>
        <linearGradient id="rf-water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2FA5A0" stopOpacity={0.82} /><stop offset="1" stopColor="#063A3C" stopOpacity={0.97} /></linearGradient>
        <clipPath id="rf-head"><path d={HEAD} /></clipPath>
      </defs>
      {/* tank wall + hatch light */}
      <rect width={W} height={H} fill="url(#rf-wall)" />
      {Array.from({length: 70}).map((_, i) => <circle key={i} cx={rnd(i, 3) * W} cy={rnd(i, 5) * H} r={2 + rnd(i, 7) * 6} fill="#000" opacity={0.18} />)}
      {Array.from({length: 7}).map((_, i) => <rect key={i} x={0} y={140 + i * 230} width={W} height={3} fill="#000" opacity={0.18} />)}
      <rect width={W} height={H} fill="url(#rf-hatch)" />
      <rect x={430} y={0} width={220} height={70} fill={hatch} opacity={light} />
      <path d={`M430 70 L650 70 L${900 + 30 * Math.sin(t * 0.7)} 1400 L${180 + 30 * Math.sin(t * 0.7)} 1400 Z`} fill={hatch} opacity={0.07 * light} />

      <g transform={`translate(540 980) scale(${zoom}) translate(-540 -980) translate(${dx} ${dy}) rotate(${(e.tilt ?? 0) + 3 * think} ${CX} 900)`}>
        {/* neck + shirt collar (under the water) */}
        <path d="M455 1120 L625 1120 L640 1400 L440 1400 Z" fill={SKIN} />
        <ellipse cx={CX} cy={1185} rx={140} ry={55} fill={SHADE} opacity={0.65} />
        <path d="M300 1500 Q540 1310 780 1500 L780 1700 L300 1700 Z" fill="#E0A526" />
        <path d="M455 1330 L540 1440 L625 1330" fill="none" stroke="#B97C12" strokeWidth={14} />
        {/* ears */}
        {[-1, 1].map((s) => (
          <g key={s}>
            <ellipse cx={CX + s * 268} cy={840} rx={42} ry={78} fill={SKIN} />
            <ellipse cx={CX + s * 270} cy={842} rx={22} ry={50} fill={SHADE} opacity={0.6} />
          </g>
        ))}
        {/* head */}
        <path d={HEAD} fill={SKIN} />
        <g clipPath="url(#rf-head)">
          <ellipse cx={415} cy={960} rx={95} ry={70} fill="url(#rf-cheek)" />
          <ellipse cx={665} cy={960} rx={95} ry={70} fill="url(#rf-cheek)" />
          <ellipse cx={540} cy={620} rx={170} ry={90} fill={HI} opacity={0.35 * light} />
          <rect x={200} y={400} width={680} height={880} fill="url(#rf-side)" />
          <rect x={200} y={400} width={680} height={880} fill="url(#rf-top)" />
          {/* jaw shadow */}
          <path d="M300 1000 Q540 1300 780 1000 L800 1300 L280 1300 Z" fill={SHADE} opacity={0.25} />
          {/* worry lines */}
          {[640, 668].map((y, i) => <path key={y} d={`M${470 - i * 10} ${y} Q540 ${y - 10 - 6 * fear} ${610 + i * 10} ${y}`} fill="none" stroke={SHADE} strokeWidth={4} opacity={0.55 * Math.max(fear, think * 0.6) * (1 - joy)} />)}
          {/* frown lines between brows */}
          {[-1, 1].map((s) => <path key={s} d={`M${CX + s * 14} 690 l${s * 4} 34`} stroke={SHADE} strokeWidth={4} opacity={0.5 * fear * (1 - joy)} />)}
        </g>
        {/* hair: wet, clumped fringe */}
        <path d="M262 790 C240 560 360 400 540 400 C722 400 842 560 818 790 C805 715 786 668 758 640 L736 712 L708 632 L668 702 L640 622 L598 698 L560 618 L520 700 L482 620 L446 700 L414 632 L380 712 L352 645 C318 672 290 720 262 790 Z" fill={HAIR} />
        {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${330 + i * 95} ${470 + (i % 2) * 20} q30 ${60 + (i % 3) * 20} ${10 + i * 4} ${130}`} fill="none" stroke="#5A5560" strokeWidth={5} opacity={0.45 * light} strokeLinecap="round" />)}
        {/* drips falling off the fringe */}
        {[380, 520, 640, 736].map((x, i) => {
          const p = ((t * 0.9 + rnd(i, 3)) % 1.6) / 1.6, y = 712 + 70 * p * p;
          return p < 0.95 ? <ellipse key={x} cx={x + 4} cy={y} rx={6} ry={9} fill="#DFF6FF" opacity={0.8} /> : null;
        })}
        {/* brows */}
        <Brow cx={430} side={-1} y={712 - 10 * joy} inner={62 * fear + 26 * think + 10 * joy} outer={-14 * fear + 30 * think + 8 * joy} arch={8 * joy + 10 * think - 14 * fear} />
        <Brow cx={650} side={1} y={712 - 10 * joy} inner={62 * fear - 6 * think + 10 * joy} outer={-14 * fear - 4 * think + 8 * joy} arch={8 * joy - 14 * fear} />
        {/* eyes */}
        <Eye id="rf-el" cx={430} cy={810} side={-1} open={open} fear={fear} joy={joy} lx={lx} ly={ly} />
        <Eye id="rf-er" cx={650} cy={810} side={1} open={open} fear={fear} joy={joy} lx={lx} ly={ly} />
        {/* nose */}
        <path d="M522 830 Q512 900 500 935" fill="none" stroke={SHADE} strokeWidth={6} opacity={0.5} strokeLinecap="round" />
        <path d="M486 950 Q498 922 522 940 Q540 962 558 940 Q582 922 594 950 Q578 984 540 986 Q502 984 486 950 Z" fill={HI} opacity={0.55} />
        <ellipse cx={540} cy={938} rx={26} ry={20} fill={HI} opacity={0.4} />
        {[-1, 1].map((s) => <ellipse key={s} cx={CX + s * 26} cy={966} rx={14 + 3 * fear} ry={7 + 2 * fear} fill="#2A140C" />)}
        <path d={`M500 1012 Q540 ${1024 + 4 * joy} 580 1012`} fill="none" stroke={SHADE} strokeWidth={4} opacity={0.4} />
        {/* mouth */}
        <path d={mouth} fill="#2A0E0C" />
        {mh > 18 && (
          <g>
            <defs><clipPath id="rf-mouth"><path d={mouth} /></clipPath></defs>
            <g clipPath="url(#rf-mouth)">
              <rect x={CX - mw - 10 + mox} y={my - mh * 0.55 - 10} width={mw * 2 + 20} height={18 + 8 * joy} fill="#F1EBDF" />
              <ellipse cx={CX + mox} cy={my + mh + 30 * joy} rx={mw * 0.6} ry={18} fill="#8A3A35" />
            </g>
          </g>
        )}
        <path d={mouth} fill="none" stroke={LIP} strokeWidth={9} strokeLinejoin="round" />
        {/* sweat beads + drops sliding down the face */}
        {[[470, 600], [620, 590], [700, 680], [360, 700]].map(([x, y], i) => <g key={i} opacity={0.85}><ellipse cx={x} cy={y} rx={9} ry={12} fill="#E9F8FF" opacity={0.7} /><circle cx={x - 3} cy={y - 4} r={3} fill="#fff" /></g>)}
        {[350, 470, 710, 600].map((x, i) => {
          const p = ((t * 0.35 + rnd(i, 9)) % 1), y = 700 + 480 * p;
          return <g key={x} opacity={p < 0.9 ? 0.85 : 0}><path d={`M${x} ${y - 46} L${x} ${y}`} stroke="#E9F8FF" strokeWidth={5} opacity={0.35} /><ellipse cx={x} cy={y} rx={9} ry={13} fill="#E9F8FF" opacity={0.8} /><circle cx={x - 3} cy={y - 4} r={3} fill="#fff" /></g>;
        })}
      </g>

      {/* water at the chin */}
      <rect x={0} y={water + Math.sin(t * 2) * 6} width={W} height={H - water + 20} fill="url(#rf-water)" />
      <path d={`M0 ${water + Math.sin(t * 2) * 6} ${Array.from({length: 13}).map((_, i) => `L${i * 90} ${water + Math.sin(t * 2) * 6 + 8 * Math.sin(t * 3 + i)}`).join(' ')} L1080 ${water}`} fill="none" stroke="#BFF3F0" strokeWidth={5} opacity={0.75} />
      {[0, 1, 2].map((k) => { const p = (t * 0.6 + k / 3) % 1; return <ellipse key={k} cx={CX + dx} cy={water + 16} rx={170 + 360 * p} ry={22 + 40 * p} fill="none" stroke="#DFFBFF" strokeWidth={4} opacity={0.5 * (1 - p)} />; })}
      <rect x={0} y={water + 30} width={W} height={300} fill={hatch} opacity={0.05 * light} />
    </Full>
  );
};

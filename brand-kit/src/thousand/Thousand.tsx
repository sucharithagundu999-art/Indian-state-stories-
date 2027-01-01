import React from 'react';
import {AbsoluteFill, Audio, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {brand} from '../brand';
import {Handle} from '../Handle';
import {TE, W, H, e01, rnd, useTeluguFont} from '../godavari/paint';
import {STATES} from '../godavari3d/data';
import {ShivaFig, VishnuFig, SuryaFig} from './Deities';

// Video 13: the Thousand Pillar Temple (Rudreshwara temple), Hanamkonda. Synced to public/thousand/narration.m4a
// (106.9 s: the false start at 1:24-1:31 of the recording removed). Drawings are illustrations, not to scale.
export const TP_FPS = 30;
export const TP_FRAMES = Math.round(110 * TP_FPS);

// dawn-rose palette (a different look from Ramappa's yellow sand)
const GOLDB = '#C9A24A';
const PAL = {ink: '#2A1A1A', hi: '#FFD23F', stone: '#C7B3A4', stoneD: '#8F786A', stoneL: '#E4D6CA', basalt: '#2F2B2E', basaltL: '#5A5358', earth: '#C98F66', earthD: '#9C6645', grass: '#6E9A55', grassD: '#476E3A', rose: '#D9546A', saffron: '#F08A24', gold: '#F2B33D', teal: '#2F6F6A', cream: '#FFF3E6'};
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const cl = (x: number) => Math.max(0, Math.min(1, x));
const backOut = (x: number) => { if (x <= 0) return 0; if (x >= 1) return 1; const u = x - 1; return 1 + 2.7 * u * u * u + 1.7 * u * u; };
type Ctx = {t: number; lt: number};

// ---------- type (texts sit in the sky or on the lawn, never on the temple) ----------
type Wd = {w: string; hi?: boolean};
const Kinetic: React.FC<{words: Wd[]; lt: number; at?: number; step?: number; y: number; size?: number; color?: string; out?: number}> = ({words, lt, at = 0, step = 0.25, y, size = 64, color = PAL.ink, out = 99}) => (
  <div style={{position: 'absolute', left: 90, right: 90, top: y, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '6px 18px', opacity: 1 - e01((lt - out) / 0.3)}}>
    {words.map((w, i) => { const k = backOut((lt - at - i * step) / 0.35); return (
      <span key={i} style={{fontFamily: TE, fontWeight: 900, fontSize: size, lineHeight: 1.25, color, transform: `translateY(${(1 - k) * 40}px) scale(${0.6 + 0.4 * k})`, opacity: cl(k * 2), display: 'inline-block', position: 'relative'}}>
        {w.hi && <span style={{position: 'absolute', left: -6, right: -6, bottom: 6, height: size * 0.36, background: PAL.hi, borderRadius: 6, transform: `scaleX(${e01((lt - at - i * step - 0.2) / 0.3)})`, transformOrigin: 'left', zIndex: -1}} />}
        {w.w}
      </span>
    ); })}
  </div>
);
const Sticker: React.FC<{x: number; y: number; te: string; en?: string; bg: string; fg?: string; rot?: number; o: number; size?: number}> = ({x, y, te, en, bg, fg = '#fff', rot = -3, o, size = 44}) => o <= 0 ? null : (
  <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${backOut(o)})`, background: bg, color: fg, borderRadius: 16, padding: '10px 26px', textAlign: 'center', boxShadow: '0 8px 0 rgba(0,0,0,.25)', whiteSpace: 'nowrap', border: '4px solid #fff'}}>
    <div style={{fontFamily: TE, fontWeight: 900, fontSize: size, lineHeight: 1.25}}>{te}</div>
    {en && <div style={{fontFamily: brand.font, fontWeight: 900, fontSize: size * 0.45, letterSpacing: 2, opacity: 0.9}}>{en}</div>}
  </div>
);
const BigTitle: React.FC<{te: string; y: number; o: number; size?: number; color?: string}> = ({te, y, o, size = 120, color = PAL.hi}) => o <= 0 ? null : (
  <div style={{position: 'absolute', left: 0, right: 0, top: y, textAlign: 'center', transform: `scale(${backOut(o)})`, fontFamily: TE, fontWeight: 900, fontSize: size, lineHeight: 1.2, color, WebkitTextStroke: `${Math.round(size / 9)}px ${PAL.ink}`, paintOrder: 'stroke fill', textShadow: `0 ${Math.round(size / 14)}px 0 ${PAL.ink}`}}>{te}</div>
);
const Svg: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', left: 0, top: 0, ...style}}>{children}</svg>;
const Note: React.FC<{text: string}> = ({text}) => <div style={{position: 'absolute', bottom: 110, left: 0, right: 0, textAlign: 'center', fontFamily: brand.font, fontWeight: 700, fontSize: 20, color: '#fff', textShadow: '0 2px 3px #000'}}>{text}</div>;

// ---------- sky, garden and lawn (no solid backgrounds) ----------
const GROUND = 1300;
const Sky: React.FC<{t: number; dusk?: number; old?: number}> = ({t, dusk = 0, old = 0}) => (
  <>
    <defs>
      <linearGradient id="tp-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={dusk ? '#8E3B4E' : '#EE8A6E'} /><stop offset="0.55" stopColor={dusk ? '#E0704A' : '#F8BE94'} /><stop offset="1" stopColor={dusk ? '#F6B36A' : '#FFE6C8'} /></linearGradient>
    </defs>
    <rect width={W} height={H} fill="url(#tp-sky)" />
    <circle cx={dusk ? 880 : 200} cy={dusk ? 900 : 470} r={dusk ? 130 : 86} fill={dusk ? '#FFD58A' : '#FFF4DC'} opacity={0.95} />
    {Array.from({length: 4}).map((_, i) => <path key={i} d={`M${(i * 300 + t * 14) % 1400 - 200} ${230 + i * 90} q40 -30 80 0 q30 -20 60 0`} fill="none" stroke="#fff" strokeWidth={5} opacity={0.45} />)}
    {/* far hills of Hanamkonda and trees */}
    <path d="M0 1120 Q180 1010 360 1090 T720 1060 T1080 1100 L1080 1320 L0 1320Z" fill={dusk ? '#6A4A4A' : '#B49A86'} opacity={0.85} />
    {Array.from({length: 10}).map((_, i) => <circle key={i} cx={20 + i * 118 + rnd(i, 3) * 40} cy={1150 + rnd(i, 5) * 40} r={56 + rnd(i, 7) * 30} fill={dusk ? '#4A3A32' : PAL.grassD} />)}
    {old > 0 && <rect width={W} height={H} fill="#C08A50" opacity={0.35 * old} />}
  </>
);
const Lawn: React.FC<{t: number; dusk?: number}> = ({t, dusk = 0}) => (
  <>
    <rect x={0} y={GROUND} width={W} height={H - GROUND} fill={dusk ? '#4F5E3A' : PAL.grass} />
    <path d={`M420 ${GROUND} L660 ${GROUND} L860 ${H} L220 ${H}Z`} fill={dusk ? '#8A6A52' : '#D9B894'} />
    {Array.from({length: 26}).map((_, i) => { const x = rnd(i, 3) * W, y = GROUND + 60 + rnd(i, 5) * 560; return <path key={i} d={`M${x} ${y} q6 -26 ${4 + Math.sin(t * 2 + i) * 4} -40 M${x + 10} ${y} q2 -20 ${10 + Math.sin(t * 2 + i) * 3} -30`} stroke={dusk ? '#3A4A2A' : PAL.grassD} strokeWidth={5} fill="none" strokeLinecap="round" />; })}
  </>
);

// ---------- the temple (front view, illustration) ----------
// b: build progress 0..1 · glow: shrine doors lit (array of 3) · lamps 0..1
const PIL = Array.from({length: 9}, (_, i) => 150 + i * 97.5);
const VIM = [250, 540, 830];
const Pillar: React.FC<{x: number; y0: number; y1: number; w?: number; k?: number}> = ({x, y0, y1, w = 44, k = 1}) => {
  const h = (y1 - y0) * k, top = y1 - h;
  return (
    <g>
      <rect x={x - w / 2} y={top} width={w} height={h} fill={PAL.basalt} />
      {/* lathe-turned bands */}
      {[0.18, 0.42, 0.66].map((f, i) => y1 - (y1 - y0) * f > top && <g key={i}><ellipse cx={x} cy={y1 - (y1 - y0) * f} rx={w * 0.72} ry={10} fill={PAL.basaltL} /><ellipse cx={x} cy={y1 - (y1 - y0) * f} rx={w * 0.72} ry={10} fill="none" stroke={PAL.ink} strokeWidth={2} /></g>)}
      <rect x={x - w / 2 + 6} y={top} width={6} height={h} fill="#fff" opacity={0.18} />
      {k >= 1 && <rect x={x - w * 0.8} y={y0 - 14} width={w * 1.6} height={16} fill={PAL.basaltL} stroke={PAL.ink} strokeWidth={2} />}
    </g>
  );
};
const StarPlinth: React.FC<{k: number}> = ({k}) => (
  <g opacity={cl(k * 3)}>
    {[0, 1, 2].map((s) => { const y = GROUND - 24 * s, x0 = 60 + s * 26, x1 = 1020 - s * 26, n = 14; if (k < s / 3) return null; return <g key={s}>
      <rect x={x0} y={y - 24} width={x1 - x0} height={24} fill={s % 2 ? PAL.stoneL : PAL.stone} stroke={PAL.ink} strokeWidth={3} />
      {/* star points along the front */}
      {Array.from({length: n}).map((_, i) => { const xa = x0 + (i / n) * (x1 - x0), xb = x0 + ((i + 1) / n) * (x1 - x0); return <path key={i} d={`M${xa} ${y} L${(xa + xb) / 2} ${y + 12} L${xb} ${y}`} fill={PAL.stoneD} stroke={PAL.ink} strokeWidth={2} />; })}
    </g>; })}
  </g>
);
const Temple: React.FC<{t: number; b?: number; glow?: number[]; lamps?: number; dusk?: number}> = ({t, b = 1, glow = [0, 0, 0], lamps = 0, dusk = 0}) => {
  const pk = e01((b - 0.2) / 0.3), wk = e01((b - 0.45) / 0.12), rk = e01((b - 0.58) / 0.14), vk = e01((b - 0.72) / 0.26);
  const Y0 = 1010, Y1 = GROUND - 72;
  return (
    <g>
      <StarPlinth k={e01(b / 0.2)} />
      {b >= 0.2 && <g>
        {/* carved frieze of elephants along the plinth */}
        {Array.from({length: 24}).map((_, i) => { const x = 100 + i * 37; return <g key={i} transform={`translate(${x} ${GROUND - 56})`} fill={PAL.stoneD}><ellipse cx={0} cy={0} rx={13} ry={8} /><circle cx={11} cy={-3} r={6} /><path d="M15 0 q4 8 0 12" stroke={PAL.stoneD} strokeWidth={3} fill="none" /><rect x={-10} y={4} width={4} height={8} /><rect x={5} y={4} width={4} height={8} /></g>; })}
        {/* entrance steps flanked by stone elephants */}
        {[0, 1, 2, 3].map((i) => <rect key={i} x={470 - i * 14} y={GROUND - 72 + i * 18} width={140 + i * 28} height={18} fill={i % 2 ? PAL.stoneL : PAL.stone} stroke={PAL.ink} strokeWidth={2} />)}
        {[-1, 1].map((d) => <g key={d} transform={`translate(${540 + d * 120} ${GROUND - 20}) scale(${d} 1)`}><ellipse cx={0} cy={-34} rx={40} ry={28} fill={PAL.stoneD} stroke={PAL.ink} strokeWidth={3} /><circle cx={-34} cy={-46} r={20} fill={PAL.stoneD} stroke={PAL.ink} strokeWidth={3} /><path d="M-48 -36 q-8 26 6 36" stroke={PAL.ink} strokeWidth={8} fill="none" strokeLinecap="round" /><rect x={-30} y={-14} width={14} height={20} fill={PAL.stoneD} stroke={PAL.ink} strokeWidth={2} /><rect x={14} y={-14} width={14} height={20} fill={PAL.stoneD} stroke={PAL.ink} strokeWidth={2} /></g>)}
      </g>}
      {/* back wall with three shrine doors */}
      {wk > 0 && <g opacity={wk}>
        <rect x={110} y={Y0} width={860} height={Y1 - Y0} fill={PAL.stone} stroke={PAL.ink} strokeWidth={3} />
        {VIM.map((x, i) => <g key={i}>
          <path d={`M${x - 52} ${Y1} L${x - 52} ${Y0 + 70} Q${x} ${Y0 + 20} ${x + 52} ${Y0 + 70} L${x + 52} ${Y1}Z`} fill="#3A2A26" stroke={PAL.ink} strokeWidth={3} />
          {i < 2 && Array.from({length: 12}).map((_, k) => <circle key={k} cx={x + 100 + (k % 3) * 30} cy={Y0 + 60 + Math.floor(k / 3) * 34} r={9} fill="#3A2A26" />)}
          {glow[i] > 0 && <><path d={`M${x - 52} ${Y1} L${x - 52} ${Y0 + 70} Q${x} ${Y0 + 20} ${x + 52} ${Y0 + 70} L${x + 52} ${Y1}Z`} fill="#FFD77A" opacity={glow[i] * (0.8 + 0.2 * Math.sin(t * 6 + i))} /><path d={`M${x - 52} ${Y1} L${x - 170} ${GROUND + 160} L${x + 170} ${GROUND + 160} L${x + 52} ${Y1}Z`} fill="#FFE7A0" opacity={0.35 * glow[i]} /></>}
        </g>)}
      </g>}
      {/* the pillared hall */}
      {PIL.map((x, i) => <Pillar key={i} x={x} y0={Y0} y1={Y1} k={e01(pk * 1.6 - i * 0.07)} />)}
      {/* roof slab and sloping eave */}
      {rk > 0 && <g transform={`translate(0 ${(1 - rk) * -120})`} opacity={rk}>
        <path d={`M70 ${Y0 - 14} L1010 ${Y0 - 14} L1050 ${Y0 + 16} L30 ${Y0 + 16}Z`} fill={PAL.stoneD} stroke={PAL.ink} strokeWidth={3} />
        <rect x={100} y={Y0 - 60} width={880} height={46} fill={PAL.stone} stroke={PAL.ink} strokeWidth={3} />
        {Array.from({length: 22}).map((_, i) => <rect key={i} x={110 + i * 40} y={Y0 - 50} width={22} height={26} fill={PAL.stoneD} opacity={0.6} />)}
        <rect x={60} y={Y0 + 16} width={960} height={26} fill="#000" opacity={0.18} />
      </g>}
      {/* three small stepped shrine towers: the trikuta */}
      {VIM.map((x, i) => { const k = e01(vk * 1.5 - i * 0.2); if (k <= 0) return null; return <g key={i} transform={`translate(0 ${(1 - k) * 60})`} opacity={k}>
        {[0, 1, 2, 3].map((s) => { const w = 200 - s * 40, y = Y0 - 60 - (s + 1) * 44; return <rect key={s} x={x - w / 2} y={y} width={w} height={44} fill={s % 2 ? PAL.stoneL : PAL.stone} stroke={PAL.ink} strokeWidth={3} />; })}
        <path d={`M${x - 30} ${Y0 - 236} Q${x} ${Y0 - 300} ${x + 30} ${Y0 - 236}Z`} fill={PAL.stoneD} stroke={PAL.ink} strokeWidth={3} />
        <path d={`M${x} ${Y0 - 290} l-10 0 l10 -36 l10 36z`} fill={PAL.gold} stroke={PAL.ink} strokeWidth={2} />
        {glow[i] > 0 && <circle cx={x} cy={Y0 - 180} r={140} fill="#FFE7A0" opacity={0.25 * glow[i]} />}
      </g>; })}
      {/* evening lamps along the plinth */}
      {lamps > 0 && Array.from({length: 16}).map((_, i) => { const x = 90 + i * 60; return <g key={i} opacity={e01(lamps * 16 - i)}><circle cx={x} cy={GROUND - 80} r={16 + 3 * Math.sin(t * 8 + i)} fill="#FFD36A" opacity={0.5} /><circle cx={x} cy={GROUND - 80} r={6} fill="#FFF3C0" /></g>; })}
    </g>
  );
};

// ---------- people (generic silhouettes) ----------
const Sculptor: React.FC<{x: number; y: number; t: number; s?: number; flip?: boolean; ph?: number; block?: boolean}> = ({x, y, t, s = 1, flip, ph = 0, block = true}) => {
  const sw = Math.max(0, Math.sin(t * 7 + ph)), hit = sw > 0.95;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      {block && <><rect x={60} y={-90} width={120} height={90} fill={PAL.stone} stroke={PAL.ink} strokeWidth={4} /><path d="M80 -90 Q120 -130 160 -90" fill={PAL.stoneL} stroke={PAL.ink} strokeWidth={4} /></>}
      <g fill={PAL.ink}>
        <circle cx={-10} cy={-150} r={22} />
        <path d="M-34 -124 Q-10 -134 14 -124 L24 -40 L-40 -40 Z" />
        <path d="M-30 -40 L-44 0 L-26 0 L-12 -40 Z M4 -40 L18 0 L36 0 L20 -40 Z" />
        <path d="M8 -112 L54 -84 L58 -92 L12 -122 Z" />
        <rect x={52} y={-96} width={26} height={7} transform="rotate(30 52 -96)" />
        <g transform={`rotate(${-50 + 60 * sw} 0 -116)`}><path d="M-4 -118 L40 -150 L46 -142 L4 -110 Z" /><rect x={36} y={-168} width={22} height={34} rx={4} /></g>
      </g>
      {hit && Array.from({length: 6}).map((_, i) => <circle key={i} cx={70 + rnd(i, 3) * 30} cy={-100 - rnd(i, 5) * 40} r={4} fill={PAL.stoneL} />)}
    </g>
  );
};
// a worker leaning into a rope
const Puller: React.FC<{x: number; y: number; t: number; ph: number}> = ({x, y, t, ph}) => {
  const lean = 18 + 6 * Math.sin(t * 4 + ph);
  return (
    <g transform={`translate(${x} ${y})`} fill={PAL.ink}>
      <g transform={`rotate(${-lean} 0 0)`}>
        <path d="M-14 -110 L14 -110 L18 -40 L-18 -40Z" /><circle cx={0} cy={-130} r={18} />
        <path d="M10 -100 L70 -84 L70 -76 L8 -90Z" />
      </g>
      <path d="M-18 -40 L-40 0 L-24 0 L-4 -40Z M4 -40 L28 0 L44 0 L18 -40Z" />
    </g>
  );
};
// a generic crowned king (silhouette) with a raised arm
const King: React.FC<{x: number; y: number; s?: number; t: number}> = ({x, y, s = 1, t}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-80 0 Q-90 -170 -50 -250 L50 -250 Q90 -170 80 0Z" fill={PAL.rose} stroke={PAL.ink} strokeWidth={5} />
    <path d="M-50 -250 L50 -250 L40 -330 L-40 -330Z" fill="#7A2E3A" stroke={PAL.ink} strokeWidth={5} />
    <path d="M-40 -330 L40 -330 L40 -130 L70 -120 L-70 -120 L-40 -130Z" fill={PAL.gold} opacity={0.5} />
    <circle cx={0} cy={-375} r={46} fill="#8A5A3C" stroke={PAL.ink} strokeWidth={5} />
    {/* crown */}
    <path d="M-46 -400 L-46 -450 L-24 -425 L0 -470 L24 -425 L46 -450 L46 -400Z" fill={PAL.gold} stroke={PAL.ink} strokeWidth={4} />
    <circle cx={0} cy={-440} r={7} fill={PAL.rose} />
    {/* arm pointing to the temple */}
    <g transform={`rotate(${-8 + 3 * Math.sin(t * 1.5)} 40 -300)`}><path d="M36 -310 L170 -380 L178 -362 L44 -288Z" fill="#7A2E3A" stroke={PAL.ink} strokeWidth={4} /><circle cx={180} cy={-374} r={16} fill="#8A5A3C" stroke={PAL.ink} strokeWidth={4} /></g>
    {/* necklace */}
    <path d="M-34 -326 Q0 -290 34 -326" fill="none" stroke={PAL.gold} strokeWidth={8} />
  </g>
);
const Flag: React.FC<{x: number; y: number; t: number}> = ({x, y, t}) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-4} y={-300} width={8} height={300} fill={PAL.ink} />
    <path d={`M4 -296 Q60 ${-310 + 10 * Math.sin(t * 4)} 120 -290 Q80 ${-260 + 8 * Math.sin(t * 4 + 1)} 120 -230 Q60 ${-250 + 10 * Math.sin(t * 4 + 2)} 4 -236Z`} fill={PAL.saffron} stroke={PAL.ink} strokeWidth={3} />
  </g>
);
// an ordinary machine, crossed out: "no modern machines"
const NoMachine: React.FC<{x: number; y: number; o: number}> = ({x, y, o}) => o <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${backOut(o)})`}>
    <circle r={120} fill="#fff" stroke="#C8322D" strokeWidth={14} />
    <g transform="translate(-70 30)" fill={PAL.ink}>
      <rect x={0} y={0} width={90} height={40} rx={6} /><rect x={10} y={-34} width={44} height={34} rx={4} />
      <path d="M54 -20 L120 -70 L130 -60 L70 -8Z" /><path d="M120 -70 L150 -20 L136 -14 L112 -56Z" />
      <circle cx={18} cy={46} r={12} /><circle cx={72} cy={46} r={12} />
    </g>
    <path d="M-85 85 L85 -85" stroke="#C8322D" strokeWidth={16} strokeLinecap="round" />
  </g>
);

// ---------- scenes ----------
// 1. Hook: dawn at the temple; three shrines light up; 900 years back; why?
const Hook: React.FC<Ctx> = ({t, lt}) => {
  const z = lerp(1.18, 1, e01(lt / 4)), old = e01((lt - 2.3) / 1) * (1 - e01((lt - 12.4) / 0.8));
  const yr = Math.round(lerp(2027, 1163, e01((lt - 2.5) / 2.2) ** 0.7));
  return (
    <AbsoluteFill>
      <Svg>
        <Sky t={t} old={old} />
        <g transform={`translate(540 1150) scale(${z}) translate(-540 -1150)`}><Temple t={t} glow={[0, 1, 2].map((i) => e01((lt - 0.9 - i * 0.3) / 0.3))} /><Lawn t={t} /></g>
        <NoMachine x={540} y={1600} o={(lt - 5.2) / 0.35} />
      </Svg>
      <BigTitle te="వెయ్యి స్తంభాల గుడి" y={110} o={(lt - 0.1) / 0.4} size={104} />
      <Kinetic lt={lt} at={1.0} y={290} size={60} words={[{w: 'ఒక్క'}, {w: 'ఆలయంలో'}, {w: 'ముగ్గురు', hi: true}, {w: 'దేవుళ్లు!'}]} step={0.3} out={2.2} />
      {/* 1-2-3 over the three shrine towers, in the sky */}
      {VIM.map((x, i) => { const k = backOut((lt - 0.9 - i * 0.3) / 0.3); return k > 0 && lt < 2.3 ? <div key={i} style={{position: 'absolute', left: x - 40, top: 560, width: 80, height: 80, borderRadius: 40, background: PAL.hi, border: `5px solid ${PAL.ink}`, textAlign: 'center', fontFamily: brand.font, fontWeight: 900, fontSize: 52, lineHeight: '70px', color: PAL.ink, transform: `scale(${k})`}}>{i + 1}</div> : null; })}
      {lt > 2.3 && lt < 9.1 && <div style={{position: 'absolute', top: 300, left: 0, right: 0, textAlign: 'center', fontFamily: brand.font, fontWeight: 900, fontSize: 150, color: PAL.ink, textShadow: `6px 6px 0 ${PAL.hi}`, opacity: e01((lt - 2.3) / 0.3)}}>{yr}</div>}
      <Kinetic lt={lt} at={4.6} y={500} size={46} words={[{w: 'modern'}, {w: 'machines'}, {w: 'లేకుండా?', hi: true}]} step={0.25} out={9.0} />
      <Kinetic lt={lt} at={9.3} y={300} size={58} words={[{w: 'ముగ్గురు'}, {w: 'దేవుళ్లు'}, {w: 'ఒకే'}, {w: 'ఆలయంలో'}, {w: 'ఎందుకు?', hi: true}]} step={0.25} out={12.8} />
      <Kinetic lt={lt} at={13.0} y={300} size={70} words={[{w: 'రండి'}, {w: 'తెలుసుకుందాం!', hi: true}]} step={0.3} />
    </AbsoluteFill>
  );
};

// 2a. Map: Telangana → Hanamkonda → satellite
const K = 230;
const P = (lon: number, lat: number): [number, number] => [(lon - 77.1) * K + 40, (19.95 - lat) * K * 1.04 + 480];
const TG = STATES.Telangana[0].map(([lo, la], i) => { const [x, y] = P(lo, la); return `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`; }).join(' ') + 'Z';
const HNK = P(79.5747, 18.0037), HYDp = P(78.4867, 17.385);
const MapScene: React.FC<Ctx> = ({t, lt}) => {
  const zk = e01((lt - 0.3) / 1.0), z = lerp(1, 3.2, zk), cx = lerp(560, HNK[0], zk), cy = lerp(1000, HNK[1], zk);
  const sat1 = e01((lt - 1.2) / 0.4), sat2 = e01((lt - 1.7) / 0.4), satZ = lerp(1, 1.1, e01((lt - 1.2) / 1.2));
  const pin = backOut((lt - 0.1) / 0.3);
  return (
    <AbsoluteFill>
      <Svg>
        <g transform={`translate(540 980) scale(${z}) translate(${-cx} ${-cy})`}>
          <image href={staticFile('ramappa/tg-sat.jpg')} x={-220} y={-40} width={1520} height={2040} preserveAspectRatio="none" />
          <path d={`M-400 -300 L1600 -300 L1600 2300 L-400 2300Z ${TG}`} fillRule="evenodd" fill="#000" opacity={0.45} />
          <path d={TG} fill="none" stroke={PAL.hi} strokeWidth={6 / z} />
          <circle cx={HYDp[0]} cy={HYDp[1]} r={9 / z} fill="#fff" stroke={PAL.ink} strokeWidth={3 / z} />
          <text x={HYDp[0] + 14 / z} y={HYDp[1] + 8 / z} fontFamily={TE} fontWeight={900} fontSize={30 / z} fill="#fff" stroke={PAL.ink} strokeWidth={5 / z} paintOrder="stroke">హైదరాబాద్</text>
          <circle cx={HNK[0]} cy={HNK[1]} r={(30 + 16 * ((t * 1.2) % 1)) / z} fill="none" stroke={PAL.rose} strokeWidth={5 / z} opacity={1 - ((t * 1.2) % 1)} />
          <g transform={`translate(${HNK[0]} ${HNK[1]}) scale(${pin / z})`}><path d="M0 0 C-30 -40 -34 -64 0 -84 C34 -64 30 -40 0 0Z" fill={PAL.rose} stroke="#fff" strokeWidth={5} /><circle cx={0} cy={-56} r={12} fill="#fff" /></g>
        </g>
      </Svg>
      <AbsoluteFill style={{opacity: sat1}}><Img src={staticFile('thousand/sat-z11.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${satZ})`}} /></AbsoluteFill>
      <AbsoluteFill style={{opacity: sat2}}><Img src={staticFile('thousand/sat-z14.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${lerp(1.25, 1, e01((lt - 1.7) / 1.0))})`}} /></AbsoluteFill>
      {sat1 > 0 && <Svg><g transform="translate(540 960)" opacity={sat1}><circle r={46 + 14 * Math.sin(t * 5)} fill="none" stroke={PAL.hi} strokeWidth={6} /><path d="M0 0 C-30 -40 -34 -64 0 -84 C34 -64 30 -40 0 0Z" fill={PAL.rose} stroke="#fff" strokeWidth={5} transform="translate(0 -40)" /></g></Svg>}
      <Sticker x={540} y={330} te="హనుమకొండ" en="HANAMKONDA" bg={PAL.teal} o={(lt - 0.2) / 0.4} rot={-2} size={56} />
      <Note text="Sentinel-2 cloudless 2020 by EOX (contains modified Copernicus Sentinel data)" />
    </AbsoluteFill>
  );
};

// 2b. The king: 1163 AD, the temple rises behind him
const KingScene: React.FC<Ctx & {dur: number; part: 1 | 2}> = ({t, lt, dur, part}) => {
  const b = part === 1 ? 0.3 : lerp(0.3, 1, e01((lt - 0.4) / (dur - 1.5)));
  return (
    <AbsoluteFill>
      <Svg>
        <Sky t={t} />
        <g transform="translate(540 1150) scale(0.86) translate(-540 -1150)"><Temple t={t} b={b} /></g>
        <Lawn t={t} />
        <Flag x={990} y={1500} t={t} />
        <g opacity={part === 1 ? e01((lt - 2.9) / 0.5) : 1}><King x={200} y={1880} s={0.95} t={t} /></g>
      </Svg>
      <div style={{position: 'absolute', top: 120, left: 0, right: 0, textAlign: 'center', fontFamily: brand.font, fontWeight: 900, fontSize: 130, color: PAL.ink, transform: `scale(${backOut((lt - (part === 1 ? 2.9 : 0)) / 0.4)})`, textShadow: `6px 6px 0 ${PAL.hi}`}}>1163 <span style={{fontSize: 60}}>AD</span></div>
      {part === 1 && <Kinetic lt={lt} at={0.1} y={300} size={54} words={[{w: 'కాకతీయుల'}, {w: 'కాలం', hi: true}]} step={0.3} />}
      <Sticker x={620} y={1560} te="రుద్రదేవుడు" en="KAKATIYA KING RUDRADEVA" bg={PAL.rose} o={(lt - (part === 1 ? 4.2 : 0)) / 0.4} rot={-3} size={48} />
      {part === 2 && <Kinetic lt={lt} at={0.4} y={300} size={54} words={[{w: 'వైభవం'}, {w: '·'}, {w: 'కళ'}, {w: '·'}, {w: 'భక్తి', hi: true}]} step={0.7} />}
      <Note text="Illustration · no real likeness" />
    </AbsoluteFill>
  );
};

// 3b. The three shrine doors: Shiva (Rudreshwara), Vishnu (Vasudeva), Surya
const Lingam: React.FC<{k: number}> = ({k}) => (
  <g>
    <ellipse cx={0} cy={60} rx={80} ry={22} fill={PAL.basaltL} stroke={PAL.ink} strokeWidth={4} />
    <path d="M-80 60 L-70 30 L70 30 L80 60Z" fill={PAL.basalt} stroke={PAL.ink} strokeWidth={4} />
    <path d="M40 40 L110 46 L110 58 L70 58Z" fill={PAL.basalt} stroke={PAL.ink} strokeWidth={4} />
    <path d="M-36 30 L-36 -40 Q0 -90 36 -40 L36 30Z" fill={PAL.basalt} stroke={PAL.ink} strokeWidth={4} />
    <path d="M-24 -20 L24 -20 M-24 -8 L24 -8 M-24 4 L24 4" stroke="#F2F2F2" strokeWidth={5} opacity={k} />
    <circle cx={0} cy={-6} r={6} fill={PAL.rose} opacity={k} />
    {[-1, 0, 1].map((d) => <path key={d} d={`M${d * 24} -58 q${d * 14} -26 ${d * 4} -40`} stroke={PAL.grass} strokeWidth={10} fill="none" strokeLinecap="round" opacity={k} />)}
  </g>
);
const ShankhaChakra: React.FC<{t: number; k: number}> = ({t, k}) => (
  <g>
    <g transform={`translate(-60 -10) rotate(${t * 40})`}><circle r={44} fill="none" stroke={PAL.gold} strokeWidth={10} />{Array.from({length: 8}).map((_, i) => <path key={i} d="M0 0 L0 -40" stroke={PAL.gold} strokeWidth={6} transform={`rotate(${i * 45})`} />)}<circle r={10} fill={PAL.gold} /></g>
    <g transform="translate(64 -10)"><path d="M-20 40 Q-44 0 -10 -40 Q30 -50 34 -10 Q36 24 -20 40Z" fill="#FFF6E8" stroke={PAL.ink} strokeWidth={4} /><path d="M-6 -30 Q16 -20 14 0" fill="none" stroke={PAL.ink} strokeWidth={3} /></g>
    {/* namam */}
    <path d="M-16 40 L-16 80 M16 40 L16 80" stroke="#fff" strokeWidth={8} opacity={k} /><path d="M0 44 L0 84" stroke="#D93030" strokeWidth={6} opacity={k} />
  </g>
);
const SunDisc: React.FC<{t: number}> = ({t}) => (
  <g transform={`rotate(${t * 20})`}>
    {Array.from({length: 16}).map((_, i) => <path key={i} d="M0 -58 L10 -96 L-10 -96Z" fill={PAL.saffron} transform={`rotate(${i * 22.5})`} />)}
    <circle r={58} fill={PAL.gold} stroke={PAL.ink} strokeWidth={4} /><circle r={38} fill="#FFE27A" />
  </g>
);
// full-screen hero picture of the temple
const HeroTemple: React.FC<Ctx> = ({t, lt}) => (
  <AbsoluteFill>
    <Svg>
      <Sky t={t} />
      <g transform={`translate(540 1250) scale(${lerp(1.18, 1.08, e01(lt / 3))}) translate(-540 -1250)`}><Temple t={t} glow={[0.5, 0.5, 0.5]} /><Lawn t={t} /></g>
      <g transform="translate(860 1700) scale(0.42)"><Nandi t={t} shine={((lt * 0.5) % 1.4) / 1.4} /></g>
    </Svg>
    <BigTitle te="వెయ్యి స్తంభాల గుడి" y={150} o={(lt - 0.1) / 0.4} size={108} />
    <Kinetic lt={lt} at={0.5} y={330} size={46} words={[{w: 'హనుమకొండ'}, {w: '·'}, {w: 'క్రీ.శ. 1163', hi: true}]} step={0.3} />
  </AbsoluteFill>
);

// three big shrine towers: the trikuta (1, 2, 3)
const BigVimana: React.FC<{x: number; s: number; k: number; lit: number; t: number; sym: number}> = ({x, s, k, lit, t, sym}) => k <= 0 ? null : (
  <g transform={`translate(${x} 1380) scale(${s * backOut(k)})`}>
    <rect x={-170} y={-40} width={340} height={40} fill={PAL.stoneD} stroke={PAL.ink} strokeWidth={4} />
    <rect x={-150} y={-330} width={300} height={290} fill={PAL.stone} stroke={PAL.ink} strokeWidth={4} />
    {[-1, 1].map((d) => <rect key={d} x={d * 110 - 14} y={-320} width={28} height={280} fill={PAL.basalt} />)}
    <path d="M-62 -40 L-62 -220 Q0 -280 62 -220 L62 -40Z" fill="#2A1C1A" stroke={PAL.ink} strokeWidth={4} />
    <path d="M-62 -40 L-62 -220 Q0 -280 62 -220 L62 -40Z" fill="#FFD77A" opacity={0.75 * lit} />
    <g transform="translate(0 -120) scale(0.55)" opacity={0.3 + 0.7 * lit}>{sym === 0 ? <Lingam k={lit} /> : sym === 1 ? <ShankhaChakra t={t} k={lit} /> : <SunDisc t={t} />}</g>
    {Array.from({length: 6}).map((_, i) => { const w = 320 - i * 44, y = -330 - (i + 1) * 60; const n = Math.max(1, Math.floor(w / 70)); return <g key={i}><rect x={-w / 2} y={y} width={w} height={60} fill={i % 2 ? PAL.stoneL : PAL.stone} stroke={PAL.ink} strokeWidth={4} />{Array.from({length: n}).map((_, j) => <path key={j} d={`M${-w / 2 + (j + 0.5) * (w / n) - 14} ${y + 52} l14 -30 l14 30Z`} fill={PAL.stoneD} />)}</g>; })}
    <path d="M-50 -690 Q0 -770 50 -690Z" fill={PAL.stoneD} stroke={PAL.ink} strokeWidth={4} />
    <path d="M0 -760 l-14 0 l14 -50 l14 50z" fill={PAL.gold} stroke={PAL.ink} strokeWidth={3} />
    {lit > 0 && <circle cx={0} cy={-400} r={260} fill="#FFE7A0" opacity={0.22 * lit} />}
  </g>
);
const Trikuta: React.FC<Ctx & {numAt: number}> = ({t, lt, numAt}) => {
  const k = [0, 1, 2].map((i) => e01((lt - 0.2 - i * 0.35) / 0.5));
  const lit = [0, 1, 2].map((i) => e01((lt - numAt - i * 0.45) / 0.35));
  const xs = [190, 540, 890], sc = [0.7, 0.9, 0.7];
  return (
    <AbsoluteFill>
      <Svg>
        <Sky t={t} />
        <Lawn t={t} />
        {[0, 2, 1].map((i) => <BigVimana key={i} x={xs[i]} s={sc[i]} k={k[i]} lit={lit[i]} t={t} sym={i} />)}
      </Svg>
      <BigTitle te="త్రికూటాలయం" y={120} o={(lt - 3.1) / 0.4} size={116} />
      <Kinetic lt={lt} at={0.1} y={150} size={54} words={[{w: 'అసలైన'}, {w: 'ప్రత్యేకత', hi: true}, {w: 'ఏంటో'}, {w: 'తెలుసా?'}]} step={0.3} out={2.9} />
      {xs.map((x, i) => { const b = backOut((lt - numAt - i * 0.45) / 0.35); return b > 0 ? <div key={i} style={{position: 'absolute', left: x - 50, top: 1440, width: 100, height: 100, borderRadius: 50, background: PAL.hi, border: `6px solid ${PAL.ink}`, textAlign: 'center', fontFamily: brand.font, fontWeight: 900, fontSize: 64, lineHeight: '88px', color: PAL.ink, transform: `scale(${b})`}}>{i + 1}</div> : null; })}
      <Sticker x={540} y={1700} te="3 గర్భగుడులు" en="THREE SANCTUMS" bg={PAL.teal} o={(lt - numAt - 1.0) / 0.4} rot={-2} size={50} />
    </AbsoluteFill>
  );
};

// a whole screen for each god
const Deity: React.FC<Ctx & {who: 0 | 1 | 2}> = ({t, lt, who}) => {
  const L = [{te: 'శివుడు', en: 'RUDRESHWARA', bg: PAL.rose}, {te: 'విష్ణువు', en: 'VASUDEVA', bg: PAL.teal}, {te: 'సూర్యుడు', en: 'SURYA', bg: PAL.saffron}][who];
  return (
    <AbsoluteFill>
      <Svg><g transform={`translate(540 960) scale(${lerp(1.08, 1, e01(lt / 2.2))}) translate(-540 -960)`}>{who === 0 ? <ShivaFig t={t} /> : who === 1 ? <VishnuFig t={t} /> : <SuryaFig t={t} />}</g></Svg>
      <Sticker x={540} y={1790} te={L.te} en={L.en} bg={L.bg} o={(lt - 0.2) / 0.35} rot={-2} size={60} />
    </AbsoluteFill>
  );
};

// the three traditions joined in one picture
const Unite: React.FC<Ctx & {oneAt: number}> = ({t, lt, oneAt}) => {
  const C: [number, number][] = [[270, 640], [810, 640], [540, 1150]];
  const names = ['శైవం', 'వైష్ణవం', 'సూర్య ఆరాధన'];
  const line = e01((lt - 1.4) / 1.2), one = e01((lt - oneAt) / 0.6);
  const fig = (i: number) => i === 0 ? <ShivaFig t={t} /> : i === 1 ? <VishnuFig t={t} /> : <SuryaFig t={t} />;
  return (
    <AbsoluteFill>
      <Svg>
        <Sky t={t} />
        <Lawn t={t} />
        <g opacity={0.35 + 0.65 * one} transform="translate(540 1500) scale(0.62) translate(-540 -1250)"><Temple t={t} glow={[one, one, one]} /></g>
        <defs>{C.map(([x, y], i) => <clipPath key={i} id={`tp-med${i}`}><circle cx={x} cy={y} r={230} /></clipPath>)}</defs>
        {[[0, 1], [1, 2], [2, 0]].map(([a, b], i) => <path key={i} d={`M${C[a][0]} ${C[a][1]} L${C[b][0]} ${C[b][1]}`} stroke={PAL.hi} strokeWidth={14} strokeLinecap="round" strokeDasharray="1000" strokeDashoffset={1000 * (1 - e01(line * 3 - i))} />)}
        {C.map(([x, y], i) => <path key={i} d={`M${x} ${y} L540 1380`} stroke="#FFE7A0" strokeWidth={8} opacity={one} strokeDasharray="12 12" />)}
        {C.map(([x, y], i) => { const k = backOut((lt - i * 0.5) / 0.4); return k > 0 ? <g key={i} transform={`translate(${x} ${y}) scale(${k}) translate(${-x} ${-y})`}>
          <g clipPath={`url(#tp-med${i})`}><g transform={`translate(${x} ${y}) scale(0.42) translate(-540 -820)`}>{fig(i)}</g></g>
          <circle cx={x} cy={y} r={230} fill="none" stroke="#fff" strokeWidth={14} /><circle cx={x} cy={y} r={244} fill="none" stroke={PAL.gold} strokeWidth={8} />
        </g> : null; })}
      </Svg>
      {C.map(([x, y], i) => <Sticker key={i} x={x} y={y + 250} te={names[i]} bg={[PAL.rose, PAL.teal, PAL.saffron][i]} o={(lt - 0.2 - i * 0.5) / 0.35} rot={i === 1 ? 3 : -3} size={44} />)}
      <Kinetic lt={lt} at={2.4} y={140} size={54} words={[{w: 'మూడు'}, {w: 'సంప్రదాయాలు'}, {w: 'ఒకే', hi: true}, {w: 'చోట'}]} step={0.3} out={oneAt - 0.3} />
      <BigTitle te="ఒకే ఆలయ సముదాయం!" y={150} o={(lt - oneAt) / 0.4} size={86} />
    </AbsoluteFill>
  );
};

// 4a. Star-shaped foundation from above
const StarFoundation: React.FC<Ctx> = ({t, lt}) => {
  const S0 = 3.4, draw = e01((lt - S0) / 1.6), fill = e01((lt - S0 - 1.6) / 1.2);
  const star = Array.from({length: 48}).map((_, i) => { const a = (i / 48) * Math.PI * 2 - Math.PI / 2, r = i % 2 ? 360 : 430; return `${i ? 'L' : 'M'}${(540 + Math.cos(a) * r).toFixed(1)} ${(1000 + Math.sin(a) * r).toFixed(1)}`; }).join(' ') + 'Z';
  return (
    <AbsoluteFill>
      <Svg>
        {/* bare earth with worker dots */}
        <rect width={W} height={H} fill={PAL.earth} />
        {Array.from({length: 70}).map((_, i) => <circle key={i} cx={rnd(i, 2) * W} cy={rnd(i, 4) * H} r={6 + rnd(i, 6) * 14} fill={PAL.earthD} opacity={0.5} />)}
        <path d={star} fill={PAL.stoneL} opacity={fill} />
        {fill > 0 && [0.78, 0.56].map((s, i) => <path key={i} d={star} fill={i ? PAL.stone : PAL.stoneD} opacity={e01((lt - S0 - 2.0 - i * 0.4) / 0.5)} transform={`translate(540 1000) scale(${s}) translate(-540 -1000)`} stroke={PAL.ink} strokeWidth={4} />)}
        <path d={star} fill="none" stroke={PAL.hi} strokeWidth={10} strokeDasharray="6000" strokeDashoffset={6000 * (1 - draw)} strokeLinejoin="round" />
        {/* workers walking with blocks */}
        {Array.from({length: 10}).map((_, i) => { const a = (i / 10) * Math.PI * 2 + t * 0.2, r = 520 + 20 * Math.sin(i); return <g key={i} transform={`translate(${540 + Math.cos(a) * r} ${1000 + Math.sin(a) * r})`}><circle r={14} fill={PAL.ink} /><rect x={-14} y={-34} width={28} height={16} fill={PAL.stone} stroke={PAL.ink} strokeWidth={2} /></g>; })}
      </Svg>
      <Kinetic lt={lt} at={0.2} y={150} size={56} color={PAL.cream} words={[{w: 'ఆలయ'}, {w: 'నిర్మాణం'}, {w: 'కూడా'}, {w: 'అంతే'}, {w: 'అద్భుతం!', hi: true}]} step={0.3} out={3.2} />
      <BigTitle te="నక్షత్ర ఆకారం" y={120} o={(lt - S0) / 0.4} size={104} />
      <Sticker x={540} y={1640} te="పునాది" en="STAR-SHAPED PLATFORM" bg={PAL.teal} o={(lt - S0 - 0.8) / 0.4} rot={-2} />
    </AbsoluteFill>
  );
};

// 4b. Stone blocks hauled up a ramp; pillars, walls and roof slabs go up
const BuildScene: React.FC<Ctx & {dur: number}> = ({t, lt, dur}) => {
  const b = lerp(0.2, 1, e01((lt - 0.3) / (dur - 1)));
  const blockP = (t * 0.12) % 1;
  return (
    <AbsoluteFill>
      <Svg>
        <Sky t={t} />
        <g transform="translate(540 1150) scale(0.82) translate(-540 -1150)"><Temple t={t} b={b} /></g>
        <Lawn t={t} />
        {/* earthen ramp, a block on rollers and the rope team */}
        <path d={`M-40 ${GROUND + 260} L420 ${GROUND - 40} L470 ${GROUND - 40} L60 ${GROUND + 300}Z`} fill={PAL.earth} stroke={PAL.earthD} strokeWidth={4} />
        {(() => { const x = lerp(20, 380, blockP), y = lerp(GROUND + 240, GROUND - 40, blockP); return <g transform={`translate(${x} ${y}) rotate(-33)`}><rect x={-60} y={-70} width={120} height={70} fill={PAL.stone} stroke={PAL.ink} strokeWidth={4} />{[-40, 0, 40].map((d) => <circle key={d} cx={d} cy={6} r={9} fill={PAL.earthD} />)}<path d="M60 -40 L260 -40" stroke="#6B4A2A" strokeWidth={5} /></g>; })()}
        {[0, 1, 2].map((i) => { const x = lerp(20, 380, blockP), y = lerp(GROUND + 240, GROUND - 40, blockP); const k = 190 + i * 70; return <Puller key={i} x={x + k * 0.84} y={y - k * 0.54 + 90} t={t} ph={i} />; })}
      </Svg>
      <Kinetic lt={lt} at={0.2} y={150} size={58} words={[{w: 'భారీ'}, {w: 'రాతి', hi: true}, {w: 'బండలతో'}]} step={0.3} />
      <Kinetic lt={lt} at={1.4} y={260} size={44} words={[{w: 'స్తంభాలు'}, {w: '·'}, {w: 'గోడలు'}, {w: '·'}, {w: 'పైకప్పులు'}]} step={0.3} />
    </AbsoluteFill>
  );
};

// 4c. Sculptors carve a pillar, ring by ring
const Carving: React.FC<Ctx & {dur: number}> = ({t, lt, dur}) => {
  const c = e01((lt - 0.3) / (dur - 1.2));
  const top = 420, bot = 1500;
  return (
    <AbsoluteFill>
      <Svg>
        <Sky t={t} />
        <Lawn t={t} />
        {/* the pillar: rough stone turning into a polished, lathe-turned basalt pillar from the bottom up */}
        <rect x={420} y={top} width={240} height={bot - top} fill={PAL.stoneD} stroke={PAL.ink} strokeWidth={4} />
        <g clipPath="url(#tp-carve)">
          <rect x={420} y={top} width={240} height={bot - top} fill={PAL.basalt} />
          {Array.from({length: 7}).map((_, i) => { const y = bot - 80 - i * 150; return <g key={i}><ellipse cx={540} cy={y} rx={150} ry={26} fill={PAL.basaltL} stroke={PAL.ink} strokeWidth={3} /><path d={`M440 ${y - 60} q100 30 200 0`} fill="none" stroke={PAL.basaltL} strokeWidth={5} /></g>; })}
          <rect x={445} y={top} width={22} height={bot - top} fill="#fff" opacity={0.2} />
        </g>
        <defs><clipPath id="tp-carve"><rect x={380} y={lerp(bot, top, c)} width={320} height={bot - top} /></clipPath></defs>
        <path d={`M400 ${lerp(bot, top, c)} L680 ${lerp(bot, top, c)}`} stroke={PAL.hi} strokeWidth={6} strokeDasharray="14 10" />
        <Sculptor x={300} y={1560} t={t} s={1.3} block={false} />
        <Sculptor x={780} y={1560} t={t} s={1.3} flip ph={1.7} block={false} />
        {Array.from({length: 10}).map((_, i) => { const u = (t * 1.5 + i / 10) % 1; return <circle key={i} cx={540 + (rnd(i, 3) - 0.5) * 320 * u} cy={lerp(bot, top, c) + 200 * u * u - 60 * u} r={5} fill={PAL.stoneL} opacity={1 - u} />; })}
      </Svg>
      <Kinetic lt={lt} at={0.2} y={150} size={70} words={[{w: 'శిల్పులు', hi: true}]} />
      <Kinetic lt={lt} at={1.0} y={260} size={44} words={[{w: 'ఒక్కో'}, {w: 'స్తంభం…'}, {w: 'చేతితో'}, {w: 'చెక్కారు', hi: true}]} step={0.3} />
    </AbsoluteFill>
  );
};

// 4d. No modern machinery
const NoMachines: React.FC<Ctx> = ({t, lt}) => (
  <AbsoluteFill>
    <Svg>
      <Sky t={t} />
      <g transform={`translate(540 1150) scale(${lerp(0.9, 0.95, e01(lt / 3))}) translate(-540 -1150)`}><Temple t={t} /></g>
      <Lawn t={t} />
      <NoMachine x={540} y={1610} o={(lt - 0.3) / 0.35} />
    </Svg>
    <Kinetic lt={lt} at={0.2} y={170} size={60} words={[{w: 'modern'}, {w: 'machinery'}, {w: 'లేకుండానే!', hi: true}]} step={0.3} />
  </AbsoluteFill>
);

// 5a. The monolithic Nandi
const NANDI_BODY = 'M-330 40 Q-350 -40 -300 -110 Q-250 -160 -150 -170 Q-40 -176 40 -200 Q90 -270 150 -262 Q200 -250 212 -196 Q236 -214 262 -210 Q300 -200 318 -150 Q336 -104 342 -70 Q346 -48 322 -42 Q296 -40 280 -66 Q262 -60 246 -40 Q220 -6 196 24 L180 60 L-300 60 Q-330 56 -330 40Z';
const Nandi: React.FC<{t: number; shine: number}> = ({t, shine}) => (
  <g>
    <defs>
      <radialGradient id="tp-bas" cx="0.45" cy="0.2" r="0.9"><stop offset="0" stopColor="#6E676C" /><stop offset="0.45" stopColor="#343034" /><stop offset="1" stopColor="#141214" /></radialGradient>
      <linearGradient id="tp-shine" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#fff" stopOpacity={0} /><stop offset="0.5" stopColor="#fff" stopOpacity={0.5} /><stop offset="1" stopColor="#fff" stopOpacity={0} /></linearGradient>
      <clipPath id="tp-nandi"><path d={NANDI_BODY} /></clipPath>
    </defs>
    {/* pedestal with carved bands */}
    <rect x={-380} y={60} width={760} height={60} fill={PAL.stone} stroke={PAL.ink} strokeWidth={5} />
    <rect x={-400} y={120} width={800} height={24} fill={PAL.stoneD} stroke={PAL.ink} strokeWidth={4} />
    <rect x={-420} y={144} width={840} height={56} fill={PAL.stone} stroke={PAL.ink} strokeWidth={5} />
    {Array.from({length: 18}).map((_, i) => <path key={i} d={`M${-370 + i * 42} 78 l16 24 l16 -24`} stroke={PAL.stoneD} strokeWidth={4} fill="none" />)}
    <ellipse cx={-20} cy={62} rx={330} ry={14} fill="#000" opacity={0.3} />
    {/* the seated bull: one block of polished black basalt */}
    <path d={NANDI_BODY} fill="url(#tp-bas)" stroke={PAL.ink} strokeWidth={6} />
    {/* haunch and the folded hind leg */}
    <path d="M-300 20 Q-310 -90 -200 -100 Q-110 -100 -100 0 Q-110 50 -180 56" fill="none" stroke="#5A5458" strokeWidth={5} />
    <path d="M-200 60 Q-150 30 -90 44 Q-70 56 -90 62Z" fill="#3A3538" stroke={PAL.ink} strokeWidth={4} />
    {/* forelegs folded under the chest, hooves forward */}
    <path d="M60 30 Q140 20 210 40 Q232 50 226 62 L60 62Z" fill="#3A3538" stroke={PAL.ink} strokeWidth={4} />
    <path d="M196 40 l26 4 l4 18 l-30 0Z" fill="#1A1718" />
    {/* dewlap folds */}
    <path d="M200 -60 Q170 -10 120 20 M216 -40 Q190 10 150 34" stroke="#5A5458" strokeWidth={4} fill="none" />
    {/* the hump */}
    <path d="M40 -200 Q70 -250 130 -258" stroke="#8A8388" strokeWidth={7} fill="none" strokeLinecap="round" />
    {/* head: horns, ear, eye, nostril, mouth */}
    <path d="M246 -214 Q238 -270 270 -290" stroke="#1A1718" strokeWidth={18} fill="none" strokeLinecap="round" />
    <path d="M276 -208 Q292 -262 324 -270" stroke="#1A1718" strokeWidth={16} fill="none" strokeLinecap="round" />
    <path d="M236 -190 Q186 -206 164 -180 Q196 -170 236 -176Z" fill="#3A3538" stroke={PAL.ink} strokeWidth={4} />
    <path d="M276 -150 q14 -10 26 0 q-12 8 -26 0Z" fill="#E8E2DA" stroke={PAL.ink} strokeWidth={2} /><circle cx={290} cy={-150} r={4} fill={PAL.ink} />
    <ellipse cx={330} cy={-64} rx={7} ry={5} fill="#0E0C0D" />
    <path d="M300 -46 Q320 -40 336 -50" stroke={PAL.ink} strokeWidth={3} fill="none" />
    <path d="M262 -206 Q300 -196 316 -154" stroke="#8A8388" strokeWidth={5} fill="none" />
    {/* carved ornaments: bell collar, chains, the saddle cloth */}
    <path d="M196 -176 Q168 -90 178 -20" stroke={GOLDB} strokeWidth={12} fill="none" />
    {Array.from({length: 5}).map((_, i) => <g key={i} transform={`translate(${192 - i * 4} ${-150 + i * 30})`}><path d="M-10 0 Q0 -12 10 0 L12 14 L-12 14Z" fill={GOLDB} stroke={PAL.ink} strokeWidth={2} /></g>)}
    <path d="M-160 -168 Q-60 -186 30 -196 L20 -40 Q-70 -20 -150 -30Z" fill="#3E393C" stroke={GOLDB} strokeWidth={6} />
    <path d="M-150 -60 Q-70 -50 24 -70" stroke={GOLDB} strokeWidth={4} fill="none" strokeDasharray="10 8" />
    {Array.from({length: 6}).map((_, i) => <circle key={i} cx={-130 + i * 30} cy={-34 + Math.sin(i) * 3} r={8} fill={GOLDB} stroke={PAL.ink} strokeWidth={2} />)}
    {/* tail curled over the haunch */}
    <path d="M-326 10 Q-350 60 -300 64 Q-250 60 -232 30" stroke="#1A1718" strokeWidth={10} fill="none" strokeLinecap="round" />
    {/* marigold garland offered */}
    {Array.from({length: 9}).map((_, i) => { const a = Math.PI * (0.1 + 0.8 * i / 8); return <circle key={i} cx={200 + Math.cos(a) * 44} cy={-120 + Math.sin(a) * 60} r={12} fill={i % 2 ? PAL.saffron : '#FFB020'} />; })}
    {/* polished shine sweeping across */}
    <g clipPath="url(#tp-nandi)"><rect x={-600 + shine * 1100} y={-300} width={180} height={400} fill="url(#tp-shine)" transform="skewX(-20)" /></g>
  </g>
);
const NandiScene: React.FC<Ctx> = ({t, lt}) => (
  <AbsoluteFill>
    <Svg>
      <Sky t={t} />
      <g opacity={0.5} transform="translate(540 1150) scale(0.7) translate(-540 -1150)"><Temple t={t} /></g>
      <Lawn t={t} />
      <g transform={`translate(540 1430) scale(${lerp(1.15, 1.25, e01(lt / 5))})`}><Nandi t={t} shine={((lt * 0.45) % 1.4) / 1.4} /></g>
    </Svg>
    <Kinetic lt={lt} at={0.1} y={150} size={52} words={[{w: 'ఇక్కడ'}, {w: 'మరో'}, {w: 'అద్భుతం…', hi: true}]} step={0.3} out={1.5} />
    <Kinetic lt={lt} at={1.65} y={150} size={60} words={[{w: 'ఒకే'}, {w: 'రాతితో', hi: true}, {w: 'చెక్కిన'}, {w: 'భారీ'}, {w: 'నంది!'}]} step={0.28} />
    <Sticker x={540} y={1800} te="ఏకశిల" en="ONE SINGLE STONE" bg={PAL.basalt} o={(lt - 2.4) / 0.4} rot={-2} size={44} />
  </AbsoluteFill>
);

// 5b. A forest of pillars: the camera moves through the hall
const Colonnade: React.FC<Ctx> = ({t, lt}) => {
  return (
    <AbsoluteFill>
      <Svg>
        <defs><linearGradient id="tp-hall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4A3430" /><stop offset="0.5" stopColor="#8A6050" /><stop offset="1" stopColor="#3A2824" /></linearGradient><linearGradient id="tp-ceil" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#24161A" /><stop offset="0.75" stopColor="#24161A" stopOpacity={0.9} /><stop offset="1" stopColor="#24161A" stopOpacity={0} /></linearGradient></defs>
        <rect width={W} height={H} fill="url(#tp-hall)" />
        <circle cx={540} cy={900} r={200} fill="#FFD9A0" opacity={0.6} />
        {[0.32, 0.46, 0.66, 1].map((sc, l) => { const gap = 300 * sc, off = (lt * 160 * sc) % gap, y0 = 960 - 760 * sc + (sc === 1 ? 240 : 0), y1 = 960 + 820 * sc, w = 96 * sc; return <g key={l}>
          <rect x={0} y={y0 - 40 * sc} width={W} height={40 * sc} fill={PAL.basalt} opacity={0.5 + 0.5 * sc} />
          {Array.from({length: Math.ceil(W / gap) + 2}).map((_, k) => { const x = k * gap - off - gap / 2 + (l % 2) * gap / 2; return <g key={k}><rect x={x - w / 2} y={y0} width={w} height={y1 - y0} fill={PAL.basalt} />{[0.2, 0.45, 0.7].map((f) => <ellipse key={f} cx={x} cy={y0 + (y1 - y0) * f} rx={w * 0.78} ry={16 * sc} fill={PAL.basaltL} stroke={PAL.ink} strokeWidth={2} />)}<rect x={x - w / 2 + 8 * sc} y={y0} width={10 * sc} height={y1 - y0} fill="#fff" opacity={0.18} /></g>; })}
          {l < 3 && <rect width={W} height={H} fill="#8A6050" opacity={0.28} />}
        </g>; })}
        <rect width={W} height={460} fill="url(#tp-ceil)" />
        {Array.from({length: 5}).map((_, i) => <path key={i} d={`M${440 + i * 50} 0 L${300 + i * 120} 1920 L${340 + i * 120} 1920 L${460 + i * 50} 0Z`} fill="#FFE8B8" opacity={0.06} />)}
      </Svg>
      <Kinetic lt={lt} at={2.1} y={150} size={54} color={PAL.cream} words={[{w: 'గొప్పతనం'}, {w: 'స్తంభాల్లోనే'}, {w: 'కాదు…'}]} step={0.3} out={4.6} />
      <Kinetic lt={lt} at={4.9} y={150} size={56} color={PAL.cream} words={[{w: 'ప్రతి'}, {w: 'రాయిలో'}, {w: 'శిల్పుల'}, {w: 'ప్రతిభ', hi: true}]} step={0.3} />
    </AbsoluteFill>
  );
};

// 5c. Dusk: nine centuries; Telangana's pride; comment prompt
const Dusk: React.FC<Ctx & {prideAt: number; askAt: number}> = ({t, lt, prideAt, askAt}) => (
  <AbsoluteFill>
    <Svg>
      <Sky t={t} dusk={1} />
      <g transform={`translate(540 1150) scale(${lerp(1.1, 0.95, e01(lt / 8))}) translate(-540 -1150)`}><Temple t={t} lamps={e01((lt - 0.4) / 3)} dusk={1} glow={[1, 1, 1]} /></g>
      <Lawn t={t} dusk={1} />
    </Svg>
    <div style={{position: 'absolute', top: 130, left: 0, right: 0, textAlign: 'center', opacity: e01((lt - 0.2) / 0.4) * (1 - e01((lt - prideAt + 0.3) / 0.3))}}>
      <div style={{fontFamily: brand.font, fontWeight: 900, fontSize: 130, color: PAL.cream, textShadow: `6px 6px 0 ${PAL.ink}`}}>~900</div>
      <div style={{fontFamily: TE, fontWeight: 900, fontSize: 56, color: PAL.hi, WebkitTextStroke: `6px ${PAL.ink}`, paintOrder: 'stroke fill'}}>తొమ్మిది శతాబ్దాలు</div>
    </div>
    <BigTitle te="మన తెలంగాణ గర్వం!" y={140} o={(lt - prideAt) / 0.4} size={96} />
    {lt > askAt && <div style={{position: 'absolute', left: 540, top: 1640, transform: `translate(-50%,-50%) scale(${backOut((lt - askAt) / 0.4)})`, background: '#fff', borderRadius: 30, padding: '18px 34px', boxShadow: '0 10px 0 rgba(0,0,0,.3)', whiteSpace: 'nowrap', textAlign: 'center'}}>
      <div style={{fontFamily: TE, fontWeight: 900, fontSize: 44, color: PAL.ink}}>మీరు వెళ్లారా? 🛕</div>
      <div style={{fontFamily: TE, fontWeight: 800, fontSize: 34, color: PAL.rose}}>Comment చేయండి <span style={{display: 'inline-block', transform: `translateY(${6 * Math.sin(t * 6)}px)`}}>👇</span></div>
    </div>}
  </AbsoluteFill>
);

const EndCard: React.FC<Ctx> = ({t, lt}) => (
  <AbsoluteFill>
    <Svg><Sky t={t} dusk={1} /><Temple t={t} lamps={1} dusk={1} glow={[1, 1, 1]} /><Lawn t={t} dusk={1} /></Svg>
    <AbsoluteFill style={{background: 'linear-gradient(rgba(42,26,26,0) 45%, rgba(42,26,26,.88) 62%)'}} />
    <div style={{position: 'absolute', top: 1180, left: 60, right: 60, textAlign: 'center', fontFamily: TE, fontWeight: 900, fontSize: 60, color: PAL.cream, lineHeight: 1.3, opacity: e01((lt - 0.2) / 0.4)}}>మన తెలంగాణ చరిత్ర – మన గర్వం ❤️</div>
    <div style={{position: 'absolute', top: 1370, left: 0, right: 0, textAlign: 'center', opacity: e01((lt - 0.6) / 0.4)}}>
      <div style={{display: 'inline-block', background: '#fff', color: PAL.ink, borderRadius: 40, padding: '10px 34px', fontFamily: brand.font, fontWeight: 900, fontSize: 44}}>Indian State Stories</div>
      <div style={{marginTop: 16, fontFamily: brand.font, fontWeight: 800, fontSize: 42, color: PAL.cream}}>Follow @indian.state.stories</div>
    </div>
    <div style={{position: 'absolute', bottom: 120, left: 50, right: 50, textAlign: 'center', fontFamily: brand.font, fontWeight: 600, fontSize: 20, color: 'rgba(255,243,230,.8)', lineHeight: 1.45, opacity: e01((lt - 1) / 0.5)}}>
      Temple, people and symbols are illustrations, not to scale · Satellite: Sentinel-2 cloudless 2020 by EOX (contains modified Copernicus Sentinel data) · Borders: DataMeet (CC BY 4.0)
    </div>
  </AbsoluteFill>
);

// ---------- timeline (synced to the cleaned voice) ----------
const T = {hook: 0, king: 14.5, map: 20.03, hero: 22.22, vision: 25.32, trikuta: 33.32, shiva: 40.75, vishnu: 42.93, surya: 45.72, unite: 48.39, star: 60.04, build: 67.21, carve: 72.95, nomach: 79.48, nandi: 82.68, hall: 86.72, dusk: 94.86, end: 106.5, out: 110};
type Tr = 'cut' | 'iris' | 'slide' | 'wipe' | 'fade';
type Shot = {from: number; tr?: Tr; at?: [number, number]; render: (c: Ctx) => React.ReactNode};
const SHOTS: Shot[] = [
  {from: T.hook, render: (c) => <Hook {...c} />},
  {from: T.king, tr: 'iris', at: [540, 960], render: (c) => <KingScene {...c} part={1} dur={T.map - T.king} />},
  {from: T.map, tr: 'slide', render: (c) => <MapScene {...c} />},
  {from: T.hero, tr: 'iris', at: [540, 960], render: (c) => <HeroTemple {...c} />},
  {from: T.vision, tr: 'wipe', render: (c) => <KingScene {...c} part={2} dur={T.trikuta - T.vision} />},
  {from: T.trikuta, tr: 'iris', at: [540, 1000], render: (c) => <Trikuta {...c} numAt={5.15} />},
  {from: T.shiva, tr: 'slide', render: (c) => <Deity {...c} who={0} />},
  {from: T.vishnu, tr: 'slide', render: (c) => <Deity {...c} who={1} />},
  {from: T.surya, tr: 'slide', render: (c) => <Deity {...c} who={2} />},
  {from: T.unite, tr: 'iris', at: [540, 900], render: (c) => <Unite {...c} oneAt={8.6} />},
  {from: T.star, tr: 'slide', render: (c) => <StarFoundation {...c} />},
  {from: T.build, tr: 'wipe', render: (c) => <BuildScene {...c} dur={T.carve - T.build} />},
  {from: T.carve, tr: 'iris', at: [540, 900], render: (c) => <Carving {...c} dur={T.nomach - T.carve} />},
  {from: T.nomach, tr: 'cut', render: (c) => <NoMachines {...c} />},
  {from: T.nandi, tr: 'fade', render: (c) => <NandiScene {...c} />},
  {from: T.hall, tr: 'iris', at: [540, 900], render: (c) => <Colonnade {...c} />},
  {from: T.dusk, tr: 'fade', render: (c) => <Dusk {...c} prideAt={6.9} askAt={8.9} />},
  {from: T.end, tr: 'slide', render: (c) => <EndCard {...c} />},
];
const XF = 0.45;
const enter = (tr: Tr, k: number, at: [number, number] = [540, 960]): React.CSSProperties => {
  switch (tr) {
    case 'iris': return {clipPath: `circle(${k * 120}% at ${(at[0] / W) * 100}% ${(at[1] / H) * 100}%)`};
    case 'slide': return {transform: `translateX(${(1 - k) * 100}%)`};
    case 'wipe': return {clipPath: `inset(${(1 - k) * 100}% 0 0 0)`};
    case 'fade': return {opacity: k};
    default: return {};
  }
};
export const ThousandPillars: React.FC = () => {
  useTeluguFont();
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  return (
    <AbsoluteFill style={{background: PAL.ink, overflow: 'hidden'}}>
      <Audio src={staticFile('thousand/narration.m4a')} />
      {SHOTS.map((s, i) => {
        const tr = s.tr ?? 'cut', xf = tr === 'cut' ? 0 : XF;
        const end = i + 1 < SHOTS.length ? SHOTS[i + 1].from : T.out + 1;
        if (t < s.from - xf || t >= end) return null;
        const k = xf ? e01((t - (s.from - xf)) / xf) : 1;
        const punch = tr === 'cut' && i > 0 ? 1 + 0.06 * (1 - e01((t - s.from) / 0.3)) : 1;
        return <AbsoluteFill key={i} style={{...enter(tr, k, s.at), ...(punch !== 1 ? {transform: `scale(${punch})`} : {})}}>{s.render({t, lt: t - s.from})}</AbsoluteFill>;
      })}
      <Handle from={0.3} outroSeconds={T.out - T.end} />
    </AbsoluteFill>
  );
};

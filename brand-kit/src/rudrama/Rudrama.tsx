import React from 'react';
import {AbsoluteFill, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {brand} from '../brand';
import {Handle} from '../Handle';
import {TE, W, H, e01, rnd, useTeluguFont} from '../godavari/paint';
import {STATES} from '../godavari3d/data';
import {Face} from '../thousand/Deities';

// Video 14: Rudramadevi, the Kakatiya queen who ruled as "Rudradeva Maharaja". Silent draft on placeholder
// timings until the voice is recorded (videos/14-rudramadevi/script.md). People are illustrations, no real likeness.
export const RD_FPS = 30;
export const RD_FRAMES = Math.round(56 * RD_FPS);

// crimson and gold dusk over Orugallu (a different look from the last two episodes)
const PAL = {ink: '#2A1414', hi: '#FFD23F', gold: '#F2B33D', goldD: '#B8862A', crimson: '#A3243A', crimsonD: '#6E1526', saffron: '#F08A24', stone: '#B9A79A', stoneD: '#857264', stoneL: '#DCCFC4', earth: '#C08456', earthD: '#8E5A36', grass: '#7A8F4A', cream: '#FFF3E6', skin: '#C98E62', sea: '#3E8FA0', seaD: '#2A6676'};
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const cl = (x: number) => Math.max(0, Math.min(1, x));
const backOut = (x: number) => { if (x <= 0) return 0; if (x >= 1) return 1; const u = x - 1; return 1 + 2.7 * u * u * u + 1.7 * u * u; };
type Ctx = {t: number; lt: number};

// ---------- type: texts stay in the sky or on the ground, off the figures ----------
type Wd = {w: string; hi?: boolean};
const Kinetic: React.FC<{words: Wd[]; lt: number; at?: number; step?: number; y: number; size?: number; color?: string; out?: number}> = ({words, lt, at = 0, step = 0.25, y, size = 62, color = PAL.cream, out = 99}) => (
  <div style={{position: 'absolute', left: 80, right: 80, top: y, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '6px 18px', opacity: 1 - e01((lt - out) / 0.3)}}>
    {words.map((w, i) => { const k = backOut((lt - at - i * step) / 0.35); return (
      <span key={i} style={{fontFamily: TE, fontWeight: 900, fontSize: size, lineHeight: 1.25, color, textShadow: `0 4px 0 ${PAL.ink}`, transform: `translateY(${(1 - k) * 40}px) scale(${0.6 + 0.4 * k})`, opacity: cl(k * 2), display: 'inline-block', position: 'relative'}}>
        {w.hi && <span style={{position: 'absolute', left: -6, right: -6, bottom: 6, height: size * 0.36, background: PAL.crimson, borderRadius: 6, transform: `scaleX(${e01((lt - at - i * step - 0.2) / 0.3)})`, transformOrigin: 'left', zIndex: -1}} />}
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

// ---------- world: dusk sky, Orugallu fort wall, ground ----------
const GROUND = 1340;
const Sky: React.FC<{t: number; night?: number}> = ({t, night = 0}) => (
  <>
    <defs><linearGradient id="rd-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={night ? '#3A1420' : '#7A1E2E'} /><stop offset="0.5" stopColor={night ? '#8A2A2A' : '#D9542E'} /><stop offset="1" stopColor={night ? '#D9742E' : '#F6B04A'} /></linearGradient></defs>
    <rect width={W} height={H} fill="url(#rd-sky)" />
    <circle cx={780} cy={880} r={150} fill="#FFD27A" opacity={0.9} />
    {Array.from({length: 4}).map((_, i) => <path key={i} d={`M${(i * 320 + t * 10) % 1400 - 200} ${260 + i * 110} q60 -30 120 0 q40 -20 80 0`} fill="none" stroke="#FFD9A8" strokeWidth={5} opacity={0.35} />)}
  </>
);
const FortWall: React.FC<{y?: number; dark?: number}> = ({y = GROUND, dark = 0}) => (
  <g>
    <rect x={0} y={y - 180} width={W} height={180} fill={dark ? '#4A3A34' : PAL.stoneD} />
    {Array.from({length: 14}).map((_, i) => <rect key={i} x={i * 80} y={y - 230} width={50} height={52} fill={dark ? '#4A3A34' : PAL.stoneD} />)}
    {Array.from({length: 40}).map((_, i) => <rect key={i} x={(i % 10) * 110 + (Math.floor(i / 10) % 2) * 55} y={y - 170 + Math.floor(i / 10) * 42} width={100} height={36} fill="none" stroke={dark ? '#3A2C28' : '#6E5C50'} strokeWidth={3} />)}
  </g>
);
const Ground: React.FC<{t: number}> = ({t}) => (
  <>
    <rect x={0} y={GROUND} width={W} height={H - GROUND} fill={PAL.earth} />
    {Array.from({length: 24}).map((_, i) => <ellipse key={i} cx={rnd(i, 3) * W} cy={GROUND + 40 + rnd(i, 5) * 540} rx={20 + rnd(i, 7) * 40} ry={8} fill={PAL.earthD} opacity={0.5} />)}
    {Array.from({length: 16}).map((_, i) => { const x = rnd(i, 9) * W, y = GROUND + 30 + rnd(i, 4) * 560; return <path key={i} d={`M${x} ${y} q4 -20 ${4 + Math.sin(t * 2 + i) * 4} -30`} stroke={PAL.grass} strokeWidth={5} fill="none" strokeLinecap="round" />; })}
  </>
);

// the Kakatiya Kala Thoranam (the stone gateway of Warangal fort), illustration
const Thoranam: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[-1, 1].map((d) => <g key={d}>
      <rect x={d * 190 - 34} y={-560} width={68} height={560} fill={PAL.stone} stroke={PAL.ink} strokeWidth={5} />
      {[0.2, 0.45, 0.7].map((f) => <rect key={f} x={d * 190 - 44} y={-560 * (1 - f)} width={88} height={22} fill={PAL.stoneD} stroke={PAL.ink} strokeWidth={3} />)}
      {/* bracket and the hamsa (swan) on top */}
      <path d={`M${d * 190 - 34} -560 L${d * 190 + d * 90} -600 L${d * 190 + d * 90} -574 L${d * 190 + 34 * d} -530Z`} fill={PAL.stoneL} stroke={PAL.ink} strokeWidth={4} />
      <g transform={`translate(${d * 250} -640) scale(${d} 1)`}><ellipse cx={0} cy={0} rx={40} ry={24} fill={PAL.stoneL} stroke={PAL.ink} strokeWidth={4} /><path d="M30 -6 Q56 -40 38 -62 Q58 -58 54 -36" fill="none" stroke={PAL.ink} strokeWidth={8} strokeLinecap="round" /><path d="M-34 -6 q-24 -14 -20 -34 q12 10 24 14" fill={PAL.stoneL} stroke={PAL.ink} strokeWidth={4} /></g>
    </g>)}
    {/* lintel and the carved top */}
    <rect x={-300} y={-600} width={600} height={50} fill={PAL.stoneD} stroke={PAL.ink} strokeWidth={5} />
    <path d="M-260 -600 Q-200 -700 -120 -680 Q-60 -760 0 -740 Q60 -760 120 -680 Q200 -700 260 -600Z" fill={PAL.stone} stroke={PAL.ink} strokeWidth={5} />
    <path d="M-200 -610 Q-140 -670 -80 -660 Q-40 -710 0 -700 Q40 -710 80 -660 Q140 -670 200 -610" fill="none" stroke={PAL.stoneD} strokeWidth={6} />
    <circle cx={0} cy={-690} r={22} fill={PAL.stoneL} stroke={PAL.ink} strokeWidth={4} />
    {Array.from({length: 11}).map((_, i) => <circle key={i} cx={-250 + i * 50} cy={-575} r={8} fill={PAL.stoneL} />)}
  </g>
);

// ---------- people (illustrations) ----------
// the queen standing: crown, braid, saree in warrior style, sword and shield
const Queen: React.FC<{x: number; y: number; s?: number; t: number; raise?: number; male?: number}> = ({x, y, s = 1, t, raise = 0, male = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {/* cape */}
    <path d={`M-90 -560 Q${-200 - 20 * Math.sin(t * 3)} -300 ${-160 - 30 * Math.sin(t * 3)} -40 L-60 -60Z`} fill={PAL.crimsonD} />
    {/* legs and saree */}
    <path d="M-80 -300 L80 -300 L110 0 L30 0 L10 -160 L-10 -160 L-30 0 L-110 0Z" fill={PAL.crimson} stroke={PAL.ink} strokeWidth={5} />
    <path d="M-80 -300 L80 -300 L70 -250 L-70 -250Z" fill={PAL.gold} stroke={PAL.ink} strokeWidth={4} />
    {/* armour bodice */}
    <path d="M-86 -520 Q0 -560 86 -520 L80 -300 L-80 -300Z" fill={male ? PAL.goldD : PAL.gold} stroke={PAL.ink} strokeWidth={5} />
    <path d="M-60 -470 Q0 -440 60 -470 M-60 -410 Q0 -380 60 -410" stroke={PAL.ink} strokeWidth={4} fill="none" />
    {/* shield arm */}
    <g transform="translate(-110 -420)"><circle r={90} fill={PAL.stoneD} stroke={PAL.ink} strokeWidth={6} /><circle r={70} fill="none" stroke={PAL.gold} strokeWidth={8} />{[0, 90, 180, 270].map((a) => <circle key={a} cx={Math.cos((a * Math.PI) / 180) * 40} cy={Math.sin((a * Math.PI) / 180) * 40} r={10} fill={PAL.gold} />)}</g>
    {/* sword arm: down, or raised high */}
    <g transform={`rotate(${lerp(20, -150, raise)} 80 -500)`}>
      <path d="M70 -510 L96 -500 L96 -330 L70 -330Z" fill={PAL.skin} stroke={PAL.ink} strokeWidth={4} />
      <rect x={66} y={-336} width={34} height={20} fill={PAL.gold} stroke={PAL.ink} strokeWidth={3} />
      <path d="M78 -316 L88 -316 L92 -60 L83 -30 L74 -60Z" fill="#E6E9EE" stroke={PAL.ink} strokeWidth={4} />
    </g>
    {/* neck, head */}
    <rect x={-22} y={-590} width={44} height={50} fill={PAL.skin} stroke={PAL.ink} strokeWidth={4} />
    <Face cx={0} cy={-650} r={62} skin={PAL.skin} />
    {/* hair with a long braid, or a king's turban when she rules as Rudradeva */}
    {male
      ? <path d="M-64 -680 Q-70 -760 0 -770 Q70 -760 64 -680 Q0 -700 -64 -680Z" fill={PAL.crimson} stroke={PAL.ink} strokeWidth={4} />
      : <><path d="M-64 -660 Q-74 -730 0 -738 Q74 -730 64 -660 Q40 -700 0 -700 Q-40 -700 -64 -660Z" fill="#2A1A14" stroke={PAL.ink} strokeWidth={4} /><path d={`M50 -640 Q${90 + 6 * Math.sin(t * 2)} -520 70 -380`} stroke="#2A1A14" strokeWidth={18} fill="none" strokeLinecap="round" /></>}
    {/* crown */}
    <path d="M-50 -716 L-50 -760 L-26 -738 L0 -790 L26 -738 L50 -760 L50 -716Z" fill={PAL.gold} stroke={PAL.ink} strokeWidth={4} />
    <circle cx={0} cy={-756} r={8} fill={PAL.crimson} />
    <path d="M-40 -560 Q0 -520 40 -560" fill="none" stroke={PAL.gold} strokeWidth={8} />
  </g>
);
// the queen on a galloping horse, sword raised
const Rider: React.FC<{x: number; y: number; s?: number; t: number}> = ({x, y, s = 1, t}) => {
  const g = Math.sin(t * 10), b = 10 * Math.abs(g);
  return (
    <g transform={`translate(${x} ${y - b}) scale(${s})`}>
      {/* horse */}
      <ellipse cx={0} cy={-200} rx={220} ry={90} fill="#F3EADF" stroke={PAL.ink} strokeWidth={6} />
      <path d="M170 -250 Q230 -380 300 -400 L330 -370 Q300 -340 270 -300 Q250 -240 200 -190Z" fill="#F3EADF" stroke={PAL.ink} strokeWidth={6} />
      <path d="M300 -400 l10 -40 l20 34" fill="#F3EADF" stroke={PAL.ink} strokeWidth={4} />
      <circle cx={310} cy={-376} r={6} fill={PAL.ink} />
      <path d={`M190 -330 Q160 -300 ${140 - 20 * g} -260 M210 -350 Q180 -320 ${160 - 20 * g} -280`} stroke="#5A3A2A" strokeWidth={14} fill="none" strokeLinecap="round" />
      <path d={`M-220 -220 Q${-320 - 20 * g} -200 ${-300 - 30 * g} -120`} stroke="#5A3A2A" strokeWidth={22} fill="none" strokeLinecap="round" />
      {[[-150, 1], [-100, -1], [120, -1], [170, 1]].map(([lx, d], i) => <path key={i} d={`M${lx} -140 L${lx + d * 50 * g} -70 L${lx + d * 30 * g} 0`} stroke="#F3EADF" strokeWidth={30} fill="none" strokeLinecap="round" />)}
      {[[-150, 1], [-100, -1], [120, -1], [170, 1]].map(([lx, d], i) => <circle key={i} cx={lx + d * 30 * g} cy={4} r={16} fill={PAL.ink} />)}
      {/* saddle cloth */}
      <path d="M-100 -280 L80 -280 L100 -160 L-120 -160Z" fill={PAL.crimson} stroke={PAL.ink} strokeWidth={4} />
      <path d="M-120 -170 L100 -170" stroke={PAL.gold} strokeWidth={10} />
      {/* rider */}
      <path d="M-40 -270 L40 -270 L60 -180 L-30 -160Z" fill={PAL.crimson} stroke={PAL.ink} strokeWidth={4} />
      <path d={`M-40 -460 Q${-170 - 20 * g} -400 ${-200 - 20 * g} -300 L-40 -300Z`} fill={PAL.crimsonD} />
      <path d="M-50 -460 Q0 -490 50 -460 L40 -270 L-40 -270Z" fill={PAL.gold} stroke={PAL.ink} strokeWidth={5} />
      <g transform="rotate(-130 40 -440)"><path d="M30 -450 L54 -440 L54 -300 L30 -300Z" fill={PAL.skin} stroke={PAL.ink} strokeWidth={4} /><path d="M38 -300 L48 -300 L52 -80 L43 -56 L34 -80Z" fill="#E6E9EE" stroke={PAL.ink} strokeWidth={4} /></g>
      <Face cx={0} cy={-530} r={52} skin={PAL.skin} />
      <path d="M-54 -540 Q-60 -600 0 -606 Q60 -600 54 -540 Q30 -572 0 -572 Q-30 -572 -54 -540Z" fill="#2A1A14" />
      <path d={`M-40 -530 Q${-120 - 20 * g} -480 ${-150 - 20 * g} -420`} stroke="#2A1A14" strokeWidth={16} fill="none" strokeLinecap="round" />
      <path d="M-42 -582 L-42 -618 L-22 -600 L0 -640 L22 -600 L42 -618 L42 -582Z" fill={PAL.gold} stroke={PAL.ink} strokeWidth={4} />
    </g>
  );
};
// the old king on his throne
const OldKing: React.FC<{x: number; y: number; s?: number; t: number; give?: number}> = ({x, y, s = 1, t, give = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-170 0 L-170 -520 Q0 -640 170 -520 L170 0Z" fill={PAL.gold} stroke={PAL.ink} strokeWidth={6} />
    <path d="M-130 0 L-130 -480 Q0 -570 130 -480 L130 0Z" fill={PAL.crimson} stroke={PAL.ink} strokeWidth={4} />
    <path d="M-100 -260 L100 -260 L120 0 L-120 0Z" fill="#F3EADF" stroke={PAL.ink} strokeWidth={5} />
    <path d="M-90 -440 Q0 -470 90 -440 L100 -250 L-100 -250Z" fill={PAL.crimsonD} stroke={PAL.ink} strokeWidth={5} />
    <path d="M-60 -430 Q0 -380 60 -430" fill="none" stroke={PAL.gold} strokeWidth={10} />
    {/* arm holding out the sword of the kingdom */}
    <g transform={`rotate(${lerp(30, -55, give)} 80 -400)`}><path d="M70 -410 L94 -400 L94 -270 L70 -270Z" fill={PAL.skin} stroke={PAL.ink} strokeWidth={4} /><rect x={64} y={-276} width={36} height={18} fill={PAL.gold} stroke={PAL.ink} strokeWidth={3} /><path d="M77 -258 L87 -258 L91 -60 L82 -36 L73 -60Z" fill="#E6E9EE" stroke={PAL.ink} strokeWidth={4} /></g>
    <rect x={-20} y={-490} width={40} height={50} fill={PAL.skin} stroke={PAL.ink} strokeWidth={4} />
    <Face cx={0} cy={-540} r={60} skin={PAL.skin} />
    {/* white beard and moustache */}
    <path d="M-44 -520 Q-50 -440 0 -430 Q50 -440 44 -520 Q20 -500 0 -504 Q-20 -500 -44 -520Z" fill="#F4F1EA" stroke={PAL.ink} strokeWidth={3} />
    <path d="M-30 -516 Q0 -530 30 -516" stroke="#F4F1EA" strokeWidth={10} fill="none" strokeLinecap="round" />
    <path d="M-50 -586 L-50 -640 L-26 -612 L0 -668 L26 -612 L50 -640 L50 -586Z" fill={PAL.gold} stroke={PAL.ink} strokeWidth={4} />
    <circle cx={0} cy={-630} r={8} fill={PAL.crimson} />
  </g>
);
// a courtier (silhouette)
const Courtier: React.FC<{x: number; y: number; s?: number; c: string}> = ({x, y, s = 1, c}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill={c}>
    <path d="M-50 0 L-40 -200 Q0 -220 40 -200 L50 0Z" /><circle cx={0} cy={-240} r={36} /><path d="M-38 -262 Q0 -300 38 -262 Q0 -276 -38 -262Z" />
  </g>
);

// ---------- scenes ----------
// 1. a stone inscription: the name carved is a king's title
const Inscription: React.FC<Ctx> = ({t, lt}) => {
  const carve = e01((lt - 1.4) / 1.4);
  return (
    <AbsoluteFill>
      <Svg>
        <Sky t={t} />
        <FortWall />
        <Ground t={t} />
        <Thoranam x={260} y={GROUND - 20} s={0.55} />
        {/* the inscription slab */}
        <g transform={`translate(640 ${GROUND + 60}) scale(${lerp(0.9, 1, e01(lt / 3))})`}>
          <path d="M-260 0 L-260 -700 Q0 -820 260 -700 L260 0Z" fill="#5A5158" stroke={PAL.ink} strokeWidth={8} />
          <path d="M-230 -30 L-230 -680 Q0 -780 230 -680 L230 -30Z" fill="#6E656C" />
          <circle cx={-150} cy={-640} r={28} fill="#FFD27A" opacity={0.6} /><path d="M120 -660 q20 -30 40 0 q-20 -10 -40 0Z" fill="#E6E0D8" opacity={0.7} />
          {Array.from({length: 9}).map((_, i) => <path key={i} d={`M-200 ${-560 + i * 46} L${200 - rnd(i, 3) * 60} ${-560 + i * 46}`} stroke="#3A3338" strokeWidth={10} strokeDasharray={`${14 + rnd(i, 5) * 20} 10`} opacity={i === 4 ? 0 : 0.8} />)}
          <rect x={-220} y={-400} width={440} height={76} rx={10} fill={PAL.hi} opacity={0.25 * carve} />
        </g>
      </Svg>
      <div style={{position: 'absolute', left: 640 - 230, width: 460, top: GROUND + 60 - 402, textAlign: 'center', fontFamily: TE, fontWeight: 900, fontSize: 50, color: '#E8E2DA', textShadow: '0 3px 0 #2A2428', clipPath: `inset(0 ${(1 - carve) * 100}% 0 0)`}}>రుద్రదేవ మహారాజు</div>
      <Kinetic lt={lt} at={0.1} y={150} size={70} words={[{w: 'ఆమె'}, {w: 'రాణి…', hi: true}]} step={0.35} out={4.6} />
      <Kinetic lt={lt} at={1.2} y={270} size={50} words={[{w: 'కానీ'}, {w: 'శాసనాల్లో'}, {w: 'ఆమె'}, {w: 'పేరు…'}]} step={0.25} out={4.6} />
      <Kinetic lt={lt} at={3.5} y={420} size={60} words={[{w: 'ఎందుకు'}, {w: 'తెలుసా?', hi: true}]} step={0.3} />
      <Sticker x={640} y={GROUND + 180} te="శాసనం" en="STONE INSCRIPTION" bg={PAL.crimsonD} o={(lt - 1.6) / 0.35} rot={-2} size={40} />
    </AbsoluteFill>
  );
};

// 2. Marco Polo: a ship reaches the Kakatiya port; he writes of a just queen
const MarcoPolo: React.FC<Ctx> = ({t, lt}) => {
  const ship = lerp(-260, 360, e01(lt / 3.2));
  const book = e01((lt - 3.2) / 0.6);
  return (
    <AbsoluteFill>
      <Svg>
        <defs><linearGradient id="rd-sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#F2A860" /><stop offset="1" stopColor="#FFE2B0" /></linearGradient></defs>
        <rect width={W} height={H} fill="url(#rd-sea)" />
        <circle cx={300} cy={760} r={110} fill="#FFF0C8" />
        <rect x={0} y={1000} width={W} height={H - 1000} fill={PAL.sea} />
        {Array.from({length: 10}).map((_, i) => <path key={i} d={`M${(i * 150 + t * 40) % 1300 - 100} ${1040 + i * 60} q40 -16 80 0 t80 0`} stroke="#9ED8E2" strokeWidth={5} fill="none" opacity={0.6} />)}
        {/* the port on the right: shore, palms, warehouses */}
        <path d="M700 1000 Q820 960 1080 940 L1080 1120 Q900 1090 700 1000Z" fill="#D9B47A" />
        {[860, 960, 1040].map((x, i) => <g key={i}><path d={`M${x} 980 Q${x + 10} 860 ${x + 30} 800`} stroke="#6B4A2A" strokeWidth={12} fill="none" />{[0, 1, 2, 3, 4].map((k) => <path key={k} d={`M${x + 30} 800 q${-60 + k * 30} ${-20 + Math.abs(k - 2) * 10} ${-80 + k * 40} 30`} stroke={PAL.grass} strokeWidth={14} fill="none" strokeLinecap="round" />)}</g>)}
        {[760, 880].map((x) => <g key={x}><rect x={x} y={930} width={90} height={60} fill={PAL.stoneL} stroke={PAL.ink} strokeWidth={3} /><path d={`M${x - 10} 930 L${x + 45} 900 L${x + 100} 930Z`} fill={PAL.crimson} stroke={PAL.ink} strokeWidth={3} /></g>)}
        {/* the ship */}
        <g transform={`translate(${ship} ${1040 + 6 * Math.sin(t * 2)}) rotate(${2 * Math.sin(t * 1.6)})`}>
          <path d="M-180 0 L180 0 L140 70 L-140 70Z" fill="#7A4A2A" stroke={PAL.ink} strokeWidth={5} />
          <rect x={-6} y={-300} width={12} height={300} fill={PAL.ink} />
          <path d="M6 -290 Q140 -200 6 -40Z" fill="#FFF6E8" stroke={PAL.ink} strokeWidth={4} />
          <path d="M-6 -260 Q-120 -180 -6 -60Z" fill="#F3E6D0" stroke={PAL.ink} strokeWidth={4} />
          <path d="M0 -300 l60 14 l-60 14z" fill={PAL.crimson} />
        </g>
        {Array.from({length: 4}).map((_, i) => <path key={i} d={`M${200 + i * 160 + 30 * Math.sin(t + i)} ${500 + i * 40} q16 -16 30 0 q14 -16 30 0`} stroke={PAL.ink} strokeWidth={4} fill="none" />)}
        {/* the traveller's book */}
        {book > 0 && <g transform={`translate(540 1500) scale(${backOut(book)})`}>
          <path d="M-360 -180 Q-180 -220 0 -170 L0 200 Q-180 150 -360 190Z" fill="#FFF6E2" stroke={PAL.ink} strokeWidth={5} />
          <path d="M360 -180 Q180 -220 0 -170 L0 200 Q180 150 360 190Z" fill="#FFF0D6" stroke={PAL.ink} strokeWidth={5} />
          {Array.from({length: 7}).map((_, i) => <path key={i} d={`M-320 ${-120 + i * 44} L${-40 - rnd(i, 3) * 60} ${-130 + i * 44}`} stroke="#8A6A4A" strokeWidth={5} strokeDasharray={`${300 * e01((lt - 3.6 - i * 0.25) / 0.3)} 400`} />)}
          {/* a small sketch of the crowned queen on the right page */}
          <g transform="translate(180 40) scale(0.9)" opacity={e01((lt - 4.4) / 0.5)}><circle cx={0} cy={-60} r={40} fill="none" stroke="#8A6A4A" strokeWidth={5} /><path d="M-30 -96 L-30 -124 L-14 -110 L0 -136 L14 -110 L30 -124 L30 -96Z" fill="none" stroke="#8A6A4A" strokeWidth={5} /><path d="M-60 100 L-40 -20 L40 -20 L60 100Z" fill="none" stroke="#8A6A4A" strokeWidth={5} /></g>
          {/* quill */}
          <g transform={`translate(${-60 + 40 * Math.sin(t * 5)} ${20 * Math.sin(t * 3)}) rotate(-30)`}><path d="M0 0 Q30 -140 90 -220 Q60 -100 8 4Z" fill="#fff" stroke={PAL.ink} strokeWidth={3} /></g>
        </g>}
      </Svg>
      <Sticker x={540} y={300} te="మార్కో పోలో" en="MARCO POLO · TRAVELLER FROM ITALY" bg={PAL.seaD} o={(lt - 0.3) / 0.35} rot={-2} size={56} />
      <Sticker x={880} y={860} te="కాకతీయ ఓడరేవు" en="MOTUPALLI PORT" bg={PAL.crimson} o={(lt - 1.8) / 0.35} rot={3} size={32} />
      <Kinetic lt={lt} at={4.8} y={440} size={50} color={PAL.ink} words={[{w: 'న్యాయమైన', hi: true}, {w: 'పాలన'}, {w: '·'}, {w: 'ప్రజల'}, {w: 'ప్రేమ', hi: true}]} step={0.3} />
    </AbsoluteFill>
  );
};

// 3. Ganapatideva names his daughter heir: he hands her the sword
const Heir: React.FC<Ctx> = ({t, lt}) => {
  const give = e01((lt - 3.2) / 1.0), qk = e01((lt - 2.2) / 0.6);
  return (
    <AbsoluteFill>
      <Svg>
        <Sky t={t} />
        <FortWall />
        <Ground t={t} />
        <Thoranam x={540} y={GROUND + 10} s={1.05} />
        <OldKing x={320} y={1620} s={0.95} t={t} give={give} />
        <g opacity={qk} transform={`translate(${lerp(40, 0, qk)} 0)`}><Queen x={790} y={1660} s={0.9} t={t} /></g>
        {give > 0.9 && <circle cx={560} cy={1240} r={90 + 20 * Math.sin(t * 5)} fill="#FFE7A0" opacity={0.35} />}
      </Svg>
      <Kinetic lt={lt} at={0.1} y={140} size={52} words={[{w: 'కాకతీయ'}, {w: 'రాజు'}, {w: 'గణపతి', hi: true}, {w: 'దేవుడు'}]} step={0.28} out={4.4} />
      <Kinetic lt={lt} at={1.2} y={250} size={46} words={[{w: 'కొడుకు'}, {w: 'లేడు…'}]} step={0.3} out={4.4} />
      <Kinetic lt={lt} at={4.6} y={140} size={56} words={[{w: 'కూతురే'}, {w: 'వారసురాలు!', hi: true}]} step={0.35} />
      <Sticker x={300} y={1760} te="గణపతి దేవుడు" en="KING GANAPATIDEVA" bg={PAL.crimsonD} o={(lt - 0.8) / 0.35} rot={-3} size={36} />
      <Sticker x={790} y={1760} te="రుద్రమదేవి" en="RUDRAMADEVI" bg={PAL.crimson} o={(lt - 2.6) / 0.35} rot={3} size={40} />
    </AbsoluteFill>
  );
};

// 4. The court is stunned; she takes the throne as Rudradeva Maharaja
const Court: React.FC<Ctx & {nameAt: number}> = ({t, lt, nameAt}) => {
  const male = e01((lt - nameAt) / 0.6);
  return (
    <AbsoluteFill>
      <Svg>
        <Sky t={t} />
        <FortWall />
        <Ground t={t} />
        {/* the throne and the queen in a king's robes */}
        <path d="M380 1500 L380 980 Q540 880 700 980 L700 1500Z" fill={PAL.gold} stroke={PAL.ink} strokeWidth={6} />
        <path d="M420 1500 L420 1010 Q540 940 660 1010 L660 1500Z" fill={PAL.crimson} stroke={PAL.ink} strokeWidth={4} />
        <Queen x={540} y={1560} s={0.95} t={t} raise={e01((lt - nameAt - 0.6) / 0.5)} male={male} />
        {/* courtiers on both sides, surprised */}
        {[90, 200, 880, 990].map((x, i) => <Courtier key={i} x={x} y={1760} s={1.1} c={i % 2 ? '#4A2A2A' : '#5E3434'} />)}
        {[90, 200, 880, 990].map((x, i) => { const k = backOut((lt - 0.6 - i * 0.2) / 0.3) * (1 - e01((lt - nameAt) / 0.4)); return k > 0 ? <g key={i} transform={`translate(${x} 1380) scale(${k})`}><circle r={42} fill="#fff" stroke={PAL.ink} strokeWidth={4} /><text x={0} y={18} textAnchor="middle" fontFamily={brand.font} fontWeight={900} fontSize={50} fill={PAL.crimson}>?!</text></g> : null; })}
      </Svg>
      <Kinetic lt={lt} at={0.2} y={140} size={48} words={[{w: 'ఒక'}, {w: 'స్త్రీ', hi: true}, {w: 'సింహాసనం'}, {w: 'ఎక్కడం?'}]} step={0.28} out={nameAt - 0.3} />
      <BigTitle te="రుద్రదేవ మహారాజు" y={130} o={(lt - nameAt) / 0.4} size={96} />
      <Kinetic lt={lt} at={nameAt + 0.6} y={290} size={40} words={[{w: 'అనే'}, {w: 'పేరుతో'}, {w: 'పాలించింది', hi: true}]} step={0.25} />
    </AbsoluteFill>
  );
};

// 5. 27 years: the reign bar, then the queen charging into battle
const Reign: React.FC<Ctx> = ({t, lt}) => {
  const bar = e01((lt - 0.4) / 2.4), yr = Math.round(lerp(1262, 1289, bar));
  const ride = lerp(-300, 1300, e01((lt - 3.0) / 4.6));
  return (
    <AbsoluteFill>
      <Svg>
        <Sky t={t} />
        <FortWall />
        <Ground t={t} />
        {/* enemy banners falling as she rides past */}
        {[300, 560, 820].map((x, i) => { const fall = e01((ride - x + 100) / 200); return <g key={i} transform={`translate(${x} 1580) rotate(${fall * 80})`}><rect x={-5} y={-260} width={10} height={260} fill={PAL.ink} /><path d="M5 -256 L110 -226 L5 -196Z" fill="#4A5A3A" stroke={PAL.ink} strokeWidth={3} /></g>; })}
        {lt > 3.0 && <g>{Array.from({length: 8}).map((_, i) => <circle key={i} cx={ride - 300 - i * 50} cy={1700 - rnd(i, 3) * 40} r={30 + i * 6} fill="#D9B48A" opacity={0.5 - i * 0.05} />)}<Rider x={ride} y={1720} s={0.8} t={t} /></g>}
        {/* the reign bar in the sky */}
        <rect x={120} y={560} width={840} height={30} rx={15} fill="#fff" opacity={0.35} />
        <rect x={120} y={560} width={840 * bar} height={30} rx={15} fill={PAL.hi} />
      </Svg>
      <div style={{position: 'absolute', top: 140, left: 0, right: 0, textAlign: 'center', fontFamily: brand.font, fontWeight: 900, fontSize: 120, color: PAL.cream, textShadow: `6px 6px 0 ${PAL.ink}`}}>{yr}</div>
      <div style={{position: 'absolute', top: 600, left: 100, fontFamily: brand.font, fontWeight: 900, fontSize: 34, color: PAL.cream}}>1262</div>
      <div style={{position: 'absolute', top: 600, right: 100, fontFamily: brand.font, fontWeight: 900, fontSize: 34, color: PAL.cream, opacity: e01((bar - 0.95) / 0.05)}}>1289</div>
      <Sticker x={540} y={400} te="దాదాపు 27 ఏళ్లు" en="ABOUT 27 YEARS ON THE THRONE" bg={PAL.crimson} o={(lt - 2.9) / 0.35} rot={-2} size={50} />
      <Kinetic lt={lt} at={4.6} y={720} size={46} words={[{w: 'శత్రువులు'}, {w: '·'}, {w: 'తిరుగుబాట్లు', hi: true}]} step={0.3} />
    </AbsoluteFill>
  );
};

// 6. the kingdom held: Orugallu on the map, a shield of light
const K = 230;
const P = (lon: number, lat: number): [number, number] => [(lon - 77.1) * K + 40, (19.95 - lat) * K * 1.04 + 480];
const TG = STATES.Telangana[0].map(([lo, la], i) => { const [x, y] = P(lo, la); return `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`; }).join(' ') + 'Z';
const WGL = P(79.594, 17.968);
const Kingdom: React.FC<Ctx> = ({t, lt}) => {
  const sh = backOut((lt - 1.2) / 0.6);
  return (
    <AbsoluteFill>
      <Svg>
        <g transform={`translate(540 1000) scale(${lerp(1, 1.25, e01(lt / 5))}) translate(-560 -1000)`}>
          <image href={staticFile('ramappa/tg-sat.jpg')} x={-220} y={-40} width={1520} height={2040} preserveAspectRatio="none" />
          <path d={`M-400 -300 L1600 -300 L1600 2300 L-400 2300Z ${TG}`} fillRule="evenodd" fill="#000" opacity={0.45} />
          <path d={TG} fill="none" stroke={PAL.hi} strokeWidth={6} />
          <circle cx={WGL[0]} cy={WGL[1]} r={40 + 20 * ((t * 1.2) % 1)} fill="none" stroke={PAL.hi} strokeWidth={5} opacity={1 - ((t * 1.2) % 1)} />
          <g transform={`translate(${WGL[0]} ${WGL[1]}) scale(${backOut((lt - 0.2) / 0.4)})`}><path d="M0 0 C-30 -40 -34 -64 0 -84 C34 -64 30 -40 0 0Z" fill={PAL.crimson} stroke="#fff" strokeWidth={5} /><circle cx={0} cy={-56} r={12} fill="#fff" /></g>
          {/* a shield of light over the capital */}
          {sh > 0 && <g transform={`translate(${WGL[0]} ${WGL[1] - 40}) scale(${sh})`} opacity={0.9}><path d="M0 -200 L170 -140 Q170 100 0 210 Q-170 100 -170 -140Z" fill={PAL.gold} opacity={0.28} stroke={PAL.hi} strokeWidth={10} /><path d="M0 -150 L120 -106 Q120 70 0 150 Q-120 70 -120 -106Z" fill="none" stroke="#fff" strokeWidth={5} opacity={0.7} /></g>}
        </g>
      </Svg>
      <Sticker x={540} y={300} te="ఓరుగల్లు" en="ORUGALLU (WARANGAL) · KAKATIYA CAPITAL" bg={PAL.crimson} o={(lt - 0.4) / 0.35} rot={-2} size={54} />
      <Kinetic lt={lt} at={1.4} y={1560} size={54} words={[{w: 'కాకతీయ'}, {w: 'రాజ్యాన్ని'}, {w: 'నిలబెట్టింది', hi: true}]} step={0.3} />
      <div style={{position: 'absolute', bottom: 110, left: 0, right: 0, textAlign: 'center', fontFamily: brand.font, fontWeight: 700, fontSize: 20, color: '#fff', textShadow: '0 2px 3px #000'}}>Sentinel-2 cloudless 2020 by EOX (contains modified Copernicus Sentinel data) · Today's state border for reference</div>
    </AbsoluteFill>
  );
};

// 7. courage: the queen on the fort wall at sunset, sword raised
const Courage: React.FC<Ctx> = ({t, lt}) => (
  <AbsoluteFill>
    <Svg>
      <Sky t={t} night={0.6} />
      <circle cx={540} cy={1000} r={340} fill="#FFC86A" opacity={0.85} />
      <FortWall y={1500} dark={1} />
      <rect x={0} y={1500} width={W} height={H - 1500} fill="#4A3A34" />
      <Thoranam x={150} y={1290} s={0.45} />
      <Thoranam x={930} y={1290} s={0.45} />
      <Queen x={540} y={1300} s={1.0} t={t} raise={e01((lt - 0.5) / 0.6)} />
    </Svg>
    <Kinetic lt={lt} at={0.2} y={140} size={48} words={[{w: 'కేవలం'}, {w: 'ఒక'}, {w: 'రాణి'}, {w: 'కాదు…', hi: true}]} step={0.28} out={3.2} />
    <BigTitle te="ధైర్యం · ఆత్మవిశ్వాసం" y={140} o={(lt - 3.4) / 0.4} size={84} />
    <Kinetic lt={lt} at={4.2} y={1560} size={44} words={[{w: 'మన'}, {w: 'తెలుగు'}, {w: 'నేల'}, {w: 'నిలువెత్తు'}, {w: 'రూపం', hi: true}]} step={0.25} />
  </AbsoluteFill>
);

// 8. comment prompt
const Ask: React.FC<Ctx> = ({t, lt}) => (
  <AbsoluteFill>
    <Svg><Sky t={t} night={1} /><FortWall /><Ground t={t} /><Thoranam x={540} y={GROUND + 10} s={1.05} /></Svg>
    <div style={{position: 'absolute', left: 540, top: 420, transform: `translate(-50%,-50%) scale(${backOut((lt - 0.2) / 0.4)})`, background: '#fff', borderRadius: 30, padding: '20px 40px', boxShadow: '0 10px 0 rgba(0,0,0,.3)', whiteSpace: 'nowrap', textAlign: 'center'}}>
      <div style={{fontFamily: TE, fontWeight: 900, fontSize: 46, color: PAL.ink}}>రుద్రమదేవి కథ ముందే తెలుసా?</div>
      <div style={{fontFamily: TE, fontWeight: 800, fontSize: 38, color: PAL.crimson}}>Comment చేయండి <span style={{display: 'inline-block', transform: `translateY(${6 * Math.sin(t * 6)}px)`}}>👇</span></div>
    </div>
  </AbsoluteFill>
);

const EndCard: React.FC<Ctx> = ({t, lt}) => (
  <AbsoluteFill>
    <Svg><Sky t={t} night={1} /><FortWall /><Ground t={t} /><Thoranam x={540} y={GROUND + 10} s={1.05} /></Svg>
    <AbsoluteFill style={{background: 'linear-gradient(rgba(42,20,20,0) 45%, rgba(42,20,20,.9) 62%)'}} />
    <div style={{position: 'absolute', top: 1190, left: 60, right: 60, textAlign: 'center', fontFamily: TE, fontWeight: 900, fontSize: 66, color: PAL.cream, lineHeight: 1.3, opacity: e01((lt - 0.2) / 0.4)}}>రుద్రమదేవి – మన గర్వం ❤️</div>
    <div style={{position: 'absolute', top: 1370, left: 0, right: 0, textAlign: 'center', opacity: e01((lt - 0.6) / 0.4)}}>
      <div style={{display: 'inline-block', background: '#fff', color: PAL.ink, borderRadius: 40, padding: '10px 34px', fontFamily: brand.font, fontWeight: 900, fontSize: 44}}>Indian State Stories</div>
      <div style={{marginTop: 16, fontFamily: brand.font, fontWeight: 800, fontSize: 42, color: PAL.cream}}>Follow @indian.state.stories</div>
    </div>
    <div style={{position: 'absolute', bottom: 120, left: 50, right: 50, textAlign: 'center', fontFamily: brand.font, fontWeight: 600, fontSize: 20, color: 'rgba(255,243,230,.8)', lineHeight: 1.45, opacity: e01((lt - 1) / 0.5)}}>
      People and monuments are illustrations, no real likeness · Satellite: Sentinel-2 cloudless 2020 by EOX (contains modified Copernicus Sentinel data) · Borders: DataMeet (CC BY 4.0)
    </div>
  </AbsoluteFill>
);

// ---------- timeline (placeholder until the voice is recorded) ----------
const T = {hook: 0, marco: 4.8, heir: 12.0, court: 19.0, reign: 27.0, kingdom: 35.0, brave: 40.0, ask: 47.0, end: 51.5, out: 56};
type Tr = 'cut' | 'iris' | 'slide' | 'wipe' | 'fade';
type Shot = {from: number; tr?: Tr; at?: [number, number]; render: (c: Ctx) => React.ReactNode};
const SHOTS: Shot[] = [
  {from: T.hook, render: (c) => <Inscription {...c} />},
  {from: T.marco, tr: 'slide', render: (c) => <MarcoPolo {...c} />},
  {from: T.heir, tr: 'iris', at: [540, 1100], render: (c) => <Heir {...c} />},
  {from: T.court, tr: 'wipe', render: (c) => <Court {...c} nameAt={3.8} />},
  {from: T.reign, tr: 'slide', render: (c) => <Reign {...c} />},
  {from: T.kingdom, tr: 'iris', at: [540, 900], render: (c) => <Kingdom {...c} />},
  {from: T.brave, tr: 'fade', render: (c) => <Courage {...c} />},
  {from: T.ask, tr: 'fade', render: (c) => <Ask {...c} />},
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
export const Rudrama: React.FC = () => {
  useTeluguFont();
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  return (
    <AbsoluteFill style={{background: PAL.ink, overflow: 'hidden'}}>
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

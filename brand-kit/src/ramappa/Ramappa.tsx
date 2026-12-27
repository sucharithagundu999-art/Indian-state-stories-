import React from 'react';
import {AbsoluteFill, Audio, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {brand} from '../brand';
import {Handle} from '../Handle';
import {TE, W, H, e01, rnd, useTeluguFont} from '../godavari/paint';
import {STATES} from '../godavari3d/data';

// Video 12: Ramappa temple's floating bricks. Synced to public/ramappa/narration.m4a (105.7 s, cleaned).
// The temple drawings are artistic illustrations, not to scale.
export const RM_FPS = 30;
export const RM_FRAMES = Math.round(106.4 * RM_FPS);

const PAL = {sand: '#EED9B6', sand2: '#D9BC8C', stone: '#C9A27A', stoneD: '#A27A52', stoneL: '#E3C49C', basalt: '#3A3330', green: '#2F5D4A', greenD: '#1C3A2D', ink: '#2B1D14', hi: '#FFD23F', water: '#3E9BD6', waterL: '#9ED8F2', brick: '#B4482F', brickD: '#7E2E1C', light: '#E6CB98', lightD: '#B8955E', gold: '#F2B33D'};
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const cl = (x: number) => Math.max(0, Math.min(1, x));
const backOut = (x: number) => { if (x <= 0) return 0; if (x >= 1) return 1; const u = x - 1; return 1 + 2.7 * u * u * u + 1.7 * u * u; };
type Ctx = {t: number; lt: number};

// ---------- type ----------
type Wd = {w: string; hi?: boolean};
const Kinetic: React.FC<{words: Wd[]; lt: number; at?: number; step?: number; y: number; size?: number; color?: string; out?: number}> = ({words, lt, at = 0, step = 0.25, y, size = 70, color = PAL.ink, out = 99}) => (
  <div style={{position: 'absolute', left: 90, right: 90, top: y, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '6px 18px', opacity: 1 - e01((lt - out) / 0.3)}}>
    {words.map((w, i) => { const k = backOut((lt - at - i * step) / 0.35); return (
      <span key={i} style={{fontFamily: TE, fontWeight: 900, fontSize: size, lineHeight: 1.25, color, transform: `translateY(${(1 - k) * 40}px) scale(${0.6 + 0.4 * k})`, opacity: cl(k * 2), display: 'inline-block', position: 'relative'}}>
        {w.hi && <span style={{position: 'absolute', left: -6, right: -6, bottom: 6, height: size * 0.36, background: PAL.hi, borderRadius: 6, transform: `scaleX(${e01((lt - at - i * step - 0.2) / 0.3)})`, transformOrigin: 'left', zIndex: -1}} />}
        {w.w}
      </span>
    ); })}
  </div>
);
const Sub: React.FC<{en: string; lt: number; at: number; y: number; color?: string}> = ({en, lt, at, y, color = PAL.ink}) => (
  <div style={{position: 'absolute', left: 80, right: 80, top: y, textAlign: 'center', fontFamily: brand.font, fontWeight: 800, fontSize: 30, letterSpacing: 3, color, opacity: e01((lt - at) / 0.4)}}>{en}</div>
);
const Sticker: React.FC<{x: number; y: number; te: string; en?: string; bg: string; fg?: string; rot?: number; o: number; size?: number}> = ({x, y, te, en, bg, fg = '#fff', rot = -3, o, size = 44}) => (
  <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${backOut(o)})`, background: bg, color: fg, borderRadius: 16, padding: '10px 26px', textAlign: 'center', boxShadow: '0 8px 0 rgba(0,0,0,.25)', whiteSpace: 'nowrap', border: '4px solid #fff'}}>
    <div style={{fontFamily: TE, fontWeight: 900, fontSize: size, lineHeight: 1.25}}>{te}</div>
    {en && <div style={{fontFamily: brand.font, fontWeight: 900, fontSize: size * 0.45, letterSpacing: 2, opacity: 0.9}}>{en}</div>}
  </div>
);
// big bold Telugu title with a thick outline
const BigTitle: React.FC<{te: string; y: number; o: number; size?: number; color?: string}> = ({te, y, o, size = 130, color = PAL.hi}) => o <= 0 ? null : (
  <div style={{position: 'absolute', left: 0, right: 0, top: y, textAlign: 'center', transform: `scale(${backOut(o)})`, fontFamily: TE, fontWeight: 900, fontSize: size, lineHeight: 1.2, color, WebkitTextStroke: `${Math.round(size / 9)}px ${PAL.ink}`, paintOrder: 'stroke fill', textShadow: `0 ${Math.round(size / 14)}px 0 ${PAL.ink}`}}>{te}</div>
);
const Bg: React.FC<{a: string; b: string}> = ({a, b}) => <AbsoluteFill style={{background: `linear-gradient(${a}, ${b})`}} />;
const Svg: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', left: 0, top: 0, ...style}}>{children}</svg>;

// ---------- a brick as a small 3-D box ----------
const Brick: React.FC<{x: number; y: number; w?: number; h?: number; rot?: number; light?: boolean; pores?: boolean}> = ({x, y, w = 260, h = 90, rot = 0, light, pores}) => {
  const d = w * 0.22, f = light ? PAL.light : PAL.brick, s = light ? PAL.lightD : PAL.brickD, tp = light ? '#F3DDB2' : '#CF6A4C';
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <path d={`M${-w / 2} ${-h / 2} L${-w / 2 + d} ${-h / 2 - d * 0.6} L${w / 2 + d} ${-h / 2 - d * 0.6} L${w / 2} ${-h / 2}Z`} fill={tp} stroke={PAL.ink} strokeWidth={4} strokeLinejoin="round" />
      <path d={`M${w / 2} ${-h / 2} L${w / 2 + d} ${-h / 2 - d * 0.6} L${w / 2 + d} ${h / 2 - d * 0.6} L${w / 2} ${h / 2}Z`} fill={s} stroke={PAL.ink} strokeWidth={4} strokeLinejoin="round" />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} fill={f} stroke={PAL.ink} strokeWidth={4} />
      {pores && Array.from({length: 26}).map((_, i) => <circle key={i} cx={-w / 2 + 12 + rnd(i, 3) * (w - 24)} cy={-h / 2 + 10 + rnd(i, 5) * (h - 20)} r={2 + rnd(i, 7) * 3.5} fill={PAL.lightD} opacity={0.8} />)}
      {!light && Array.from({length: 6}).map((_, i) => <path key={i} d={`M${-w / 2 + 20 + rnd(i, 4) * (w - 60)} ${-h / 2 + 15 + rnd(i, 8) * (h - 30)} l${14 + rnd(i, 2) * 20} ${rnd(i, 6) * 6 - 3}`} stroke={PAL.brickD} strokeWidth={3} opacity={0.6} />)}
    </g>
  );
};

// ---------- a full-frame lake: sky and far shore above, underwater below ----------
const TX0 = 0, TX1 = W, SURF = 900, TBOT = 1700;
const waveY = (x: number, t: number, amp: number) => SURF + Math.sin(x / 60 + t * 3) * 6 + amp * Math.sin(x / 35 - t * 9) * 14;
const Tank: React.FC<{t: number; amp: number; children?: React.ReactNode; splashes: {x: number; t0: number}[]}> = ({t, amp, children, splashes}) => {
  const pts = Array.from({length: 49}, (_, i) => { const x = lerp(TX0 - 20, TX1 + 20, i / 48); return `${x.toFixed(1)},${waveY(x, t, amp).toFixed(1)}`; });
  return (
    <>
      <defs>
        <linearGradient id="rm-sky2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#F4B865" /><stop offset="0.7" stopColor="#FBDDA2" /><stop offset="1" stopColor="#FFF0CF" /></linearGradient>
        <linearGradient id="rm-w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5FB7D9" /><stop offset="0.5" stopColor="#2D7FA8" /><stop offset="1" stopColor="#1B5A78" /></linearGradient>
      </defs>
      <rect width={W} height={SURF + 20} fill="url(#rm-sky2)" />
      <circle cx={830} cy={380} r={90} fill="#FFF6DA" />
      {Array.from({length: 5}).map((_, i) => <path key={i} d={`M${(i * 260 + t * 12) % 1400 - 200} ${200 + i * 70} q40 -30 80 0 q30 -20 60 0`} fill="none" stroke="#fff" strokeWidth={5} opacity={0.5} />)}
      {/* far shore: hills, trees and the temple far away */}
      <path d={`M0 ${SURF - 70} Q200 ${SURF - 140} 420 ${SURF - 90} T860 ${SURF - 110} T1080 ${SURF - 80} L1080 ${SURF + 10} L0 ${SURF + 10}Z`} fill="#8FA86A" />
      {Array.from({length: 16}).map((_, i) => <circle key={i} cx={i * 72 + rnd(i, 3) * 30} cy={SURF - 30 - rnd(i, 5) * 30} r={26 + rnd(i, 7) * 18} fill="#5C844A" />)}
      <g transform={`translate(240 ${SURF - 18}) scale(0.16) translate(-540 -1310)`} opacity={0.9}><Temple t={t} /></g>
      <path d={`M${TX0 - 20} ${TBOT + 300} L${TX0 - 20} ${pts[0].split(',')[1]} L${pts.join(' L')} L${TX1 + 20} ${TBOT + 300}Z`} fill="url(#rm-w)" />
      {/* sun rays under water */}
      {Array.from({length: 6}).map((_, i) => <path key={i} d={`M${120 + i * 170 + Math.sin(t * 0.6 + i) * 20} ${SURF} l-80 ${TBOT - SURF} l90 0 l60 ${-(TBOT - SURF)}Z`} fill="#fff" opacity={0.06} />)}
      {/* lake bed with stones and weeds */}
      <path d={`M0 ${TBOT - 20} Q270 ${TBOT - 50} 540 ${TBOT - 20} T1080 ${TBOT - 30} L1080 1920 L0 1920Z`} fill="#8C7350" />
      {Array.from({length: 18}).map((_, i) => <ellipse key={i} cx={rnd(i, 3) * W} cy={TBOT + 10 + rnd(i, 5) * 160} rx={18 + rnd(i, 7) * 30} ry={10 + rnd(i, 2) * 14} fill="#6E5A3E" />)}
      {Array.from({length: 9}).map((_, i) => { const x = 40 + i * 125 + rnd(i, 4) * 40; return <path key={i} d={`M${x} ${TBOT} q${-20 + Math.sin(t * 1.5 + i) * 18} -80 ${Math.sin(t + i) * 12} -170`} fill="none" stroke="#3F7A4A" strokeWidth={8} strokeLinecap="round" opacity={0.8} />; })}
      {children}
      <path d={`M${pts.join(' L')}`} fill="none" stroke="#fff" strokeWidth={5} opacity={0.8} />
      {splashes.map((s, k) => { const u = t - s.t0; if (u < 0 || u > 1.2) return null; return <g key={k}>{Array.from({length: 18}).map((_, i) => { const a = Math.PI * (0.15 + 0.7 * rnd(i + k * 30, 3)), v = 700 + 500 * rnd(i + k * 30, 5); const x = s.x + Math.cos(a) * v * u * (rnd(i, 9) > 0.5 ? 1 : -1), y = SURF - Math.sin(a) * v * u + 1400 * u * u; return y < SURF + 10 ? <circle key={i} cx={x} cy={y} r={8 + 10 * rnd(i, 2)} fill="#D8F2FF" opacity={0.95} /> : null; })}<ellipse cx={s.x} cy={SURF} rx={60 + 380 * u} ry={14 + 30 * u} fill="none" stroke="#fff" strokeWidth={6} opacity={Math.max(0, 1 - u)} /></g>; })}
    </>
  );
};
// falling then sinking (ordinary brick) / falling, dipping and bobbing up (Ramappa brick)
const sinkY = (u: number, h: number) => { const hit = 0.8; if (u < hit) return lerp(-150, SURF - h / 2, (u / hit) ** 2); return lerp(SURF + 10, TBOT - h / 2 - 6, 1 - Math.exp(-(u - hit) * 1.6)); };
const floatY = (u: number, h: number) => { const hit = 0.6; const eq = SURF + h * 0.18; if (u < hit) return lerp(-150, SURF - h / 2, (u / hit) ** 2); const v = u - hit; return eq + (SURF + 160 - eq) * Math.exp(-v * 2.2) * Math.cos(v * 5.5); };
const Bubbles: React.FC<{t: number; x: number; y: number; on: number}> = ({t, x, y, on}) => on <= 0 ? null : <>{Array.from({length: 10}).map((_, i) => { const p = (t * 0.7 + i / 10) % 1, yy = lerp(y, SURF + 20, p); return yy > SURF + 10 ? <circle key={i} cx={x + Math.sin(t * 4 + i) * 20 + (rnd(i, 3) - 0.5) * 120} cy={yy} r={5 + 8 * rnd(i, 5)} fill="none" stroke="#fff" strokeWidth={3} opacity={0.7 * on * (1 - p)} /> : null; })}</>;

const BrickTank: React.FC<Ctx & {mode: 'intro' | 'again'}> = ({t, lt, mode}) => {
  const A0 = 0.6, B0 = mode === 'intro' ? 6.9 : 0.3;
  const ua = lt - A0, ub = lt - B0;
  const ya = sinkY(Math.max(0, ua), 90), yb = floatY(Math.max(0, ub), 90);
  const amp = Math.max(mode === 'intro' && ua > 0.8 ? Math.exp(-(ua - 0.8) * 1.5) : 0, ub > 0.6 ? Math.exp(-(ub - 0.6) * 1.2) : 0);
  const showA = mode === 'intro' && ua > 0;
  return (
    <AbsoluteFill>
      <Svg>
        <Tank t={t} amp={amp} splashes={[...(mode === 'intro' ? [{x: 380, t0: A0 + 0.8}] : []), {x: 700, t0: B0 + 0.6}].map((s) => ({x: s.x, t0: s.t0 + (t - lt)}))}>
          {showA && <><Bubbles t={t} x={380} y={ya} on={ua > 0.8 ? Math.exp(-(ua - 0.8) * 0.8) : 0} /><Brick x={380} y={ya} rot={ua < 0.8 ? -10 + ua * 30 : lerp(14, 0, cl((ua - 0.8) / 1.5))} /></>}
          {ub > 0 && <Brick x={700} y={yb} rot={ub < 0.6 ? 12 - ub * 30 : Math.sin(ub * 5.5) * 6 * Math.exp(-(ub - 0.6) * 1.5)} light pores />}
        </Tank>
      </Svg>
      {mode === 'intro' && <>
        <Kinetic lt={lt} at={0.1} y={170} size={66} words={[{w: 'ఒక'}, {w: 'ఇటుక', hi: true}, {w: 'నీళ్లలో'}, {w: 'వేస్తే'}, {w: 'ఏమవుతుంది?'}]} step={0.25} out={4.1} />
        <Sticker x={380} y={1790} te="మునిగిపోతుంది!" en="IT SINKS" bg={PAL.brick} o={(lt - 2.7) / 0.35} rot={-4} />
        <Kinetic lt={lt} at={4.3} y={170} size={60} words={[{w: 'కానీ'}, {w: '800 ఏళ్ల', hi: true}, {w: 'క్రితం'}, {w: 'కట్టిన'}, {w: 'ఒక'}, {w: 'గుడిలో…'}]} step={0.25} out={10.1} />
        <Sticker x={720} y={1790} te="తేలుతుంది!" en="IT FLOATS" bg={PAL.gold} fg={PAL.ink} o={(lt - 8.4) / 0.35} rot={4} size={56} />
        <Kinetic lt={lt} at={10.3} y={180} size={80} words={[{w: 'ఎలా'}, {w: 'సాధ్యం?', hi: true}]} step={0.3} />
        {lt > 10.1 && [[200, 520, -12], [880, 560, 14], [540, 430, 0]].map(([x, y, r], i) => <div key={i} style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) rotate(${r + Math.sin(t * 3 + i) * 6}deg) scale(${backOut((lt - 10.3 - i * 0.15) / 0.3)})`, fontFamily: brand.font, fontWeight: 900, fontSize: 150, color: PAL.hi, textShadow: `6px 6px 0 ${PAL.ink}`}}>?</div>)}
        <div style={{position: 'absolute', left: 260, top: 1720, fontFamily: brand.font, fontWeight: 800, fontSize: 26, color: '#FFF6E4', letterSpacing: 2, opacity: e01((lt - 3.0) / 0.4)}}>ORDINARY BRICK</div>
        <div style={{position: 'absolute', left: 560, top: 1000, fontFamily: brand.font, fontWeight: 800, fontSize: 26, color: '#FFF6E4', letterSpacing: 2, opacity: e01((lt - 8.8) / 0.4)}}>RAMAPPA-STYLE BRICK</div>
      </>}
      {mode === 'again' && <>
        <Kinetic lt={lt} at={0.1} y={180} size={64} words={[{w: 'అందుకే'}, {w: 'నీళ్లలో'}, {w: 'వేస్తే…'}, {w: 'తేలుతుంది!', hi: true}]} step={0.35} />
        <Sub en="LIGHTER THAN THE WATER IT PUSHES AWAY" lt={lt} at={1.4} y={1780} color="#FFF6E4" />
      </>}
    </AbsoluteFill>
  );
};

// ---------- the temple (illustration) ----------
// b: build progress 0..1; xray: 0..1 shows the brick courses of the tower; lamps: 0..1 evening lamps
const TOWER = Array.from({length: 7}, (_, i) => { const y1 = 900 - i * 66, w = lerp(330, 120, i / 6); return {y0: y1 - 66, y1, w}; });
const Temple: React.FC<{t: number; b?: number; xray?: number; lamps?: number; dusk?: number}> = ({t, b = 1, xray = 0, lamps = 0, dusk = 0}) => {
  const st = (a: number, z: number) => cl((b - a) / (z - a));
  const plat = st(0, 0.22), pil = st(0.22, 0.42), roof = st(0.42, 0.52), sanc = st(0.45, 0.58), tow = st(0.58, 0.94), kal = st(0.94, 1);
  const TCX = 760; // tower centre x
  const stone = dusk ? '#B98B66' : PAL.stone, stoneD = dusk ? '#8A6142' : PAL.stoneD;
  return (
    <g>
      {/* raised star-shaped platform: layered mouldings with zigzag front */}
      <g style={{clipPath: `inset(${(1 - plat) * 100}% 0 0 0)`}} clipPath={undefined}>
        <g transform={`translate(0 ${(1 - plat) * 140})`} opacity={plat > 0 ? 1 : 0}>
          {[0, 1, 2, 3].map((k) => { const y = 1310 - k * 34, w = 1000 - k * 30; return <g key={k}>
            <rect x={540 - w / 2} y={y - 34} width={w} height={34} fill={k % 2 ? stone : stoneD} stroke={PAL.ink} strokeWidth={3} />
            {Array.from({length: 12}).map((_, j) => <path key={j} d={`M${540 - w / 2 + j * (w / 12)} ${y - 34} l${w / 24} 16 l${w / 24} -16`} fill="none" stroke={PAL.ink} strokeWidth={2} opacity={0.35} />)}
          </g>; })}
          <path d="M470 1310 L470 1180 L610 1180 L610 1310 Z" fill={PAL.stoneL} stroke={PAL.ink} strokeWidth={3} />
          {Array.from({length: 6}).map((_, k) => <path key={k} d={`M470 ${1310 - k * 22} L610 ${1310 - k * 22}`} stroke={PAL.ink} strokeWidth={2} opacity={0.5} />)}
          {/* elephant frieze band (stylised) */}
          {Array.from({length: 14}).map((_, j) => <ellipse key={j} cx={70 + j * 68} cy={1292} rx={22} ry={11} fill={stoneD} opacity={0.6} />)}
        </g>
      </g>
      {/* hall: dark basalt pillars */}
      {[150, 240, 330, 420, 510, 600].map((x, k) => { const h = 220 * pil; return h > 0 ? <g key={k}>
        <rect x={x - 22} y={1180 - h} width={44} height={h} fill={PAL.basalt} stroke={PAL.ink} strokeWidth={3} />
        <rect x={x - 6} y={1180 - h} width={8} height={h} fill="#fff" opacity={0.15} />
        {pil > 0.9 && <><rect x={x - 32} y={960} width={64} height={18} fill={PAL.basalt} /><rect x={x - 26} y={1060} width={52} height={14} fill={PAL.basalt} /><circle cx={x} cy={1100} r={14} fill="none" stroke="#6B625C" strokeWidth={3} /></>}
      </g> : null; })}
      {/* bracket figures (stylised, abstract) under the eave */}
      {roof > 0.5 && [150, 600].map((x, k) => <path key={k} d={k ? `M${x + 18} 980 q40 -10 56 -40 q-10 30 -30 50 z` : `M${x - 18} 980 q-40 -10 -56 -40 q10 30 30 50 z`} fill={PAL.basalt} opacity={roof} />)}
      {/* wide sloping eave and roof */}
      <g opacity={roof} transform={`translate(0 ${(1 - roof) * -60})`}>
        <path d="M70 962 L700 962 L660 926 L110 926 Z" fill={stone} stroke={PAL.ink} strokeWidth={4} />
        <path d="M70 962 L700 962 L700 972 L70 972 Z" fill={PAL.ink} opacity={0.5} />
        <rect x={120} y={870} width={530} height={56} fill={stoneD} stroke={PAL.ink} strokeWidth={3} />
        {Array.from({length: 10}).map((_, j) => <rect key={j} x={130 + j * 52} y={850} width={36} height={22} fill={stone} stroke={PAL.ink} strokeWidth={2} />)}
      </g>
      {/* sanctum walls */}
      <g opacity={sanc > 0 ? 1 : 0}>
        <rect x={TCX - 170} y={1180 - 280 * sanc} width={340} height={280 * sanc} fill={stone} stroke={PAL.ink} strokeWidth={4} />
        {sanc > 0.9 && [TCX - 110, TCX, TCX + 110].map((x, k) => <g key={k}><rect x={x - 30} y={990} width={60} height={130} fill={stoneD} stroke={PAL.ink} strokeWidth={3} /><path d={`M${x - 36} 990 L${x} 960 L${x + 36} 990Z`} fill={stone} stroke={PAL.ink} strokeWidth={3} /></g>)}
      </g>
      {/* the tower: tier by tier, brick course by brick course */}
      {TOWER.map((tr, i) => { const k = cl(tow * TOWER.length - i); if (k <= 0) return null; const h = tr.y1 - tr.y0, top = tr.y1 - h * k; return <g key={i}>
        <rect x={TCX - tr.w / 2} y={top} width={tr.w} height={tr.y1 - top} fill={dusk ? '#A0806A' : '#B39A84'} stroke={PAL.ink} strokeWidth={3} />
        {/* miniature shrine bands */}
        {k > 0.95 && Array.from({length: Math.max(2, Math.round(tr.w / 70))}).map((_, j, arr) => { const x = TCX - tr.w / 2 + (j + 0.5) * (tr.w / arr.length); return <path key={j} d={`M${x - 16} ${tr.y1 - 8} L${x - 16} ${tr.y0 + 26} L${x} ${tr.y0 + 10} L${x + 16} ${tr.y0 + 26} L${x + 16} ${tr.y1 - 8}`} fill="none" stroke={PAL.ink} strokeWidth={2} opacity={0.45} />; })}
        {/* brick courses (always faint; strong in x-ray) */}
        {Array.from({length: 6}).map((_, r) => { const y = tr.y1 - (r + 1) * (h / 6); if (y < top) return null; return <g key={r} opacity={0.18 + 0.82 * xray}>
          <path d={`M${TCX - tr.w / 2} ${y} L${TCX + tr.w / 2} ${y}`} stroke={xray ? PAL.hi : PAL.ink} strokeWidth={xray ? 2.5 : 1.5} />
          {Array.from({length: Math.round(tr.w / 34)}).map((_, c) => <path key={c} d={`M${TCX - tr.w / 2 + (c + (r % 2 ? 0.5 : 0)) * 34} ${y} l0 ${h / 6}`} stroke={xray ? PAL.hi : PAL.ink} strokeWidth={xray ? 2.5 : 1.5} />)}
        </g>; })}
        <path d={`M${TCX - tr.w / 2 - 12} ${tr.y1} L${TCX + tr.w / 2 + 12} ${tr.y1}`} stroke={PAL.ink} strokeWidth={6} />
      </g>; })}
      {xray > 0 && <rect x={TCX - 175} y={TOWER[6].y0} width={350} height={900 - TOWER[6].y0} fill={PAL.light} opacity={0.25 * xray} style={{mixBlendMode: 'screen'}} />}
      {/* finial */}
      {kal > 0 && <g transform={`translate(${TCX} ${TOWER[6].y0}) scale(${backOut(kal)})`}>
        <ellipse cx={0} cy={-14} rx={70} ry={20} fill={PAL.stoneD} stroke={PAL.ink} strokeWidth={3} />
        <path d="M-26 -28 Q0 -100 26 -28 Z" fill={PAL.gold} stroke={PAL.ink} strokeWidth={3} />
        <circle cx={0} cy={-104} r={9} fill={PAL.gold} stroke={PAL.ink} strokeWidth={2} />
      </g>}
      {/* evening lamps */}
      {lamps > 0 && Array.from({length: 14}).map((_, j) => { const x = 70 + j * 72, y = 1180; const fl = 0.8 + 0.2 * Math.sin(t * 9 + j * 2); return <g key={j} opacity={cl(lamps * 14 - j)}>
        <circle cx={x} cy={y - 14} r={36 * fl} fill={PAL.gold} opacity={0.25} />
        <path d={`M${x - 12} ${y} Q${x} ${y + 10} ${x + 12} ${y} Z`} fill="#8A4A22" />
        <path d={`M${x} ${y - 2} Q${x - 7} ${y - 14} ${x} ${y - 28 * fl} Q${x + 7} ${y - 14} ${x} ${y - 2}`} fill="#FFE07A" />
      </g>; })}
    </g>
  );
};
const Ground: React.FC<{dusk?: number; t: number}> = ({dusk = 0, t}) => (
  <>
    <defs><linearGradient id="rm-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={dusk ? '#E0703A' : '#F7C16B'} /><stop offset="0.55" stopColor={dusk ? '#F2A04E' : '#FBE0A6'} /><stop offset="1" stopColor={dusk ? '#FBD08A' : '#FFF1D2'} /></linearGradient></defs>
    <rect width={W} height={H} fill="url(#rm-sky)" />
    <circle cx={dusk ? 860 : 220} cy={dusk ? 760 : 420} r={dusk ? 120 : 80} fill={dusk ? '#FFE3A0' : '#FFF6DA'} opacity={0.95} />
    <path d="M0 1080 Q160 1000 320 1060 T640 1040 T1080 1060 L1080 1320 L0 1320Z" fill={dusk ? '#8C6A4A' : '#9DB27A'} opacity={0.9} />
    {Array.from({length: 9}).map((_, i) => <circle key={i} cx={40 + i * 130 + rnd(i, 3) * 40} cy={1110 + rnd(i, 5) * 30} r={60 + rnd(i, 7) * 30} fill={dusk ? '#5E4A33' : '#5F8A4A'} />)}
    <rect x={0} y={1310} width={W} height={H - 1310} fill={dusk ? '#7A5A3C' : '#C9A97A'} />
    {/* the lake in front */}
    <path d={`M0 1560 Q300 ${1530 + 6 * Math.sin(t)} 540 1550 T1080 1540 L1080 1920 L0 1920Z`} fill={dusk ? '#C77A4E' : PAL.water} opacity={0.85} />
    {Array.from({length: 8}).map((_, i) => <path key={i} d={`M${(i * 160 + t * 30) % 1200 - 60} ${1600 + i * 34} l90 0`} stroke="#fff" strokeWidth={4} opacity={0.35} />)}
  </>
);

// ---------- map: Telangana → Mulugu / Palampet → satellite ----------
const K = 230;
const P = (lon: number, lat: number): [number, number] => [(lon - 77.1) * K + 40, (19.95 - lat) * K * 1.04 + 480];
const TG = STATES.Telangana[0].map(([lo, la], i) => { const [x, y] = P(lo, la); return `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`; }).join(' ') + 'Z';
const RAM = P(79.9431, 18.2593), WGL = P(79.594, 17.968), HYDp = P(78.4867, 17.385);
const MapScene: React.FC<Ctx> = ({t, lt}) => {
  const zk = e01((lt - 1.0) / 1.4), z = lerp(1, 3.2, zk), cx = lerp(560, RAM[0], zk), cy = lerp(1000, RAM[1], zk);
  const sat1 = e01((lt - 2.5) / 0.5), sat2 = e01((lt - 3.3) / 0.6), satZ = lerp(1, 1.15, e01((lt - 2.5) / 2.6));
  const pin = backOut((lt - 0.5) / 0.4);
  return (
    <AbsoluteFill>
      <Svg>
        <g transform={`translate(540 980) scale(${z}) translate(${-cx} ${-cy})`}>
          <image href={staticFile('ramappa/tg-sat.jpg')} x={-220} y={-40} width={1520} height={2040} preserveAspectRatio="none" />
          <path d={`M-400 -300 L1600 -300 L1600 2300 L-400 2300Z ${TG}`} fillRule="evenodd" fill="#000" opacity={0.45} />
          <path d={TG} fill="none" stroke={PAL.hi} strokeWidth={6 / z} />
          <circle cx={HYDp[0]} cy={HYDp[1]} r={9 / z} fill="#fff" stroke={PAL.ink} strokeWidth={3 / z} />
          <text x={HYDp[0] + 14 / z} y={HYDp[1] + 8 / z} fontFamily={TE} fontWeight={900} fontSize={30 / z} fill="#fff" stroke={PAL.ink} strokeWidth={5 / z} paintOrder="stroke">హైదరాబాద్</text>
          <circle cx={WGL[0]} cy={WGL[1]} r={8 / z} fill="#fff" stroke={PAL.ink} strokeWidth={3 / z} />
          <text x={WGL[0] - 14 / z} y={WGL[1] + 36 / z} textAnchor="end" fontFamily={TE} fontWeight={900} fontSize={28 / z} fill="#fff" stroke={PAL.ink} strokeWidth={5 / z} paintOrder="stroke">వరంగల్</text>
          <circle cx={RAM[0]} cy={RAM[1]} r={(30 + 16 * ((t * 1.2) % 1)) / z} fill="none" stroke={PAL.brick} strokeWidth={5 / z} opacity={1 - ((t * 1.2) % 1)} />
          <g transform={`translate(${RAM[0]} ${RAM[1]}) scale(${pin / z})`}><path d="M0 0 C-30 -40 -34 -64 0 -84 C34 -64 30 -40 0 0Z" fill={PAL.brick} stroke="#fff" strokeWidth={5} /><circle cx={0} cy={-56} r={12} fill="#fff" /></g>
        </g>
      </Svg>
      <AbsoluteFill style={{opacity: sat1}}><Img src={staticFile('ramappa/sat-z11.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${satZ})`}} /></AbsoluteFill>
      <AbsoluteFill style={{opacity: sat2}}><Img src={staticFile('ramappa/sat-z14.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${lerp(1.25, 1, e01((lt - 3.3) / 1.2))})`}} /></AbsoluteFill>
      {sat1 > 0 && <Svg><g transform="translate(540 960)" opacity={sat1}><circle r={46 + 14 * Math.sin(t * 5)} fill="none" stroke={PAL.hi} strokeWidth={6} /><path d="M0 0 C-30 -40 -34 -64 0 -84 C34 -64 30 -40 0 0Z" fill={PAL.brick} stroke="#fff" strokeWidth={5} transform="translate(0 -40)" /></g></Svg>}
      <Sticker x={540} y={300} te="ములుగు జిల్లా · పాలంపేట" en="PALAMPET, MULUGU DISTRICT" bg={PAL.green} o={(lt - 0.6) / 0.4} rot={-2} />
      <BigTitle te="రామప్ప గుడి" y={640} o={(lt - 3.5) / 0.4} size={140} />
      <Sticker x={600} y={1380} te="రామప్ప చెరువు" en="RAMAPPA LAKE" bg="#2A6E8E" o={(lt - 4.0) / 0.4} rot={-3} size={36} />
      <div style={{position: 'absolute', bottom: 120, left: 0, right: 0, textAlign: 'center', fontFamily: brand.font, fontWeight: 700, fontSize: 20, color: '#fff', textShadow: '0 2px 4px #000'}}>Sentinel-2 cloudless 2020 by EOX (contains modified Copernicus Sentinel data)</div>
    </AbsoluteFill>
  );
};

// ---------- scenes ----------
const Engineering: React.FC<Ctx> = ({t, lt}) => (
  <AbsoluteFill>
    <Svg>
      <Ground t={t} />
      <Temple t={t} />
      <rect width={W} height={H} fill={PAL.greenD} opacity={0.5} />
      {/* chalk compass lines over the temple */}
      <g transform={`translate(760 800) rotate(${Math.sin(t) * 4})`} stroke="#fff" strokeWidth={5} fill="none" opacity={0.85}>
        <path d={`M0 -260 L${-150} 160 M0 -260 L150 160`} strokeDasharray="1200" strokeDashoffset={1200 * (1 - e01(lt / 1.2))} />
        <circle r={24} cy={-270} />
        <path d="M-260 220 A 300 300 0 0 1 260 220" strokeDasharray="900" strokeDashoffset={900 * (1 - e01((lt - 0.8) / 1.2))} stroke={PAL.hi} />
      </g>
    </Svg>
    <Kinetic lt={lt} at={0.1} y={330} size={64} color="#FFF6E4" words={[{w: 'ఇది'}, {w: 'మాయ'}, {w: 'కాదు…'}]} step={0.3} />
    <Kinetic lt={lt} at={1.2} y={470} size={80} color="#FFF6E4" words={[{w: 'కాకతీయుల'}, {w: 'ENGINEERING', hi: true}]} step={0.4} />
    <Sub en="NOT MAGIC: KAKATIYA ENGINEERING" lt={lt} at={1.6} y={680} color="#FFF6E4" />
  </AbsoluteFill>
);

// sculptors at work (generic silhouettes): one hammers a chisel into a stone block, chips fly
const Sculptor: React.FC<{x: number; y: number; t: number; s?: number; flip?: boolean; ph?: number}> = ({x, y, t, s = 1, flip, ph = 0}) => {
  const sw = Math.max(0, Math.sin(t * 7 + ph)), hit = sw > 0.95;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <rect x={60} y={-90} width={120} height={90} fill={PAL.stone} stroke={PAL.ink} strokeWidth={4} />
      <path d="M80 -90 Q120 -130 160 -90" fill={PAL.stoneL} stroke={PAL.ink} strokeWidth={4} />
      <g fill={PAL.ink}>
        <circle cx={-10} cy={-150} r={22} />
        <path d="M-34 -124 Q-10 -134 14 -124 L24 -40 L-40 -40 Z" />
        <path d="M-30 -40 L-44 0 L-26 0 L-12 -40 Z M4 -40 L18 0 L36 0 L20 -40 Z" />
        {/* chisel arm */}
        <path d="M8 -112 L54 -84 L58 -92 L12 -122 Z" />
        <rect x={52} y={-96} width={26} height={7} transform="rotate(30 52 -96)" />
        {/* hammer arm swings */}
        <g transform={`rotate(${-50 + 60 * sw} 0 -116)`}><path d="M-4 -118 L40 -150 L46 -142 L4 -110 Z" /><rect x={36} y={-168} width={22} height={34} rx={4} /></g>
      </g>
      {hit && Array.from({length: 6}).map((_, i) => <circle key={i} cx={70 + rnd(i, 3) * 30} cy={-100 - rnd(i, 5) * 40} r={4} fill={PAL.stoneL} />)}
    </g>
  );
};

// the temple rises in 1213 AD
const Build: React.FC<Ctx & {dur: number}> = ({t, lt, dur}) => {
  const b = e01(lt / (dur - 0.6));
  const yr = Math.round(lerp(1213, 1213, b));
  return (
    <AbsoluteFill>
      <Svg>
        <Ground t={t} />
        {/* earthen ramp and blocks being hauled up while it is built */}
        {b < 0.6 && <g opacity={1 - e01((b - 0.5) / 0.1)}><path d="M-40 1310 L260 1180 L300 1180 L20 1310Z" fill="#B08A5E" opacity={0.8} />{[0, 1, 2].map((k) => { const p = ((t * 0.35 + k / 3) % 1); return <rect key={k} x={lerp(-20, 250, p) - 24} y={lerp(1300, 1170, p) - 30} width={48} height={30} fill={PAL.stoneD} stroke={PAL.ink} strokeWidth={2} />; })}</g>}
        <g transform={`translate(540 1100) scale(${lerp(0.92, 1, b)}) translate(-540 -1100)`}><Temple t={t} b={b} /></g>
        {lt > 3.0 && <g opacity={e01((lt - 3.0) / 0.4)}><Sculptor x={150} y={1480} t={t} s={1.1} /><Sculptor x={930} y={1490} t={t} s={1.1} flip ph={1.7} /></g>}
        {b > 0.58 && b < 0.95 && (() => { const i = Math.min(6, Math.floor(((b - 0.58) / 0.36) * 7)); const tr = TOWER[i]; return <g><rect x={760 - 40} y={tr.y0 - 70 - Math.abs(Math.sin(t * 6)) * 20} width={80} height={30} fill={PAL.light} stroke={PAL.ink} strokeWidth={3} /><path d={`M760 ${tr.y0 - 40} L760 ${tr.y0 - 300}`} stroke={PAL.ink} strokeWidth={3} strokeDasharray="8 8" /></g>; })()}
      </Svg>
      <Sticker x={540} y={1720} te="శిల్పులు" en="SCULPTORS" bg={PAL.brick} o={(lt - 3.5) / 0.35} rot={-3} size={58} />
      <BigTitle te="రామప్ప గుడి" y={120} o={(lt - 0.1) / 0.4} size={130} />
      <div style={{position: 'absolute', top: 330, left: 0, right: 0, textAlign: 'center'}}>
        <div style={{display: 'inline-block', fontFamily: brand.font, fontWeight: 900, fontSize: 120, color: PAL.ink, transform: `scale(${backOut((lt - 0.5) / 0.4)})`, textShadow: `6px 6px 0 ${PAL.hi}`}}>{yr} <span style={{fontSize: 60}}>AD</span></div>
        <div style={{fontFamily: TE, fontWeight: 900, fontSize: 50, color: PAL.ink, opacity: e01((lt - 0.8) / 0.4)}}>నిర్మాణం ప్రారంభం</div>
        <div style={{fontFamily: brand.font, fontWeight: 800, fontSize: 26, color: PAL.brickD, letterSpacing: 3, opacity: e01((lt - 1.1) / 0.4)}}>CONSTRUCTION BEGINS · KAKATIYA ERA</div>
      </div>
    </AbsoluteFill>
  );
};

// camera into the tower; then the x-ray of its bricks
const TowerZoom: React.FC<Ctx & {xrayAt: number}> = ({t, lt, xrayAt}) => {
  const z = lerp(1, 2.4, e01((lt - 0.6) / 2.6)), fx = lerp(540, 760, e01((lt - 0.6) / 2.6)), fy = lerp(1100, 700, e01((lt - 0.6) / 2.6));
  const xr = e01((lt - xrayAt) / 0.8);
  return (
    <AbsoluteFill>
      <Svg>
        <Ground t={t} />
        <g transform={`translate(540 ${lerp(1100, 1000, e01((lt - 0.6) / 2.6))}) scale(${z}) translate(${-fx} ${-fy})`}>
          <Temple t={t} xray={xr} />
          {lt > 0.8 && lt < xrayAt + 0.5 && <rect x={760 - 190} y={TOWER[6].y0 - 120} width={380} height={900 - TOWER[6].y0 + 130} rx={20} fill="none" stroke={PAL.hi} strokeWidth={6 / z} strokeDasharray={`${20 / z} ${14 / z}`} opacity={e01((lt - 0.8) / 0.4)} />}
        </g>
        {xr > 0 && <rect width={W} height={H} fill={PAL.greenD} opacity={0.35 * xr} />}
      </Svg>
      <Kinetic lt={lt} at={0.2} y={150} size={62} words={[{w: 'ఈ'}, {w: 'గుడి'}, {w: 'పైన'}, {w: 'ఉన్న'}, {w: 'గోపురం', hi: true}]} step={0.3} out={3.6} />
      <Sub en="LOOK AT THE TOWER ABOVE THE SANCTUM" lt={lt} at={1} y={350} />
      <Sticker x={540} y={260} te="తేలికపాటి ఇటుకలు" en="LIGHTWEIGHT POROUS BRICKS" bg={PAL.gold} fg={PAL.ink} o={(lt - xrayAt - 0.4) / 0.4} rot={-2} size={56} />
      <Sticker x={540} y={1680} te="సాధారణ ఇటుకలు కాదు!" en="NOT ORDINARY BRICKS" bg={PAL.brick} o={(lt - 3.8) / 0.4} rot={3} />
    </AbsoluteFill>
  );
};

// a brick under the magnifier: tiny pores
const Pores: React.FC<Ctx> = ({t, lt}) => {
  const m = e01((lt - 0.8) / 0.8), mx = lerp(700, 560, m), my = lerp(1300, 1040, m), R = lerp(60, 330, m);
  return (
    <AbsoluteFill>
      <Svg style={{filter: 'blur(6px)'}}><Ground t={t} /><g transform="translate(540 1100) scale(1.3) translate(-540 -1100)"><Temple t={t} /></g></Svg>
      <Svg>
        <defs><clipPath id="rm-mag"><circle cx={mx} cy={my} r={R} /></clipPath></defs>
        <Brick x={540} y={1300} w={720} h={250} light pores rot={-3} />
        <g clipPath="url(#rm-mag)">
          <rect width={W} height={H} fill={PAL.light} />
          {Array.from({length: 120}).map((_, i) => { const x = 160 + rnd(i, 3) * 760, y = 680 + rnd(i, 5) * 720, r = 6 + rnd(i, 7) * 22; return <g key={i}><circle cx={x} cy={y} r={r} fill="#8C6A3E" /><circle cx={x - r * 0.25} cy={y - r * 0.25} r={r * 0.55} fill="#5E4426" /></g>; })}
          {lt > 2.6 && Array.from({length: 18}).map((_, i) => { const x = 220 + rnd(i, 11) * 640, y = 760 + rnd(i, 13) * 560; const p = (t * 0.6 + rnd(i, 2)) % 1; return <circle key={i} cx={x} cy={y - p * 40} r={8 + 6 * p} fill="none" stroke="#fff" strokeWidth={3} opacity={(1 - p) * e01((lt - 2.6) / 0.4)} />; })}
        </g>
        <circle cx={mx} cy={my} r={R} fill="none" stroke={PAL.ink} strokeWidth={22} />
        <circle cx={mx} cy={my} r={R} fill="none" stroke="#fff" strokeWidth={6} opacity={0.6} />
        <path d={`M${mx + R * 0.7} ${my + R * 0.7} L${mx + R * 0.7 + 160 * m} ${my + R * 0.7 + 160 * m}`} stroke={PAL.ink} strokeWidth={46} strokeLinecap="round" />
      </Svg>
      <Kinetic lt={lt} at={0.2} y={190} size={64} words={[{w: 'చాలా'}, {w: 'చిన్న'}, {w: 'చిన్న'}, {w: 'రంధ్రాలు', hi: true}]} step={0.3} />
      <Sub en="TINY POCKETS OF AIR INSIDE THE BRICK" lt={lt} at={1} y={390} color="#fff" />
      <Sticker x={540} y={1650} te="గాలి గదులు" en="AIR POCKETS" bg={PAL.green} o={(lt - 2.8) / 0.4} rot={-3} />
    </AbsoluteFill>
  );
};

// density: water = 1; an ordinary brick is heavier, the Ramappa-style brick lighter
const Density: React.FC<Ctx> = ({lt}) => {
  const rows: [string, string, number, string, number][] = [['సాధారణ ఇటుక', 'ORDINARY CLAY BRICK · ~1.8–2', 1.9, PAL.brick, 0.4], ['నీరు', 'WATER · 1', 1, PAL.water, 0.9], ['రామప్ప ఇటుక', 'RAMAPPA-STYLE BRICK · LESS THAN 1', 0.8, PAL.gold, 1.4]];
  const X0 = 110, S = 400;
  return (
    <AbsoluteFill>
      <Svg><Tank t={lt} amp={0} splashes={[]} /></Svg>
      <div style={{position: 'absolute', left: 60, right: 60, top: 520, height: 1260, background: 'rgba(255,246,228,.88)', borderRadius: 30}} />
      <Kinetic lt={lt} at={0.1} y={210} size={62} words={[{w: 'సాంద్రత', hi: true}, {w: 'నీటి'}, {w: 'కంటే'}, {w: 'తక్కువ'}]} step={0.35} />
      <Sub en="DENSITY (g/cm³, APPROX.)" lt={lt} at={0.8} y={400} />
      {rows.map(([te, en, v, c, at], i) => { const k = e01((lt - at) / 0.7); return (
        <div key={i} style={{position: 'absolute', left: X0, top: 620 + i * 300}}>
          <div style={{fontFamily: TE, fontWeight: 900, fontSize: 48, color: PAL.ink, opacity: e01((lt - at) / 0.3)}}>{te}</div>
          <div style={{marginTop: 10, height: 90, width: S * v * k, background: c, borderRadius: 14, border: `5px solid ${PAL.ink}`}} />
          <div style={{marginTop: 8, fontFamily: brand.font, fontWeight: 800, fontSize: 24, letterSpacing: 2, color: PAL.ink, opacity: e01((lt - at - 0.4) / 0.3)}}>{en}</div>
        </div>
      ); })}
      <div style={{position: 'absolute', left: X0 + S - 3, top: 560, width: 6, height: 1060, background: PAL.water, opacity: e01((lt - 1.2) / 0.3)}} />
      <div style={{position: 'absolute', left: X0, top: 1640, fontFamily: TE, fontWeight: 900, fontSize: 36, color: '#1F6E9E', opacity: e01((lt - 1.4) / 0.3)}}>← ఇంతకంటే తేలిక అయితే తేలుతుంది</div>
      <div style={{position: 'absolute', left: X0, top: 1695, fontFamily: brand.font, fontWeight: 800, fontSize: 22, letterSpacing: 2, color: '#1F6E9E', opacity: e01((lt - 1.4) / 0.3)}}>LIGHTER THAN WATER → IT FLOATS</div>
    </AbsoluteFill>
  );
};

const Why: React.FC<Ctx> = ({t, lt}) => (
  <AbsoluteFill>
    <Svg><Ground t={t} /><g transform="translate(540 1100) scale(0.9) translate(-540 -1100)" opacity={0.95}><Temple t={t} /></g><rect width={W} height={H} fill={PAL.greenD} opacity={0.45} /></Svg>
    <Kinetic lt={lt} at={0.1} y={260} size={66} color="#FFF6E4" words={[{w: '800 ఏళ్ల'}, {w: 'క్రితమే'}, {w: 'ఎందుకు?', hi: true}]} step={0.35} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 700, textAlign: 'center', fontFamily: brand.font, fontWeight: 900, fontSize: 300, color: PAL.hi, textShadow: `10px 10px 0 ${PAL.ink}`, transform: `scale(${backOut((lt - 0.5) / 0.4)}) rotate(${Math.sin(t * 2) * 5}deg)`}}>?</div>
    <Sticker x={540} y={1500} te="సింపుల్!" en="SIMPLE!" bg={PAL.gold} fg={PAL.ink} o={(lt - 4.6) / 0.35} rot={-4} size={64} />
  </AbsoluteFill>
);

// two towers: heavy bricks press down and crack the base; light bricks keep it safe
const MiniTower: React.FC<{x: number; light?: boolean; k: number; t: number}> = ({x, light, k, t}) => {
  const tiers = Array.from({length: 6}, (_, i) => ({y1: 1300 - i * 90, w: lerp(300, 110, i / 5)}));
  const arrows = light ? 1 : 2.4, crack = light ? 0 : e01((k - 0.5) / 0.4), shake = light ? 0 : crack * Math.sin(t * 40) * 3;
  return (
    <g transform={`translate(${shake} 0)`}>
      <rect x={x - 200} y={1300} width={400} height={110} fill={PAL.stoneD} stroke={PAL.ink} strokeWidth={4} />
      {tiers.map((tr, i) => cl(k * 8 - i) > 0 && <g key={i}><rect x={x - tr.w / 2} y={tr.y1 - 90 * cl(k * 8 - i)} width={tr.w} height={90 * cl(k * 8 - i)} fill={light ? PAL.light : PAL.brick} stroke={PAL.ink} strokeWidth={3} />{Array.from({length: 3}).map((_, r) => <path key={r} d={`M${x - tr.w / 2} ${tr.y1 - (r + 1) * 30} L${x + tr.w / 2} ${tr.y1 - (r + 1) * 30}`} stroke={PAL.ink} strokeWidth={1.5} opacity={0.5} />)}</g>)}
      {k > 0.6 && [-80, 0, 80].map((dx, i) => { const L = 60 * arrows, y = 1150 + ((t * 120 + i * 30) % 60); return <g key={i} opacity={e01((k - 0.6) / 0.2)}><path d={`M${x + dx} ${y - L} L${x + dx} ${y}`} stroke={light ? PAL.green : '#E04A2E'} strokeWidth={10 + 6 * (arrows - 1)} strokeLinecap="round" /><path d={`M${x + dx - 18 * arrows / 1.5} ${y - 6} L${x + dx} ${y + 22} L${x + dx + 18 * arrows / 1.5} ${y - 6}Z`} fill={light ? PAL.green : '#E04A2E'} /></g>; })}
      {crack > 0 && <path d={`M${x - 120} 1300 l30 40 l-20 30 l40 40 M${x + 60} 1300 l-20 50 l30 20 l-10 40 M${x + 150} 1300 l20 30 l-30 30`} fill="none" stroke={PAL.ink} strokeWidth={6} strokeDasharray="300" strokeDashoffset={300 * (1 - crack)} />}
    </g>
  );
};
const Weight: React.FC<Ctx> = ({t, lt}) => {
  const k = e01((lt - 0.3) / 4.2);
  return (
    <AbsoluteFill>
      <Svg><Ground t={t} /><MiniTower x={290} k={k} t={t} /><MiniTower x={790} k={k} t={t} light /></Svg>
      <Kinetic lt={lt} at={0.1} y={180} size={58} words={[{w: 'ఎత్తైన'}, {w: 'గోపురం'}, {w: '='}, {w: 'ఎక్కువ'}, {w: 'బరువు', hi: true}]} step={0.3} />
      <Sub en="A TALL TOWER MEANS A LOT OF WEIGHT ON WHAT IS BELOW" lt={lt} at={1} y={380} />
      <Sticker x={290} y={1530} te="బరువైన ఇటుకలు" en="HEAVY BRICKS" bg="#E04A2E" o={(lt - 3.6) / 0.4} rot={-3} size={38} />
      <Sticker x={790} y={1530} te="తేలికపాటి ఇటుకలు ✓" en="LIGHT BRICKS" bg={PAL.green} o={(lt - 9.4) / 0.4} rot={3} size={38} />
      <Kinetic lt={lt} at={7.6} y={1690} size={50} color="#FFF6E4" words={[{w: 'బరువు'}, {w: 'తగ్గింది', hi: true}, {w: '→'}, {w: 'నిర్మాణం'}, {w: 'సురక్షితం'}]} step={0.25} />
    </AbsoluteFill>
  );
};

// close-up: light bricks being laid one by one on the tower, the camera pushing in
const LayBricks: React.FC<Ctx> = ({t, lt}) => {
  const BW = 170, BH = 66, COURSE = 1010, N = 7;
  const z = lerp(0.8, 1.12, e01(lt / 0.9)) + 0.04 * lt;
  return (
    <AbsoluteFill>
      <Svg>
        <defs><linearGradient id="rm-lsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#F4B865" /><stop offset="1" stopColor="#FFF0CF" /></linearGradient></defs>
        <rect width={W} height={H} fill="url(#rm-lsky)" />
      </Svg>
      <Svg style={{filter: 'blur(5px)'}}><g transform={`translate(540 760) scale(${2.4 + 0.3 * lt}) translate(-760 -560)`}><Ground t={t} /><Temple t={t} /></g></Svg>
      <Svg>
        <g transform={`translate(540 1000) scale(${z}) translate(-540 -1000)`}>
          {/* the wall already built: light bricks with mortar joints */}
          <rect x={-600} y={COURSE + BH} width={2300} height={2400} fill="#D9C7A8" />
          {Array.from({length: 20}).map((_, r) => Array.from({length: 14}).map((_, c) => { const x = -600 + c * (BW + 10) + (r % 2 ? (BW + 10) / 2 : 0), y = COURSE + BH + 8 + r * (BH + 8); return <g key={`${r}-${c}`}><rect x={x} y={y} width={BW} height={BH} fill={PAL.light} stroke={PAL.lightD} strokeWidth={3} />{Array.from({length: 5}).map((_, k) => <circle key={k} cx={x + 14 + rnd(r * 31 + c * 7 + k, 3) * (BW - 28)} cy={y + 10 + rnd(r * 17 + c * 5 + k, 5) * (BH - 20)} r={2 + rnd(k + c, 7) * 3} fill={PAL.lightD} />)}</g>; }))}
          {/* the new course: each brick lowers and settles, with a puff of dust */}
          {Array.from({length: N}).map((_, i) => { const at = 0.35 + i * 0.3, u = (lt - at) / 0.35; if (u <= 0) return null; const k = backOut(u); const x = -10 + i * (BW + 10) + (BW + 10) / 2, y = lerp(COURSE - 420, COURSE, k); const puff = u > 1 && u < 2.2 ? (u - 1) / 1.2 : 0; return <g key={i}>
            <g transform={`rotate(${(1 - cl(u)) * (i % 2 ? 6 : -6)} ${x + BW / 2} ${y + BH / 2})`}><rect x={x} y={y} width={BW} height={BH} fill={PAL.light} stroke={PAL.ink} strokeWidth={4} />{Array.from({length: 7}).map((_, k2) => <circle key={k2} cx={x + 14 + rnd(i * 9 + k2, 3) * (BW - 28)} cy={y + 10 + rnd(i * 13 + k2, 5) * (BH - 20)} r={2.5 + rnd(k2, 7) * 3} fill={PAL.lightD} />)}</g>
            {puff > 0 && [-1, 1].map((d) => <circle key={d} cx={x + BW / 2 + d * (BW / 2 + 20 * puff)} cy={COURSE + BH - 6} r={10 + 26 * puff} fill="#E9DCC4" opacity={0.8 * (1 - puff)} />)}
          </g>; })}
          {/* mortar line under the new course */}
          <rect x={-300} y={COURSE + BH} width={1700} height={8} fill="#BFAF92" />
        </g>
      </Svg>
      <Sticker x={540} y={330} te="తేలికపాటి ఇటుకలు" bg={PAL.gold} fg={PAL.ink} o={(lt - 0.5) / 0.35} rot={-2} size={60} />
    </AbsoluteFill>
  );
};

// a construction drawing: stone below, light bricks above
const Blueprint: React.FC<Ctx> = ({t, lt}) => {
  const d = e01(lt / 2.2);
  return (
    <AbsoluteFill>
      <Svg>
        <Ground t={t} />
        <g transform="translate(540 1050) scale(0.95) translate(-540 -1100)"><Temple t={t} xray={0.6 * d} /></g>
        {[[760, 640, 900, 560], [380, 1060, 300, 1400], [540, 1290, 800, 1400]].map(([x1, y1, x2, y2], i) => <g key={i} opacity={e01((lt - 1 - i * 0.8) / 0.4)}><circle cx={x1} cy={y1} r={12} fill={PAL.hi} /><path d={`M${x1} ${y1} L${x2} ${y2}`} stroke={PAL.hi} strokeWidth={4} /></g>)}
      </Svg>
      <Sticker x={860} y={500} te="తేలికపాటి ఇటుక గోపురం" en="LIGHT-BRICK TOWER" bg={PAL.gold} fg={PAL.ink} o={(lt - 1.2) / 0.4} rot={2} size={34} />
      <Sticker x={300} y={1440} te="రాతి స్తంభాలు, గోడలు" en="STONE PILLARS & WALLS" bg={PAL.stoneD} o={(lt - 2.0) / 0.4} rot={-3} size={34} />
      <Sticker x={800} y={1440} te="ఎత్తైన వేదిక" en="RAISED PLATFORM" bg={PAL.stoneD} o={(lt - 2.8) / 0.4} rot={3} size={34} />
      <Kinetic lt={lt} at={0.2} y={1610} size={56} color="#FFF6E4" words={[{w: 'అందం'}, {w: 'మాత్రమే'}, {w: 'కాదు…'}]} step={0.3} />
      <Kinetic lt={lt} at={2.2} y={1700} size={70} color="#FFF6E4" words={[{w: 'CONSTRUCTION'}, {w: 'SCIENCE', hi: true}]} step={0.35} />
      <div style={{position: 'absolute', bottom: 120, left: 0, right: 0, textAlign: 'center', fontFamily: brand.font, fontWeight: 700, fontSize: 20, color: '#fff', textShadow: '0 2px 3px #000'}}>Illustration, not to scale</div>
    </AbsoluteFill>
  );
};

const Dusk: React.FC<Ctx & {unescoAt: number; thinkAt: number}> = ({t, lt, unescoAt, thinkAt}) => {
  const z = lerp(1.25, 1, e01(lt / 6)), u = backOut((lt - unescoAt) / 0.45), sp = Math.sin(t * 1.2) * 4;
  return (
    <AbsoluteFill>
      <Svg>
        <g transform={`translate(540 1100) scale(${z}) translate(-540 -1100)`}>
          <Ground t={t} dusk={1} />
          <Temple t={t} dusk={1} lamps={e01((lt - 0.4) / 2)} />
          {/* reflection in the lake */}
          <g transform="translate(0 2860) scale(1 -1)" opacity={0.22}><Temple t={t} dusk={1} /></g>
        </g>
        {Array.from({length: 16}).map((_, i) => { const x = (rnd(i, 3) * W + Math.sin(t * 0.7 + i) * 40), y = 600 + rnd(i, 5) * 700 + Math.cos(t * 0.9 + i) * 30; return <circle key={i} cx={x} cy={y} r={4} fill="#FFE98A" opacity={0.5 + 0.5 * Math.sin(t * 3 + i)} />; })}
      </Svg>
      <Kinetic lt={lt} at={0.2} y={180} size={62} color="#FFF6E4" words={[{w: 'ఇది'}, {w: 'కేవలం'}, {w: 'ఒక'}, {w: 'గుడి'}, {w: 'కాదు…', hi: true}]} step={0.3} out={unescoAt - 0.3} />
      <Kinetic lt={lt} at={2.2} y={360} size={44} color="#FFF6E4" words={[{w: 'ఆలోచన'}, {w: '·'}, {w: 'శాస్త్రం'}, {w: '·'}, {w: 'కళ', hi: true}]} step={0.3} out={unescoAt - 0.3} />
      {u > 0 && <div style={{position: 'absolute', left: 540, top: 470, transform: `translate(-50%,-50%) scale(${u}) rotate(${sp}deg)`, width: 470, height: 470, borderRadius: '50%', background: '#FFF6E4', border: `12px solid ${PAL.gold}`, boxShadow: '0 0 0 8px #fff, 0 20px 40px rgba(0,0,0,.4)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center'}}>
        <div style={{fontFamily: brand.font, fontWeight: 900, fontSize: 44, color: PAL.ink, letterSpacing: 2}}>UNESCO</div>
        <div style={{fontFamily: brand.font, fontWeight: 900, fontSize: 26, color: PAL.ink, letterSpacing: 3}}>WORLD HERITAGE SITE</div>
        <div style={{fontFamily: brand.font, fontWeight: 900, fontSize: 110, color: PAL.brick, lineHeight: 1}}>2021</div>
        <div style={{fontFamily: TE, fontWeight: 900, fontSize: 34, color: PAL.ink}}>ప్రపంచ వారసత్వ సంపద</div>
      </div>}
      <Kinetic lt={lt} at={thinkAt} y={1690} size={46} color="#FFF6E4" words={[{w: '800 ఏళ్ల'}, {w: 'క్రితమే'}, {w: 'ఇంతటి'}, {w: 'Engineering!', hi: true}]} step={0.3} />
    </AbsoluteFill>
  );
};

const EndCard: React.FC<Ctx> = ({t, lt}) => (
  <AbsoluteFill>
    <Svg><Ground t={t} dusk={1} /><Temple t={t} dusk={1} lamps={1} /></Svg>
    <AbsoluteFill style={{background: 'linear-gradient(rgba(28,58,45,0) 45%, rgba(28,58,45,.85) 62%)'}} />
    <div style={{position: 'absolute', top: 1180, left: 80, right: 80, textAlign: 'center', fontFamily: TE, fontWeight: 900, fontSize: 52, color: '#FFF6E4', lineHeight: 1.35, opacity: e01((lt - 0.2) / 0.4)}}>ఇలాంటి మన తెలంగాణ అద్భుతాల కోసం</div>
    <div style={{position: 'absolute', top: 1340, left: 0, right: 0, textAlign: 'center', opacity: e01((lt - 0.6) / 0.4)}}>
      <div style={{display: 'inline-block', background: '#fff', color: PAL.ink, borderRadius: 40, padding: '10px 34px', fontFamily: brand.font, fontWeight: 900, fontSize: 44}}>Indian State Stories</div>
      <div style={{marginTop: 16, fontFamily: brand.font, fontWeight: 800, fontSize: 42, color: '#FFF6E4'}}>Follow @indian.state.stories</div>
      <div style={{marginTop: 8, fontFamily: TE, fontWeight: 800, fontSize: 34, color: PAL.hi}}>ఒక రాష్ట్రం, ఒక కథ 🇮🇳</div>
    </div>
    <div style={{position: 'absolute', bottom: 120, left: 50, right: 50, textAlign: 'center', fontFamily: brand.font, fontWeight: 600, fontSize: 20, color: 'rgba(255,246,228,.8)', lineHeight: 1.45, opacity: e01((lt - 1) / 0.5)}}>
      Temple and brick drawings are illustrations, not to scale · Satellite: Sentinel-2 cloudless 2020 by EOX (contains modified Copernicus Sentinel data) · Borders: DataMeet (CC BY 4.0)
    </div>
  </AbsoluteFill>
);

// ---------- timeline (script timings) ----------
const T = {intro: 0, eng: 13.6, map: 18.1, build: 23.6, zoom: 30.2, pores: 41.0, density: 45.0, again: 49.5, why: 54.3, weight: 59.6, lay: 68.6, blue: 71.4, dusk: 77.0, end: 98.2, out: 106.4};
type Tr = 'cut' | 'iris' | 'slide' | 'wipe' | 'fade';
type Shot = {from: number; tr?: Tr; at?: [number, number]; render: (c: Ctx) => React.ReactNode};
const SHOTS: Shot[] = [
  {from: T.intro, render: (c) => <BrickTank {...c} mode="intro" />},
  {from: T.eng, tr: 'iris', at: [700, 1000], render: (c) => <Engineering {...c} />},
  {from: T.map, tr: 'slide', render: (c) => <MapScene {...c} />},
  {from: T.build, tr: 'wipe', render: (c) => <Build {...c} dur={T.zoom - T.build} />},
  {from: T.zoom, tr: 'cut', render: (c) => <TowerZoom {...c} xrayAt={6.8} />},
  {from: T.pores, tr: 'iris', at: [760, 700], render: (c) => <Pores {...c} />},
  {from: T.density, tr: 'slide', render: (c) => <Density {...c} />},
  {from: T.again, tr: 'wipe', render: (c) => <BrickTank {...c} mode="again" />},
  {from: T.why, tr: 'fade', render: (c) => <Why {...c} />},
  {from: T.weight, tr: 'slide', render: (c) => <Weight {...c} />},
  {from: T.lay, tr: 'iris', at: [760, 640], render: (c) => <LayBricks {...c} />},
  {from: T.blue, tr: 'iris', at: [540, 900], render: (c) => <Blueprint {...c} />},
  {from: T.dusk, tr: 'fade', render: (c) => <Dusk {...c} unescoAt={9.3} thinkAt={17.2} />},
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
export const Ramappa: React.FC = () => {
  useTeluguFont();
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  return (
    <AbsoluteFill style={{background: PAL.greenD, overflow: 'hidden'}}>
      <Audio src={staticFile('ramappa/narration.m4a')} />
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

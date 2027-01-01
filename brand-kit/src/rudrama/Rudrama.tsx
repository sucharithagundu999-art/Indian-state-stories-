import React from 'react';
import {AbsoluteFill, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {brand} from '../brand';
import {Handle} from '../Handle';
import {TE, W, H, e01, rnd, useTeluguFont} from '../godavari/paint';
import {STATES} from '../godavari3d/data';
import {C, CineDefs, SunsetSky, Rays, Petals, Vignette, Marigolds, Gate, Queen2, QueenBust, OldKing2, Courtier2, Palace, Crowd, Rider2, Banner, Traveller} from './Cine';

// Video 14: Rudramadevi, the Kakatiya queen who ruled as "Rudradeva Maharaja". Silent draft on placeholder
// timings until the voice is recorded (videos/14-rudramadevi/script.md). People are illustrations, no real likeness.
export const RD_FPS = 30;
export const RD_FRAMES = Math.round(56 * RD_FPS);

// warm golden sunset, red and gold (the look of the reference reel the user shared)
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

// ---------- scenes (warm cinematic look, following the reference reel's shot order) ----------
// the queen at the Kala Thoranam in a marigold garden at sunset (hook, comment prompt, end card)
const GateWorld: React.FC<{t: number; raise?: number}> = ({t, raise = 0}) => (
  <g>
    <SunsetSky t={t} sunX={200} sunY={900} />
    <path d={`M0 1250 L80 1250 L80 1150 L130 1150 L130 1250 L330 1250 L330 1190 L380 1190 L380 1250 L1080 1250 L1080 1500 L0 1500Z`} fill="#B07A5A" opacity={0.6} />
    <rect x={0} y={1300} width={W} height={H - 1300} fill="#8A6A4A" />
    {Array.from({length: 7}).map((_, i) => <rect key={i} x={560 + i * 30} y={1420 - i * 22} width={440 - i * 60} height={24} fill={C.stoneL} stroke={C.stoneD} strokeWidth={3} />)}
    <Banner x={110} y={1260} t={t} />
    <Gate x={780} y={1420} s={0.92} />
    <Marigolds x={960} y={1620} s={1.1} t={t} seed={1} />
    <Marigolds x={80} y={1760} s={0.9} t={t} seed={5} />
    <Queen2 x={400} y={1790} s={1.0} t={t} raise={raise} look={0.4} />
    <Marigolds x={700} y={1900} s={1.4} t={t} seed={9} />
    <Marigolds x={150} y={1960} s={1.2} t={t} seed={13} />
    <Rays x={200} y={900} t={t} n={5} o={0.6} />
    <Petals t={t} n={22} />
    <Vignette />
  </g>
);

// 1. hook: wide on the queen, then a close-up with the title from the inscriptions
const Inscription: React.FC<Ctx> = ({t, lt}) => {
  const close = lt >= 2.2;
  const push = close ? lerp(1.0, 1.06, e01((lt - 2.2) / 2.6)) : lerp(1.0, 1.08, e01(lt / 2.2));
  return (
    <AbsoluteFill>
      <Svg style={{transform: `scale(${push})`, transformOrigin: close ? '50% 45%' : '37% 55%'}}>
        <CineDefs />
        {!close ? <GateWorld t={t} /> : <g><SunsetSky t={t} sunX={880} sunY={760} /><Gate x={900} y={1500} s={1.1} /><QueenBust x={500} y={1120} s={1.3} t={t} look={0.6} smile={0.3} /><Petals t={t} n={18} seed={4} /><Vignette /></g>}
      </Svg>
      <Kinetic lt={lt} at={0.1} y={150} size={74} words={[{w: 'ఆమె'}, {w: 'రాణి…', hi: true}]} step={0.35} out={2.1} />
      <Kinetic lt={lt} at={1.0} y={270} size={50} words={[{w: 'కానీ'}, {w: 'శాసనాల్లో'}, {w: 'ఆమె'}, {w: 'పేరు…'}]} step={0.22} out={2.1} />
      <BigTitle te="రుద్రదేవ మహారాజు" y={140} o={(lt - 2.3) / 0.4} size={92} />
      <Sticker x={540} y={330} te="శాసనాల్లో" en="AS WRITTEN IN STONE INSCRIPTIONS" bg={C.stoneD} o={(lt - 2.6) / 0.35} rot={-2} size={36} />
      <Kinetic lt={lt} at={3.5} y={420} size={58} words={[{w: 'ఎందుకు'}, {w: 'తెలుసా?', hi: true}]} step={0.3} />
    </AbsoluteFill>
  );
};

// 2. Marco Polo writes about the queen at the Kakatiya port
const MarcoPolo: React.FC<Ctx> = ({t, lt}) => {
  const ship = lerp(-200, 260, e01(lt / 4));
  return (
    <AbsoluteFill>
      <Svg>
        <CineDefs />
        <SunsetSky t={t} sunX={820} sunY={980} />
        <rect x={0} y={1060} width={W} height={H - 1060} fill="#3E7E8E" />
        <rect x={0} y={1060} width={W} height={40} fill="#FFD9A0" opacity={0.5} />
        {Array.from({length: 9}).map((_, i) => <path key={i} d={`M${(i * 160 + t * 30) % 1300 - 100} ${1110 + i * 40} q40 -14 80 0 t80 0`} stroke="#A8E0E8" strokeWidth={4} fill="none" opacity={0.6} />)}
        <path d="M660 1060 Q820 1020 1080 1000 L1080 1120 Q860 1100 660 1060Z" fill="#C89A6A" />
        {[860, 980].map((x) => <g key={x}><path d={`M${x} 1040 Q${x + 10} 920 ${x + 30} 860`} stroke="#5A3A22" strokeWidth={12} fill="none" />{[0, 1, 2, 3, 4].map((k) => <path key={k} d={`M${x + 30} 860 q${-60 + k * 30} ${-20 + Math.abs(k - 2) * 10} ${-80 + k * 40} 30`} stroke={C.leaf} strokeWidth={14} fill="none" strokeLinecap="round" />)}</g>)}
        <g transform={`translate(${ship} ${1090 + 6 * Math.sin(t * 2)}) rotate(${2 * Math.sin(t * 1.6)})`}>
          <path d="M-200 0 L200 0 L160 80 L-160 80Z" fill="#6A3A1E" stroke={C.ink} strokeWidth={5} />
          <rect x={-6} y={-340} width={12} height={340} fill={C.ink} />
          <path d="M6 -330 Q160 -220 6 -40Z" fill="#FFF6E8" stroke={C.ink} strokeWidth={4} />
          <path d="M-6 -300 Q-140 -200 -6 -60Z" fill="#F3E6D0" stroke={C.ink} strokeWidth={4} />
          <path d="M0 -340 l70 16 l-70 16z" fill={C.red} />
        </g>
        <Rays x={820} y={980} t={t} n={4} o={0.4} />
        <Traveller x={560} y={1840} s={1.15} t={t} />
        <Vignette />
      </Svg>
      <Sticker x={540} y={170} te="మార్కో పోలో" en="MARCO POLO · TRAVELLER FROM ITALY" bg="#2A4A6A" o={(lt - 0.3) / 0.35} rot={-2} size={58} />
      <Sticker x={540} y={330} te="ఆమె గురించి తన పుస్తకంలో రాశాడు" en="HE WROTE ABOUT HER IN HIS BOOK" bg={C.redD} o={(lt - 2.2) / 0.35} rot={2} size={36} />
      <Kinetic lt={lt} at={4.4} y={460} size={52} color={C.ink} words={[{w: 'న్యాయమైన', hi: true}, {w: 'పాలన'}, {w: '·'}, {w: 'ప్రజల'}, {w: 'ప్రేమ', hi: true}]} step={0.3} />
    </AbsoluteFill>
  );
};

// 3. in the palace, Ganapatideva names his daughter heir
const Heir: React.FC<Ctx> = ({t, lt}) => {
  const hand = e01((lt - 3.0) / 0.8), push = lerp(1, 1.1, e01(lt / 7));
  return (
    <AbsoluteFill>
      <Svg style={{transform: `scale(${push})`, transformOrigin: '50% 60%'}}>
        <CineDefs />
        <Palace t={t} />
        <Rays x={-100} y={200} t={t} n={6} o={0.7} />
        <Courtier2 x={90} y={1700} s={0.85} tur={C.marigold} robe="#F4EEE2" t={t} />
        <Courtier2 x={990} y={1700} s={0.85} tur="#2E8A7A" robe="#3A6A8A" t={t} />
        <OldKing2 x={360} y={1780} s={1.0} t={t} hand={hand} />
        <Queen2 x={720} y={1800} s={0.95} t={t} sword={false} look={-0.6} />
        <Petals t={t} n={30} seed={7} />
        <Vignette />
      </Svg>
      <Kinetic lt={lt} at={0.1} y={150} size={50} words={[{w: 'కాకతీయ'}, {w: 'రాజు'}, {w: 'గణపతి', hi: true}, {w: 'దేవుడు'}]} step={0.28} out={4.4} />
      <Kinetic lt={lt} at={1.2} y={260} size={46} words={[{w: 'కొడుకు'}, {w: 'లేడు…'}]} step={0.3} out={4.4} />
      <Kinetic lt={lt} at={4.6} y={150} size={58} words={[{w: 'కూతురే'}, {w: 'వారసురాలు!', hi: true}]} step={0.35} />
      <Sticker x={330} y={1840} te="గణపతి దేవుడు" en="KING GANAPATIDEVA" bg={C.redD} o={(lt - 0.8) / 0.35} rot={-3} size={34} />
      <Sticker x={760} y={1840} te="రుద్రమదేవి" en="RUDRAMADEVI" bg={C.red} o={(lt - 2.4) / 0.35} rot={3} size={38} />
    </AbsoluteFill>
  );
};

// 4. the court is stunned; then the close-up: she rules as Rudradeva Maharaja
const Court: React.FC<Ctx & {nameAt: number}> = ({t, lt, nameAt}) => {
  const close = lt >= nameAt;
  return (
    <AbsoluteFill>
      <Svg>
        <CineDefs />
        <Palace t={t} />
        {!close
          ? <g>
              <Queen2 x={540} y={1560} s={0.8} t={t} />
              {[[110, C.marigold, '#F4EEE2'], [300, '#2E8A7A', '#E8D0A0'], [780, '#F4EEE2', '#3A6A8A'], [970, C.red, '#F4EEE2']].map(([x, tu, ro], i) => <Courtier2 key={i} x={x as number} y={1960} s={1.05} tur={tu as string} robe={ro as string} pose="shock" t={t + i} beard={i !== 1} />)}
            </g>
          : <g><Rays x={540} y={760} t={t} n={8} o={0.6} /><QueenBust x={540} y={1180} s={1.25} t={t} look={0} smile={0.6} /></g>}
        <Petals t={t} n={24} seed={11} />
        <Vignette />
      </Svg>
      {!close && [110, 300, 780, 970].map((x, i) => { const k = backOut((lt - 0.5 - i * 0.2) / 0.3); return k > 0 ? <div key={i} style={{position: 'absolute', left: x - 44, top: 1230, width: 88, height: 88, borderRadius: 44, background: '#fff', border: `4px solid ${PAL.ink}`, transform: `scale(${k})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: brand.font, fontWeight: 900, fontSize: 48, color: PAL.crimson}}>?!</div> : null; })}
      <Kinetic lt={lt} at={0.2} y={150} size={48} words={[{w: 'ఒక'}, {w: 'స్త్రీ', hi: true}, {w: 'సింహాసనం'}, {w: 'ఎక్కడం?'}]} step={0.28} out={nameAt - 0.1} />
      <BigTitle te="రుద్రదేవ మహారాజు" y={150} o={(lt - nameAt) / 0.4} size={96} />
      <Kinetic lt={lt} at={nameAt + 0.6} y={310} size={42} words={[{w: 'అనే'}, {w: 'పేరుతో'}, {w: 'పాలించింది', hi: true}]} step={0.25} />
    </AbsoluteFill>
  );
};

// 5. 27 years: she charges at the head of her army through the dust
const Reign: React.FC<Ctx> = ({t, lt}) => {
  const bar = e01((lt - 0.4) / 2.4), yr = Math.round(lerp(1262, 1289, bar));
  const ride = lerp(-400, 560, e01((lt - 0.6) / 3.2));
  return (
    <AbsoluteFill>
      <Svg>
        <CineDefs />
        <rect width={W} height={H} fill="url(#cg-dust)" />
        <circle cx={620} cy={980} r={420} fill="url(#cg-sun)" />
        <circle cx={620} cy={980} r={90} fill="#FFFBEA" />
        <path d="M0 1240 Q200 1160 420 1220 Q640 1150 860 1210 Q980 1180 1080 1220 L1080 1400 L0 1400Z" fill="#C89A6A" opacity={0.7} />
        <rect x={0} y={1300} width={W} height={H - 1300} fill="#C8925A" />
        {/* army riders and banners behind her in the dust */}
        {Array.from({length: 7}).map((_, i) => { const x = ((i * 170 + t * 120) % 1300) - 200, y = 1330 + (i % 3) * 30; return <g key={i} opacity={0.55} fill="#6A4A3A"><ellipse cx={x} cy={y - 60} rx={70} ry={30} /><path d={`M${x + 50} ${y - 70} l40 -50 l14 10 l-30 50z`} /><rect x={x - 10} y={y - 130} width={20} height={60} /><circle cx={x} cy={y - 145} r={14} />{[-40, -10, 30, 50].map((l) => <rect key={l} x={x + l} y={y - 40} width={10} height={44} />)}</g>; })}
        {[180, 420, 900].map((x, i) => <Banner key={i} x={x} y={1400} s={0.9} t={t + i} h={360} />)}
        {Array.from({length: 10}).map((_, i) => <circle key={i} cx={ride - 340 - i * 60} cy={1780 - rnd(i, 3) * 60} r={50 + i * 10} fill="#E8C090" opacity={0.55 - i * 0.045} />)}
        <Rider2 x={ride} y={1800} s={0.95} t={t} />
        <Petals t={t} n={10} seed={2} />
        <Vignette />
        <rect x={120} y={560} width={840} height={30} rx={15} fill="#fff" opacity={0.45} />
        <rect x={120} y={560} width={840 * bar} height={30} rx={15} fill={PAL.crimson} />
      </Svg>
      <div style={{position: 'absolute', top: 130, left: 0, right: 0, textAlign: 'center', fontFamily: brand.font, fontWeight: 900, fontSize: 120, color: PAL.cream, textShadow: `6px 6px 0 ${PAL.ink}`}}>{yr}</div>
      <div style={{position: 'absolute', top: 600, left: 100, fontFamily: brand.font, fontWeight: 900, fontSize: 34, color: PAL.ink}}>1262</div>
      <div style={{position: 'absolute', top: 600, right: 100, fontFamily: brand.font, fontWeight: 900, fontSize: 34, color: PAL.ink, opacity: e01((bar - 0.95) / 0.05)}}>1289</div>
      <Sticker x={540} y={400} te="దాదాపు 27 ఏళ్లు" en="ABOUT 27 YEARS ON THE THRONE" bg={PAL.crimson} o={(lt - 2.9) / 0.35} rot={-2} size={50} />
      <Kinetic lt={lt} at={4.4} y={700} size={48} color={PAL.ink} words={[{w: 'శత్రువులు'}, {w: '·'}, {w: 'తిరుగుబాట్లు', hi: true}]} step={0.3} />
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

// 7. her people greet her with folded hands: courage and self-belief
const Courage: React.FC<Ctx> = ({t, lt}) => (
  <AbsoluteFill>
    <Svg>
      <CineDefs />
      <SunsetSky t={t} sunX={860} sunY={900} />
      <rect x={0} y={1250} width={W} height={H - 1250} fill="#9A6A4A" />
      <Gate x={800} y={1320} s={0.7} />
      {[100, 980].map((x, i) => <Banner key={i} x={x} y={1300} t={t + i} h={380} />)}
      <Queen2 x={330} y={1560} s={0.86} t={t} raise={e01((lt - 0.4) / 0.6)} look={0.5} />
      <Rays x={860} y={900} t={t} n={6} o={0.5} />
      <Crowd t={t} y={1990} />
      <Petals t={t} n={34} seed={5} />
      <Vignette />
    </Svg>
    <Kinetic lt={lt} at={0.2} y={150} size={50} words={[{w: 'కేవలం'}, {w: 'ఒక'}, {w: 'రాణి'}, {w: 'కాదు…', hi: true}]} step={0.28} out={3.2} />
    <BigTitle te="ధైర్యం · ఆత్మవిశ్వాసం" y={140} o={(lt - 3.4) / 0.4} size={84} />
    <Kinetic lt={lt} at={4.2} y={300} size={44} words={[{w: 'మన'}, {w: 'తెలుగు'}, {w: 'నేల'}, {w: 'నిలువెత్తు'}, {w: 'రూపం', hi: true}]} step={0.25} />
  </AbsoluteFill>
);

// 8. comment prompt
const Ask: React.FC<Ctx> = ({t, lt}) => (
  <AbsoluteFill>
    <Svg><CineDefs /><GateWorld t={t} /></Svg>
    <div style={{position: 'absolute', left: 540, top: 330, transform: `translate(-50%,-50%) scale(${backOut((lt - 0.2) / 0.4)})`, background: '#fff', borderRadius: 30, padding: '20px 40px', boxShadow: '0 10px 0 rgba(0,0,0,.3)', whiteSpace: 'nowrap', textAlign: 'center'}}>
      <div style={{fontFamily: TE, fontWeight: 900, fontSize: 46, color: PAL.ink}}>రుద్రమదేవి కథ ముందే తెలుసా?</div>
      <div style={{fontFamily: TE, fontWeight: 800, fontSize: 38, color: PAL.crimson}}>Comment చేయండి <span style={{display: 'inline-block', transform: `translateY(${6 * Math.sin(t * 6)}px)`}}>👇</span></div>
    </div>
  </AbsoluteFill>
);

const EndCard: React.FC<Ctx> = ({t, lt}) => (
  <AbsoluteFill>
    <Svg><CineDefs /><GateWorld t={t} /></Svg>
    <BigTitle te="రుద్రమదేవి – మన గర్వం ❤️" y={170} o={(lt - 0.2) / 0.4} size={72} color={PAL.cream} />
    <div style={{position: 'absolute', top: 330, left: 0, right: 0, textAlign: 'center', opacity: e01((lt - 0.6) / 0.4)}}>
      <div style={{display: 'inline-block', background: '#fff', color: PAL.ink, borderRadius: 40, padding: '10px 34px', fontFamily: brand.font, fontWeight: 900, fontSize: 44}}>Indian State Stories</div>
      <div style={{marginTop: 16, fontFamily: brand.font, fontWeight: 800, fontSize: 42, color: PAL.cream, textShadow: `0 3px 0 ${PAL.ink}`}}>Follow @indian.state.stories</div>
    </div>
    <div style={{position: 'absolute', bottom: 60, left: 50, right: 50, textAlign: 'center', fontFamily: brand.font, fontWeight: 600, fontSize: 20, color: '#fff', textShadow: '0 2px 3px #000', lineHeight: 1.45, opacity: e01((lt - 1) / 0.5)}}>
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

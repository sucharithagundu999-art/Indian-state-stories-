import React from 'react';
import {Full, W, H, e01, rnd, ridge, Cloud, Palm, RoundTree, Birds, Mist, Temple} from '../godavari/paint';
import {Shikhara} from '../krishna/Story';

// Painted scenes for video 10: Sangameswaram, the temple the Krishna hides under the Srisailam reservoir. 1080x1920.
type SP = {t: number; lt: number};
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

// a pilgrim seen from a distance (no faces)
const Walker: React.FC<{x: number; y: number; s?: number; c: string; t: number; seed: number}> = ({x, y, s = 1, c, t, seed}) => {
  const sw = 6 * Math.sin(t * 6 + seed);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-9 + sw * 0.3} y={-30} width={8} height={30} fill="#3A2A20" />
      <rect x={1 - sw * 0.3} y={-30} width={8} height={30} fill="#3A2A20" />
      <path d="M-16 -30 L-12 -80 L12 -80 L16 -30 Z" fill={c} />
      <circle cx={0} cy={-92} r={13} fill="#6A4028" />
      <path d="M-13 -96 Q0 -110 13 -96" fill="#1A1210" />
    </g>
  );
};
const Boat: React.FC<{x: number; y: number; s?: number; t: number; seed: number}> = ({x, y, s = 1, t, seed}) => (
  <g transform={`translate(${x} ${y + 5 * Math.sin(t * 2 + seed)}) rotate(${2 * Math.sin(t * 1.6 + seed)}) scale(${s})`}>
    <path d="M-150 0 Q0 50 150 0 L120 30 Q0 60 -120 30 Z" fill="#6A3E22" />
    <path d="M-150 0 Q0 50 150 0" fill="none" stroke="#9A6A3A" strokeWidth={6} />
    {[-80, -20, 40, 95].map((px, i) => (
      <g key={px} transform={`translate(${px} 8)`}>
        <path d="M-16 0 L-12 -50 L12 -50 L16 0 Z" fill={['#E84A5F', '#F2C14E', '#2E9B6A', '#E8892E'][i]} />
        <circle cx={0} cy={-62} r={12} fill="#6A4028" />
      </g>
    ))}
    <path d="M-130 10 L-190 -70" stroke="#3A2A1A" strokeWidth={6} />
  </g>
);

// the temple standing on the old riverbed (a gopuram + mandapam, with high-water stains)
const SangamTemple: React.FC<{t: number; stain?: number; flag?: number}> = ({t, stain = 1, flag = 0}) => (
  <g>
    <rect x={250} y={1430} width={580} height={40} fill="#B8A27A" />
    <rect x={230} y={1466} width={620} height={30} fill="#A89068" />
    <Temple x={540} y={1430} s={1.15} c="#E8DCC0" trim="#B07A3E" />
    {/* the high-water stains left by months under the reservoir */}
    <rect x={300} y={1180} width={520} height={250} fill="#4E5A3A" opacity={0.28 * stain} />
    <rect x={300} y={1176} width={520} height={8} fill="#3E4A2A" opacity={0.35 * stain} />
    {flag > 0 && <path d={`M540 1060 l0 -120 l${60 + 8 * Math.sin(t * 6)} 18 l${-60 - 8 * Math.sin(t * 6)} 18`} stroke="#5A3A1A" strokeWidth={5} fill="#E8892E" opacity={flag} />}
  </g>
);

// 1. the reservoir: level 0 = summer (temple out on the dry bed), 1 = full (temple under water)
export const SunkTemple: React.FC<SP & {level: number; dusk?: number; boats?: number; zoom?: number; zy?: number; flagOn?: boolean; ripples?: boolean}> = ({t, lt, level, dusk = 0, boats = 0, zoom = 0, zy = 1250, flagOn = false, ripples = false}) => {
  const surf = lerp(1585, 930, level), z = 1 + zoom;
  // half-width of the temple where the water surface touches it (base platform, mandapam, then the narrowing tower)
  const hw = surf > 1430 ? 310 : surf > 1306 ? 250 : surf > 960 ? lerp(100, 40, (1306 - surf) / 346) : 0;
  return (
    <Full>
      <defs>
        <linearGradient id="st-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#F29A50" /><stop offset="0.6" stopColor="#FFD68E" /><stop offset="1" stopColor="#FFEFC8" /></linearGradient>
        <linearGradient id="st-dusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7A2E2A" /><stop offset="0.6" stopColor="#E0703A" /><stop offset="1" stopColor="#FFC27A" /></linearGradient>
        <linearGradient id="st-w" gradientUnits="userSpaceOnUse" x1="0" y1={surf} x2="0" y2={H}><stop offset="0" stopColor="#4E9E92" /><stop offset="0.35" stopColor="#2E7A70" /><stop offset="1" stopColor="#1A4E4A" /></linearGradient>
      </defs>
      <g transform={`translate(540 ${zy}) scale(${z}) translate(-540 ${-zy})`}>
        <rect width={W} height={H} fill="url(#st-sky)" />
        <rect width={W} height={H} fill="url(#st-dusk)" opacity={dusk} />
        <circle cx={250} cy={560 + 160 * dusk} r={95} fill="#FFF4D0" />
        <Cloud x={780} y={420} s={0.7} light="#FFE4B8" shade="#F2B07A" o={0.85} />
        <Birds t={t} y={560} n={5} c="#6A3A2A" />
        {/* Nallamala hills */}
        <path d={ridge(840, 120, 3, 8)} fill="#8A9A6A" opacity={0.8} />
        <Mist t={t} y={880} o={0.35} u="st1" />
        <path d={ridge(920, 110, 7, 9)} fill="#5E7E46" />
        {/* the far reservoir */}
        <rect x={-100} y={990} width={1300} height={1000} fill="#5EA49A" />
        {Array.from({length: 6}).map((_, i) => <path key={i} d={`M${((t * 30 + i * 230) % 1300) - 120} ${1010 + i * 16} l70 0`} stroke="#E8FBFF" strokeWidth={3} opacity={0.4} />)}
        {/* the old riverbed, dry in summer */}
        <path d="M-100 1130 C200 1110 400 1150 540 1140 C700 1130 900 1110 1200 1130 L1200 1640 L-100 1640 Z" fill="#A88A5E" />
        {Array.from({length: 14}).map((_, i) => <path key={i} d={`M${rnd(i, 3) * 1080} ${1520 + rnd(i, 5) * 100} l${30 - rnd(i, 7) * 60} 20 l${20 - rnd(i, 9) * 40} 18`} stroke="#7A603E" strokeWidth={3} fill="none" />)}
        {[60, 1020].map((px) => <Palm key={px} x={px} y={1160} s={0.7} c="#3F5A2E" t={t} />)}
        <SangamTemple t={t} flag={flagOn ? 1 : 1 - e01(level / 0.3)} />
        {/* pilgrims walking across the dry bed */}
        {boats > 0 && Array.from({length: 7}).map((_, i) => {
          const k = ((lt * 0.05 + i * 0.14) % 1);
          return <g key={i} opacity={boats}><Walker x={lerp(i % 2 ? 1100 : -40, i % 2 ? 640 : 440, k)} y={1540 + (i % 3) * 22} s={0.75} c={['#E84A5F', '#F2C14E', '#2E9B6A', '#E8892E', '#C94A8A', '#FFFFFF', '#F06A3A'][i]} t={t} seed={i} /></g>;
        })}
        {/* the reservoir water at the current level */}
        <rect x={-100} y={surf} width={1300} height={H - surf + 100} fill="url(#st-w)" opacity={0.9} />
        <path d={`M-100 ${surf} ${Array.from({length: 28}).map((_, i) => `L${-100 + i * 48} ${surf + 5 * Math.sin(t * 3 + i * 0.9)}`).join(' ')} L1300 ${surf}`} stroke="#E8FBFF" strokeWidth={5} fill="none" opacity={0.85} />
        {Array.from({length: 10}).map((_, i) => <path key={i} d={`M${((t * 40 + i * 170) % 1400) - 150} ${surf + 40 + (i % 5) * 70} l80 0`} stroke="#FFFFFF" strokeWidth={4} opacity={0.25} />)}
        {Array.from({length: 7}).map((_, i) => <rect key={i} x={250 - (40 - i * 4) + 10 * Math.sin(t * 2 + i)} y={surf + 20 + i * 26} width={80 - i * 8} height={6} rx={3} fill="#FFE7A0" opacity={(0.5 - i * 0.06) * (1 - dusk * 0.3)} />)}
        {/* where the rising water meets the temple: rings, foam and bubbles */}
        {ripples && hw > 0 && surf < 1560 && (
          <g>
            {[0, 1, 2].map((k) => { const ph = (t * 0.7 + k / 3) % 1; return <ellipse key={k} cx={540} cy={surf + 4} rx={hw + 30 + 160 * ph} ry={10 + 22 * ph} fill="none" stroke="#E8FBFF" strokeWidth={4} opacity={0.7 * (1 - ph)} />; })}
            <ellipse cx={540} cy={surf + 2} rx={hw + 14} ry={9} fill="#F4FFFF" opacity={0.75} />
            {Array.from({length: 10}).map((_, i) => { const k = (t * 0.6 + rnd(i, 3)) % 1; return <circle key={i} cx={540 + (rnd(i, 5) - 0.5) * 2 * hw} cy={surf + 260 - k * 255} r={4 + rnd(i, 7) * 6} fill="none" stroke="#E8FBFF" strokeWidth={2} opacity={0.7 * Math.sin(Math.PI * k)} />; })}
          </g>
        )}
        {ripples && [0, 1, 2].map((i) => <g key={i} transform={`translate(${((t * 25 + i * 420) % 1300) - 100} ${surf + 6 + 3 * Math.sin(t * 2 + i)}) rotate(${10 * Math.sin(t + i)})`}><path d="M-26 0 C-12 -14 12 -14 28 0 C12 10 -12 10 -26 0 Z" fill="#6E9A3A" /></g>)}
        {boats > 0 && <g opacity={boats}><Boat x={300 + 30 * Math.sin(lt * 0.3)} y={Math.max(surf + 90, 1700)} s={0.9} t={t} seed={1} /><Boat x={820 - 20 * Math.sin(lt * 0.25)} y={Math.max(surf + 170, 1790)} s={0.75} t={t} seed={2} /></g>}
      </g>
      {dusk > 0 && <rect width={W} height={H} fill="#5A1E1A" opacity={0.12 * dusk} />}
    </Full>
  );
};

// the wooden linga on its stone base, glowing softly
const Linga: React.FC<{x: number; y: number; s?: number; glow: number; t: number}> = ({x, y, s = 1, glow, t}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <defs><radialGradient id={`lg-${Math.round(x)}`} cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#FFE6A0" stopOpacity={0.9} /><stop offset="1" stopColor="#FFE6A0" stopOpacity={0} /></radialGradient></defs>
    <circle cx={0} cy={-110} r={260 + 20 * Math.sin(t * 3)} fill={`url(#lg-${Math.round(x)})`} opacity={glow} />
    <ellipse cx={0} cy={10} rx={170} ry={36} fill="#6E6A5E" />
    <rect x={-150} y={-30} width={300} height={40} fill="#8A8678" />
    <ellipse cx={0} cy={-30} rx={150} ry={32} fill="#A8A494" />
    <path d="M150 -34 L230 -30 L230 -12 L150 -12 Z" fill="#8A8678" />
    {/* the linga: carved wood */}
    <path d="M-62 -40 L-62 -190 Q-62 -260 0 -262 Q62 -260 62 -190 L62 -40 Z" fill="#8A5A32" />
    {[-40, -16, 10, 34].map((gx, i) => <path key={gx} d={`M${gx} -48 C${gx + 8} -110 ${gx - 8} -170 ${gx + 4} ${-230 + i * 6}`} stroke="#5E3A1E" strokeWidth={4} fill="none" opacity={0.7} />)}
    <ellipse cx={0} cy={-140} rx={26} ry={34} fill="none" stroke="#5E3A1E" strokeWidth={4} opacity={0.6} />
    <path d="M-50 -170 l100 0 M-50 -156 l100 0 M-50 -142 l100 0" stroke="#F2EADA" strokeWidth={5} opacity={0.85} />
    <circle cx={0} cy={-150} r={8} fill="#D8432E" />
  </g>
);

// a figure from the epic, as a silhouette (no faces)
const Hero: React.FC<{x: number; y: number; s?: number; kneel?: boolean; bow?: boolean; flip?: boolean}> = ({x, y, s = 1, kneel, bow, flip}) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`} fill="#2A1A1A">
    {kneel ? (
      <>
        <path d="M-50 0 L-40 -60 L30 -60 L40 0 Z" />
        <path d="M-30 -60 L-24 -170 L24 -170 L30 -60 Z" />
        <path d="M20 -150 L70 -140 L70 -128 L20 -134 Z" />
        <circle cx={0} cy={-196} r={26} />
        <path d="M-18 -218 L0 -250 L18 -218 Z" />
      </>
    ) : (
      <>
        <path d="M-30 0 L-24 -120 L24 -120 L30 0 Z" />
        <path d="M-40 -120 L-30 -260 L30 -260 L40 -120 Z" />
        <circle cx={0} cy={-288} r={28} />
        <path d="M-20 -312 L0 -346 L20 -312 Z" />
        {bow && <path d="M60 -330 Q120 -200 60 -60" stroke="#2A1A1A" strokeWidth={8} fill="none" />}
        {bow && <path d="M60 -330 L60 -60" stroke="#2A1A1A" strokeWidth={2} />}
      </>
    )}
  </g>
);

// 2. the legend: a forest clearing on the river, the Pandavas, the neem-wood linga
export const Legend: React.FC<SP & {zoom?: number}> = ({t, lt, zoom = 0}) => {
  const z = 1 + zoom, zy = 1260;
  return (
    <Full>
      <defs><linearGradient id="lg-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3E2A3A" /><stop offset="0.5" stopColor="#B8583A" /><stop offset="1" stopColor="#F2A65A" /></linearGradient></defs>
      <g transform={`translate(540 ${zy}) scale(${z}) translate(-540 ${-zy})`}>
        <rect width={W} height={H} fill="url(#lg-sky)" />
        <circle cx={760} cy={900} r={120} fill="#FFD68A" opacity={0.9} />
        <path d={ridge(960, 90, 5, 8)} fill="#5A3A2E" opacity={0.75} />
        <path d="M-100 1060 Q540 1020 1200 1060 L1200 1130 L-100 1130 Z" fill="#E8A860" opacity={0.7} />
        {Array.from({length: 9}).map((_, i) => <RoundTree key={i} x={i * 140 - 40} y={1140} s={1 + rnd(i, 3) * 0.4} c="#2A2A22" hl="#3A3428" t={t} />)}
        <rect x={-100} y={1130} width={1300} height={900} fill="#3A3226" />
        <ellipse cx={540} cy={1420} rx={460} ry={120} fill="#5A4A36" />
        <Linga x={540} y={1400} s={0.9} glow={0.6 + 0.4 * e01((lt - 0.5) / 1.5)} t={t} />
        <Hero x={300} y={1520} s={1} kneel />
        {[[110, 1500, 1], [880, 1500, 0], [990, 1540, 1], [200, 1560, 0]].map(([hx, hy, bw], i) => <Hero key={i} x={hx} y={hy} s={0.95} bow={!!bw} flip={hx > 540} />)}
        {Array.from({length: 16}).map((_, i) => { const k = (t * 0.2 + rnd(i, 4)) % 1; return <circle key={i} cx={rnd(i, 2) * 1080 + 30 * Math.sin(t + i)} cy={1500 - k * 600} r={5} fill="#FFE7A0" opacity={0.8 * Math.sin(Math.PI * k)} />; })}
      </g>
    </Full>
  );
};

// 3. under the reservoir: the drowned temple, light rays, fish; the linga glowing in the doorway
export const Underwater: React.FC<SP & {linga?: number; zoom?: number}> = ({t, lt, linga = 0, zoom = 0}) => {
  const z = 1 + zoom, zy = 1250;
  return (
    <Full>
      <defs>
        <linearGradient id="uw-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5FA898" /><stop offset="0.45" stopColor="#2A6E66" /><stop offset="1" stopColor="#0E3433" /></linearGradient>
        <radialGradient id="uw-l" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#FFE6A0" stopOpacity={0.9} /><stop offset="1" stopColor="#FFE6A0" stopOpacity={0} /></radialGradient>
      </defs>
      <rect width={W} height={H} fill="url(#uw-g)" />
      {Array.from({length: 6}).map((_, i) => { const x0 = 100 + i * 190 + 40 * Math.sin(t * 0.5 + i); return <path key={i} d={`M${x0} -20 L${x0 + 70} -20 L${x0 + 260} 1500 L${x0 + 120} 1500 Z`} fill="#E8FBFF" opacity={0.07 + 0.03 * Math.sin(t * 1.3 + i)} />; })}
      <g transform={`translate(540 ${zy}) scale(${z}) translate(-540 ${-zy})`}>
        <path d="M-100 1500 Q540 1440 1200 1500 L1200 2000 L-100 2000 Z" fill="#1E3E36" />
        <g opacity={0.75}>
          <rect x={250} y={1430} width={580} height={40} fill="#6E7E66" />
          <Temple x={540} y={1430} s={1.15} c="#7E907A" trim="#5E6E52" />
        </g>
        {/* weeds on the temple */}
        {Array.from({length: 12}).map((_, i) => <path key={i} d={`M${290 + i * 46} 1430 q${12 * Math.sin(t * 2 + i)} -40 0 ${-60 - rnd(i, 3) * 60}`} stroke="#3E6A3A" strokeWidth={6} fill="none" />)}
        {linga > 0 && (
          <g opacity={linga}>
            <circle cx={540} cy={1330} r={200 + 15 * Math.sin(t * 3)} fill="url(#uw-l)" />
            <g transform="translate(540 1420) scale(0.34)"><path d="M-62 -40 L-62 -190 Q-62 -260 0 -262 Q62 -260 62 -190 L62 -40 Z" fill="#B07A42" /><ellipse cx={0} cy={-30} rx={150} ry={32} fill="#A8A494" /></g>
          </g>
        )}
      </g>
      {Array.from({length: 5}).map((_, i) => { const x = ((t * (60 + i * 15) + i * 300) % 1400) - 160, y = 900 + i * 150 + 20 * Math.sin(t * 2 + i); return <g key={i} transform={`translate(${x} ${y}) scale(${i % 2 ? 0.8 : 1.1})`}><ellipse rx={34} ry={13} fill="#C9D8B0" opacity={0.75} /><path d="M-30 0 L-54 -14 L-54 14 Z" fill="#C9D8B0" opacity={0.75} /></g>; })}
      {Array.from({length: 18}).map((_, i) => { const k = (t * 0.25 + rnd(i, 6)) % 1; return <circle key={i} cx={rnd(i, 2) * 1080 + 10 * Math.sin(t * 3 + i)} cy={1700 - k * 1500} r={4 + rnd(i, 4) * 8} fill="none" stroke="#E8FBFF" strokeWidth={2} opacity={0.6 * (1 - k)} />; })}
    </Full>
  );
};

// 4. Srisailam dam across the Krishna gorge, gates open
export const Dam: React.FC<SP & {fill?: number}> = ({t, lt, fill = 1}) => {
  const res = lerp(1180, 1050, fill), z = 1.1 - 0.1 * e01(lt / 5);
  return (
    <Full>
      <defs><linearGradient id="dm-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#F2A65A" /><stop offset="0.6" stopColor="#FFD58A" /><stop offset="1" stopColor="#FFEFC6" /></linearGradient></defs>
      <rect width={W} height={H} fill="url(#dm-sky)" />
      <g transform={`translate(540 1200) scale(${z}) translate(-540 -1200)`}>
        <circle cx={820} cy={520} r={90} fill="#FFF6D8" />
        <Cloud x={280} y={440} s={0.6} shade="#F2B07A" />
        <path d={ridge(860, 120, 2, 8)} fill="#8A9A5A" opacity={0.7} />
        {/* the reservoir behind the dam */}
        <rect x={-100} y={res} width={1300} height={300} fill="#4E9E92" />
        {Array.from({length: 6}).map((_, i) => <path key={i} d={`M${((t * 30 + i * 230) % 1300) - 120} ${res + 20 + i * 16} l70 0`} stroke="#E8FBFF" strokeWidth={3} opacity={0.5} />)}
        {/* gorge walls */}
        <path d="M-100 900 C80 900 160 960 210 1100 C250 1300 240 1600 200 2000 L-100 2000 Z" fill="#4E6A36" />
        <path d="M1200 880 C1000 880 920 960 870 1100 C830 1300 840 1600 880 2000 L1200 2000 Z" fill="#567436" />
        {/* the dam wall */}
        <path d="M180 1180 Q540 1220 900 1180 L860 1560 Q540 1600 220 1560 Z" fill="#CFC8B8" />
        <path d="M180 1180 Q540 1220 900 1180 L900 1160 Q540 1200 180 1160 Z" fill="#E8E2D2" />
        {Array.from({length: 12}).map((_, i) => {
          const x = 240 + i * 52, open = i >= 3 && i <= 8;
          return (
            <g key={i}>
              <rect x={x} y={1206} width={34} height={36} fill={open ? '#2E6E68' : '#8A8478'} />
              {open && Array.from({length: 5}).map((_, k) => <rect key={k} x={x + 4 + (k % 2) * 14} y={1240 + ((t * 300 + k * 70 + i * 30) % 330)} width={12} height={46} rx={6} fill="#FFFFFF" opacity={0.85} />)}
              {open && <rect x={x + 2} y={1242} width={30} height={320} fill="#E8FBFF" opacity={0.5} />}
            </g>
          );
        })}
        {[220, 860].map((lx) => <g key={lx}><rect x={lx} y={1100} width={6} height={70} fill="#5A5A5A" /><circle cx={lx + 3} cy={1098} r={9} fill="#FFE7A0" /></g>)}
        {/* spray and the river below */}
        <path d="M-100 1600 Q540 1560 1200 1600 L1200 2000 L-100 2000 Z" fill="#3E8C84" />
        {Array.from({length: 10}).map((_, i) => { const k = (t * 0.8 + i * 0.1) % 1; return <circle key={i} cx={400 + i * 30 + 40 * Math.sin(i)} cy={1580 - 40 * k} r={30 + 40 * k} fill="#FFFFFF" opacity={0.5 * (1 - k)} />; })}
        {/* power line tower on the right hill */}
        <g transform="translate(1000 1000)" stroke="#5A5048" strokeWidth={5} fill="none"><path d="M-30 120 L0 -120 L30 120 M-20 40 L20 40 M-40 -60 L40 -60 M-30 -100 L30 -100" /></g>
        <path d="M960 900 Q1100 940 1240 900" stroke="#5A5048" strokeWidth={2} fill="none" />
        {Array.from({length: 10}).map((_, i) => <RoundTree key={i} x={i < 5 ? rnd(i, 2) * 180 : 900 + rnd(i, 2) * 200} y={1200 + rnd(i, 5) * 700} s={0.8 + rnd(i, 7) * 0.4} c="#24502A" hl="#356A36" t={t} />)}
      </g>
      <Birds t={t} y={560} n={4} c="#6A3A2A" />
    </Full>
  );
};

// 5. the two banks: near bank (Telangana, Alampur temples) and far bank (Andhra Pradesh, Sangameswaram temple), the river between.
// focus 0 = camera on the near bank, 1 = camera on the far bank
const TB_Z = 1.3;
const tbCy = (focus: number) => lerp(1420, 640, e01(focus));
export const twoBankPt = (focus: number, x: number, y: number): [number, number] => [540 + (x - 540) * TB_Z, 960 + (y - tbCy(focus)) * TB_Z];
export const TwoBanks: React.FC<SP & {focus: number}> = ({t, lt, focus}) => {
  const cy = tbCy(focus);
  return (
    <Full>
      <defs>
        <linearGradient id="tb-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#F29A50" /><stop offset="1" stopColor="#FFE3A8" /></linearGradient>
        <linearGradient id="tb-w" gradientUnits="userSpaceOnUse" x1="0" y1="820" x2="0" y2="1190"><stop offset="0" stopColor="#5EA89C" /><stop offset="1" stopColor="#2E7A70" /></linearGradient>
      </defs>
      <rect width={W} height={H} fill="#C9AE7A" />
      <g transform={`translate(540 960) scale(${TB_Z}) translate(-540 ${-cy})`}>
        <rect x={-200} y={-400} width={1480} height={850} fill="url(#tb-sky)" />
        <circle cx={820} cy={250} r={80} fill="#FFF4D0" />
        <Cloud x={260} y={200} s={0.55} shade="#F2B07A" />
        <Birds t={t} y={300} n={4} c="#6A3A2A" />
        <path d={ridge(420, 70, 4, 8)} fill="#8A9A6A" />
        {/* far bank: Andhra Pradesh, Sangameswaram temple */}
        <path d="M-200 450 C200 430 700 460 1280 440 L1280 840 L-200 840 Z" fill="#B89A66" />
        {Array.from({length: 7}).map((_, i) => <RoundTree key={i} x={i * 170 - 60} y={520} s={0.6} c="#4E7A36" hl="#6E9A46" t={t} />)}
        <rect x={340} y={760} width={480} height={30} fill="#A89068" />
        {Array.from({length: 3}).map((_, i) => <rect key={i} x={300 - i * 20} y={790 + i * 16} width={560 + i * 40} height={16} fill={i % 2 ? '#C9A97A' : '#D8BC8E'} />)}
        <Temple x={580} y={760} s={0.72} c="#E8DCC0" trim="#B07A3E" lights={0.4} t={t} />
        <path d={`M538 520 l0 -70 l${40 + 6 * Math.sin(t * 6)} 12 l${-40 - 6 * Math.sin(t * 6)} 12`} stroke="#5A3A1A" strokeWidth={4} fill="#E8892E" />
        {[200, 980].map((px) => <Palm key={px} x={px} y={780} s={0.6} c="#3F5A2E" t={t} />)}
        {/* the river between the banks */}
        <rect x={-200} y={836} width={1480} height={360} fill="url(#tb-w)" />
        {Array.from({length: 14}).map((_, i) => <path key={i} d={`M${1280 - ((t * 70 + i * 160) % 1500)} ${860 + (i % 6) * 54} l-90 0`} stroke="#FFFFFF" strokeWidth={4} opacity={0.35} />)}
        <path d="M-200 840 Q540 826 1280 840" stroke="#E8FBFF" strokeWidth={4} fill="none" opacity={0.6} />
        {/* near bank: Telangana, Alampur */}
        <path d="M-200 1190 C200 1180 700 1200 1280 1186 L1280 2100 L-200 2100 Z" fill="#C9AE7A" />
        {Array.from({length: 3}).map((_, i) => <rect key={i} x={-200} y={1190 + i * 26} width={1480} height={26} fill={i % 2 ? '#C9A97A' : '#D8BC8E'} />)}
        {Array.from({length: 7}).map((_, i) => <RoundTree key={i} x={i * 180 - 40} y={1330} s={0.7} c="#4E7A36" hl="#6E9A46" t={t} />)}
        {Array.from({length: 5}).map((_, i) => <Shikhara key={i} x={70 + i * 235} y={1560 + (i % 2) * 30} s={1.0 + (i % 2) * 0.08} c={i % 2 ? '#E2C694' : '#D8B884'} />)}
        <Temple x={540} y={1840} s={0.95} c="#F4E6C8" trim="#C7853E" lights={0.5} t={t} />
        {[30, 1050].map((px) => <Palm key={px} x={px} y={1800} s={0.9} c="#3F6A2E" t={t} />)}
        {Array.from({length: 6}).map((_, i) => <Walker key={i} x={160 + i * 150 + 20 * Math.sin(lt * 0.4 + i)} y={1300 + (i % 2) * 14} s={0.6} c={['#E84A5F', '#F2C14E', '#2E9B6A', '#E8892E', '#C94A8A', '#FFFFFF'][i]} t={t} seed={i} />)}
      </g>
    </Full>
  );
};

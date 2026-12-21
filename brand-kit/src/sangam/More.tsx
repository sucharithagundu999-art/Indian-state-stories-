import React from 'react';
import {Full, W, H, e01, rnd, ridge, smooth, Water, Cloud, Palm, RoundTree, Birds, Temple} from '../godavari/paint';
import {shade} from '../krishna/Kid';

// More painted scenes for video 10: dams by name, rivers meeting (2 and 7), the Pandavas installing the linga, the backwater.
type SP = {t: number; lt: number};
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const seg = (lt: number, keys: [number, number][]) => {
  if (lt <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (lt <= keys[i][0]) return lerp(keys[i - 1][1], keys[i][1], e01((lt - keys[i - 1][0]) / (keys[i][0] - keys[i - 1][0])));
  return keys[keys.length - 1][1];
};

// ---------- 1. dams and barrages, drawn by name ----------
export type DamKind = 'jurala' | 'nagarjuna' | 'prakasam';
const Hut: React.FC<{x: number; y: number; s?: number; c?: string}> = ({x, y, s = 1, c = '#C9A06A'}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-50} y={-60} width={100} height={60} fill={c} />
    <path d="M-66 -56 L0 -112 L66 -56 Z" fill="#8A6A3A" />
    <path d="M-66 -56 L0 -112 L66 -56" stroke="#6A4A22" strokeWidth={5} fill="none" />
    <rect x={-14} y={-38} width={28} height={38} fill="#5A3A1A" />
  </g>
);
export const DamPicture: React.FC<SP & {kind: DamKind}> = ({t, lt, kind}) => {
  const z = 1.1 - 0.1 * e01(lt / 4);
  const top = kind === 'nagarjuna' ? 880 : 1040, h = kind === 'nagarjuna' ? 360 : kind === 'prakasam' ? 150 : 170;
  const n = kind === 'nagarjuna' ? 13 : kind === 'prakasam' ? 18 : 16;
  const x0 = kind === 'nagarjuna' ? 120 : -40, x1 = kind === 'nagarjuna' ? 960 : 1120, gw = (x1 - x0) / n;
  const wall = kind === 'nagarjuna' ? '#BFAE92' : '#CFC8B8';
  return (
    <Full>
      <defs>
        <linearGradient id={`dp-sky-${kind}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#F2A65A" /><stop offset="0.6" stopColor="#FFD58A" /><stop offset="1" stopColor="#FFEFC6" /></linearGradient>
        <linearGradient id={`dp-w-${kind}`} gradientUnits="userSpaceOnUse" x1="0" y1={top + h} x2="0" y2={H}><stop offset="0" stopColor="#5EA89C" /><stop offset="1" stopColor="#2A6A60" /></linearGradient>
      </defs>
      <rect width={W} height={H} fill={`url(#dp-sky-${kind})`} />
      <g transform={`translate(540 1150) scale(${z}) translate(-540 -1150)`}>
        <circle cx={830} cy={480} r={90} fill="#FFF6D8" />
        <Cloud x={260} y={420} s={0.6} shade="#F2B07A" />
        <Birds t={t} y={560} n={4} c="#6A3A2A" />
        {kind === 'nagarjuna' && <><path d={ridge(760, 160, 6, 7)} fill="#7E8E5A" /><path d={ridge(840, 120, 9, 8)} fill="#5E7444" /></>}
        {kind === 'jurala' && <path d={ridge(900, 50, 2, 10)} fill="#8AA25A" />}
        {kind === 'prakasam' && (
          <g>
            {Array.from({length: 14}).map((_, i) => <rect key={i} x={i * 85 - 40} y={900 - 60 - rnd(i, 4) * 120} width={70} height={200} fill={i % 2 ? '#D9B48A' : '#E2C29A'} opacity={0.85} />)}
            {/* the hill with the temple (left) */}
            <path d="M-100 1000 C-20 820 140 760 260 780 C340 800 380 900 420 1000 Z" fill="#6E8A4A" />
            <Temple x={190} y={800} s={0.26} c="#F2E3C4" trim="#C7853E" />
          </g>
        )}
        {/* the reservoir upstream */}
        <rect x={-100} y={top - 70} width={1300} height={80} fill="#5EA89C" />
        {Array.from({length: 6}).map((_, i) => <path key={i} d={`M${((t * 40 + i * 220) % 1300) - 100} ${top - 60 + (i % 3) * 22} l70 0`} stroke="#E8FBFF" strokeWidth={3} opacity={0.6} />)}
        {kind === 'nagarjuna' && <><path d={`M-100 ${top - 40} L${x0 + 20} ${top} L${x0 - 40} ${top + h + 80} L-100 ${top + h + 120} Z`} fill="#6A7A46" /><path d={`M1200 ${top - 40} L${x1 - 20} ${top} L${x1 + 40} ${top + h + 80} L1200 ${top + h + 120} Z`} fill="#6A7A46" /></>}
        {/* the wall */}
        <rect x={x0} y={top} width={x1 - x0} height={h} fill={wall} />
        {kind === 'nagarjuna' && Array.from({length: 9}).map((_, r) => <path key={r} d={`M${x0} ${top + 40 + r * 36} L${x1} ${top + 40 + r * 36}`} stroke={shade(wall, 0.85)} strokeWidth={3} />)}
        {kind === 'nagarjuna' && Array.from({length: 40}).map((_, i) => <path key={i} d={`M${x0 + (i % 20) * 42 + (Math.floor(i / 20) % 2) * 20} ${top + 40 + (i % 9) * 36} l0 36`} stroke={shade(wall, 0.85)} strokeWidth={2} />)}
        <rect x={x0 - 10} y={top - 26} width={x1 - x0 + 20} height={28} fill={shade(wall, 1.1)} />
        {kind === 'prakasam' && Array.from({length: 4}).map((_, i) => { const vx = ((t * (90 + i * 30) + i * 300) % 1300) - 100; return <rect key={i} x={vx} y={top - 46} width={54} height={22} rx={6} fill={['#D8432E', '#F2C14E', '#2E6E9A', '#FFFFFF'][i]} />; })}
        {kind === 'prakasam' && Array.from({length: 12}).map((_, i) => <rect key={i} x={x0 + i * 100} y={top - 70} width={6} height={46} fill="#5A5A5A" />)}
        {/* gates: piers and the water pouring through */}
        {Array.from({length: n}).map((_, i) => {
          const gx = x0 + i * gw, gt = kind === 'nagarjuna' ? top : top + 10, gh = kind === 'nagarjuna' ? 60 : h - 30;
          const open = kind === 'nagarjuna' ? i >= 2 && i <= n - 3 : true;
          return (
            <g key={i}>
              <rect x={gx} y={gt - 10} width={10} height={gh + 20} fill={shade(wall, 0.8)} />
              {open ? (
                <>
                  <rect x={gx + 12} y={gt} width={gw - 14} height={kind === 'nagarjuna' ? h : gh} fill="#E8FBFF" opacity={0.75} />
                  {Array.from({length: 4}).map((_, k) => <rect key={k} x={gx + 14 + (k % 2) * (gw - 30) / 2} y={gt + ((t * 320 + k * 60 + i * 37) % (kind === 'nagarjuna' ? h : gh + 10))} width={(gw - 30) / 2} height={34} rx={8} fill="#FFFFFF" opacity={0.9} />)}
                </>
              ) : <rect x={gx + 12} y={gt} width={gw - 14} height={gh} fill="#8A8478" />}
            </g>
          );
        })}
        {/* spray and the river below */}
        <rect x={-100} y={top + h} width={1300} height={H - top - h + 200} fill={`url(#dp-w-${kind})`} />
        {Array.from({length: 16}).map((_, i) => { const k = (t * 0.9 + i / 16) % 1; return <circle key={i} cx={x0 + (i + 0.5) * (x1 - x0) / 16} cy={top + h + 10 - 30 * k} r={26 + 40 * k} fill="#FFFFFF" opacity={0.55 * (1 - k)} />; })}
        {Array.from({length: 12}).map((_, i) => <path key={i} d={`M${(i * 97) % 1080} ${top + h + 100 + ((t * 120 + i * 60) % 500)} l0 60`} stroke="#E8FBFF" strokeWidth={5} opacity={0.4} />)}
        {kind === 'jurala' && <>{[60, 1020].map((px) => <Palm key={px} x={px} y={top + h + 160} s={0.9} c="#3F6A2E" t={t} />)}<path d={`M-100 ${top + h + 160} L180 ${top + h + 120} L180 ${H} L-100 ${H} Z`} fill="#7FA84A" /><path d={`M1200 ${top + h + 160} L900 ${top + h + 120} L900 ${H} L1200 ${H} Z`} fill="#7FA84A" /></>}
        {kind === 'prakasam' && <>{[0, 1].map((k) => <path key={k} d={`M${k ? 1200 : -100} ${top + h + 140} L${k ? 940 : 140} ${top + h + 140} L${k ? 940 : 140} ${H} L${k ? 1200 : -100} ${H} Z`} fill="#B8A27A" />)}</>}
      </g>
    </Full>
  );
};

// ---------- 2. rivers meeting, painted from above (2 rivers, or the 7 of tradition) ----------
const Land: React.FC<{t: number; seed: number}> = ({t, seed}) => (
  <>
    <rect width={W} height={H} fill="#9DB86A" />
    {Array.from({length: 42}).map((_, i) => <rect key={i} x={(i % 6) * 200 - 60 + rnd(i, seed) * 40} y={Math.floor(i / 6) * 290 - 40} width={170 + rnd(i, seed + 1) * 40} height={240} fill={['#A9C46A', '#8DAE52', '#C2C877', '#B4A866', '#93B25C'][i % 5]} transform={`rotate(-6 540 960)`} />)}
    {Array.from({length: 60}).map((_, i) => <circle key={i} cx={rnd(i, seed + 3) * 1080} cy={rnd(i, seed + 5) * 1920} r={14 + rnd(i, seed + 7) * 16} fill="#4E7A36" opacity={0.9} />)}
    {Array.from({length: 4}).map((_, i) => <ellipse key={i} cx={rnd(i, seed + 9) * 1080} cy={300 + rnd(i, seed + 11) * 1400} rx={60} ry={40} fill="#5E8A3E" opacity={0.5 + 0.1 * Math.sin(t)} />)}
  </>
);
const part = (pts: [number, number, number][], p: number) => pts.slice(0, Math.max(2, Math.ceil(pts.length * Math.max(0, Math.min(1, p)))));
// two rivers: the Krishna (top-left) and the Tungabhadra (bottom-left) meet; the joined river leaves to the right
export const MEET2 = {M: [610, 980] as [number, number], krishna: [230, 610] as [number, number], tunga: [250, 1560] as [number, number], temple: [760, 900] as [number, number]};
const KRI2 = smooth([[-150, 420, 120], [140, 560, 130], [380, 780, 140], [610, 975, 150]], 12);
const TB2 = smooth([[-150, 1700, 100], [200, 1600, 110], [470, 1330, 120], [600, 1000, 130]], 12);
const OUT2 = smooth([[600, 985, 170], [800, 1040, 200], [1000, 1120, 215], [1260, 1180, 230]], 12);
export const meetPt = (zoom: number, zx: number, zy: number, x: number, y: number): [number, number] => [zx + (x - zx) * (1 + zoom) + (540 - zx), zy + (y - zy) * (1 + zoom) + (960 - zy)];
export const TwoMeet: React.FC<SP & {tunga: number; zoom?: number; temple?: number}> = ({t, lt, tunga, zoom = 0, temple = 0}) => {
  const [zx, zy] = [lerp(540, MEET2.M[0], e01(zoom / 0.6)), lerp(960, MEET2.M[1], e01(zoom / 0.6))];
  const tb = part(TB2, tunga), tip = tb[tb.length - 1];
  return (
    <Full>
      <g transform={`translate(${540 - zx} ${960 - zy}) translate(${zx} ${zy}) scale(${1 + zoom}) translate(${-zx} ${-zy})`}>
        <Land t={t} seed={2} />
        <Water pts={KRI2} t={t} u="m2k" deep="#2E7A80" light="#6FC8C4" />
        <Water pts={OUT2} t={t} u="m2o" deep="#2A6E76" light="#6AC0BC" />
        <Water pts={tb} t={t} u="m2t" deep="#3E8C7A" light="#8AD6C0" />
        {tunga < 1 && <circle cx={tip[0]} cy={tip[1]} r={tip[2] * 0.55 + 6 * Math.sin(t * 8)} fill="#F4FFFF" opacity={0.7} />}
        {tunga >= 1 && [0, 1, 2].map((k) => { const ph = (t * 0.7 + k / 3) % 1; return <circle key={k} cx={MEET2.M[0]} cy={MEET2.M[1]} r={40 + 140 * ph} fill="none" stroke="#FFFFFF" strokeWidth={5} opacity={0.6 * (1 - ph)} />; })}
        {temple > 0 && <g opacity={temple}><Temple x={MEET2.temple[0]} y={MEET2.temple[1]} s={0.3} c="#F2E3C4" trim="#C7853E" /></g>}
      </g>
    </Full>
  );
};
// seven rivers flowing in from all around into one point, then one big river down
export const MEET7: [number, number] = [540, 1180];
const SEVEN_PTS: [number, number, number][][] = Array.from({length: 7}).map((_, i) => {
  const a = Math.PI * (1.08 + (i / 6) * 0.84), R = 1100, sx = MEET7[0] + R * Math.cos(a) * 0.9, sy = MEET7[1] + R * Math.sin(a);
  const mx = (sx + MEET7[0]) / 2 + 90 * Math.sin(i * 2.1), my = (sy + MEET7[1]) / 2 + 70 * Math.cos(i * 1.7);
  const w = i === 0 ? 120 : 64 + (i % 3) * 14;
  return smooth([[sx, sy, w], [mx, my, w], [MEET7[0] + (mx - MEET7[0]) * 0.25, MEET7[1] + (my - MEET7[1]) * 0.25, w], [MEET7[0], MEET7[1], w]], 10);
});
export const sevenLabel = (i: number): [number, number] => { const p = SEVEN_PTS[i][Math.round(SEVEN_PTS[i].length * 0.42)]; return [Math.min(930, Math.max(150, p[0])), Math.min(1700, Math.max(330, p[1]))]; };
const OUT7 = smooth([[540, 1180, 200], [600, 1400, 240], [500, 1650, 260], [560, 2050, 280]], 12);
export const SevenMeet: React.FC<SP & {grows: number[]}> = ({t, lt, grows}) => {
  const all = grows.every((g) => g >= 1);
  return (
    <Full>
      <Land t={t} seed={5} />
      <Water pts={OUT7} t={t} u="m7o" deep="#2A6E76" light="#6AC0BC" />
      {SEVEN_PTS.map((pts, i) => grows[i] > 0 && <Water key={i} pts={part(pts, grows[i])} t={t} u={`m7-${i}`} deep={i === 0 ? '#2E7A80' : '#3E8C7A'} light={i === 0 ? '#6FC8C4' : '#8AD6C0'} />)}
      {all && [0, 1, 2].map((k) => { const ph = (t * 0.7 + k / 3) % 1; return <circle key={k} cx={MEET7[0]} cy={MEET7[1]} r={50 + 200 * ph} fill="none" stroke="#FFFFFF" strokeWidth={6} opacity={0.6 * (1 - ph)} />; })}
    </Full>
  );
};

// ---------- 3. the Pandavas: Dharmaraju installs the Shiva linga ----------
type PV = {x: number; y: number; s?: number; dhoti: string; cloth: string; skin?: string; weapon?: 'bow' | 'mace' | 'none'; t: number; seed: number; crown?: string};
const Face: React.FC<{skin: string; t: number; seed: number; crown: string}> = ({skin, t, seed, crown}) => {
  const blink = Math.sin(t * 1.5 + seed * 2) > 0.985 ? 0.15 : 1;
  return (
    <g>
      <path d="M-50 -10 C-60 40 -56 90 -40 120 L40 120 C56 90 60 40 50 -10 Z" fill="#1A1210" />
      <ellipse cx={-44} cy={8} rx={9} ry={13} fill={shade(skin, 0.9)} />
      <ellipse cx={44} cy={8} rx={9} ry={13} fill={shade(skin, 0.9)} />
      <circle cx={-46} cy={28} r={8} fill="#F2C14E" />
      <circle cx={46} cy={28} r={8} fill="#F2C14E" />
      <ellipse cx={0} cy={4} rx={44} ry={50} fill={skin} />
      <path d="M-44 10 C-40 40 -22 54 0 54 C-16 46 -32 32 -38 8 Z" fill={shade(skin, 0.88)} />
      {[-16, 16].map((ex) => <g key={ex}><ellipse cx={ex} cy={2} rx={6} ry={7 * blink} fill="#1A1210" /><path d={`M${ex - 9} -12 q9 -5 18 0`} stroke="#1A1210" strokeWidth={3.5} fill="none" strokeLinecap="round" /></g>)}
      <path d="M-2 12 q3 7 6 6" stroke={shade(skin, 0.7)} strokeWidth={2.5} fill="none" />
      <path d="M-20 28 C-10 22 -2 26 0 28 C2 26 10 22 20 28 C12 32 4 30 0 30 C-4 30 -12 32 -20 28 Z" fill="#1A1210" />
      <path d="M-9 38 Q0 44 9 38" stroke="#7A2A22" strokeWidth={3} fill="none" strokeLinecap="round" />
      <path d="M0 -30 L0 -16" stroke="#D8432E" strokeWidth={5} strokeLinecap="round" />
      {/* crown (kireetam) */}
      <path d="M-46 -22 L-46 -60 L-30 -48 L-18 -96 L0 -66 L18 -96 L30 -48 L46 -60 L46 -22 Z" fill={crown} stroke={shade(crown, 0.7)} strokeWidth={3} />
      <rect x={-48} y={-30} width={96} height={14} rx={4} fill={shade(crown, 0.85)} />
      <circle cx={0} cy={-46} r={9} fill="#D8432E" />
      {[-30, 30].map((cx) => <circle key={cx} cx={cx} cy={-34} r={5} fill="#2E9B6A" />)}
    </g>
  );
};
const Bow: React.FC<{h: number}> = ({h}) => (
  <g>
    <path d={`M0 ${-h / 2} Q-46 0 0 ${h / 2}`} stroke="#6A3E1E" strokeWidth={10} fill="none" strokeLinecap="round" />
    <path d={`M0 ${-h / 2} L0 ${h / 2}`} stroke="#F2EADA" strokeWidth={2} />
    <rect x={-30} y={-14} width={14} height={28} rx={4} fill="#8A5A32" />
  </g>
);
export const Pandava: React.FC<PV> = ({x, y, s = 1, dhoti, cloth, skin = '#A8693E', weapon = 'bow', t, seed, crown = '#F2C14E'}) => {
  const sway = 1.5 * Math.sin(t * 1.3 + seed);
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(${sway * 0.3})`}>
      {/* quiver of arrows on the back */}
      {weapon === 'bow' && <g transform="translate(40 -400) rotate(18)"><rect x={-16} y={0} width={32} height={150} rx={8} fill="#6A3E1E" />{[-8, 0, 8].map((ax) => <g key={ax}><path d={`M${ax} 0 L${ax} -60`} stroke="#8A6A3A" strokeWidth={3} /><path d={`M${ax - 6} -60 L${ax} -78 L${ax + 6} -60 Z`} fill="#E84A5F" /></g>)}</g>}
      {/* legs and feet */}
      <rect x={-34} y={-90} width={26} height={90} rx={12} fill={skin} />
      <rect x={8} y={-90} width={26} height={90} rx={12} fill={skin} />
      <ellipse cx={-24} cy={0} rx={22} ry={9} fill={shade(skin, 0.8)} />
      <ellipse cx={24} cy={0} rx={22} ry={9} fill={shade(skin, 0.8)} />
      {[-21, 21].map((ax) => <rect key={ax} x={ax - 14} y={-26} width={28} height={7} rx={3} fill="#F2C14E" />)}
      {/* dhoti with a gold border */}
      <path d="M-70 -290 L70 -290 L80 -80 L-80 -80 Z" fill={dhoti} />
      <path d="M-80 -96 L80 -96 L80 -80 L-80 -80 Z" fill="#F2C14E" />
      <path d="M-10 -290 L-16 -86" stroke={shade(dhoti, 0.82)} strokeWidth={6} />
      <path d="M6 -280 L14 -90" stroke={shade(dhoti, 0.82)} strokeWidth={4} />
      <rect x={-74} y={-306} width={148} height={24} rx={8} fill="#F2C14E" />
      <path d="M-30 -300 L-44 -200 L-20 -206 Z" fill={cloth} />
      {/* torso */}
      <path d="M-74 -300 L-82 -440 Q0 -470 82 -440 L74 -300 Z" fill={skin} />
      <path d="M-40 -400 Q-20 -390 -4 -404 M4 -404 Q20 -390 40 -400" stroke={shade(skin, 0.8)} strokeWidth={3} fill="none" />
      {/* angavastram across the shoulder */}
      <path d="M-82 -448 L-56 -448 L76 -310 L50 -300 Z" fill={cloth} />
      <path d="M-82 -448 L-56 -448 L76 -310 L50 -300 Z" fill="none" stroke="#F2C14E" strokeWidth={4} />
      {/* necklaces */}
      <path d="M-40 -458 Q0 -410 40 -458" stroke="#F2C14E" strokeWidth={7} fill="none" />
      <path d="M-34 -458 Q0 -380 34 -458" stroke="#F2C14E" strokeWidth={4} fill="none" />
      <circle cx={0} cy={-398} r={8} fill="#D8432E" />
      {/* arms */}
      <g transform="translate(-86 -440) rotate(10)"><rect x={-15} y={0} width={30} height={200} rx={15} fill={skin} /><rect x={-17} y={50} width={34} height={12} rx={5} fill="#F2C14E" /><rect x={-17} y={170} width={34} height={10} rx={5} fill="#F2C14E" /><circle cx={0} cy={206} r={18} fill={skin} /></g>
      <g transform="translate(86 -440) rotate(-10)"><rect x={-15} y={0} width={30} height={200} rx={15} fill={skin} /><rect x={-17} y={50} width={34} height={12} rx={5} fill="#F2C14E" /><rect x={-17} y={170} width={34} height={10} rx={5} fill="#F2C14E" /><circle cx={0} cy={206} r={18} fill={skin} /></g>
      {weapon === 'bow' && <g transform="translate(-130 -250)"><Bow h={420} /></g>}
      {weapon === 'mace' && <g transform="translate(120 -240) rotate(-20)"><rect x={-7} y={-40} width={14} height={240} rx={6} fill="#8A6A3A" /><circle cx={0} cy={-80} r={52} fill="#E8B23A" stroke="#B8862A" strokeWidth={5} />{[0, 60, 120].map((a) => <path key={a} d={`M${52 * Math.cos(a)} ${-80 + 52 * Math.sin(a)} L${-52 * Math.cos(a)} ${-80 - 52 * Math.sin(a)}`} stroke="#B8862A" strokeWidth={4} />)}</g>}
      {/* head */}
      <g transform="translate(0 -520)"><Face skin={skin} t={t} seed={seed} crown={crown} /></g>
    </g>
  );
};
// Dharmaraju kneeling, holding the linga out in front of him; hold = 1 (in his hands) → 0 (set on the base)
const Kneeler: React.FC<{x: number; y: number; s?: number; t: number; reach: number}> = ({x, y, s = 1, t, reach}) => {
  const skin = '#B07444';
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-120 0 Q-120 -110 -70 -140 L70 -140 Q120 -110 120 0 Z" fill="#F4EAD2" />
      <path d="M-120 -16 L120 -16 L120 0 L-120 0 Z" fill="#F2C14E" />
      <rect x={-74} y={-156} width={148} height={22} rx={8} fill="#F2C14E" />
      <path d="M-74 -150 L-82 -290 Q0 -320 82 -290 L74 -150 Z" fill={skin} />
      <path d="M-82 -298 L-56 -298 L76 -160 L50 -150 Z" fill="#E8892E" />
      <path d="M-40 -308 Q0 -260 40 -308" stroke="#F2C14E" strokeWidth={7} fill="none" />
      {/* both arms reaching forward and down to the linga */}
      {[-1, 1].map((sd) => <g key={sd} transform={`translate(${sd * 78} -286) rotate(${sd * (24 + 18 * reach)})`}><rect x={-15} y={0} width={30} height={170 + 30 * reach} rx={15} fill={skin} /><rect x={-17} y={50} width={34} height={12} rx={5} fill="#F2C14E" /><circle cx={0} cy={176 + 30 * reach} r={18} fill={skin} /></g>)}
      <g transform="translate(0 -370)"><Face skin={skin} t={t} seed={9} crown="#F8E7A8" /></g>
    </g>
  );
};
const LingaW: React.FC<{x: number; y: number; s?: number; glow: number; t: number; lift: number}> = ({x, y, s = 1, glow, t, lift}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <defs><radialGradient id="lw-g" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#FFE6A0" stopOpacity={0.95} /><stop offset="1" stopColor="#FFE6A0" stopOpacity={0} /></radialGradient></defs>
    <circle cx={0} cy={-120} r={300 + 20 * Math.sin(t * 3)} fill="url(#lw-g)" opacity={glow} />
    <ellipse cx={0} cy={10} rx={170} ry={36} fill="#6E6A5E" />
    <rect x={-150} y={-30} width={300} height={40} fill="#8A8678" />
    <ellipse cx={0} cy={-30} rx={150} ry={32} fill="#A8A494" />
    <path d="M150 -34 L230 -30 L230 -12 L150 -12 Z" fill="#8A8678" />
    <g transform={`translate(0 ${-lift})`}>
      <path d="M-62 -40 L-62 -190 Q-62 -260 0 -262 Q62 -260 62 -190 L62 -40 Z" fill="#8A5A32" />
      {[-40, -16, 10, 34].map((gx, i) => <path key={gx} d={`M${gx} -48 C${gx + 8} -110 ${gx - 8} -170 ${gx + 4} ${-230 + i * 6}`} stroke="#5E3A1E" strokeWidth={4} fill="none" opacity={0.7} />)}
      <path d="M-50 -170 l100 0 M-50 -156 l100 0 M-50 -142 l100 0" stroke="#F2EADA" strokeWidth={5} opacity={0.85} />
      <circle cx={0} cy={-150} r={8} fill="#D8432E" />
    </g>
  </g>
);
// lt: 0..1.4 the five stand in the clearing; 1.4..4.2 Dharmaraju lowers the linga onto its base; 4.2+ it glows, flowers fall
export const Pratishta: React.FC<SP & {zoom?: number}> = ({t, lt, zoom = 0}) => {
  const z = 1 + zoom, zy = 1330, down = e01((lt - 1.4) / 2.8), glow = 0.25 + 0.75 * e01((lt - 4.1) / 0.6);
  return (
    <Full>
      <defs><linearGradient id="pr-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#E8823E" /><stop offset="0.55" stopColor="#F7B866" /><stop offset="1" stopColor="#FFE0A0" /></linearGradient></defs>
      <g transform={`translate(540 ${zy}) scale(${z}) translate(-540 ${-zy})`}>
        <rect width={W} height={H} fill="url(#pr-sky)" />
        <circle cx={800} cy={640} r={100} fill="#FFF1C8" />
        <path d={ridge(840, 90, 5, 8)} fill="#8A7A4A" opacity={0.7} />
        <path d="M-100 900 Q540 870 1200 900 L1200 960 L-100 960 Z" fill="#6FB0A4" />
        {Array.from({length: 9}).map((_, i) => <RoundTree key={i} x={i * 140 - 40} y={1010} s={1 + rnd(i, 3) * 0.4} c="#3E6A2E" hl="#5E8A3E" t={t} />)}
        <rect x={-100} y={1000} width={1300} height={1000} fill="#8A9A4A" />
        <ellipse cx={540} cy={1420} rx={520} ry={150} fill="#B8A27A" />
        {/* the four brothers standing behind and around */}
        <Pandava x={150} y={1330} s={0.62} dhoti="#E8B23A" cloth="#2E6E9A" weapon="mace" t={t} seed={1} skin="#9A5E36" />
        <Pandava x={330} y={1290} s={0.56} dhoti="#F4EAD2" cloth="#C94A3A" weapon="bow" t={t} seed={2} />
        <Pandava x={750} y={1290} s={0.56} dhoti="#F4EAD2" cloth="#2E9B6A" weapon="bow" t={t} seed={3} skin="#B07A4A" />
        <Pandava x={930} y={1330} s={0.62} dhoti="#E8B23A" cloth="#8A3A9A" weapon="bow" t={t} seed={4} skin="#A8693E" />
        {/* Dharmaraju kneels behind the base, setting the linga down */}
        <Kneeler x={540} y={1470} s={0.72} t={t} reach={1 - down} />
        <LingaW x={540} y={1560} s={0.62} glow={glow} t={t} lift={150 * (1 - down)} />
        {/* flower petals once it is set */}
        {lt > 4.1 && Array.from({length: 24}).map((_, i) => { const k = ((lt - 4.1) * 0.35 + rnd(i, 4)) % 1; return <ellipse key={i} cx={rnd(i, 2) * 1080 + 30 * Math.sin(t * 2 + i)} cy={600 + k * 1100} rx={9} ry={6} fill={i % 3 ? '#F2C14E' : '#E84A5F'} opacity={0.9 * Math.sin(Math.PI * k)} />; })}
      </g>
    </Full>
  );
};

// ---------- 4. the backwater: the dam is full, water spreads upstream over the village, the fields and the temple ----------
const DAMX = 2500;
const ground = (x: number) => 1180 + 380 * Math.pow(Math.max(0, Math.min(1, x / DAMX)), 1.2) + 10 * Math.sin(x / 90);
export const BACK = {
  surf: (lt: number) => seg(lt, [[0, 1560], [2.6, 1450], [3.8, 1320], [5.0, 1290], [7.4, 1035]]),
  cam: (lt: number) => seg(lt, [[0, 1720], [2.6, 1680], [3.6, 1560], [4.9, 860], [6.0, 60]]),
};
export const Backwater: React.FC<SP> = ({t, lt}) => {
  const surf = BACK.surf(lt), cam = BACK.cam(lt);
  // water region: between the surface and the ground, from where they cross to the dam
  let xl = DAMX; for (let x = DAMX; x >= 0; x -= 8) { if (ground(x) > surf) xl = x; else break; }
  const gl: string[] = []; for (let x = xl; x <= DAMX; x += 12) gl.push(`L${x} ${ground(x)}`);
  const water = `M${xl} ${surf} ${gl.join(' ')} L${DAMX} ${ground(DAMX)} L${DAMX} ${surf} Z`;
  const gpath = (() => { const p: string[] = []; for (let x = -200; x <= DAMX; x += 20) p.push(`L${x} ${ground(x)}`); return `M-200 2100 ${p.join(' ')} L${DAMX} 2100 Z`; })();
  const huts = [1880, 1990, 2100, 2210, 2320, 1940, 2160];
  return (
    <Full>
      <defs>
        <linearGradient id="bw-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#F2A65A" /><stop offset="0.6" stopColor="#FFD58A" /><stop offset="1" stopColor="#FFEFC6" /></linearGradient>
        <linearGradient id="bw-w" gradientUnits="userSpaceOnUse" x1="0" y1={surf} x2="0" y2="1700"><stop offset="0" stopColor="#5EA89C" /><stop offset="1" stopColor="#2A6A60" /></linearGradient>
      </defs>
      <rect width={W} height={H} fill="url(#bw-sky)" />
      <circle cx={820} cy={460} r={90} fill="#FFF6D8" />
      <Birds t={t} y={540} n={4} c="#6A3A2A" />
      <g transform={`translate(${-cam * 0.3} 0)`}><path d={ridge(1000, 140, 3, 9)} fill="#8A9A6A" transform="scale(2.2 1)" opacity={0.8} /></g>
      <g transform={`translate(${-cam} 0)`}>
        <path d={gpath} fill="#A88A5E" />
        <path d={(() => { const p: string[] = []; for (let x = -200; x <= DAMX; x += 20) p.push(`${x === -200 ? "M" : "L"}${x} ${ground(x) + 6}`); return p.join(" "); })()} stroke="#7FA84A" strokeWidth={22} fill="none" />
        {Array.from({length: 26}).map((_, i) => <RoundTree key={i} x={i * 100 - 100 + rnd(i, 2) * 40} y={ground(i * 100 - 100) + 4} s={0.5 + rnd(i, 3) * 0.3} c="#4E7A36" hl="#6E9A46" t={t} />).filter((_, i) => i % 3 === 0)}
        {/* the temple, far upstream */}
        <Temple x={600} y={ground(600) + 6} s={0.55} c="#E8DCC0" trim="#B07A3E" />
        <path d={`M565 ${ground(600) - 182} l0 -60 l${34 + 5 * Math.sin(t * 6)} 10 l${-34 - 5 * Math.sin(t * 6)} 10`} stroke="#5A3A1A" strokeWidth={4} fill="#E8892E" />
        {/* the fields */}
        {Array.from({length: 30}).map((_, i) => { const x = 1000 + i * 21; return <path key={i} d={`M${x} ${ground(x)} q6 -26 12 0 M${x + 4} ${ground(x)} q-8 -18 -12 -4`} stroke="#4E9A2E" strokeWidth={5} fill="none" />; })}
        <rect x={980} y={ground(1300) - 6} width={640} height={6} fill="#6FA84A" opacity={0} />
        {/* the village near the dam */}
        {huts.map((hx, i) => <Hut key={i} x={hx} y={ground(hx) + 4} s={0.85 + (i % 2) * 0.1} c={i % 2 ? '#C9A06A' : '#D8B07A'} />)}
        {[1830, 2380].map((px) => <Palm key={px} x={px} y={ground(px) + 4} s={0.7} c="#3F6A2E" t={t} />)}
        {/* the reservoir rising and spreading upstream (backwards) */}
        <path d={water} fill="url(#bw-w)" opacity={0.9} />
        <path d={`M${xl} ${surf} L${DAMX} ${surf}`} stroke="#E8FBFF" strokeWidth={5} opacity={0.85} />
        {Array.from({length: 10}).map((_, i) => { const x = DAMX - ((t * 160 + i * 260) % Math.max(200, DAMX - xl)); return x > xl + 20 ? <path key={i} d={`M${x} ${surf + 26 + (i % 3) * 30} l-26 -14 m0 14 l-60 0`} stroke="#FFFFFF" strokeWidth={4} opacity={0.6} fill="none" /> : null; })}
        <circle cx={xl} cy={surf + 2} r={16 + 6 * Math.sin(t * 8)} fill="#F4FFFF" opacity={0.8} />
        {/* the dam and the river below it */}
        <rect x={DAMX} y={990} width={110} height={720} fill="#CFC8B8" />
        <rect x={DAMX - 10} y={970} width={130} height={26} fill="#E8E2D2" />
        <rect x={DAMX + 110} y={1640} width={600} height={400} fill="#3E8C84" />
        {[1300, 1420, 1540].map((gy, i) => <path key={i} d={`M${DAMX + 110} ${gy} Q${DAMX + 220} ${gy + 20} ${DAMX + 260 + 40 * Math.sin(t * 6 + i)} 1650`} stroke="#E8FBFF" strokeWidth={22} fill="none" opacity={0.75} />)}
      </g>
    </Full>
  );
};
export const backwaterPt = (lt: number, x: number, y: number): [number, number] => [x - BACK.cam(lt), y];
export const backGround = ground;

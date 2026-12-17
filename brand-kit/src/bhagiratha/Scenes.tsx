import React from 'react';
import {interpolate} from 'remotion';
import {Full, W, H, e01, rnd, Cloud, Birds, Palm, RoundTree, TE} from '../godavari/paint';
import {Person} from '../nasha/People';
import {OHT, Defs, Tap, COLONY} from '../tank/Painted';

export const VILLAGE = 'రామాపురం';
const WALLS = ['#F2EEE4', '#EBD9B8', '#E7C9A0', '#F4E6CC', '#DCC6A6', '#EFE2CF'];
// village house: tiled roof, whitewashed walls, a door and a window; feet at (x, y)
export const Hut: React.FC<{x: number; y: number; w: number; h: number; seed?: number; lit?: number}> = ({x, y, w, h, seed = 1, lit = 0}) => (
  <g>
    <rect x={x} y={y - h} width={w} height={h} fill={WALLS[seed % WALLS.length]} />
    <rect x={x} y={y - h * 0.22} width={w} height={h * 0.22} fill={seed % 2 ? '#C9744A' : '#9C6A44'} opacity={0.85} />
    <path d={`M${x - w * 0.12} ${y - h} L${x + w / 2} ${y - h - w * 0.42} L${x + w * 1.12} ${y - h} Z`} fill={seed % 3 ? '#B0563A' : '#9A4A30'} />
    <path d={`M${x - w * 0.12} ${y - h} L${x + w * 1.12} ${y - h}`} stroke="#7A3A24" strokeWidth={6} />
    <rect x={x + w * 0.42} y={y - h * 0.62} width={w * 0.2} height={h * 0.62} fill="#6A3E22" />
    <rect x={x + w * 0.12} y={y - h * 0.7} width={w * 0.18} height={h * 0.22} fill={rnd(seed, 3) < lit ? '#FFD98A' : '#3E6E8E'} />
  </g>
);
const Fields: React.FC<{y: number; t: number}> = ({y, t}) => (
  <g>
    <path d={`M-300 ${y} Q300 ${y - 60} 700 ${y - 20} T1400 ${y - 30} L1400 ${y + 120} L-300 ${y + 120} Z`} fill="#8DBA5A" />
    {Array.from({length: 12}).map((_, i) => <rect key={i} x={-200 + i * 120} y={y + 10 + (i % 2) * 18} width={110} height={50} fill={i % 3 ? '#9CC865' : '#7FAE4E'} />)}
    {[60, 380, 820, 1060].map((x, i) => <Palm key={x} x={x} y={y + 20} s={0.7} c="#2F4A2A" t={t + i} />)}
  </g>
);
const VillageRow: React.FC<{y: number; lit?: number}> = ({y, lit = 0}) => (
  <g>{Array.from({length: 8}).map((_, i) => <Hut key={i} x={i * 140 - 30} y={y} w={120} h={130 + rnd(i, 3) * 60} seed={i + 2} lit={lit} />)}</g>
);
import {TG_OUTLINE, TG_NEIGHBOURS, AP_OUTLINE, TG_CENTER} from '../tgMap';
import {GODAVARI, KRISHNA, TOWNS} from './mapData';

// Painted scenes for "Ravi and Mission Bhagiratha". Screen 1080x1920.
type SP = {t: number; lt: number};
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const SKIN = '#8A5A3C', RAVI = '#E0A526';
export const RIVER = '#2E9BFF', PIPE = '#7FE8FF';
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

// ---------- Telangana map ----------
const Ground: React.FC<{u: string}> = ({u}) => (
  <>
    <defs><radialGradient id={u} cx="0.5" cy="0.45" r="0.75"><stop offset="0" stopColor="#EAD9B4" /><stop offset="1" stopColor="#B99A6A" /></radialGradient></defs>
    <rect width={W} height={H} fill={`url(#${u})`} />
    {Array.from({length: 90}).map((_, i) => <circle key={i} cx={rnd(i, 3) * W} cy={rnd(i, 5) * H} r={20 + rnd(i, 7) * 60} fill="#8C7048" opacity={0.05} />)}
  </>
);
type MapView = {fx: number; fy: number; s: number};
const MapG: React.FC<{v: MapView; children: React.ReactNode}> = ({v, children}) => (
  <g transform={`translate(540 960) scale(${v.s}) translate(${-v.fx} ${-v.fy})`}>{children}</g>
);
const Base: React.FC<{s: number; tgFill?: string; draw?: number}> = ({s, tgFill = '#F6D68A', draw = 1}) => (
  <>
    <path d={TG_NEIGHBOURS} fill="#D9C8A4" stroke="#9C845C" strokeWidth={1.6 / s} />
    <path d={AP_OUTLINE} fill="#E3CFA2" stroke="#9C845C" strokeWidth={1.6 / s} />
    <path d={TG_OUTLINE} fill={tgFill} opacity={draw} />
    <path d={TG_OUTLINE} fill="none" stroke="#1E1A14" strokeWidth={4 / s} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - draw} />
  </>
);
const Rivers: React.FC<{s: number; p?: number; glow?: number}> = ({s, p = 1, glow = 0}) => (
  <>
    {glow > 0 && [GODAVARI, KRISHNA].map((d, i) => <path key={`g${i}`} d={d} fill="none" stroke={RIVER} strokeWidth={22 / s} opacity={0.3 * glow} strokeLinecap="round" />)}
    {[GODAVARI, KRISHNA].map((d, i) => <path key={i} d={d} fill="none" stroke={RIVER} strokeWidth={7 / s} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} />)}
  </>
);
const Label: React.FC<{x: number; y: number; s: number; text: string; o?: number; size?: number; c?: string}> = ({x, y, s, text, o = 1, size = 44, c = '#1E1A14'}) => (
  <text x={x} y={y} fontFamily={TE} fontWeight={800} fontSize={size / s} fill={c} stroke="#FFF7E6" strokeWidth={8 / s} paintOrder="stroke" textAnchor="middle" opacity={o}>{text}</text>
);
const Pin: React.FC<{x: number; y: number; s: number; t: number; o?: number}> = ({x, y, s, t, o = 1}) => (
  <g opacity={o} transform={`translate(${x} ${y}) scale(${1 / s})`}>
    {[0, 1].map((k) => { const p = (t * 0.8 + k / 2) % 1; return <circle key={k} r={20 + 70 * p} fill="none" stroke="#D9463B" strokeWidth={5} opacity={1 - p} />; })}
    <path d="M0 0 C-30 -40 -34 -60 -34 -76 A34 34 0 1 1 34 -76 C34 -60 30 -40 0 0 Z" fill="#D9463B" stroke="#fff" strokeWidth={5} />
    <circle cy={-76} r={13} fill="#fff" />
  </g>
);

// 1. Telangana → pin on Hyderabad → dive in
export const MapHyd: React.FC<SP> = ({t, lt}) => {
  const [hx, hy] = [TOWNS.siddipet[0] - 22, TOWNS.siddipet[1] + 28]; // a fictional village in rural Telangana
  const k = e01((lt - 1.7) / 1.5);
  const v = {fx: lerp(TG_CENTER[0], hx, k), fy: lerp(TG_CENTER[1], hy, k), s: lerp(1.3, 9, k * k)};
  return (
    <Full>
      <Ground u="mh-g" />
      <MapG v={v}>
        <Base s={v.s} />
        <Rivers s={v.s} />
        <Label x={TG_CENTER[0] + 40} y={TG_CENTER[1] - 120} s={v.s} text="తెలంగాణ" size={66} o={1 - k} c="#7A4A10" />
        <Pin x={hx} y={hy} s={v.s} t={t} o={e01((lt - 0.3) / 0.4)} />
        <Label x={hx} y={hy + 70 / v.s} s={v.s} text={VILLAGE} size={52} o={e01((lt - 0.5) / 0.4)} />
      </MapG>
    </Full>
  );
};

// 2. colony: Ravi flies a kite on top of the colony tank
const Kite: React.FC<{x: number; y: number; t: number; s?: number}> = ({x, y, t, s = 1}) => (
  <g transform={`translate(${x} ${y}) rotate(${8 * Math.sin(t * 2.3)}) scale(${s})`}>
    <path d="M0 -60 L46 0 L0 70 L-46 0 Z" fill="#D9463B" />
    <path d="M0 -60 L46 0 L0 0 Z" fill="#F2C14E" />
    <path d="M0 -60 L0 70 M-46 0 L46 0" stroke="#5A2A1A" strokeWidth={3} />
    <path d={`M0 70 q${12 * Math.sin(t * 4)} 30 0 60 q${-12 * Math.sin(t * 4)} 30 0 60`} stroke="#5A2A1A" strokeWidth={3} fill="none" />
  </g>
);
export const ColonyKite: React.FC<SP> = ({t, lt}) => {
  const z = 1 + 1.1 * e01((lt - 0.3) / 3);
  const kx = 860 + 30 * Math.sin(t * 0.9), ky = 300 + 20 * Math.sin(t * 1.3);
  return (
    <Full>
      <Defs />
      <defs><linearGradient id="ck-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7EC4E6" /><stop offset="1" stopColor="#F6E6C8" /></linearGradient></defs>
      <g transform={`translate(540 ${interpolate(z, [1, 2.1], [560, 640])}) scale(${z}) translate(-540 -560)`}>
        <rect x={-300} y={-300} width={W + 600} height={H + 600} fill="url(#ck-sky)" />
        <Cloud x={220} y={240} s={0.8} o={0.9} shade="#E5ECEF" /><Cloud x={760} y={150} s={0.5} o={0.8} shade="#E5ECEF" />
        <Birds t={t} y={420} n={5} c="#3A3A3A" />
        <path d="M-300 1150 L0 1000 L250 1090 L520 960 L800 1080 L1080 990 L1400 1150 Z" fill="#9FB08A" opacity={0.8} />
        <Fields y={1180} t={t} />
        <g><rect x={120} y={1060} width={80} height={110} fill="#F2E3C4" /><path d="M110 1060 L160 960 L210 1060 Z" fill="#C7853E" /></g>
        <OHT x={540} y={1560} s={1} name={VILLAGE} band="#3E8E41" />
        {/* kite string from Ravi's hand */}
        <path d={`M568 452 Q${(568 + kx) / 2} ${(452 + ky) / 2 + 80} ${kx} ${ky + 60}`} stroke="#FFFFFF" strokeWidth={2.5} fill="none" opacity={0.9} />
        <Kite x={kx} y={ky} t={t} s={0.9} />
        <Person x={545} y={532} s={0.42} body={SKIN} shirt={RAVI} pose={{armR: -140 + 10 * Math.sin(t * 5), armL: 20, legL: 12 * Math.sin(t * 4), legR: -12 * Math.sin(t * 4), head: -15}} />
        {/* other kites over the colony */}
        <Kite x={180} y={520} t={t + 1} s={0.35} /><Kite x={420} y={260} t={t + 2} s={0.3} />
        <VillageRow y={1700} />
        {[[80, 1760], [990, 1790]].map(([x, y], i) => <Palm key={i} x={x} y={y} s={0.9} c="#2F4A2A" t={t} />)}
        <rect x={-300} y={1700} width={W + 600} height={700} fill="#8C8069" />
      </g>
    </Full>
  );
};

// 3. on the tank roof: walking backwards, looking up at the kite… into the open hatch
export const RoofFall: React.FC<SP> = ({t, lt}) => {
  const hx = 540, hy = 1300;
  const walk = e01(lt / 1.4), drop = e01((lt - 1.45) / 0.55);
  const rx = lerp(900, hx + 10, walk), ry = hy + 60 + 420 * drop * drop;
  const kx = 300 + 40 * Math.sin(t * 0.9), ky = 360 + 30 * Math.sin(t * 1.4);
  return (
    <Full>
      <defs>
        <linearGradient id="rf-sky2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8CCBEA" /><stop offset="1" stopColor="#F4E7CC" /></linearGradient>
        <clipPath id="rf-clip"><path d={`M0 0 L${W} 0 L${W} ${H} L0 ${H} Z M${hx - 170} ${hy} L${hx - 200} ${hy + 120} L${hx + 200} ${hy + 120} L${hx + 170} ${hy} Z`} clipRule="evenodd" /></clipPath>
      </defs>
      <rect width={W} height={H} fill="url(#rf-sky2)" />
      <Cloud x={760} y={420} s={0.7} o={0.9} shade="#E5ECEF" />
      <Fields y={1050} t={t} />
      {Array.from({length: 9}).map((_, i) => <Hut key={i} x={i * 130 - 40} y={1140} w={110} h={90 + rnd(i, 9) * 50} seed={i + 5} />)}
      <path d="M-50 1200 L1130 1200 L1130 1920 L-50 1920 Z" fill="#CFC4AC" />
      <path d="M-50 1200 L1130 1200 L1130 1230 L-50 1230 Z" fill="#B8AC92" />
      {Array.from({length: 13}).map((_, i) => <rect key={i} x={i * 90} y={1130} width={6} height={80} fill="#6A6A6A" />)}
      <rect x={0} y={1128} width={W} height={8} fill="#6A6A6A" />
      {/* the open hatch, its lid lying beside it */}
      <path d={`M${hx - 170} ${hy} L${hx + 170} ${hy} L${hx + 200} ${hy + 120} L${hx - 200} ${hy + 120} Z`} fill="#0E1414" />
      <path d={`M${hx - 170} ${hy} L${hx + 170} ${hy} L${hx + 200} ${hy + 120} L${hx - 200} ${hy + 120} Z`} fill="none" stroke="#8A7E66" strokeWidth={12} />
      <path d={`M${hx - 470} ${hy + 160} L${hx - 250} ${hy + 140} L${hx - 230} ${hy + 220} L${hx - 470} ${hy + 250} Z`} fill="#7A7A72" />
      {/* kite string + kite */}
      {drop < 0.3 && <path d={`M${rx - 40} ${ry - 330} Q${(rx + kx) / 2} ${(ry + ky) / 2 - 200} ${kx} ${ky + 60}`} stroke="#FFFFFF" strokeWidth={3} fill="none" />}
      <Kite x={kx - 200 * drop} y={ky - 100 * drop} t={t} s={1.6} />
      {/* Ravi: back-steps, looking up, then drops into the hatch */}
      <g clipPath={drop > 0 ? 'url(#rf-clip)' : undefined}>
        <g transform={`translate(${rx} ${ry}) rotate(${-25 * drop})`}>
          <Person x={0} y={0} s={1.9} body={SKIN} shirt={RAVI} pose={{armL: -150 + 40 * drop, armR: 40 + 120 * drop, legL: 18 * Math.sin(lt * 9) * (1 - drop) + 30 * drop, legR: -18 * Math.sin(lt * 9) * (1 - drop) - 20 * drop, head: -35 + 20 * drop, lean: -10}} flip />
        </g>
      </g>
      {lt > 1.9 && Array.from({length: 16}).map((_, i) => {
        const p = e01((lt - 1.9) / 0.6), a = -Math.PI / 2 + (rnd(i, 3) - 0.5) * 1.6, v = 70 + rnd(i, 5) * 120;
        return <circle key={i} cx={hx + Math.cos(a) * v * p} cy={hy + 50 + Math.sin(a) * v * p + 200 * p * p} r={6 + rnd(i, 7) * 6} fill="#CFF4FF" opacity={1 - p} />;
      })}
    </Full>
  );
};

// 4. colony wide: the tank feeds every house (pipes glow)
export const ColonyPipes: React.FC<SP> = ({t, lt}) => {
  const flow = e01((lt - 0.4) / 1.2);
  const houses = [80, 260, 440, 640, 820, 1000];
  return (
    <Full>
      <defs><linearGradient id="cp-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8CCBEA" /><stop offset="1" stopColor="#FBEBD0" /></linearGradient></defs>
      <rect width={W} height={H} fill="url(#cp-sky)" />
      <Cloud x={240} y={260} s={0.7} o={0.9} shade="#E5ECEF" />
      <g transform="translate(540 980) scale(0.62) translate(-540 -1560)"><OHT x={540} y={1560} s={1} name={VILLAGE} band="#3E8E41" /></g>
      <Fields y={1180} t={t} />
      {houses.map((x, i) => <Hut key={i} x={x - 75} y={1500} w={150} h={200 + rnd(i, 4) * 60} seed={i + 3} />)}
      <rect x={0} y={1500} width={W} height={420} fill="#9B8E78" />
      {/* main from the tank, branches to each house */}
      <path d="M540 980 L540 1580 M60 1580 L1020 1580" stroke="#5E6A70" strokeWidth={22} fill="none" />
      {houses.map((x) => <path key={x} d={`M${x} 1580 L${x} 1500`} stroke="#5E6A70" strokeWidth={14} />)}
      <g opacity={flow}>
        <path d="M540 980 L540 1580" stroke={PIPE} strokeWidth={9} strokeDasharray="26 18" strokeDashoffset={-t * 220} />
        {[-1, 1].map((s) => <path key={s} d={`M540 1580 L${540 + s * 480} 1580`} stroke={PIPE} strokeWidth={9} strokeDasharray="26 18" strokeDashoffset={-t * 220} />)}
        {houses.map((x) => <path key={x} d={`M${x} 1580 L${x} 1500`} stroke={PIPE} strokeWidth={7} strokeDasharray="14 10" strokeDashoffset={-t * 160} />)}
      </g>
      {/* small hint of activity in each house */}
      {houses.map((x, i) => <circle key={i} cx={x} cy={1380 - rnd(i, 4) * 60} r={14 + 6 * Math.sin(t * 3 + i)} fill="#FFFFFF" opacity={0.35 * flow} />)}
      <Birds t={t} y={460} n={4} c="#3A3A3A" />
    </Full>
  );
};

// 5. kitchen: amma cooking, steel pot filling at the tap
export const Kitchen: React.FC<SP> = ({t}) => {
  const stir = Math.sin(t * 4);
  return (
    <Full>
      <rect width={W} height={H} fill="#E9C98F" />
      {Array.from({length: 9}).map((_, r) => Array.from({length: 6}).map((__, k) => <rect key={`${r}-${k}`} x={k * 190} y={560 + r * 90} width={186} height={86} fill={(r + k) % 2 ? '#F1DDB2' : '#E6CF9E'} />))}
      {/* window with morning light */}
      <rect x={110} y={170} width={340} height={300} rx={8} fill="#FFF3D6" stroke="#8C5A2B" strokeWidth={14} />
      <path d="M280 170 L280 470 M110 320 L450 320" stroke="#8C5A2B" strokeWidth={8} />
      {/* counter + stove */}
      <rect x={0} y={1280} width={W} height={60} fill="#5A5048" />
      <rect x={0} y={1340} width={W} height={580} fill="#8C6A4A" />
      <rect x={560} y={1230} width={360} height={50} rx={10} fill="#2A2A2A" />
      {[650, 830].map((x) => <g key={x}>{Array.from({length: 8}).map((_, i) => <path key={i} d={`M${x + (i - 3.5) * 10} 1232 q${4 * Math.sin(t * 20 + i)} -18 0 -28`} stroke={i % 2 ? '#3E8EFF' : '#F2A23A'} strokeWidth={5} fill="none" opacity={0.8} />)}</g>)}
      {/* pressure cooker with steam + kadai */}
      <g transform="translate(650 1200)">
        <rect x={-90} y={-170} width={180} height={170} rx={20} fill="#C9CED3" />
        <rect x={-100} y={-185} width={200} height={26} rx={10} fill="#9AA1A8" />
        <rect x={-10} y={-220} width={20} height={36} fill="#333" />
        <rect x={90} y={-180} width={150} height={18} rx={9} fill="#222" />
        {Array.from({length: 6}).map((_, i) => { const p = (t * 0.8 + i / 6) % 1; return <circle key={i} cx={10 * Math.sin(t * 3 + i) + 30 * p} cy={-230 - 260 * p} r={18 + 40 * p} fill="#FFFFFF" opacity={0.45 * (1 - p)} />; })}
      </g>
      <g transform="translate(840 1225)">
        <path d="M-110 -40 Q0 50 110 -40 Z" fill="#3A3A3A" />
        <ellipse cx={0} cy={-40} rx={110} ry={16} fill="#C77A2A" />
        <rect x={-6 + 30 * stir} y={-150} width={12} height={120} rx={6} fill="#7A4A22" transform={`rotate(${20 * stir} ${30 * stir} -40)`} />
      </g>
      {/* tap filling a steel pot (bindhe) */}
      <Tap x={250} y={980} t={t} len={170} />
      <g transform="translate(250 1280)">
        <path d="M-80 0 Q-110 -90 -60 -150 L-40 -170 L40 -170 L60 -150 Q110 -90 80 0 Z" fill="#C9CED3" />
        <ellipse cx={0} cy={-170} rx={44} ry={10} fill="#8FD8E8" />
        <path d="M-60 -80 Q0 -60 60 -80" stroke="#FFFFFF" strokeWidth={6} opacity={0.6} fill="none" />
      </g>
      {/* amma at the stove */}
      <Person x={760} y={1700} s={3.1} body={SKIN} shirt="#C0392B" pose={{armR: -60 - 15 * stir, armL: -40, legL: 4, legR: -4, head: 10}} flip />
    </Full>
  );
};

// 6. following the pipe back: tank → city → treatment plant → river
export const PipeTrace: React.FC<SP> = ({t, lt}) => {
  const WIDE = 4200, k = e01((lt - 0.3) / 5.2), x0 = -k * (WIDE - W);
  const py = 1420; // pipe height on screen
  const dropX = W * 0.5; // glowing drop stays centre, travelling against the flow
  return (
    <Full>
      <defs>
        <linearGradient id="pt-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#86C6E4" /><stop offset="1" stopColor="#F7E7C6" /></linearGradient>
        <linearGradient id="pt-soil" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#9C7A52" /><stop offset="1" stopColor="#5E4630" /></linearGradient>
        <radialGradient id="pt-drop"><stop offset="0" stopColor="#FFFFFF" /><stop offset="0.4" stopColor={PIPE} /><stop offset="1" stopColor={PIPE} stopOpacity={0} /></radialGradient>
      </defs>
      <rect width={W} height={H} fill="url(#pt-sky)" />
      <g transform={`translate(${x0} 0)`}>
        {/* far hills */}
        <path d={`M0 1080 ${Array.from({length: 30}).map((_, i) => `L${i * 150} ${1040 - rnd(i, 3) * 160}`).join(' ')} L${WIDE} 1080 L${WIDE} 1200 L0 1200 Z`} fill="#A9B98A" opacity={0.7} />
        {/* city (start, left) */}
        {Array.from({length: 8}).map((_, i) => <Hut key={i} x={i * 130 - 40} y={1200} w={110} h={110 + rnd(i, 5) * 60} seed={i + 9} />)}
        <g transform="translate(560 1200) scale(0.42) translate(-540 -1560)"><OHT x={540} y={1560} name={VILLAGE} band="#3E8E41" /></g>
        {/* fields + palms */}
        <rect x={1100} y={1110} width={1300} height={90} fill="#8DBA5A" />
        {Array.from({length: 12}).map((_, i) => <rect key={i} x={1100 + i * 110} y={1120 + (i % 2) * 20} width={100} height={60} fill={i % 3 ? '#9CC865' : '#7FAE4E'} />)}
        {[1250, 1700, 2150].map((x, i) => <Palm key={x} x={x} y={1150} s={0.8} c="#2F4A2A" t={t + i} />)}
        {/* treatment plant */}
        <g transform="translate(2750 1200)">
          <rect x={-320} y={-200} width={240} height={200} fill="#D8D2C6" />
          <rect x={-300} y={-160} width={200} height={20} fill="#2E8C8A" />
          {[-20, 200].map((x) => <g key={x}><ellipse cx={x + 60} cy={-30} rx={100} ry={34} fill="#8A8A82" /><ellipse cx={x + 60} cy={-36} rx={86} ry={26} fill="#4FB3C2" /><rect x={x + 58} y={-62} width={4} height={52} fill="#555" transform={`rotate(${t * 40} ${x + 60} -36)`} /></g>)}
          <text x={-200} y={-215} fontFamily={TE} fontWeight={800} fontSize={40} fill="#3A3A3A" textAnchor="middle">శుద్ధి</text>
        </g>
        {/* reservoir + river (far right) */}
        <path d={`M3200 1200 Q3500 1150 3800 1170 L${WIDE} 1160 L${WIDE} 1260 L3200 1260 Z`} fill={RIVER} opacity={0.85} />
        {Array.from({length: 6}).map((_, i) => <path key={i} d={`M${3300 + i * 140 + ((t * 40) % 140)} ${1200 + (i % 2) * 20} l60 0`} stroke="#DFF4FF" strokeWidth={4} opacity={0.7} />)}
        <g transform="translate(3250 1200)"><rect x={-40} y={-140} width={130} height={140} fill="#6A6E72" /><path d="M-50 -140 L25 -190 L100 -140 Z" fill="#4E5256" /></g>
        {/* ground + the buried pipe */}
        <rect x={-50} y={1200} width={WIDE + 100} height={720} fill="url(#pt-soil)" />
        <rect x={-50} y={1200} width={WIDE + 100} height={20} fill="#6E8A42" />
        <path d={`M560 1200 L560 ${py} L3250 ${py} L3250 1200`} stroke="#4E5A60" strokeWidth={44} fill="none" />
        <path d={`M560 1200 L560 ${py} L3250 ${py} L3250 1200`} stroke={PIPE} strokeWidth={14} fill="none" strokeDasharray="34 22" strokeDashoffset={t * 260} opacity={0.9} />
      </g>
      {/* the drop travelling back to the source */}
      {lt > 0.2 && <g><circle cx={dropX} cy={py} r={70} fill="url(#pt-drop)" opacity={0.8} /><path d={`M${dropX} ${py - 34} C${dropX + 18} ${py - 10} ${dropX + 22} ${py + 6} ${dropX} ${py + 22} C${dropX - 22} ${py + 6} ${dropX - 18} ${py - 10} ${dropX} ${py - 34} Z`} fill="#FFFFFF" /></g>}
      {/* question mark that grows with the journey */}
      <text x={540} y={640} fontFamily={TE} fontWeight={900} fontSize={260 + 40 * Math.sin(t * 2)} fill="#FFFFFF" stroke="#1E1A14" strokeWidth={10} paintOrder="stroke" textAnchor="middle" opacity={0.9 * e01(lt / 0.6) * (1 - e01((lt - 5.2) / 0.6))}>?</text>
    </Full>
  );
};

// 7. Mission Bhagiratha: rivers → trunk pipelines → every village
const TRUNKS: [string, string[]][] = [
  ['yellampalli', ['jagtial', 'karimnagar', 'siddipet', 'gajwel', 'hyderabad']],
  ['yellampalli', ['mancherial', 'adilabad']],
  ['sriramsagar', ['nizamabad', 'kamareddy', 'medak']],
  ['kaleshwaram', ['bhupalpally', 'warangal', 'suryapet']],
  ['bhadrachalam', ['kothagudem', 'khammam']],
  ['nagarjunasagar', ['nalgonda', 'suryapet']],
  ['srisailam', ['kollapur', 'wanaparthy', 'mahbubnagar', 'vikarabad']],
  ['jurala', ['wanaparthy']],
];
const VILLAGES = Object.entries(TOWNS).filter(([n]) => !['srisailam', 'nagarjunasagar', 'yellampalli', 'kaleshwaram', 'bhadrachalam', 'jurala', 'sriramsagar'].includes(n))
  .flatMap(([, [x, y]], i) => Array.from({length: 7}).map((_, k) => {
    const a = rnd(i * 13 + k, 3) * Math.PI * 2, r = 22 + rnd(i * 13 + k, 5) * 55;
    return {x: x + Math.cos(a) * r, y: y + Math.sin(a) * r, fx: x, fy: y, d: rnd(i * 13 + k, 7)};
  }));
const poly = (names: string[]) => names.map((n) => TOWNS[n]).map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' ');
const SOURCES = ['srisailam', 'nagarjunasagar', 'yellampalli', 'kaleshwaram', 'sriramsagar', 'bhadrachalam', 'jurala'];
type Seg = {d: string; t0: number; len: number};
// the network: intake → treatment plant → trunk main → branch to each mandal → spokes to village tanks
const NET = (() => {
  const trunks: Seg[] = [], wtps: {x: number; y: number; t0: number}[] = [], branches: Seg[] = [], spokes: Seg[] = [], tanks: {x: number; y: number; t0: number}[] = [];
  const seen = new Set<string>();
  TRUNKS.forEach(([src, path], ti) => {
    const pts = [src, ...path].map((n) => TOWNS[n]);
    const [sx, sy] = pts[0], [nx, ny] = pts[1];
    wtps.push({x: sx + (nx - sx) * 0.3, y: sy + (ny - sy) * 0.3, t0: 0.05 + ti * 0.02});
    pts.slice(1).forEach(([x, y], k) => {
      const [px, py] = pts[k];
      const t0 = 0.1 * ti / TRUNKS.length + k * 0.12;
      trunks.push({d: `M${px} ${py} L${x} ${y}`, t0, len: Math.hypot(x - px, y - py)});
      const name = path[k];
      if (seen.has(name)) return; seen.add(name);
      for (let b = 0; b < 3; b++) {
        const seed = ti * 31 + k * 7 + b, a = rnd(seed, 3) * Math.PI * 2, r = 42 + rnd(seed, 5) * 30;
        const bx = x + Math.cos(a) * r, by = y + Math.sin(a) * r, bt = t0 + 0.12 + 0.05 * b;
        branches.push({d: `M${x} ${y} L${bx} ${by}`, t0: bt, len: r});
        for (let v = 0; v < 3; v++) {
          const sv = seed * 5 + v, av = a + (rnd(sv, 7) - 0.5) * 2.4, rv = 16 + rnd(sv, 9) * 18;
          const vx = bx + Math.cos(av) * rv, vy = by + Math.sin(av) * rv;
          spokes.push({d: `M${bx} ${by} L${vx} ${vy}`, t0: bt + 0.08 + 0.03 * v, len: rv});
          tanks.push({x: vx, y: vy, t0: bt + 0.14 + 0.03 * v});
        }
      }
    });
  });
  return {trunks, wtps, branches, spokes, tanks};
})();
const Legend: React.FC<{o: number}> = ({o}) => {
  const items: [string, React.ReactNode][] = [
    ['నది', <circle r={22} fill={RIVER} stroke="#fff" strokeWidth={4} />],
    ['శుద్ధి కేంద్రం', <rect x={-22} y={-22} width={44} height={44} rx={6} fill="#2E8C8A" stroke="#fff" strokeWidth={4} />],
    ['గ్రామ ట్యాంక్', <g><rect x={-4} y={0} width={8} height={24} fill="#5E6A70" /><rect x={-20} y={-24} width={40} height={26} rx={5} fill="#FFF3B0" stroke="#1E1A14" strokeWidth={3} /></g>],
    ['ఇంటికి నల్లా', <g><path d="M-22 -2 L0 -22 L22 -2 Z" fill="#B0563A" /><rect x={-17} y={-2} width={34} height={24} fill="#F2EEE4" /><circle cx={24} cy={16} r={6} fill={PIPE} /></g>],
  ];
  return (
    <g opacity={o} transform="translate(540 170)">
      <rect x={-500} y={-80} width={1000} height={170} rx={28} fill="#1E1A14" opacity={0.82} />
      {items.map(([label, icon], i) => (
        <g key={i} transform={`translate(${-375 + i * 250} -20)`}>
          {icon}
          <text y={70} fontFamily={TE} fontWeight={800} fontSize={30} fill="#FFFFFF" textAnchor="middle">{label}</text>
          {i < 3 && <path d="M80 0 l40 0 m-12 -10 l12 10 l-12 10" stroke="#FFD54A" strokeWidth={5} fill="none" />}
        </g>
      ))}
    </g>
  );
};
export const MissionMap: React.FC<SP> = ({t, lt}) => {
  const z = e01((lt - 0.5) / 6);
  const v = {fx: TG_CENTER[0] + 20, fy: TG_CENTER[1] + 40, s: 1.22 + 0.12 * z};
  const rivers = e01(lt / 1.2), intake = e01((lt - 0.9) / 0.4);
  const net = (lt - 1.3) / 3.0; // 0..1 network build
  const prog = (t0: number, dur = 0.12) => e01((net - t0) / dur);
  const title = e01((lt - 5.0) / 0.6), legend = e01((lt - 1.0) / 0.5);
  const flow = (w: number, dash: number, sp: number, c = PIPE) => ({stroke: c, strokeWidth: w / v.s, strokeDasharray: `${dash / v.s} ${dash * 0.7 / v.s}`, strokeDashoffset: -t * sp / v.s, fill: 'none', strokeLinecap: 'round' as const});
  return (
    <Full>
      <Ground u="mm-g" />
      <MapG v={v}>
        <Base s={v.s} />
        <Rivers s={v.s} p={rivers} glow={rivers} />
        {/* village spokes */}
        {NET.spokes.map((g, i) => { const p = prog(g.t0); return p > 0 ? <g key={i}><path d={g.d} stroke="#2A4A5A" strokeWidth={3.5 / v.s} fill="none" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} opacity={0.6} />{p >= 1 && <path d={g.d} {...flow(2.2, 6, 40)} />}</g> : null; })}
        {/* branch lines to mandals */}
        {NET.branches.map((g, i) => { const p = prog(g.t0); return p > 0 ? <g key={i}><path d={g.d} stroke="#1E3A4A" strokeWidth={6 / v.s} fill="none" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} />{p >= 1 && <path d={g.d} {...flow(3.5, 10, 60)} />}</g> : null; })}
        {/* trunk mains */}
        {NET.trunks.map((g, i) => { const p = prog(g.t0, 0.14); return p > 0 ? <g key={i}><path d={g.d} stroke="#14232C" strokeWidth={13 / v.s} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} /><path d={g.d} stroke="#3A6A7A" strokeWidth={8 / v.s} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} />{p >= 1 && <path d={g.d} {...flow(5, 18, 90)} />}</g> : null; })}
        {/* village tanks */}
        {NET.tanks.map((k, i) => { const p = prog(k.t0, 0.06); return p > 0 ? <g key={i} transform={`translate(${k.x} ${k.y}) scale(${(0.6 + 0.4 * p) / v.s})`} opacity={p}><rect x={-2} y={0} width={4} height={12} fill="#5E6A70" /><rect x={-10} y={-11} width={20} height={13} rx={3} fill="#FFF3B0" stroke="#1E1A14" strokeWidth={2} />{p >= 1 && <circle r={14 + 4 * Math.sin(t * 4 + i)} fill="#FFF3B0" opacity={0.18} />}</g> : null; })}
        {/* treatment plants */}
        {NET.wtps.map((w, i) => { const p = prog(w.t0, 0.08); return p > 0 ? <g key={i} transform={`translate(${w.x} ${w.y}) scale(${p / v.s})`}><rect x={-13} y={-13} width={26} height={26} rx={4} fill="#2E8C8A" stroke="#fff" strokeWidth={3} /><circle r={6} fill="#BFF3F0" /></g> : null; })}
        {/* river intakes */}
        {SOURCES.map((n) => <g key={n} transform={`translate(${TOWNS[n][0]} ${TOWNS[n][1]}) scale(${intake / v.s})`}><circle r={14} fill={RIVER} stroke="#fff" strokeWidth={4} /><circle r={22 + 6 * Math.sin(t * 3)} fill="none" stroke={RIVER} strokeWidth={3} opacity={0.6} /></g>)}
        <Label x={1010} y={640} s={v.s} text="గోదావరి" size={38} o={rivers} c="#1B5FA8" />
        <Label x={760} y={1215} s={v.s} text="కృష్ణా" size={38} o={rivers} c="#1B5FA8" />
      </MapG>
      <Legend o={legend} />
      {/* title */}
      <g opacity={title} transform={`translate(540 ${1600 - 20 * title})`}>
        <path d="M0 -150 C40 -90 60 -60 60 -30 A60 60 0 1 1 -60 -30 C-60 -60 -40 -90 0 -150 Z" fill={RIVER} stroke="#fff" strokeWidth={8} transform="translate(0 -40) scale(0.8)" />
        <text y={110} fontFamily={TE} fontWeight={900} fontSize={118} fill="#FFD54A" stroke="#1E1A14" strokeWidth={14} paintOrder="stroke" textAnchor="middle">మిషన్ భగీరథ</text>
      </g>
    </Full>
  );
};

// 8. "after Telangana was formed" — the outline draws itself, 2014
export const Formation: React.FC<SP> = ({t, lt}) => {
  const v = {fx: TG_CENTER[0], fy: TG_CENTER[1] - 20, s: 1.42};
  const draw = e01(lt / 1.6), fill = e01((lt - 1.4) / 0.8), year = e01((lt - 1.0) / 0.5);
  return (
    <Full>
      <Ground u="fm-g" />
      <MapG v={v}>
        <path d={TG_NEIGHBOURS} fill="#D9C8A4" stroke="#9C845C" strokeWidth={1.6 / v.s} />
        <path d={AP_OUTLINE} fill="#E3CFA2" stroke="#9C845C" strokeWidth={1.6 / v.s} />
        <path d={TG_OUTLINE} fill="#F6D68A" opacity={fill} />
        <path d={TG_OUTLINE} fill="none" stroke="#1E1A14" strokeWidth={6 / v.s} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - draw} />
        <Rivers s={v.s} p={fill} />
        <Label x={TG_CENTER[0] + 30} y={TG_CENTER[1]} s={v.s} text="తెలంగాణ" size={80} o={fill} c="#7A4A10" />
      </MapG>
      {/* fireworks of celebration */}
      {fill > 0 && Array.from({length: 3}).map((_, k) => {
        const p = ((lt - 1.6 - k * 0.4) % 1.6) / 1.6, cx = 220 + k * 320, cy = 360 + (k % 2) * 120;
        return p > 0 ? <g key={k} opacity={1 - p}>{Array.from({length: 14}).map((__, i) => { const a = (i / 14) * Math.PI * 2; return <circle key={i} cx={cx + Math.cos(a) * 120 * p} cy={cy + Math.sin(a) * 120 * p + 40 * p * p} r={7} fill={['#FFD54A', '#FF7A3D', '#FFFFFF'][i % 3]} />; })}</g> : null;
      })}
      <text x={540} y={1640} fontFamily="Inter Display, sans-serif" fontWeight={900} fontSize={170} fill="#FFD54A" stroke="#1E1A14" strokeWidth={14} paintOrder="stroke" textAnchor="middle" opacity={year}>2014</text>
    </Full>
  );
};

// 9. the plan: a pipeline map being drawn on the CM's desk, every house lights up
export const Blueprint: React.FC<SP> = ({t, lt}) => {
  const draw = e01((lt - 0.3) / 3.2), homes = e01((lt - 3.4) / 2.4), card = e01((lt - 0.8) / 0.5);
  const v = {fx: TG_CENTER[0], fy: TG_CENTER[1], s: 0.95};
  const pen = (() => { const n = TRUNKS[0][1], i = Math.min(n.length - 1, Math.floor(draw * n.length)); const [x, y] = TOWNS[n[i]]; return [540 + (x - v.fx) * v.s, 720 + (y - v.fy) * v.s]; })();
  return (
    <Full>
      <rect width={W} height={H} fill="#5A3A22" />
      {Array.from({length: 14}).map((_, i) => <rect key={i} x={0} y={i * 140} width={W} height={4} fill="#4A2E1A" opacity={0.6} />)}
      {/* the plan on paper */}
      <g transform="rotate(-3 540 720)">
        <rect x={70} y={180} width={940} height={1080} fill="#F3E7CC" />
        <rect x={70} y={180} width={940} height={1080} fill="none" stroke="#C9B48A" strokeWidth={6} />
        {Array.from({length: 12}).map((_, i) => <line key={i} x1={70} y1={180 + i * 90} x2={1010} y2={180 + i * 90} stroke="#D9C9A6" strokeWidth={2} />)}
        <g transform={`translate(540 720) scale(${v.s}) translate(${-v.fx} ${-v.fy})`}>
          <path d={TG_OUTLINE} fill="#F6D68A" stroke="#3A2A1A" strokeWidth={3} opacity={0.9} />
          <path d={GODAVARI} fill="none" stroke={RIVER} strokeWidth={5} /><path d={KRISHNA} fill="none" stroke={RIVER} strokeWidth={5} />
          {TRUNKS.map(([src, path], i) => <path key={i} d={poly([src, ...path])} fill="none" stroke="#2B4A7A" strokeWidth={4} strokeDasharray="12 6" opacity={e01((draw - i * 0.08) / 0.3)} />)}
          {VILLAGES.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={5} fill="#2B4A7A" opacity={e01((draw - 0.5 - p.d * 0.4) / 0.2)} />)}
        </g>
      </g>
      {/* pen in hand */}
      <g transform={`translate(${pen[0]} ${pen[1]})`} opacity={draw < 1 ? 1 : 1 - e01((lt - 3.6) / 0.3)}>
        <rect x={-8} y={-210} width={16} height={200} rx={6} fill="#1E1E1E" transform="rotate(30)" />
        <ellipse cx={70} cy={-150} rx={70} ry={50} fill={SKIN} transform="rotate(30 70 -150)" />
        <rect x={60} y={-200} width={200} height={110} rx={40} fill="#F4F1EA" transform="rotate(30 60 -150)" />
      </g>
      {/* name card */}
      <g opacity={card} transform={`translate(540 ${1370 + 20 * (1 - card)})`}>
        <rect x={-430} y={-70} width={860} height={150} rx={22} fill="#1E1A14" opacity={0.85} />
        <text y={-2} fontFamily={TE} fontWeight={900} fontSize={56} fill="#FFD54A" textAnchor="middle">కె. చంద్రశేఖర్ రావు</text>
        <text y={56} fontFamily={TE} fontWeight={700} fontSize={36} fill="#FFFFFF" textAnchor="middle">అప్పటి ముఖ్యమంత్రి</text>
      </g>
      {/* a row of homes whose taps come alive */}
      <g transform="translate(0 1640)">
        {Array.from({length: 7}).map((_, i) => {
          const on = e01((homes - i / 9) / 0.15), x = 40 + i * 150;
          return (
            <g key={i}>
              <path d={`M${x} 0 L${x + 60} -60 L${x + 120} 0 Z`} fill="#B0563A" />
              <rect x={x + 10} y={0} width={100} height={110} fill={COLONY[i % COLONY.length]} />
              <rect x={x + 44} y={50} width={32} height={60} fill="#5A3E2B" />
              <rect x={x + 18} y={20} width={22} height={22} fill={on > 0.5 ? '#FFE08A' : '#3A2A22'} />
              <path d={`M${x + 100} 60 l14 0 l0 10`} stroke="#9AA1A8" strokeWidth={6} fill="none" />
              {on > 0 && <path d={`M${x + 114} 72 l0 36`} stroke={PIPE} strokeWidth={6} strokeDasharray="8 5" strokeDashoffset={-t * 80} opacity={on} />}
            </g>
          );
        })}
        <rect x={0} y={110} width={W} height={200} fill="#3A2A1A" />
        <path d={`M0 140 L${W * homes} 140`} stroke={PIPE} strokeWidth={10} />
      </g>
    </Full>
  );
};

// 10. village: 100 litres of clean water, per person, every day
export const Village100: React.FC<SP> = ({t, lt}) => {
  const fillK = e01((lt - 1.0) / 4.4), litres = Math.round(100 * fillK);
  const bk = 5, per = 1 / bk;
  return (
    <Full>
      <defs>
        <linearGradient id="v-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#F6B66A" /><stop offset="0.6" stopColor="#FBE0B0" /><stop offset="1" stopColor="#F6EBD0" /></linearGradient>
        <radialGradient id="v-spark"><stop offset="0" stopColor="#FFFFFF" /><stop offset="1" stopColor="#FFFFFF" stopOpacity={0} /></radialGradient>
      </defs>
      <rect width={W} height={H} fill="url(#v-sky)" />
      <circle cx={820} cy={330} r={100} fill="#FFF1C8" />
      <path d="M0 980 Q300 900 600 960 T1080 940 L1080 1200 L0 1200 Z" fill="#8DBA5A" />
      {[120, 960].map((x, i) => <RoundTree key={x} x={x} y={1050} s={1.1} t={t + i} />)}
      {/* village house: tiled roof, whitewashed walls */}
      <g transform="translate(540 1180)">
        <path d="M-360 -360 L0 -560 L360 -360 Z" fill="#B0563A" />
        {Array.from({length: 7}).map((_, i) => <path key={i} d={`M${-330 + i * 100} -365 L${-10 + i * 18} ${-545 + i * 4}`} stroke="#8E3F28" strokeWidth={6} />)}
        <rect x={-320} y={-360} width={640} height={360} fill="#F2EEE4" />
        <rect x={-320} y={-80} width={640} height={80} fill="#C9744A" />
        <rect x={-60} y={-260} width={120} height={260} fill="#6A3E22" />
        {[-220, 160].map((x) => <rect key={x} x={x} y={-260} width={70} height={90} fill="#3E6E8E" />)}
        <path d="M-80 -300 L80 -300" stroke="#E0A526" strokeWidth={14} />
      </g>
      <rect x={0} y={1180} width={W} height={740} fill="#B99A6A" />
      {/* tap (Mission Bhagiratha connection) */}
      <path d="M200 1180 L200 1260" stroke="#5E6A70" strokeWidth={20} />
      <Tap x={230} y={1280} t={t} len={130} flow={fillK < 1 ? 1 : 0.3} />
      {/* five 20-litre pots fill one after the other */}
      {Array.from({length: bk}).map((_, i) => {
        const f = e01((fillK - i * per) / per), x = 210 + i * 165, y = 1720;
        return (
          <g key={i} transform={`translate(${x} ${y})`}>
            <path d="M-62 0 Q-86 -70 -46 -118 L-30 -134 L30 -134 L46 -118 Q86 -70 62 0 Z" fill="#C9CED3" />
            <clipPath id={`vp${i}`}><path d="M-62 0 Q-86 -70 -46 -118 L-30 -134 L30 -134 L46 -118 Q86 -70 62 0 Z" /></clipPath>
            <rect clipPath={`url(#vp${i})`} x={-90} y={-134 * f} width={180} height={134 * f} fill={PIPE} opacity={0.85} />
            {f >= 1 && <circle cx={30} cy={-110} r={22 + 6 * Math.sin(t * 6 + i)} fill="url(#v-spark)" />}
            <text y={50} fontFamily="Inter Display, sans-serif" fontWeight={800} fontSize={32} fill="#3A2A1A" textAnchor="middle">20L</text>
          </g>
        );
      })}
      {/* person + counter */}
      <Person x={880} y={1560} s={2.2} body={SKIN} shirt="#2E8B57" pose={{armL: -20, armR: 20, head: 0}} />
      <g transform="translate(540 330)">
        <rect x={-300} y={-120} width={600} height={240} rx={30} fill="#1E1A14" opacity={0.85} />
        <text y={40} fontFamily="Inter Display, sans-serif" fontWeight={900} fontSize={150} fill="#FFD54A" textAnchor="middle">{litres} L</text>
        <text y={100} fontFamily={TE} fontWeight={700} fontSize={38} fill="#FFFFFF" textAnchor="middle" opacity={e01((lt - 4.8) / 0.5)}>ఒక్కొక్కరికి · రోజుకు</text>
      </g>
    </Full>
  );
};

// 11. myth: Bhagiratha's penance brings Ganga down to the earth
export const Myth: React.FC<SP> = ({t, lt}) => {
  const descend = e01((lt - 2.2) / 2.6), plains = e01((lt - 4.6) / 2.2);
  const glow = 0.5 + 0.5 * Math.sin(t * 2);
  const gx = 600;
  return (
    <Full>
      <defs>
        <linearGradient id="my-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3A2A4A" /><stop offset="0.35" stopColor="#C8604A" /><stop offset="0.7" stopColor="#F6B66A" /><stop offset="1" stopColor="#F8DDA8" /></linearGradient>
        <linearGradient id="my-ganga" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFFFFF" /><stop offset="0.5" stopColor="#BFEFFF" /><stop offset="1" stopColor={RIVER} /></linearGradient>
        <radialGradient id="my-aura"><stop offset="0" stopColor="#FFE9A8" stopOpacity={0.9} /><stop offset="1" stopColor="#FFE9A8" stopOpacity={0} /></radialGradient>
      </defs>
      <rect width={W} height={H} fill="url(#my-sky)" />
      {Array.from({length: 40}).map((_, i) => <circle key={i} cx={rnd(i, 3) * W} cy={rnd(i, 5) * 400} r={1.5 + rnd(i, 7) * 1.5} fill="#fff" opacity={0.6 * (1 - descend)} />)}
      {/* heavenly clouds that part */}
      {Array.from({length: 6}).map((_, i) => <Cloud key={i} x={gx + (i % 2 ? 1 : -1) * (120 + i * 50 + 180 * descend)} y={200 + i * 30} s={0.9} o={0.95} light="#FFF3DA" shade="#F2B08A" />)}
      {/* Himalayan peaks */}
      <path d="M-50 1100 L180 620 L300 820 L480 520 L640 760 L800 560 L1130 1100 Z" fill="#6E6A8A" />
      <path d="M180 620 L230 720 L200 700 L160 740 Z M480 520 L540 640 L500 620 L450 660 Z M800 560 L860 680 L820 660 L770 700 Z" fill="#FFFFFF" />
      <path d="M-50 1100 L260 840 L420 960 L700 780 L900 920 L1130 860 L1130 1250 L-50 1250 Z" fill="#4E5A6E" />
      {/* Ganga descending */}
      {descend > 0 && (
        <g>
          <path d={`M${gx - 40} 120 C${gx - 80} 400 ${gx + 60} 600 ${gx} ${lerp(120, 900, descend)} L${gx + 60} ${lerp(120, 900, descend)} C${gx + 120} 600 ${gx - 10} 400 ${gx + 40} 120 Z`} fill="url(#my-ganga)" opacity={0.92} />
          {Array.from({length: 16}).map((_, i) => { const p = (t * 0.7 + i / 16) % 1; return p < descend ? <circle key={i} cx={gx + 20 + 30 * Math.sin(p * 9 + i)} cy={120 + 780 * p} r={6 + rnd(i, 3) * 6} fill="#FFFFFF" opacity={0.8} /> : null; })}
          <circle cx={gx + 10} cy={lerp(120, 900, descend)} r={120 * descend} fill="url(#my-aura)" opacity={0.6 * glow} />
        </g>
      )}
      {/* river flows down to the plains */}
      <path d="M-50 1250 L1130 1250 L1130 1920 L-50 1920 Z" fill="#7FA34E" />
      {plains > 0 && <path d={`M${gx + 30} 900 C700 1100 380 1250 520 1420 S 820 1700 ${lerp(700, 600, plains)} ${lerp(1250, 1980, plains)}`} fill="none" stroke={RIVER} strokeWidth={70} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - plains} />}
      {plains > 0 && <path d={`M${gx + 30} 900 C700 1100 380 1250 520 1420 S 820 1700 ${lerp(700, 600, plains)} ${lerp(1250, 1980, plains)}`} fill="none" stroke="#DFF4FF" strokeWidth={10} strokeDasharray="30 50" strokeDashoffset={-t * 200} opacity={0.6 * plains} />}
      {/* Bhagiratha in penance on a rock: arms joined above his head, standing on one leg */}
      <g transform="translate(250 1180)">
        <circle cx={0} cy={-330} r={220} fill="url(#my-aura)" opacity={0.5 + 0.3 * glow} />
        <path d="M-120 60 L-90 -20 L80 -30 L130 60 Z" fill="#3E3A4A" />
        <g fill="#2A1A14">
          <path d="M-10 -30 L-4 -170 L10 -170 L14 -30 Z" />
          <path d="M8 -120 L70 -150 L60 -165 L4 -140 Z" />
          <path d="M-30 -330 L30 -330 L26 -170 L-26 -170 Z" />
          <path d="M-26 -320 L-8 -470 L4 -470 L-10 -320 Z" /><path d="M26 -320 L10 -470 L-2 -470 L12 -320 Z" />
          <circle cx={0} cy={-370} r={34} />
          <path d="M-22 -395 Q0 -460 22 -395 Q10 -420 0 -430 Q-10 -420 -22 -395 Z" />
        </g>
        <path d="M-30 -300 L30 -300 L26 -230 L-26 -230 Z" fill="#E7A33A" opacity={0.9} />
      </g>
    </Full>
  );
};

// 12. the same spirit: the river becomes a pipeline that reaches every home
export const GangaToHomes: React.FC<SP> = ({t, lt}) => {
  const k = e01((lt - 0.2) / 3.4), taps = e01((lt - 2.6) / 3.2);
  const rows = [[1150, 0.9], [1480, 1.0], [1810, 1.1]] as const;
  return (
    <Full>
      <defs><linearGradient id="gh-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#F2A97A" /><stop offset="1" stopColor="#FFE8C4" /></linearGradient></defs>
      <rect width={W} height={H} fill="url(#gh-sky)" />
      <circle cx={540} cy={420} r={150} fill="#FFF0C8" opacity={0.9} />
      {/* river in the distance turning into a pipe */}
      <path d="M-40 760 C200 700 380 820 540 790" stroke={RIVER} strokeWidth={60} fill="none" strokeLinecap="round" />
      <path d="M-40 760 C200 700 380 820 540 790" stroke="#DFF4FF" strokeWidth={8} fill="none" strokeDasharray="26 40" strokeDashoffset={-t * 160} />
      <rect x={500} y={760} width={90} height={60} rx={10} fill="#5E6A70" />
      <path d={`M590 790 L960 790 L960 ${lerp(790, 1960, k)}`} stroke="#5E6A70" strokeWidth={36} fill="none" />
      <path d={`M590 790 L960 790 L960 ${lerp(790, 1960, k)}`} stroke={PIPE} strokeWidth={12} fill="none" strokeDasharray="28 18" strokeDashoffset={-t * 240} />
      {rows.map(([y, s], r) => (
        <g key={r}>
          <path d={`M960 ${y + 20} L0 ${y + 20}`} stroke="#5E6A70" strokeWidth={20 * s} opacity={k > (y - 790) / 1170 ? 1 : 0} />
          <path d={`M960 ${y + 20} L${960 - 1000 * e01((taps - r * 0.18) / 0.4)} ${y + 20}`} stroke={PIPE} strokeWidth={7 * s} strokeDasharray="20 14" strokeDashoffset={-t * 200} />
          {Array.from({length: 5}).map((_, i) => {
            const x = 70 + i * 180, on = e01((taps - r * 0.18 - (4 - i) * 0.06) / 0.12);
            return (
              <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
                <path d="M-70 -150 L0 -210 L70 -150 Z" fill="#B0563A" />
                <rect x={-62} y={-150} width={124} height={150} fill={COLONY[(i + r * 2) % COLONY.length]} />
                <rect x={-14} y={-70} width={28} height={70} fill="#5A3E2B" />
                <rect x={-50} y={-130} width={26} height={26} fill={on > 0.5 ? '#FFE08A' : '#5A4A3A'} />
                <path d="M40 -60 l18 0 l0 12" stroke="#9AA1A8" strokeWidth={6} fill="none" />
                {on > 0 && <path d="M58 -46 l0 40" stroke={PIPE} strokeWidth={6} strokeDasharray="8 5" strokeDashoffset={-t * 80} />}
                {on > 0.9 && <circle cx={58} cy={-4} r={14} fill="#FFFFFF" opacity={0.5} />}
              </g>
            );
          })}
        </g>
      ))}
      <Birds t={t} y={520} n={5} c="#5A2A1A" speed={50} />
    </Full>
  );
};

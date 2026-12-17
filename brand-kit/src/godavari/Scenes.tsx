import React from 'react';
import {interpolate} from 'remotion';
import {Farmer} from './Farmer';
import {Full, W, H, e01, rnd, ridge, ribbon, smooth, Water, Cloud, Pine, RoundTree, Palm, Birds, Mist, Temple, TE} from './paint';
import {INDIA, STATES, GODAVARI, GODAVARI_PTS, PRANAHITA, MANJIRA, MANERU, INDRAVATI, PLACES} from './geo';
import {Person} from '../nasha/People';

export type SP = {t: number; lt: number};
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ACCENT = '#FFD23F', INK = '#1A1410';

// ---------- 1. sunrise over the Brahmagiri hills: zoom into the spring, then swing down to follow the flow ----------
const STREAM = smooth([[540, 1060, 8], [500, 1160, 18], [580, 1280, 34], [480, 1420, 60], [600, 1600, 110], [470, 1800, 180], [560, 2000, 260]], 10);
const SRC: [number, number] = [540, 1052];
const Spring: React.FC<{t: number}> = ({t}) => (
  <g>
    {/* mossy rocks around the spring */}
    <path d="M478 1066 Q482 1030 510 1024 Q530 1012 548 1022 Q574 1016 592 1036 Q606 1050 600 1068 Z" fill="#6F6A5E" />
    <path d="M486 1062 Q492 1036 514 1032 Q530 1024 546 1030 L540 1062 Z" fill="#8A8476" />
    <path d="M500 1030 Q520 1018 546 1024 Q560 1018 584 1032 Q560 1028 546 1034 Q522 1026 500 1034 Z" fill="#6E9E5E" />
    {/* the pool */}
    <ellipse cx={540} cy={1056} rx={30} ry={9} fill="#3C9A96" />
    <ellipse cx={540} cy={1054} rx={24} ry={6} fill="#9AE3DA" />
    {[0, 1, 2].map((k) => {
      const p = ((t * 0.7 + k / 3) % 1);
      return <ellipse key={k} cx={540} cy={1055} rx={4 + 22 * p} ry={1.5 + 6 * p} fill="none" stroke="#FFFFFF" strokeWidth={1.4} opacity={0.8 * (1 - p)} />;
    })}
    {/* trickle out of the rock */}
    <path d="M536 1036 Q538 1044 540 1050" stroke="#CFF6F0" strokeWidth={3} strokeLinecap="round" fill="none" strokeDasharray="4 4" strokeDashoffset={-t * 30} />
    {[0, 1, 2, 3, 4].map((k) => <circle key={k} cx={530 + k * 5} cy={1050 - ((t * 9 + k * 3) % 8)} r={0.9} fill="#FFFFFF" opacity={0.8} />)}
    <circle cx={540} cy={1054} r={40} fill="#FFF6C8" opacity={0.18 + 0.08 * Math.sin(t * 3)} />
  </g>
);

const Front: React.FC<SP> = ({t, lt}) => {
  const zs = e01((lt - 0.5) / 3.1);
  const z = 1 + 2.6 * zs;
  const [fx, fy] = SRC;
  const cy = interpolate(zs, [0, 1], [fy, 960]);
  return (
    <Full>
      <defs>
        <linearGradient id="o-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#F4A876" /><stop offset="0.5" stopColor="#FFD7A0" /><stop offset="1" stopColor="#FFF1D2" /></linearGradient>
        <radialGradient id="o-sun" cx="50%" cy="50%" r="50%"><stop offset="0" stopColor="#FFFBEA" /><stop offset="0.35" stopColor="#FFF0B8" stopOpacity={0.9} /><stop offset="1" stopColor="#FFD58A" stopOpacity={0} /></radialGradient>
      </defs>
      <g transform={`translate(${fx} ${cy}) scale(${z}) translate(${-fx} ${-fy})`}>
        <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="url(#o-sky)" />
        <circle cx={700} cy={interpolate(lt, [0, 7], [820, 740])} r={330} fill="url(#o-sun)" />
        <circle cx={700} cy={interpolate(lt, [0, 7], [820, 740])} r={90} fill="#FFFBEA" />
        {[-30, -10, 10, 30].map((a, i) => <path key={a} d="M700 780 L640 2000 L760 2000 Z" fill="#FFF6D8" opacity={0.12 + 0.05 * Math.sin(t * 1.5 + i)} transform={`rotate(${a + 2 * Math.sin(t * 0.4)} 700 780)`} />)}
        <Cloud x={220} y={420} s={0.9} o={0.9} /><Cloud x={900} y={330} s={0.7} o={0.85} />
        <path d={ridge(900, 260, 3)} fill="#E8B79A" />
        <Mist t={t} y={940} u="o1" o={0.6} />
        <path d={ridge(1000, 220, 5)} fill="#B88D7C" />
        <path d={ridge(1080, 200, 7)} fill="#5E8A55" />
        {Array.from({length: 16}).map((_, i) => {
          const x = i * 72 + 10;
          if (Math.abs(x - 540) < 70) return null; // keep the spring clear
          return <Pine key={i} x={x} y={1080 - 60 * rnd(i, 4) + 20} s={0.55 + 0.2 * rnd(i, 6)} c="#4B7A47" hl="#6E9E5E" />;
        })}
        <Mist t={t * 1.2} y={1090} u="o2" o={0.5} speed={26} />
        <path d={ridge(1200, 120, 9)} fill="#3D6B3A" />
        <Water pts={STREAM} t={t} u="o" deep="#3C9A96" light="#9AE3DA" />
        <Spring t={t} />
        {Array.from({length: 14}).map((_, i) => {
          const left = i < 7, x = left ? 30 + i * 55 : 690 + (i - 7) * 60;
          return <Pine key={i} x={x} y={1260 + (i % 3) * 120 + (left ? 0 : 40)} s={1.2 + 0.3 * rnd(i, 2)} c="#22472A" hl="#3A6B3E" />;
        })}
        {Array.from({length: 10}).map((_, i) => <RoundTree key={i} x={i < 5 ? 60 + i * 80 : 760 + (i - 5) * 70} y={1700 + (i % 2) * 90} s={1.6} c="#1F4526" hl="#3B6E3A" t={t} />)}
        <Birds t={t} y={560} n={6} c="#6A4A3A" />
      </g>
    </Full>
  );
};

// looking down the young river from just above the water, gliding with the flow
const HZ = 740;
const rx = (Z: number) => 1.8 * Math.sin(Z * 0.13) + 0.9 * Math.sin(Z * 0.31 + 1);
const hwAt = (Z: number) => 0.75 + 0.012 * Z;
const Flow: React.FC<SP> = ({t, lt}) => {
  const camZ = 1 + Math.max(0, lt - 3.0) * 3.4;
  const camX = rx(camZ + 2.2);
  const P = (X: number, Z: number): [number, number] => { const z = Z - camZ; return [540 + ((X - camX) * 620) / z, HZ + 1150 / z]; };
  const zs: number[] = []; for (let j = 0; j < 64; j++) zs.push(0.55 * Math.pow(1.08, j));
  const band = (extra: number) => {
    const L = zs.map((z) => P(rx(camZ + z) - hwAt(camZ + z) - extra, camZ + z));
    const R = zs.map((z) => P(rx(camZ + z) + hwAt(camZ + z) + extra, camZ + z));
    return 'M' + L.map((p) => p.join(' ')).join(' L') + ' L' + R.reverse().map((p) => p.join(' ')).join(' L') + ' Z';
  };
  type Item = {z: number; el: React.ReactNode};
  const items: Item[] = [];
  for (let i = 0; i < 220; i++) {
    const side = i % 2 ? 1 : -1, Z = Math.floor(i / 2) * 0.85 + rnd(i, 5) * 0.6;
    const z = Z - camZ; if (z < 0.35 || z > 62) continue;
    const X = rx(Z) + side * (hwAt(Z) + 0.45 + rnd(i, 7) * 3.2);
    const [x, y] = P(X, Z), s = 2.3 / z;
    const far = z > 16, mid = z > 6;
    const c = far ? '#7FA882' : mid ? '#3F7445' : '#1F4526', hl = far ? '#A6C79A' : mid ? '#5E9E5E' : '#3B6E3A';
    items.push({z, el: rnd(i, 9) < 0.7 ? <Pine key={`p${i}`} x={x} y={y} s={s * 1.3} c={c} hl={hl} /> : <RoundTree key={`r${i}`} x={x} y={y} s={s * 0.9} c={c} hl={hl} t={t} />});
  }
  for (let k = 0; k < 30; k++) {
    const Z = k * 3.1 + 1.5, z = Z - camZ; if (z < 0.4 || z > 50) continue;
    const X = rx(Z) + (k % 2 ? 1 : -1) * hwAt(Z) * (0.75 + 0.2 * rnd(k, 2));
    const [x, y] = P(X, Z), r = (0.16 * 620) / z;
    items.push({z, el: <g key={`k${k}`}><ellipse cx={x} cy={y} rx={r * 1.3} ry={r * 0.7} fill="#FFFFFF" opacity={0.5} /><ellipse cx={x} cy={y - r * 0.2} rx={r} ry={r * 0.6} fill="#6F6A5E" /><ellipse cx={x - r * 0.2} cy={y - r * 0.35} rx={r * 0.6} ry={r * 0.3} fill="#8A8476" /></g>});
  }
  items.sort((a, b) => b.z - a.z);
  return (
    <Full>
      <defs>
        <linearGradient id="f-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#F4A876" /><stop offset="0.7" stopColor="#FFD7A0" /><stop offset="1" stopColor="#FFF1D2" /></linearGradient>
        <linearGradient id="f-gr" gradientUnits="userSpaceOnUse" x1="0" y1={HZ} x2="0" y2={H}><stop offset="0" stopColor="#9DBB7E" /><stop offset="0.3" stopColor="#5E8A55" /><stop offset="1" stopColor="#2C5530" /></linearGradient>
        <linearGradient id="f-wa" gradientUnits="userSpaceOnUse" x1="0" y1={HZ} x2="0" y2={H}><stop offset="0" stopColor="#FFF1D2" /><stop offset="0.25" stopColor="#9AE3DA" /><stop offset="1" stopColor="#2F8F8C" /></linearGradient>
        <radialGradient id="f-sun" cx="50%" cy="50%" r="50%"><stop offset="0" stopColor="#FFFBEA" /><stop offset="0.35" stopColor="#FFF0B8" stopOpacity={0.9} /><stop offset="1" stopColor="#FFD58A" stopOpacity={0} /></radialGradient>
      </defs>
      <rect width={W} height={H} fill="url(#f-sky)" />
      <circle cx={600} cy={HZ - 120} r={300} fill="url(#f-sun)" />
      <circle cx={600} cy={HZ - 120} r={80} fill="#FFFBEA" />
      <Cloud x={200} y={380} s={0.8} o={0.85} /><Cloud x={880} y={300} s={0.6} o={0.8} />
      <path d={ridge(HZ - 40, 200, 13, 9, HZ + 20)} fill="#E8B79A" />
      <path d={ridge(HZ - 5, 120, 15, 11, HZ + 20)} fill="#B88D7C" />
      <rect x={0} y={HZ} width={W} height={H - HZ} fill="url(#f-gr)" />
      <path d={band(0.22)} fill="#B9A97E" />
      <path d={band(0)} fill="url(#f-wa)" />
      {Array.from({length: 46}).map((_, k) => {
        const z = 0.9 + ((k * 3.7 + lt * 5.5) % 44), Z = camZ + z;
        const u = (rnd(k, 3) * 2 - 1) * 0.7;
        const [x1, y1] = P(rx(Z) + u * hwAt(Z), Z), [x2, y2] = P(rx(Z + 0.7) + u * hwAt(Z + 0.7), Z + 0.7);
        return <line key={k} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#FFFFFF" strokeWidth={Math.min(14, 10 / z + 1)} strokeLinecap="round" opacity={0.75 * (1 - z / 46)} />;
      })}
      <Mist t={t} y={HZ + 10} u="f1" o={0.55} />
      {items.map((it) => it.el)}
      <Birds t={t} y={480} n={6} c="#6A4A3A" />
    </Full>
  );
};

export const Origin: React.FC<SP & {title?: boolean}> = ({t, lt, title = true}) => {
  // camera tilts down from the spring (front view) and levels out looking along the stream
  const a = e01((lt - 3.1) / 1.4), b = e01((lt - 3.5) / 1.6);
  const tag = e01((lt - 1.9) / 0.5) * (1 - e01((lt - 2.8) / 0.3));
  return (
    <>
      <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(#F4A876, #FFD7A0 60%, #5E8A55 60%)'}} />
      {b < 1 && (
        <div style={{position: 'absolute', inset: 0, opacity: 1 - b, transformOrigin: '50% 50%', transform: `translateY(${-700 * a}px) scale(${1 + 0.5 * a})`}}>
          <Front t={t} lt={lt} />
        </div>
      )}
      {b > 0 && (
        <div style={{position: 'absolute', inset: 0, opacity: b, transformOrigin: '50% 40%', transform: `translateY(${240 * (1 - b)}px) scale(${1 + 0.3 * (1 - b)})`}}>
          <Flow t={t} lt={lt} />
        </div>
      )}
      <Full>
        {tag > 0 && (
          <g opacity={tag} transform={`translate(540 ${800 - 20 * (1 - tag)})`}>
            <rect x={-250} y={-52} width={500} height={86} rx={43} fill="#FFFFFF" opacity={0.92} />
            <text x={0} y={-12} textAnchor="middle" fontFamily={TE} fontWeight={800} fontSize={32} fill={INK}>బ్రహ్మగిరి · త్రయంబకేశ్వర్</text>
            <text x={0} y={22} textAnchor="middle" fontFamily={TE} fontWeight={600} fontSize={22} fill="#7A3E1E">Brahmagiri hills · Maharashtra</text>
            <path d="M0 34 L-12 34 L0 70 L12 34 Z" fill="#FFFFFF" opacity={0.92} />
          </g>
        )}
        <text x={540} y={330} textAnchor="middle" fontFamily={TE} fontWeight={800} fontSize={92} fill="#FFFFFF" stroke="#7A3E1E" strokeWidth={10} paintOrder="stroke"
          opacity={title ? e01((lt - 0.8) / 0.8) : 0} transform={`translate(0 ${(1 - e01((lt - 0.8) / 0.8)) * 30})`}>ఒక నది ప్రయాణం…</text>
      </Full>
    </>
  );
};

// ---------- 2. the stream grows into a great river through green farmland: "గోదావరి" ----------
const FIELDS = (() => {
  const out: {d: string; c: string}[] = [];
  const cols = ['#7DB04A', '#5E9A3A', '#9CC25A', '#B9C96A', '#4E8A34', '#A7C24F', '#6FA845', '#C8C86E'];
  for (let r = 0; r < 14; r++) for (let c = 0; c < 9; c++) {
    const x = c * 140 - 60 + (r % 2) * 50, y = r * 160 - 80, j = (k: number) => (rnd(r * 9 + c, k) - 0.5) * 40;
    out.push({d: `M${x + j(1)} ${y + j(2)} L${x + 150 + j(3)} ${y + j(4)} L${x + 160 + j(5)} ${y + 170 + j(6)} L${x + j(7)} ${y + 160 + j(8)} Z`, c: cols[Math.floor(rnd(r * 9 + c, 9) * cols.length)]});
  }
  return out;
})();
const BIG = smooth([[620, -100, 160], [700, 200, 200], [560, 520, 230], [380, 820, 250], [520, 1120, 270], [760, 1400, 290], [640, 1700, 300], [420, 2050, 320]], 12);
export const Farmland: React.FC<SP> = ({t, lt}) => {
  const title = e01((lt - 2) / 0.8);
  return (
    <Full>
      <g transform={`translate(540 960) scale(${1.25 - 0.15 * e01(lt / 7)}) rotate(${-4 + lt * 0.6}) translate(-540 ${-960 + lt * 18})`}>
        <rect x={-300} y={-300} width={W + 600} height={H + 600} fill="#6FA845" />
        {FIELDS.map((f, i) => <path key={i} d={f.d} fill={f.c} stroke="#4A7A2E" strokeWidth={4} />)}
        {Array.from({length: 40}).map((_, i) => <circle key={i} cx={rnd(i, 3) * 1300 - 100} cy={rnd(i, 5) * 2100 - 100} r={30 + rnd(i, 7) * 30} fill="#2F6B2E" opacity={0.9} />)}
        <Water pts={BIG} t={t} u="f" deep="#3E8F8C" light="#8FD8CE" />
        {Array.from({length: 18}).map((_, i) => {
          const [x, y] = BIG[Math.floor(rnd(i, 2) * (BIG.length - 1))];
          const side = i % 2 ? 1 : -1;
          return <g key={i} transform={`translate(${x + side * (190 + rnd(i, 4) * 60)} ${y})`}><rect x={-14} y={-10} width={28} height={20} fill={i % 3 ? '#C0553A' : '#E0D2B0'} /><path d="M-18 -10 L0 -24 L18 -10 Z" fill="#8A3A24" /></g>;
        })}
      </g>
      {/* drifting cloud shadows and clouds over the land */}
      {[0, 1, 2].map((i) => <ellipse key={i} cx={((t * 40 + i * 500) % 1700) - 300} cy={400 + i * 520} rx={300} ry={160} fill="#0B2A12" opacity={0.18} />)}
      <Cloud x={((t * 60) % 1600) - 300} y={260} s={1.2} shade="#DDE6E8" o={0.9} />
      <Cloud x={((t * 45 + 800) % 1600) - 300} y={1600} s={1.4} shade="#DDE6E8" o={0.8} />
      <g opacity={title} transform={`translate(540 760) scale(${0.85 + 0.15 * title})`}>
        <text x={0} y={0} textAnchor="middle" fontFamily={TE} fontWeight={900} fontSize={210} fill={ACCENT} stroke="#123A2A" strokeWidth={16} paintOrder="stroke">గోదావరి</text>
        <text x={0} y={90} textAnchor="middle" fontFamily='"Inter Display", sans-serif' fontWeight={800} fontSize={50} letterSpacing={8} fill="#FFFFFF" stroke="#123A2A" strokeWidth={8} paintOrder="stroke">GODAVARI · DAKSHIN GANGA</text>
      </g>
    </Full>
  );
};

// ---------- 3. illustrated India map: Maharashtra, Trimbakeshwar, the river draws to the sea ----------
const riverLen = (f: number) => f; // pathLength=1 so a fraction draws that much
export const IndiaMap: React.FC<SP> = ({t, lt}) => {
  const k = interpolate(lt, [0, 1.8, 8], [0.36, 0.78, 0.86], {...clamp, easing: (x) => e01(x)});
  const cx = interpolate(lt, [0, 1.8], [0, 0], clamp), cy = interpolate(lt, [0, 1.8], [-150, 60], clamp);
  const mh = e01((lt - 0.8) / 0.6), dot = e01((lt - 1.6) / 0.5), draw = e01((lt - 2.6) / 4.6), tg = e01((lt - 4.6) / 0.6);
  const [tx, ty] = PLACES.trimbakeshwar.p;
  return (
    <Full>
      <defs>
        <linearGradient id="m-sea" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#1C7F86" /><stop offset="1" stopColor="#0E4F5A" /></linearGradient>
        <linearGradient id="m-land" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#E9DDB0" /><stop offset="1" stopColor="#CFD89E" /></linearGradient>
        <pattern id="m-wave" width={80} height={40} patternUnits="userSpaceOnUse" patternTransform={`translate(${t * 20} 0)`}>
          <path d="M0 30 Q20 18 40 30 T80 30" stroke="#FFFFFF" strokeWidth={3} fill="none" opacity={0.25} />
        </pattern>
        <pattern id="m-hills" width={60} height={60} patternUnits="userSpaceOnUse"><path d="M10 40 L20 28 L30 40" stroke="#9AA867" strokeWidth={3} fill="none" opacity={0.5} /></pattern>
        <filter id="m-glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="8" /></filter>
      </defs>
      <rect width={W} height={H} fill="url(#m-sea)" />
      <rect width={W} height={H} fill="url(#m-wave)" />
      <g transform={`translate(${540 + cx} ${900 + cy}) scale(${k}) translate(0 -100)`}>
        <path d={INDIA} fill="url(#m-land)" stroke="#6E5A30" strokeWidth={4 / k} />
        <path d={INDIA} fill="url(#m-hills)" />
        {Object.entries(STATES).map(([n, d]) => <path key={n} d={d} fill={n === 'Maharashtra' ? '#F2A65A' : n === 'Telangana' ? '#F7D774' : 'none'}
          fillOpacity={n === 'Maharashtra' ? 0.85 * mh : n === 'Telangana' ? 0.9 * tg : 0} stroke="#8A7A55" strokeWidth={1.6 / k} />)}
        <path d={GODAVARI} fill="none" stroke="#7FE3E0" strokeWidth={22 / k} filter="url(#m-glow)" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - riverLen(draw)} />
        <path d={GODAVARI} fill="none" stroke="#1E9FD0" strokeWidth={9 / k} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - riverLen(draw)} />
        {dot > 0 && [0, 1].map((i) => { const ph = (t * 0.8 + i * 0.5) % 1; return <circle key={i} cx={tx} cy={ty} r={(20 + ph * 60) / k} fill="none" stroke="#7FE3E0" strokeWidth={4 / k} opacity={(1 - ph) * dot} />; })}
        <circle cx={tx} cy={ty} r={14 / k} fill="#7FE3E0" stroke="#FFFFFF" strokeWidth={4 / k} opacity={dot} />
      </g>
      {(() => {
        const sx = (p: [number, number]) => [540 + cx + p[0] * k, 900 + cy + (p[1] - 100) * k];
        const [ax, ay] = sx(PLACES.trimbakeshwar.p), [bx, by] = sx([-280, -60]), [gx, gy] = sx(PLACES.kaleshwaram.p), [ex, ey] = sx(PLACES.rajahmundry.p);
        return (
          <>
            <Label x={bx} y={by - 40} text="MAHARASHTRA" sub="మహారాష్ట్ర" p={mh} c="#B25A12" />
            <Label x={ax - 10} y={ay + 90} text="Trimbakeshwar" sub="త్రయంబకేశ్వర్ · Nashik" p={dot} c="#0E6B78" />
            <Label x={gx - 40} y={gy - 110} text="TELANGANA" sub="తెలంగాణ" p={tg} c="#8A6A10" />
            <Label x={ex + 40} y={ey + 150} text="Bay of Bengal" sub="1,465 km journey" p={e01((lt - 7.0) / 0.5)} c="#0E4F5A" />
          </>
        );
      })()}
    </Full>
  );
};
const Label: React.FC<{x: number; y: number; text: string; sub: string; p: number; c: string}> = ({x, y, text, sub, p, c}) => (
  <g transform={`translate(${Math.max(170, Math.min(910, x))} ${y}) scale(${p})`} opacity={Math.min(1, p * 2)}>
    <rect x={-170} y={-52} width={340} height={104} rx={22} fill="#FFFFFF" />
    <text x={0} y={-6} textAnchor="middle" fontFamily='"Inter Display", sans-serif' fontWeight={900} fontSize={36} fill={c}>{text}</text>
    <text x={0} y={34} textAnchor="middle" fontFamily={TE} fontWeight={700} fontSize={28} fill="#444">{sub}</text>
  </g>
);

// ---------- 4. four holy towns on the banks, with a mini map following the river ----------
type Spot = {id: string; te: string; en: string; sub: string; sky: [string, string]; kind: 'basara' | 'dharmapuri' | 'kaleshwaram' | 'bhadrachalam'};
export const SPOTS: Spot[] = [
  {id: 'basara', te: 'బాసర', en: 'Basara', sub: 'Gnana Saraswati Temple · Nirmal', sky: ['#FFC48A', '#FFEFD0'], kind: 'basara'},
  {id: 'dharmapuri', te: 'ధర్మపురి', en: 'Dharmapuri', sub: 'Lakshmi Narasimha Temple · Jagtial', sky: ['#F6D08A', '#FFF6DC'], kind: 'dharmapuri'},
  {id: 'kaleshwaram', te: 'కాళేశ్వరం', en: 'Kaleshwaram', sub: 'Kaleshwara Mukteswara Swamy Temple · Bhupalpally', sky: ['#9ED2C6', '#F2F4D8'], kind: 'kaleshwaram'},
  {id: 'bhadrachalam', te: 'భద్రాచలం', en: 'Bhadrachalam', sub: 'Sri Sita Ramachandra Swamy Temple · Kothagudem', sky: ['#F7A26B', '#FFE3B8'], kind: 'bhadrachalam'},
];
const SHORE = smooth([[-100, 1250, 0], [300, 1210, 0], [700, 1260, 0], [1180, 1220, 0]], 8);
export const Holy: React.FC<SP & {spot: Spot}> = ({t, lt, spot}) => {
  const z = 1.12 - 0.08 * e01(lt / 2.6);
  const shore = SHORE.map(([x, y]) => `${x},${y}`).join(' ');
  return (
    <Full>
      <defs>
        <linearGradient id={`h-sky-${spot.id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={spot.sky[0]} /><stop offset="1" stopColor={spot.sky[1]} /></linearGradient>
        <linearGradient id={`h-w-${spot.id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8FD6CE" /><stop offset="1" stopColor="#2E7F86" /></linearGradient>
      </defs>
      <g transform={`translate(540 1100) scale(${z}) translate(-540 -1100) translate(${-lt * 10} 0)`}>
        <rect x={-100} width={W + 200} height={H} fill={`url(#h-sky-${spot.id})`} />
        <circle cx={260} cy={560} r={90} fill="#FFF8E0" opacity={0.9} />
        <Cloud x={760} y={420} s={0.8} o={0.85} />
        <path d={ridge(1150, 140, spot.id.length)} fill="#9DB27A" opacity={0.7} />
        <polygon points={`-100,1920 -100,1250 ${shore} 1180,1920`} fill={`url(#h-w-${spot.id})`} />
        {Array.from({length: 10}).map((_, i) => <path key={i} d={`M${((t * 30 + i * 160) % 1300) - 100} ${1320 + i * 55} l90 0`} stroke="#FFFFFF" strokeWidth={4} opacity={0.4} />)}
        {spot.kind === 'basara' && (
          <>
            <path d="M560 1240 L1180 1240 L1180 1180 Q900 1120 640 1190 Z" fill="#C9A26A" />
            {Array.from({length: 6}).map((_, i) => <rect key={i} x={600 + i * 20} y={1190 + i * 10} width={600} height={10} fill={i % 2 ? '#B89060' : '#D8B884'} />)}
            <Temple x={860} y={1190} s={1.25} c="#F6E7C8" trim="#D17A2E" />
            {Array.from({length: 3}).map((_, i) => <Palm key={i} x={600 + i * 90} y={1190} s={0.8} t={t} />)}
            <g opacity={0.35} transform="translate(0 2440) scale(1 -1)"><Temple x={860} y={1190} s={1.25} c="#F6E7C8" trim="#D17A2E" /></g>
          </>
        )}
        {spot.kind === 'dharmapuri' && (
          <>
            {Array.from({length: 9}).map((_, i) => <rect key={i} x={-100 + i * 18} y={1060 + i * 22} width={1300 - i * 36} height={22} fill={i % 2 ? '#C9A26A' : '#DDBB88'} />)}
            <Temple x={540} y={1060} s={1.1} c="#FBEFD8" trim="#B8462E" />
            {[180, 300, 820, 920].map((x, i) => <Person key={i} x={x} y={1240 + (i % 2) * 20} s={0.9} pose={{armL: i % 2 ? 150 : 10, armR: -10}} shirt={['#E85D75', '#F2B134', '#2E8B57', '#D35400'][i]} body="#3A2A20" />)}
            <Birds t={t} y={420} n={4} />
          </>
        )}
        {spot.kind === 'kaleshwaram' && (
          <>
            <polygon points="-100,1250 540,1620 1180,1250 1180,1920 -100,1920" fill="#2E7F86" />
            <polygon points="-100,1250 540,1620 -100,1920" fill="#6FBFB0" opacity={0.8} />
            <polygon points="1180,1250 540,1620 1180,1920" fill="#4C9CB0" opacity={0.8} />
            <path d="M540 1620 L540 1920" stroke="#FFFFFF" strokeWidth={6} strokeDasharray="20 20" strokeDashoffset={-t * 60} opacity={0.6} />
            <path d="M300 1250 L540 1150 L780 1250 Z" fill="#C9A26A" />
            <Temple x={540} y={1215} s={0.95} c="#F6E7C8" trim="#7A4A9A" />
            <text x={200} y={1500} textAnchor="middle" fontFamily='"Inter Display", sans-serif' fontWeight={900} fontSize={38} fill="#FFFFFF" stroke="#123A2A" strokeWidth={6} paintOrder="stroke">Godavari</text>
            <text x={880} y={1500} textAnchor="middle" fontFamily='"Inter Display", sans-serif' fontWeight={900} fontSize={38} fill="#FFFFFF" stroke="#123A2A" strokeWidth={6} paintOrder="stroke">Pranahita</text>
          </>
        )}
        {spot.kind === 'bhadrachalam' && (
          <>
            <path d="M380 1250 Q540 1000 820 1250 Z" fill="#7A9A5A" />
            {Array.from({length: 7}).map((_, i) => <rect key={i} x={500 + i * 12} y={1110 + i * 20} width={120 - i * 4} height={20} fill="#D8B884" />)}
            <Temple x={620} y={1100} s={0.9} c="#FFF3DC" trim="#C0392B" />
            {[[150, 1400], [860, 1500]].map(([x, y], i) => (
              <g key={i} transform={`translate(${x + Math.sin(t + i) * 20} ${y + Math.sin(t * 2 + i) * 6})`}>
                <path d="M-90 0 Q0 40 90 0 L70 -14 L-70 -14 Z" fill="#6E4520" />
                <path d="M0 -14 L0 -110 L60 -30 Z" fill="#F6E7C8" />
              </g>
            ))}
            {Array.from({length: 4}).map((_, i) => <Palm key={i} x={60 + i * 90 + (i > 1 ? 700 : 0)} y={1240} s={0.9} t={t} />)}
          </>
        )}
      </g>
    </Full>
  );
};
// the mini map in the corner: Telangana with the river and a dot at the current town
const TG_C: [number, number] = [-140, 170];
const ptAt = (f: number): [number, number] => {
  const n = GODAVARI_PTS.length - 1, i = Math.min(n - 1, Math.floor(f * n)), u = f * n - i;
  const [ax, ay] = GODAVARI_PTS[i], [bx, by] = GODAVARI_PTS[i + 1];
  return [ax + (bx - ax) * u, ay + (by - ay) * u];
};
export const MiniMap: React.FC<{f: number; t: number}> = ({f, t}) => {
  const k = 0.62, [dx, dy] = ptAt(f);
  return (
    <svg width={330} height={330} viewBox="-165 -165 330 330" style={{position: 'absolute', right: 40, top: 150, borderRadius: 30, background: 'rgba(255,248,230,.92)', boxShadow: '0 10px 30px rgba(0,0,0,.3)'}}>
      <g transform={`scale(${k}) translate(${-TG_C[0]} ${-TG_C[1]})`}>
        <path d={STATES.Telangana} fill="#F7D774" stroke="#8A6A10" strokeWidth={3} />
        <path d={GODAVARI} fill="none" stroke="#1E9FD0" strokeWidth={8} strokeLinecap="round" />
        {[0, 1].map((i) => { const ph = (t * 0.9 + i * 0.5) % 1; return <circle key={i} cx={dx} cy={dy} r={14 + ph * 30} fill="none" stroke="#D7263D" strokeWidth={4} opacity={1 - ph} />; })}
        <circle cx={dx} cy={dy} r={13} fill="#D7263D" stroke="#FFFFFF" strokeWidth={4} />
      </g>
    </svg>
  );
};

// ---------- 5. tributaries join on the Telangana map ----------
export const Tributaries: React.FC<SP> = ({t, lt}) => {
  const k = 2.35, c: [number, number] = [-120, 150];
  const tribs = [
    {d: PRANAHITA, te: 'ప్రాణహిత', en: 'Pranahita', at: 0.6, lab: [40, -230] as [number, number], conf: PLACES.kaleshwaram.p},
    {d: MANJIRA, te: 'మంజీరా', en: 'Manjira', at: 2.6, lab: [-300, 400] as [number, number], conf: PLACES.kandakurthi.p},
    {d: MANERU, te: 'మానేరు', en: 'Maneru', at: 4.6, lab: [-20, 360] as [number, number], conf: PLACES.narmala.p},
  ];
  return (
    <Full>
      <defs>
        <linearGradient id="t-land" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#B9C98A" /><stop offset="1" stopColor="#8DAE6A" /></linearGradient>
        <pattern id="t-trees" width={26} height={26} patternUnits="userSpaceOnUse"><circle cx={8} cy={8} r={5} fill="#5E8A45" opacity={0.6} /><circle cx={20} cy={18} r={4} fill="#6E9A50" opacity={0.5} /></pattern>
        <filter id="t-glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6" /></filter>
      </defs>
      <g transform={`translate(540 860) scale(${k * (1 + 0.02 * lt)}) translate(${-c[0]} ${-c[1]})`}>
        <rect x={-900} y={-700} width={1800} height={1800} fill="url(#t-land)" />
        <rect x={-900} y={-700} width={1800} height={1800} fill="url(#t-trees)" />
        {Object.entries(STATES).map(([n, d]) => <path key={n} d={d} fill={n === 'Telangana' ? '#F3E3B0' : 'none'} fillOpacity={0.9} stroke="#6E5A30" strokeWidth={n === 'Telangana' ? 2 : 1} />)}
        <path d={INDRAVATI} fill="none" stroke="#3FA7C8" strokeWidth={3} opacity={0.5} />
        <path d={GODAVARI} fill="none" stroke="#7FE3E0" strokeWidth={14} filter="url(#t-glow)" />
        <path d={GODAVARI} fill="none" stroke="#1E9FD0" strokeWidth={7} strokeLinecap="round" />
        {tribs.map((tr) => {
          const p = e01((lt - tr.at) / 1.6);
          return (
            <g key={tr.en}>
              <path d={tr.d} fill="none" stroke="#9AF0E8" strokeWidth={10} filter="url(#t-glow)" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} />
              <path d={tr.d} fill="none" stroke="#2BB3D6" strokeWidth={4.5} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} />
              {p >= 1 && [0, 1].map((i) => { const ph = (t + i * 0.5) % 1; return <circle key={i} cx={tr.conf[0]} cy={tr.conf[1]} r={6 + ph * 16} fill="none" stroke="#FFFFFF" strokeWidth={2} opacity={1 - ph} />; })}
            </g>
          );
        })}
      </g>
      <text x={540} y={1250} textAnchor="middle" fontFamily='"Inter Display", sans-serif' fontWeight={900} fontSize={54} fill="#FFFFFF" stroke="#123A2A" strokeWidth={9} paintOrder="stroke"
        opacity={e01((lt - 0.2) / 0.5)}>GODAVARI</text>
      {tribs.map((tr) => {
        const p = e01((lt - tr.at - 0.8) / 0.4);
        return (
          <g key={tr.en} transform={`translate(${540 + tr.lab[0]} ${860 + tr.lab[1]}) scale(${p})`} opacity={p}>
            <rect x={-160} y={-54} width={320} height={108} rx={24} fill="#FFFFFF" />
            <text x={0} y={-4} textAnchor="middle" fontFamily={TE} fontWeight={800} fontSize={42} fill="#0E6B78">{tr.te}</text>
            <text x={0} y={36} textAnchor="middle" fontFamily='"Inter Display", sans-serif' fontWeight={800} fontSize={30} fill={INK}>{tr.en}</text>
          </g>
        );
      })}
      <text x={540} y={300} textAnchor="middle" fontFamily={TE} fontWeight={800} fontSize={70} fill="#FFFFFF" stroke="#123A2A" strokeWidth={10} paintOrder="stroke" opacity={e01(lt / 0.6)}>ఉపనదులు</text>
      <text x={540} y={370} textAnchor="middle" fontFamily='"Inter Display", sans-serif' fontWeight={800} fontSize={40} letterSpacing={6} fill="#FFFFFF" stroke="#123A2A" strokeWidth={7} paintOrder="stroke" opacity={e01(lt / 0.6)}>TRIBUTARIES</text>
    </Full>
  );
};

// ---------- 6. golden paddy fields, farmers, then a village using the river ----------
export const Paddy: React.FC<SP> = ({t, lt}) => {
  const pan = -1080 * e01((lt - 5) / 2.6);
  return (
    <Full>
      <defs>
        <linearGradient id="p-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#F59E52" /><stop offset="0.6" stopColor="#FFD58A" /><stop offset="1" stopColor="#FFEFC6" /></linearGradient>
        <radialGradient id="p-sun" cx="50%" cy="50%" r="50%"><stop offset="0" stopColor="#FFFBEA" /><stop offset="0.4" stopColor="#FFE7A0" stopOpacity={0.8} /><stop offset="1" stopColor="#FFD58A" stopOpacity={0} /></radialGradient>
        <linearGradient id="p-light" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FFB347" stopOpacity={0.25} /><stop offset="1" stopColor="#FFB347" stopOpacity={0} /></linearGradient>
      </defs>
      <rect width={W} height={H} fill="url(#p-sky)" />
      <circle cx={540} cy={820} r={360} fill="url(#p-sun)" />
      <circle cx={540} cy={820} r={110} fill="#FFF6D8" />
      <g transform={`translate(${pan} 0)`}>
        <path d={`M-100 960 Q400 860 900 940 T2300 920 L2300 1100 L-100 1100 Z`} fill="#C79A6A" opacity={0.7} />
        {Array.from({length: 12}).map((_, i) => <Palm key={i} x={i * 200 - 40} y={1010} s={0.7} c="#5A4030" t={t} />)}
        <rect x={-100} y={1000} width={2400} height={920} fill="#8DB34A" />
        {/* canal from the river */}
        <path d="M-100 1080 C400 1050 900 1120 1500 1090 S2200 1060 2300 1080 L2300 1140 C2000 1120 1500 1160 900 1170 S300 1120 -100 1140 Z" fill="#6FC6C0" />
        {Array.from({length: 14}).map((_, i) => <path key={i} d={`M${((t * 40 + i * 170) % 2400) - 100} 1110 l70 0`} stroke="#FFFFFF" strokeWidth={4} opacity={0.6} />)}
        {/* paddy rows */}
        {Array.from({length: 9}).map((_, r) => {
          const y = 1200 + r * r * 9 + r * 40, s = 0.6 + r * 0.12;
          return (
            <g key={r}>
              <rect x={-100} y={y + 6} width={1180} height={6 + r} fill="#6FC6C0" opacity={0.4} />
              {Array.from({length: Math.ceil(1180 / (30 * s))}).map((_, i) => {
                const x = -80 + i * 30 * s, sw = 6 * Math.sin(t * 2 + i * 0.4 + r);
                return <path key={i} d={`M${x} ${y} q${sw} ${-30 * s} ${sw * 1.6} ${-56 * s} M${x} ${y} q${-8 * s + sw} ${-22 * s} ${-14 * s + sw} ${-40 * s}`} stroke={r % 2 ? '#7DAA2E' : '#A6C23A'} strokeWidth={5 * s} fill="none" strokeLinecap="round" />;
              })}
            </g>
          );
        })}
        {([[230, 1430, 'woman', '#C0392B', '#E0A526', false], [560, 1510, 'man', '#EFE8D8', '#B8462E', true], [880, 1450, 'woman', '#2E8B57', '#F2C14E', false]] as const).map(([x, y, kind, c1, c2, flip], i) => (
          <g key={i}>
            <ellipse cx={x} cy={y} rx={70} ry={10} fill="#6FC6C0" opacity={0.5} />
            <Farmer x={x} y={y} s={1.15} kind={kind} pose="bend" t={t} seed={i} cloth={c1} cloth2={c2} flip={flip} wet />
            {/* fresh seedlings already planted around them */}
            {Array.from({length: 6}).map((_, k) => <path key={k} d={`M${x - 120 + k * 45} ${y + 20} q4 -18 8 -30 M${x - 120 + k * 45} ${y + 20} q-4 -14 -10 -22`} stroke="#6FAE2E" strokeWidth={4} fill="none" />)}
          </g>
        ))}
        {/* the village on the river (right half) */}
        <rect x={1080} y={1180} width={1220} height={740} fill="#C9A26A" />
        <path d="M1080 1180 C1400 1150 1800 1210 2300 1180 L2300 1320 C1900 1300 1500 1340 1080 1320 Z" fill="#6FC6C0" />
        {Array.from({length: 4}).map((_, i) => (
          <g key={i} transform={`translate(${1200 + i * 250} 1660)`}>
            <rect x={-90} y={-130} width={180} height={130} fill={['#E8C8A0', '#F2DDB8', '#E0B890', '#F6E7C8'][i]} />
            <path d="M-120 -120 L0 -220 L120 -120 Z" fill={i % 2 ? '#B8462E' : '#8A5A2B'} />
            <rect x={-22} y={-70} width={44} height={70} fill="#5A3A1A" />
          </g>
        ))}
        {([[1300, 1430, '#E85D75', '#F2B134'], [1520, 1450, '#2E86C1', '#E0A526'], [1740, 1420, '#7A3E9A', '#F2C14E']] as const).map(([x, y, c1, c2], i) => (
          <Farmer key={i} x={x} y={y} s={0.85} kind="woman" pose="carry" t={t} seed={i + 4} cloth={c1} cloth2={c2} />
        ))}
        <g transform={`translate(${1980 + 40 * Math.sin(t * 0.6)} 1250)`}>
          <path d="M-110 0 Q0 46 110 0 L86 -18 L-86 -18 Z" fill="#6E4520" />
          <Farmer x={10} y={-14} s={0.55} kind="man" pose="row" t={t} seed={7} cloth="#EFE8D8" cloth2="#2E8B57" />
          <path d={`M${40 + 20 * Math.sin(t * 2.4 + 11.9)} -120 L${90 + 30 * Math.sin(t * 2.4 + 11.9)} 20`} stroke="#5A3A1A" strokeWidth={6} />
        </g>
      </g>
      <rect width={W} height={H} fill="url(#p-light)" />
      <Birds t={t} y={520} n={6} c="#7A4A2A" />
    </Full>
  );
};

// ---------- 7. grand aerial shot at dusk: forest, glowing river, temple island ----------
const GRAND = smooth([[300, -100, 120], [520, 260, 170], [320, 640, 220], [560, 1000, 260], [820, 1360, 300], [560, 1700, 340], [300, 2050, 380]], 12);
export const Grand: React.FC<SP & {temple?: boolean}> = ({t, lt, temple = true}) => {
  const z = 1.35 - 0.33 * e01(lt / 9);
  return (
    <Full>
      <defs>
        <linearGradient id="g-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3A2A4A" /><stop offset="0.35" stopColor="#C8603A" /><stop offset="0.6" stopColor="#F2A65A" /><stop offset="1" stopColor="#F7C98A" /></linearGradient>
        <radialGradient id="g-glow" cx="50%" cy="20%" r="70%"><stop offset="0" stopColor="#FFB060" stopOpacity={0.45} /><stop offset="1" stopColor="#FFB060" stopOpacity={0} /></radialGradient>
      </defs>
      <g transform={`translate(560 1000) scale(${z}) translate(-560 -1000)`}>
        <rect x={-300} y={-300} width={W + 600} height={H + 600} fill="#1E3A22" />
        {Array.from({length: 260}).map((_, i) => {
          const x = rnd(i, 3) * 1500 - 200, y = rnd(i, 5) * 2400 - 300, r = 30 + rnd(i, 7) * 40;
          return <g key={i}><circle cx={x} cy={y} r={r} fill={i % 3 ? '#21452A' : '#2B5532'} /><circle cx={x - r * 0.25} cy={y - r * 0.3} r={r * 0.45} fill="#3E6E3A" opacity={0.6} /></g>;
        })}
        <Water pts={GRAND} t={t} u="g" deep="#2F6E7A" light="#F2B070" glow="#FFD9A0" />
        {/* temple island in the bend */}
        <ellipse cx={640} cy={1160} rx={130} ry={70} fill="#C9A26A" />
        <ellipse cx={640} cy={1150} rx={110} ry={56} fill="#3E6E3A" />
        {temple && <Temple x={640} y={1160} s={0.45} c="#FFF3DC" trim="#C0392B" lights={1} t={t} />}
        {Array.from({length: 20}).map((_, i) => <circle key={i} cx={560 + rnd(i, 9) * 160} cy={1120 + rnd(i, 11) * 60} r={3} fill="#FFD27A" opacity={0.6 + 0.4 * Math.sin(t * 4 + i)} />)}
        <Mist t={t} y={700} u="g1" o={0.35} c="#FFE2C0" />
        <Mist t={t * 0.8} y={1500} u="g2" o={0.3} c="#FFE2C0" />
      </g>
      <rect width={W} height={H} fill="url(#g-glow)" />
      <Birds t={t} y={380} n={7} c="#2A1A1A" speed={50} />
    </Full>
  );
};

// screen position of a point along a painted river (used by the glowing drop)
const onPath = (pts: [number, number, number][], u: number): [number, number] => {
  const f = Math.max(0, Math.min(1, u)) * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(f)), k = f - i;
  return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k];
};
export const farmlandPoint = (lt: number, u: number): [number, number] => {
  const [x, y] = onPath(BIG, u), sc = 1.25 - 0.15 * e01(lt / 7), r = ((-4 + lt * 0.6) * Math.PI) / 180;
  const X = x - 540, Y = y - 960 + lt * 18;
  return [540 + sc * (X * Math.cos(r) - Y * Math.sin(r)), 960 + sc * (X * Math.sin(r) + Y * Math.cos(r))];
};
export const grandPoint = (lt: number, u: number): [number, number] => {
  const [x, y] = onPath(GRAND, u), z = 1.35 - 0.33 * e01(lt / 9);
  return [560 + (x - 560) * z, 1000 + (y - 1000) * z];
};
export const paddyPan = (lt: number) => -1080 * e01((lt - 5) / 2.6);

// ---------- 8. a farmer's dry field: the drop stops here, the cracked land drinks ----------
const CANAL: [number, number][] = [[-120, 1180], [150, 1200], [380, 1250], [560, 1330], [640, 1420]];
const canalAt = (u: number): [number, number] => {
  const f = Math.max(0, Math.min(1, u)) * (CANAL.length - 1), i = Math.min(CANAL.length - 2, Math.floor(f)), k = f - i;
  return [CANAL[i][0] + (CANAL[i + 1][0] - CANAL[i][0]) * k, CANAL[i][1] + (CANAL[i + 1][1] - CANAL[i][1]) * k];
};
export const dryPoint = (lt: number): [number, number] => canalAt(e01((lt - 0.3) / 2.2));
export const DryField: React.FC<SP> = ({t, lt}) => {
  const flow = e01((lt - 0.3) / 2.2), wet = e01((lt - 3.6) / 2.6);
  const canalD = `M${CANAL.map(([x, y]) => `${x} ${y}`).join(' L')}`;
  return (
    <Full>
      <defs>
        <linearGradient id="df-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#F2B45A" /><stop offset="0.6" stopColor="#FBE0A6" /><stop offset="1" stopColor="#FFF0CC" /></linearGradient>
        <radialGradient id="df-wet" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#5E7A2E" /><stop offset="0.7" stopColor="#6E5A36" /><stop offset="1" stopColor="#6E5A36" stopOpacity={0} /></radialGradient>
      </defs>
      <rect width={W} height={H} fill="url(#df-sky)" />
      <circle cx={820} cy={380} r={130} fill="#FFF4D0" />
      {Array.from({length: 5}).map((_, i) => <path key={i} d={`M${700 + i * 50} ${560 + 20 * Math.sin(t * 2 + i)} q20 -20 40 0 q20 20 40 0`} stroke="#F7D27A" strokeWidth={4} fill="none" opacity={0.6} />)}
      <path d="M-50 1080 Q300 1000 600 1060 T1130 1040 L1130 1180 L-50 1180 Z" fill="#C9A46A" />
      {[120, 960].map((x, i) => <g key={x}><rect x={x - 6} y={960} width={12} height={140} fill="#6A4A2A" /><path d={`M${x} 980 l-40 -40 M${x} 1000 l46 -50 M${x} 1020 l-30 -10`} stroke="#6A4A2A" strokeWidth={6} /></g>)}
      {/* cracked earth */}
      <rect x={-50} y={1150} width={W + 100} height={800} fill="#B98B5A" />
      {Array.from({length: 46}).map((_, i) => {
        const x = rnd(i, 3) * W, y = 1200 + rnd(i, 5) * 700, a = rnd(i, 7) * 6;
        return <path key={i} d={`M${x} ${y} l${30 * Math.cos(a)} ${12 * Math.sin(a)} l${24 * Math.cos(a + 1)} ${10 * Math.sin(a + 1)} M${x} ${y} l${-26 * Math.cos(a - 0.8)} ${14 * Math.sin(a - 0.8)}`} stroke="#7A5634" strokeWidth={4} fill="none" />;
      })}
      {/* withered stalks that perk up green when the water arrives */}
      {Array.from({length: 22}).map((_, i) => {
        const x = 60 + (i % 11) * 95 + (i > 10 ? 40 : 0), y = 1560 + (i > 10 ? 220 : 0), g = e01((wet - 0.15 - (i % 11) * 0.04) / 0.3);
        const c = g > 0.5 ? '#6FAE2E' : '#9A7A4A';
        return <path key={i} d={`M${x} ${y} q${8 - 22 * (1 - g)} ${-40} ${14 - 50 * (1 - g)} ${-70 + 20 * (1 - g)} M${x} ${y} q-10 -24 -24 -40`} stroke={c} strokeWidth={5} fill="none" strokeLinecap="round" />;
      })}
      {/* the field darkens and greens as it drinks */}
      <ellipse cx={640} cy={1560} rx={900 * wet} ry={420 * wet} fill="url(#df-wet)" opacity={0.75 * wet} />
      {/* canal bringing Godavari water */}
      <path d={canalD} stroke="#8A6440" strokeWidth={70} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d={canalD} stroke="#6FC6E0" strokeWidth={50} fill="none" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - flow} />
      {flow > 0.05 && <path d={canalD} stroke="#FFFFFF" strokeWidth={6} fill="none" strokeDasharray="26 30" strokeDashoffset={-t * 120} opacity={0.6 * flow} />}
      {wet > 0 && [0, 1, 2].map((k) => <path key={k} d={`M640 1420 q${-120 - k * 90} ${60 + k * 40} ${-240 - k * 160} ${120 + k * 60}`} stroke="#6FC6E0" strokeWidth={14 - k * 3} fill="none" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - e01((wet - k * 0.15) / 0.5)} opacity={0.8} />)}
      {/* the farmer waits, looking at the empty canal, then at the water */}
      <Farmer x={800} y={1560} s={1.45} kind="man" pose="stand" t={t * 0.4} cloth="#EFE8D8" cloth2="#B8462E" flip />
      <g transform="translate(905 1555)"><path d="M0 0 L-6 -300" stroke="#6A4A2A" strokeWidth={8} /><path d="M-6 -300 q-40 -10 -60 20" stroke="#8A8A8A" strokeWidth={8} fill="none" /></g>
    </Full>
  );
};

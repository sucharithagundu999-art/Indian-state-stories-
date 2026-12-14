import React from 'react';
import {Full, W, e01, rnd, ridge, ribbon, centre, smooth, Cloud, RoundTree, Birds, Mist, TE} from '../godavari/paint';

// Painted valley: the Godavari winds away to the mountains; Manjira, Maneru and Pranahita fill with water
// and join it over small falls; a web of thin blue streams feeds them across green land.
type P3 = [number, number, number];
export const MAIN: P3[] = smooth([[560, 2060, 340], [470, 1760, 265], [610, 1460, 190], [505, 1210, 130], [590, 985, 86], [522, 820, 52], [560, 700, 26], [546, 648, 10]], 12);
type Trib = {id: string; te: string; en: string; pts: P3[]; at: number; lab: [number, number]};
export const TRIBS: Trib[] = [
  {id: 'manjira', te: 'మంజీరా', en: 'MANJIRA', at: 0.3, lab: [790, 1700], pts: smooth([[1180, 1660, 96], [1010, 1575, 88], [860, 1440, 80], [700, 1410, 74]], 12)},
  {id: 'maneru', te: 'మానేరు', en: 'MANERU', at: 1.0, lab: [820, 1180], pts: smooth([[1160, 1085, 54], [985, 1062, 50], [860, 1005, 46], [700, 992, 42], [628, 990, 40]], 12)},
  {id: 'pranahita', te: 'ప్రాణహిత', en: 'PRANAHITA', at: 1.7, lab: [250, 1010], pts: smooth([[-90, 900, 62], [120, 922, 58], [300, 862, 52], [430, 832, 46], [500, 818, 44]], 12)},
];
const DEEP = '#1E7FD8', LIGHT = '#8FD8FF';

// thin creeks: start somewhere on land, wiggle toward a target point on a river
const creek = (seed: number, x0: number, y0: number, x1: number, y1: number, n = 6) => {
  const pts: [number, number][] = [];
  for (let i = 0; i <= n; i++) {
    const k = i / n, w = (1 - k) * 34;
    pts.push([x0 + (x1 - x0) * k + (rnd(seed + i, 3) - 0.5) * w, y0 + (y1 - y0) * k + (rnd(seed + i, 7) - 0.5) * w * 0.6]);
  }
  return 'M' + pts.map((p) => p.map((v) => v.toFixed(1)).join(' ')).join(' L');
};
const nearMain = (y: number) => MAIN.reduce((b, p) => (Math.abs(p[1] - y) < Math.abs(b[1] - y) ? p : b));
const CREEKS = Array.from({length: 26}).map((_, i) => {
  const y = 700 + Math.pow(rnd(i, 11), 0.8) * 1250, m = nearMain(y), side = i % 2 ? 1 : -1;
  const len = 120 + 260 * rnd(i, 5) * (y / 1900);
  const x0 = m[0] + side * (m[2] / 2 + len), y0 = y - 40 - 120 * rnd(i, 9) * (y / 1900);
  return {d: creek(i * 13, x0, y0, m[0] + (side * m[2]) / 2.4, m[1]), w: 1.5 + 4 * (y / 1900)};
});
const TRIB_CREEKS = TRIBS.map((tr, j) => tr.pts.filter((_, i) => i % 9 === 4).map((p, i) => {
  const up = (i + j) % 2 ? -1 : 1, len = 90 + 140 * rnd(i + j * 7, 2) * (p[1] / 1900);
  return {d: creek(j * 50 + i * 7, p[0] + (rnd(i, 4) - 0.5) * 120, p[1] + up * len, p[0], p[1] + (up * p[2]) / 2.4, 5), w: 1.5 + 3.5 * (p[1] / 1900)};
}));
// trees, kept off the main river
const TREES = Array.from({length: 60}).map((_, i) => {
  const y = 720 + Math.pow(rnd(i, 21), 0.7) * 1250, m = nearMain(y);
  let x = rnd(i, 23) * W;
  if (Math.abs(x - m[0]) < m[2] * 0.75) x = m[0] + Math.sign(x - m[0] || 1) * m[2] * (0.8 + rnd(i, 3));
  return {x, y, s: 0.22 + 0.75 * ((y - 650) / 1300)};
}).filter((tr) => TRIBS.every((tb) => tb.pts.every((p) => Math.hypot(p[0] - tr.x, p[1] - tr.y) > p[2] * 0.9 + 40 * tr.s)))
  .sort((a, b) => a.y - b.y);

const RiverBody: React.FC<{pts: P3[]; t: number; u: string}> = ({pts, t, u}) => (
  <>
    <path d={ribbon(pts.map(([x, y, w]) => [x, y + w * 0.16, w * 1.3]))} fill="#9A6B45" />
    <path d={ribbon(pts.map(([x, y, w]) => [x, y, w * 1.16]))} fill="#E3D2A0" />
    <defs><linearGradient id={`cw-${u}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={LIGHT} /><stop offset="1" stopColor={DEEP} /></linearGradient></defs>
    <path d={ribbon(pts)} fill={`url(#cw-${u})`} />
    {[0, 1, 2].map((k) => (
      <path key={k} d={centre(pts.map(([x, y, w]) => [x + (k - 1) * w * 0.25, y, w]))} fill="none" stroke="#FFFFFF" strokeWidth={2 + k * 1.5} strokeLinecap="round"
        strokeDasharray={`${30 + k * 25} ${90 + k * 50}`} strokeDashoffset={-t * (110 + k * 40)} opacity={0.6} />
    ))}
  </>
);
const Falls: React.FC<{x: number; y: number; w: number; t: number; o: number}> = ({x, y, w, t, o}) => (
  <g opacity={o}>
    {Array.from({length: 6}).map((_, i) => (
      <line key={i} x1={x - w / 2 + (i * w) / 5} y1={y - w * 0.25} x2={x - w / 2 + (i * w) / 5} y2={y + w * 0.35} stroke="#FFFFFF" strokeWidth={Math.max(2, w / 14)} strokeDasharray="8 6" strokeDashoffset={-t * 60 - i * 3} opacity={0.85} />
    ))}
    <ellipse cx={x} cy={y + w * 0.38} rx={w * 0.7} ry={w * 0.16} fill="#FFFFFF" opacity={0.7 + 0.2 * Math.sin(t * 8)} />
  </g>
);

export const confluenceZoom = (lt: number) => 1 + 0.12 * e01(lt / 5);
export const Confluence: React.FC<{t: number; lt: number}> = ({t, lt}) => {
  const z = confluenceZoom(lt);
  return (
    <Full>
      <defs>
        <linearGradient id="cf-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5FA8E6" /><stop offset="1" stopColor="#D8ECF5" /></linearGradient>
        <linearGradient id="cf-land" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#B7CF86" /><stop offset="0.35" stopColor="#8DBB5A" /><stop offset="1" stopColor="#4F8A36" /></linearGradient>
      </defs>
      <g transform={`translate(540 960) scale(${z}) translate(-540 -960)`}>
        <rect width={W} height={720} fill="url(#cf-sky)" />
        <Cloud x={180} y={300} s={0.8} o={0.95} shade="#D6E4EE" /><Cloud x={820} y={240} s={0.65} o={0.9} shade="#D6E4EE" /><Cloud x={520} y={420} s={0.45} o={0.8} shade="#D6E4EE" />
        <Birds t={t} y={380} n={5} c="#3A4A5A" />
        {/* distant peaks */}
        {[[90, 640, 230], [300, 660, 170], [760, 650, 210], [980, 640, 250], [560, 668, 90]].map(([x, y, h], i) => (
          <g key={i}>
            <path d={`M${x - h * 1.2} ${y + 30} L${x - h * 0.6} ${y - h * 0.45} L${x - h * 0.4} ${y - h * 0.38} L${x - h * 0.12} ${y - h * 0.9} L${x} ${y - h} L${x + h * 0.3} ${y - h * 0.62} L${x + h * 0.55} ${y - h * 0.55} L${x + h * 1.2} ${y + 30} Z`} fill="#C9A27E" />
            <path d={`M${x} ${y - h} L${x + h * 0.3} ${y - h * 0.62} L${x + h * 0.55} ${y - h * 0.55} L${x + h * 1.2} ${y + 30} L${x + h * 0.15} ${y + 30} L${x + h * 0.05} ${y - h * 0.4} Z`} fill="#A47A55" />
            <path d={`M${x - h * 0.6} ${y - h * 0.45} L${x - h * 0.3} ${y + 30} L${x - h * 0.45} ${y + 30} Z`} fill="#B48C66" opacity={0.7} />
            <path d={`M${x - h * 0.12} ${y - h * 0.9} L${x} ${y - h} L${x + h * 0.1} ${y - h * 0.84} L${x + h * 0.02} ${y - h * 0.8} L${x - h * 0.06} ${y - h * 0.84} Z`} fill="#F4EFE6" opacity={0.9} />
          </g>
        ))}
        <path d={ridge(690, 60, 17, 11, 760)} fill="#9DB574" />
        <Mist t={t} y={690} u="cf" o={0.55} />
        <rect x={-50} y={680} width={W + 100} height={1300} fill="url(#cf-land)" />
        {/* web of thin streams */}
        {CREEKS.map((c, i) => <path key={i} d={c.d} fill="none" stroke={DEEP} strokeWidth={c.w} strokeLinecap="round" opacity={0.75} />)}
        <RiverBody pts={MAIN} t={t} u="main" />
        {TRIBS.map((tr, j) => {
          const p = e01((lt - tr.at) / 1.1);
          return (
            <g key={tr.id}>
              <defs>
                <mask id={`cm-${tr.id}`} maskUnits="userSpaceOnUse" x={-200} y={0} width={1500} height={2100}>
                  <path d={centre(tr.pts)} fill="none" stroke="#fff" strokeWidth={260} pathLength={1} strokeDasharray={`${p} 1`} strokeLinecap="round" />
                </mask>
              </defs>
              <g opacity={0.35 + 0.65 * Math.min(1, p * 3)}>
                {/* dry bed before the water arrives */}
                <path d={ribbon(tr.pts.map(([x, y, w]) => [x, y, w * 1.16]))} fill="#D9C58E" opacity={0.9} />
              </g>
              <g mask={`url(#cm-${tr.id})`}><RiverBody pts={tr.pts} t={t} u={tr.id} /></g>
              {TRIB_CREEKS[j].map((c, i) => <path key={i} d={c.d} fill="none" stroke={DEEP} strokeWidth={c.w} strokeLinecap="round" opacity={0.8 * e01((p - 0.3) / 0.5)} />)}
              {(() => { const e = tr.pts[tr.pts.length - 1]; return <Falls x={e[0]} y={e[1]} w={e[2] * 1.1} t={t} o={e01((p - 0.85) / 0.15)} />; })()}
            </g>
          );
        })}
        {TREES.map((tr, i) => <RoundTree key={i} x={tr.x} y={tr.y} s={tr.s} c="#2F6B2E" hl="#6FAE4A" t={t} />)}
      </g>
      {/* labels (screen space, follow the zoom) */}
      {TRIBS.map((tr) => {
        const o = e01((lt - tr.at - 0.7) / 0.4);
        const x = 540 + (tr.lab[0] - 540) * z, y = 960 + (tr.lab[1] - 960) * z;
        return (
          <g key={tr.id} opacity={o} transform={`translate(${x} ${y}) scale(${0.85 + 0.15 * o})`}>
            <rect x={-150} y={-62} width={300} height={112} rx={16} fill="rgba(10,12,14,.84)" />
            <rect x={-150} y={44} width={300} height={6} fill="#FFD23F" />
            <text x={0} y={-14} textAnchor="middle" fontFamily={TE} fontWeight={800} fontSize={40} fill="#FFD23F">{tr.te}</text>
            <text x={0} y={30} textAnchor="middle" fontFamily='"Inter Display", sans-serif' fontWeight={900} fontSize={38} letterSpacing={3} fill="#FFFFFF">{tr.en}</text>
          </g>
        );
      })}
      {(() => {
        const o = e01((lt - 0.2) / 0.5);
        return (
          <g opacity={o} transform={`translate(${540 + (420 - 540) * z} ${960 + (1720 - 960) * z})`}>
            <text x={0} y={0} textAnchor="middle" fontFamily='"Inter Display", sans-serif' fontWeight={900} fontSize={46} letterSpacing={8} fill="#FFFFFF" stroke="#0B3B6B" strokeWidth={8} paintOrder="stroke">GODAVARI</text>
          </g>
        );
      })()}
    </Full>
  );
};

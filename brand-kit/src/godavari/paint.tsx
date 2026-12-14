import React from 'react';
import {continueRender, delayRender, staticFile} from 'remotion';

// Painted "anime" building blocks for the Godavari video. Everything is drawn in 1080x1920.
export const W = 1080, H = 1920;
export const TE = '"Noto Sans Telugu", "Inter Display", sans-serif';
export const e01 = (x: number) => { const c = Math.max(0, Math.min(1, x)); return c * c * (3 - 2 * c); };
export const rnd = (i: number, s = 1) => { const x = Math.sin(i * 127.1 * s + s * 311.7) * 43758.5453; return x - Math.floor(x); };

// Telugu font (Noto Sans Telugu, SIL OFL) loaded once before rendering
let fontReady: Promise<void> | null = null;
export const useTeluguFont = () => {
  const [handle] = React.useState(() => delayRender('Telugu font'));
  React.useEffect(() => {
    if (!fontReady) {
      const f = new FontFace('Noto Sans Telugu', `url(${staticFile('fonts/NotoSansTelugu.ttf')})`, {weight: '100 900'});
      fontReady = f.load().then((ff) => { document.fonts.add(ff); });
    }
    fontReady.then(() => continueRender(handle)).catch(() => continueRender(handle));
  }, [handle]);
};

export const Full: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
  <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" preserveAspectRatio="xMidYMid slice" style={{position: 'absolute', inset: 0, ...style}}>{children}</svg>
);

// a ridge line across the screen: base y, amplitude, seed -> filled mountain layer down to the bottom
export const ridge = (y: number, amp: number, seed: number, n = 9, bottom = H + 50) => {
  const pts: [number, number][] = [];
  for (let i = 0; i <= n; i++) pts.push([(i / n) * (W + 200) - 100, y - amp * (0.35 + 0.65 * rnd(i, seed)) * (i % 2 ? 1 : 0.55)]);
  let d = `M-100 ${bottom} L${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
    d += ` Q${(x0 + x1) / 2} ${Math.min(y0, y1) - amp * 0.15} ${x1} ${y1}`;
  }
  return d + ` L${W + 100} ${bottom} Z`;
};

// a river ribbon from centre points [x, y, width]
export const ribbon = (pts: [number, number, number][]) => {
  const L: [number, number][] = [], R: [number, number][] = [];
  pts.forEach(([x, y, w], i) => {
    const [ax, ay] = pts[Math.max(0, i - 1)], [bx, by] = pts[Math.min(pts.length - 1, i + 1)];
    const dx = bx - ax, dy = by - ay, l = Math.hypot(dx, dy) || 1;
    const nx = -dy / l, ny = dx / l;
    L.push([x + (nx * w) / 2, y + (ny * w) / 2]); R.push([x - (nx * w) / 2, y - (ny * w) / 2]);
  });
  const sm = (p: [number, number][]) => p.map(([x, y], i) => (i === 0 ? `M${x} ${y}` : `L${x} ${y}`)).join(' ');
  return sm(L) + ' ' + R.reverse().map(([x, y]) => `L${x} ${y}`).join(' ') + ' Z';
};
export const centre = (pts: [number, number, number][]) => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' ');
// smooth a few control points into many points (Catmull-Rom)
export const smooth = (c: [number, number, number][], per = 12): [number, number, number][] => {
  const out: [number, number, number][] = [];
  for (let i = 0; i < c.length - 1; i++) {
    const p0 = c[Math.max(0, i - 1)], p1 = c[i], p2 = c[i + 1], p3 = c[Math.min(c.length - 1, i + 2)];
    for (let k = 0; k < per; k++) {
      const t = k / per, t2 = t * t, t3 = t2 * t;
      const f = (a: number, b: number, cc: number, d: number) => 0.5 * (2 * b + (-a + cc) * t + (2 * a - 5 * b + 4 * cc - d) * t2 + (-a + 3 * b - 3 * cc + d) * t3);
      out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1]), f(p0[2], p1[2], p2[2], p3[2])]);
    }
  }
  out.push(c[c.length - 1]);
  return out;
};

// water: base gradient + moving highlight streaks along the river
export const Water: React.FC<{pts: [number, number, number][]; t: number; u: string; deep?: string; light?: string; glow?: string}> = ({pts, t, u, deep = '#2E8C8C', light = '#7FD6CF', glow}) => (
  <>
    <defs>
      <linearGradient id={`wg-${u}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={light} /><stop offset="1" stopColor={deep} /></linearGradient>
    </defs>
    <path d={ribbon(pts.map(([x, y, w]) => [x, y, w * 1.18]))} fill="#E8D7A8" opacity={0.85} />
    <path d={ribbon(pts)} fill={`url(#wg-${u})`} />
    {glow && <path d={ribbon(pts.map(([x, y, w]) => [x, y, w * 0.45]))} fill={glow} opacity={0.35} />}
    {[0, 1, 2].map((k) => (
      <path key={k} d={centre(pts.map(([x, y, w]) => [x + (k - 1) * w * 0.22, y, w]))} fill="none" stroke="#FFFFFF" strokeWidth={3 + k} strokeLinecap="round"
        strokeDasharray={`${40 + k * 30} ${120 + k * 60}`} strokeDashoffset={-t * (120 + k * 40)} opacity={0.55} />
    ))}
  </>
);

export const Cloud: React.FC<{x: number; y: number; s?: number; light?: string; shade?: string; o?: number}> = ({x, y, s = 1, light = '#FFFFFF', shade = '#F2C7A8', o = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    {[[-120, 20, 70], [-50, -10, 90], [40, -30, 100], [130, 10, 75], [0, 30, 90]].map(([cx, cy, r], i) => <circle key={i} cx={cx} cy={cy + 10} r={r} fill={shade} />)}
    {[[-120, 10, 66], [-50, -22, 86], [40, -42, 96], [130, 0, 70], [0, 18, 84]].map(([cx, cy, r], i) => <circle key={i} cx={cx} cy={cy} r={r} fill={light} />)}
  </g>
);
export const Pine: React.FC<{x: number; y: number; s?: number; c?: string; hl?: string}> = ({x, y, s = 1, c = '#1F4D2C', hl = '#2E6B3A'}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-5} y={-20} width={10} height={24} fill="#3A2A1A" />
    {[0, 1, 2].map((k) => <path key={k} d={`M0 ${-120 + k * 30} L${-36 - k * 8} ${-50 + k * 20} L${36 + k * 8} ${-50 + k * 20} Z`} fill={c} />)}
    <path d="M0 -120 L14 -60 L0 -70 Z" fill={hl} />
  </g>
);
export const RoundTree: React.FC<{x: number; y: number; s?: number; c?: string; hl?: string; t?: number}> = ({x, y, s = 1, c = '#2F6B2E', hl = '#5E9E3E', t = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${1.5 * Math.sin(t * 1.2 + x)})`}>
    <rect x={-7} y={-40} width={14} height={44} fill="#4A3220" />
    <circle cx={-26} cy={-60} r={34} fill={c} /><circle cx={24} cy={-62} r={34} fill={c} /><circle cx={0} cy={-90} r={40} fill={c} />
    <circle cx={-8} cy={-100} r={18} fill={hl} opacity={0.8} />
  </g>
);
export const Palm: React.FC<{x: number; y: number; s?: number; c?: string; t?: number}> = ({x, y, s = 1, c = '#1E3A20', t = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${2 * Math.sin(t + x)})`}>
    <path d="M0 0 C8 -120 -8 -220 6 -300" stroke={c} strokeWidth={14} fill="none" />
    {[-70, -30, 10, 50, 90, 130].map((a) => <path key={a} d="M6 -300 C50 -320 100 -300 130 -250" stroke={c} strokeWidth={14} fill="none" transform={`rotate(${a} 6 -300)`} />)}
  </g>
);
export const Birds: React.FC<{t: number; y: number; n?: number; c?: string; speed?: number}> = ({t, y, n = 5, c = '#3A2A2A', speed = 70}) => (
  <>
    {Array.from({length: n}).map((_, i) => {
      const x = ((t * speed + i * 140) % 1400) - 160, yy = y + i * 34 + 10 * Math.sin(t * 2 + i), f = 10 * Math.sin(t * 9 + i);
      return <path key={i} d={`M${x - 22} ${yy - f} Q${x - 10} ${yy - 8} ${x} ${yy} Q${x + 10} ${yy - 8} ${x + 22} ${yy - f}`} stroke={c} strokeWidth={4} fill="none" />;
    })}
  </>
);
export const Mist: React.FC<{t: number; y: number; o?: number; c?: string; speed?: number; u: string}> = ({t, y, o = 0.5, c = '#FFFFFF', speed = 18, u}) => (
  <>
    <defs><filter id={`mb-${u}`} x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="30" /></filter></defs>
    <g filter={`url(#mb-${u})`} opacity={o}>
      {[0, 1, 2, 3].map((i) => <ellipse key={i} cx={((t * speed + i * 420) % 1700) - 300} cy={y + (i % 2) * 40} rx={360} ry={50} fill={c} />)}
    </g>
  </>
);

// a South Indian temple: gopuram tower + mandapam
export const Temple: React.FC<{x: number; y: number; s?: number; c?: string; trim?: string; lights?: number; t?: number}> = ({x, y, s = 1, c = '#F2E3C4', trim = '#C7853E', lights = 0, t = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-200} y={-90} width={400} height={90} fill={c} />
    {Array.from({length: 7}).map((_, i) => <rect key={i} x={-185 + i * 60} y={-80} width={16} height={80} fill={trim} opacity={0.6} />)}
    <rect x={-215} y={-108} width={430} height={22} fill={trim} />
    <g transform="translate(-60 -108)">
      {Array.from({length: 6}).map((_, i) => {
        const w = 150 - i * 20, h = 46;
        return <g key={i}><rect x={60 - w / 2} y={-(i + 1) * h} width={w} height={h} fill={i % 2 ? c : '#EAD4A8'} /><rect x={60 - w / 2 - 6} y={-(i + 1) * h} width={w + 12} height={8} fill={trim} /></g>;
      })}
      <path d="M10 -276 Q60 -330 110 -276 Z" fill={trim} />
      {[30, 60, 90].map((k) => <circle key={k} cx={k} cy={-286} r={7} fill="#F2C14E" />)}
      <rect x={45} y={-60} width={30} height={60} rx={14} fill="#5A3A20" />
    </g>
    <path d="M130 -108 L130 -170 Q130 -200 160 -200 Q190 -200 190 -170 L190 -108 Z" fill="#EAD4A8" />
    <path d="M160 -200 L160 -226" stroke={trim} strokeWidth={6} />
    {lights > 0 && Array.from({length: 9}).map((_, i) => <circle key={i} cx={-180 + i * 45} cy={-10} r={6} fill="#FFD27A" opacity={lights * (0.7 + 0.3 * Math.sin(t * 5 + i))} />)}
  </g>
);

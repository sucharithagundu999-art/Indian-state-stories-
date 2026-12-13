import React from 'react';

// Shared bits for the full-screen "world" scenes of the 18-GI video. Every scene is drawn in 1080x1920
// and fills the whole frame (no flat background). `t` = global seconds (idle motion), `lt` = seconds since
// the scene started (build-up), `u` = unique id suffix for SVG defs (a scene can be on screen twice).
export type SceneProps = {t: number; lt: number; u: string};
export const W = 1080, H = 1920;
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const ease = (x: number) => { const c = clamp01(x); return c * c * (3 - 2 * c); };
export const dash = (p: number) => ({pathLength: 1, strokeDasharray: '1 1', strokeDashoffset: 1 - clamp01(p)});

export const Full: React.FC<{children: React.ReactNode}> = ({children}) => (
  <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" preserveAspectRatio="xMidYMid slice" style={{position: 'absolute', inset: 0}}>
    {children}
  </svg>
);

// soft moving folds over cloth
export const Folds: React.FC<{t: number; u: string; w?: number; o?: number; speed?: number}> = ({t, u, w = 300, o = 1, speed = 40}) => (
  <>
    <defs>
      <linearGradient id={`fold-${u}`} gradientUnits="userSpaceOnUse" x1={0} y1={0} x2={w} y2={0} spreadMethod="repeat"
        gradientTransform={`translate(${(t * speed) % w} 0)`}>
        <stop offset="0" stopColor="#000" stopOpacity={0.28 * o} />
        <stop offset="0.45" stopColor="#FFF" stopOpacity={0.1 * o} />
        <stop offset="0.6" stopColor="#FFF" stopOpacity={0.14 * o} />
        <stop offset="1" stopColor="#000" stopOpacity={0.28 * o} />
      </linearGradient>
    </defs>
    <rect x={-200} y={-200} width={W + 400} height={H + 400} fill={`url(#fold-${u})`} />
  </>
);

// a bright diagonal shine sweeping across (metal, silk, lacquer)
export const Shine: React.FC<{t: number; u: string; period?: number; o?: number; width?: number}> = ({t, u, period = 2.4, o = 0.45, width = 260}) => {
  const ph = (t % period) / period;
  return (
    <>
      <defs>
        <linearGradient id={`sh-${u}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#FFF" stopOpacity={0} />
          <stop offset="0.5" stopColor="#FFF" stopOpacity={o} />
          <stop offset="1" stopColor="#FFF" stopOpacity={0} />
        </linearGradient>
      </defs>
      <rect x={-700 + ph * 2600} y={-600} width={width} height={3200} fill={`url(#sh-${u})`} transform="rotate(22 540 960)" style={{mixBlendMode: 'screen'}} />
    </>
  );
};

export const Sparkle: React.FC<{x: number; y: number; t: number; ph?: number; r?: number; c?: string}> = ({x, y, t, ph = 0, r = 16, c = '#FFFFFF'}) => {
  const a = Math.max(0, Math.sin(t * 3.4 + ph));
  return <path transform={`translate(${x} ${y}) scale(${a})`} d={`M0 ${-r} L${r * 0.22} ${-r * 0.22} L${r} 0 L${r * 0.22} ${r * 0.22} L0 ${r} L${-r * 0.22} ${r * 0.22} L${-r} 0 L${-r * 0.22} ${-r * 0.22} Z`} fill={c} />;
};
export const Sparkles: React.FC<{t: number; n?: number; seed?: number; c?: string; r?: number; box?: [number, number, number, number]}> = ({t, n = 14, seed = 1, c, r = 16, box = [40, 200, 1000, 1700]}) => (
  <>
    {Array.from({length: n}).map((_, i) => {
      const h1 = Math.abs(Math.sin((i + 1) * 12.9898 * seed)) % 1, h2 = Math.abs(Math.sin((i + 1) * 78.233 * seed)) % 1;
      return <Sparkle key={i} x={box[0] + h1 * box[2]} y={box[1] + h2 * box[3]} t={t} ph={i * 1.7} r={r * (0.6 + h2 * 0.8)} c={c} />;
    })}
  </>
);

export const Flame: React.FC<{x: number; y: number; size?: number; t: number; ph?: number}> = ({x, y, size = 1, t, ph = 0}) => {
  const f = 1 + 0.1 * Math.sin(t * 17 + ph) + 0.06 * Math.sin(t * 29 + ph * 2);
  return (
    <g transform={`translate(${x} ${y}) scale(${size} ${size * f}) skewX(${4 * Math.sin(t * 7 + ph)})`}>
      <path d="M0 0 C-30 -10 -28 -50 0 -92 C28 -50 30 -10 0 0 Z" fill="#FF6A13" />
      <path d="M0 -2 C-20 -10 -18 -38 0 -66 C18 -38 20 -10 0 -2 Z" fill="#FFA62B" />
      <path d="M0 -4 C-10 -10 -9 -26 0 -40 C9 -26 10 -10 0 -4 Z" fill="#FFE27A" />
    </g>
  );
};

// pseudo-random 0..1, stable
export const rnd = (i: number, s = 1) => { const x = Math.sin(i * 127.1 * s + s * 311.7) * 43758.5453; return x - Math.floor(x); };

import React from 'react';

// Faceless silhouette people for the Nasha Mukt Yuva story. Feet at (0,0), about 190 units tall.
// Angles are in degrees from hanging straight down (positive = swings forward/right).
export type Pose = {armL?: number; armR?: number; legL?: number; legR?: number; lean?: number; head?: number; sit?: boolean};
const limb = (x: number, y: number, a: number, len: number) => [x + len * Math.sin((a * Math.PI) / 180), y + len * Math.cos((a * Math.PI) / 180)];

export const Person: React.FC<{x: number; y: number; s?: number; pose?: Pose; body?: string; shirt?: string; cap?: string; bat?: boolean; flip?: boolean; glow?: string}> = ({
  x, y, s = 1, pose = {}, body = '#15110F', shirt, cap, bat, flip, glow,
}) => {
  const {armL = 8, armR = -8, legL = 6, legR = -6, lean = 0, head = 0, sit} = pose;
  const hipY = sit ? -50 : -78, shY = hipY - 64;
  const [lx, ly] = sit ? [40, -50] : limb(-8, hipY, legL, 78);
  const [rx, ry] = sit ? [46, -52] : limb(8, hipY, legR, 78);
  const [ax, ay] = limb(-14, shY + 6, armL, 62);
  const [bx, by] = limb(14, shY + 6, armR, 62);
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s}) rotate(${lean} 0 ${hipY})`}>
      {glow && <ellipse cx={0} cy={hipY - 20} rx={70} ry={120} fill={glow} opacity={0.35} />}
      <g stroke={body} strokeLinecap="round" fill="none">
        {sit ? (
          <>
            <path d={`M-8 ${hipY} L40 ${hipY} L40 0`} strokeWidth={22} />
            <path d={`M8 ${hipY} L52 ${hipY} L52 0`} strokeWidth={22} />
          </>
        ) : (
          <>
            <line x1={-8} y1={hipY} x2={lx} y2={ly} strokeWidth={22} />
            <line x1={8} y1={hipY} x2={rx} y2={ry} strokeWidth={22} />
          </>
        )}
        <line x1={-14} y1={shY + 6} x2={ax} y2={ay} strokeWidth={17} />
      </g>
      <rect x={-26} y={shY} width={52} height={hipY - shY + 8} rx={20} fill={shirt ?? body} />
      <line x1={14} y1={shY + 6} x2={bx} y2={by} stroke={body} strokeWidth={17} strokeLinecap="round" />
      {bat && <line x1={bx} y1={by} x2={bx + 18} y2={by - 110} stroke="#E8C48A" strokeWidth={14} strokeLinecap="round" />}
      <g transform={`rotate(${head} 0 ${shY})`}>
        <rect x={-7} y={shY - 14} width={14} height={16} fill={body} />
        <circle cx={0} cy={shY - 32} r={23} fill={body} />
        {cap && <path d={`M-24 ${shY - 36} C-22 ${shY - 62} 22 ${shY - 62} 24 ${shY - 36} L46 ${shY - 34} L24 ${shY - 30} Z`} fill={cap} />}
      </g>
    </g>
  );
};

// a mother in a saree with the pallu over her head
export const Mother: React.FC<{x: number; y: number; s?: number; c?: string}> = ({x, y, s = 1, c = '#15110F'}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill={c}>
    <path d="M-50 0 L-30 -120 L30 -120 L50 0 Z" />
    <path d="M-30 -120 C-40 -170 -30 -200 0 -205 C30 -200 40 -170 30 -120 Z" />
    <circle cx={0} cy={-180} r={22} />
    <path d="M-34 -150 C-36 -200 36 -200 34 -150 C30 -190 -30 -190 -34 -150 Z" />
    <path d="M24 -140 L46 -90" stroke={c} strokeWidth={14} strokeLinecap="round" />
  </g>
);

export const Stadium: React.FC<{x: number; y: number; s?: number; lit?: number; t: number}> = ({x, y, s = 1, lit = 0, t}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {lit > 0 && [-110, 110].map((px) => (
      <path key={px} d={`M${px} -120 L${px * 0.2 - 60} 30 L${px * 0.2 + 60} 30 Z`} fill="#FFF4B8" opacity={0.28 * lit * (0.85 + 0.15 * Math.sin(t * 6 + px))} />
    ))}
    <ellipse cx={0} cy={0} rx={120} ry={48} fill="#3B3F46" />
    <ellipse cx={0} cy={-8} rx={108} ry={38} fill="#8A8F96" />
    <ellipse cx={0} cy={-4} rx={72} ry={22} fill={lit > 0 ? '#4CAF50' : '#5E6B5A'} />
    <rect x={-6} y={-12} width={12} height={16} fill="#E8D7A8" />
    {[-110, 110].map((px) => (
      <g key={px}>
        <line x1={px} y1={-10} x2={px} y2={-120} stroke="#3B3F46" strokeWidth={6} />
        <rect x={px - 18} y={-134} width={36} height={16} rx={4} fill={lit > 0 ? '#FFF4B8' : '#6B6F76'} />
      </g>
    ))}
  </g>
);

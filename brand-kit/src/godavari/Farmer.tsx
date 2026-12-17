import React from 'react';

// Realistic-proportioned farmers seen from the side (facing right), feet at (0,0), about 340 units tall at s=1.
// kind: 'man' (shirt, dhoti tucked to the knee, head towel, moustache) or 'woman' (saree with pallu, bun, bangles).
// pose: 'stand' | 'bend' (transplanting paddy, hand in the water) | 'carry' (pot on the head) | 'row'.
export type FarmerProps = {
  x: number; y: number; s?: number; kind?: 'man' | 'woman'; pose?: 'stand' | 'bend' | 'carry' | 'row';
  t?: number; seed?: number; cloth?: string; cloth2?: string; skin?: string; flip?: boolean; wet?: boolean;
};
const shade = (hex: string, k: number) => {
  const n = parseInt(hex.slice(1), 16), f = (c: number) => Math.max(0, Math.min(255, Math.round(c * k)));
  return `#${[(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => f(c).toString(16).padStart(2, '0')).join('')}`;
};

const Arm: React.FC<{a: number; e: number; sleeve: string; skin: string; hold?: React.ReactNode; bangles?: boolean}> = ({a, e, sleeve, skin, hold, bangles}) => (
  <g transform={`rotate(${a})`}>
    <path d="M-9 0 L9 0 L8 58 L-8 58 Z" fill={skin} />
    <path d="M-11 -4 L11 -4 L10 30 L-10 30 Z" fill={sleeve} />
    <circle cy={0} r={11} fill={sleeve} />
    <g transform={`translate(0 58) rotate(${e})`}>
      <circle r={8} fill={skin} />
      <path d="M-7 0 L7 0 L6 52 L-6 52 Z" fill={skin} />
      {bangles && [42, 47].map((y) => <rect key={y} x={-8} y={y} width={16} height={4} rx={2} fill={y === 42 ? '#2E8B57' : '#E0A526'} />)}
      <ellipse cx={1} cy={60} rx={8} ry={11} fill={shade(skin, 0.92)} />
      <path d="M5 54 q6 6 2 14" stroke={shade(skin, 0.75)} strokeWidth={3} fill="none" />
      {hold && <g transform="translate(0 66)">{hold}</g>}
    </g>
  </g>
);

const Head: React.FC<{kind: 'man' | 'woman'; skin: string; cloth: string; cloth2: string; tilt?: number}> = ({kind, skin, cloth, cloth2, tilt = 0}) => (
  <g transform={`rotate(${tilt})`}>
    {/* neck */}
    <path d="M-8 0 L8 0 L9 -18 L-7 -18 Z" fill={shade(skin, 0.85)} />
    <g transform="translate(2 -40)">
      {kind === 'woman' && <ellipse cx={-22} cy={-4} rx={14} ry={12} fill="#1A1210" />}
      {/* skull + face in profile */}
      <path d="M-22 -6 C-24 -30 -4 -38 10 -32 C22 -27 26 -16 25 -6 L30 2 L25 5 L26 12 C24 20 16 24 8 24 L-6 24 C-16 18 -22 8 -22 -6 Z" fill={skin} />
      <path d="M-22 -6 C-22 8 -16 18 -6 24 L-2 24 C-12 14 -14 4 -12 -8 Z" fill={shade(skin, 0.82)} />
      <ellipse cx={-6} cy={0} rx={5} ry={8} fill={shade(skin, 0.8)} />
      {/* eye, brow, nose, mouth */}
      <path d="M12 -6 q5 -3 9 0" stroke="#1A1210" strokeWidth={2.4} fill="none" />
      <ellipse cx={17} cy={-2} rx={3.2} ry={2.2} fill="#FFFFFF" />
      <circle cx={18.5} cy={-2} r={1.8} fill="#1A1210" />
      <path d="M20 14 q4 1 6 -1" stroke={shade(skin, 0.55)} strokeWidth={2} fill="none" />
      {kind === 'man' && <path d="M14 9 q7 -2 13 2 q-6 3 -13 1 Z" fill="#1A1210" />}
      {kind === 'woman' && <circle cx={13} cy={-12} r={2.4} fill="#C0392B" />}
      {/* hair */}
      {kind === 'man'
        ? <path d="M-22 -6 C-24 -30 -4 -38 10 -32 C18 -29 22 -24 22 -18 C10 -24 -4 -22 -14 -10 Z" fill="#1A1210" />
        : <path d="M-23 -4 C-25 -32 -2 -40 12 -32 C20 -28 23 -22 22 -16 C8 -24 -6 -20 -14 -6 L-16 10 Z" fill="#1A1210" />}
      {/* head towel / pallu over the head */}
      {kind === 'man' && (
        <g>
          <path d="M-26 -14 C-26 -40 0 -46 16 -38 C26 -33 27 -22 24 -16 C10 -22 -8 -22 -26 -14 Z" fill={cloth2} />
          <path d="M-24 -22 C-8 -30 8 -30 22 -24" stroke={shade(cloth2, 0.8)} strokeWidth={3} fill="none" />
          <path d="M-26 -16 C-34 -10 -36 4 -32 14 L-26 12 C-28 4 -26 -6 -22 -12 Z" fill={cloth2} />
        </g>
      )}
      {kind === 'woman' && <path d="M-30 -10 C-30 -38 -6 -46 10 -38 C20 -34 22 -26 20 -22 C4 -28 -14 -22 -22 -6 L-26 30 L-36 26 Z" fill={cloth2} opacity={0.95} />}
    </g>
  </g>
);

export const Farmer: React.FC<FarmerProps> = ({x, y, s = 1, kind = 'man', pose = 'stand', t = 0, seed = 0, cloth, cloth2, skin = '#7A4A2C', flip, wet}) => {
  const ph = t * 2.4 + seed * 1.7, sw = Math.sin(ph);
  const lean = pose === 'bend' ? 68 + 4 * sw : pose === 'row' ? 12 + 8 * sw : 2;
  const shirt = cloth ?? (kind === 'man' ? '#E8E2D4' : '#C0392B');
  const drape = cloth2 ?? (kind === 'man' ? '#B8462E' : '#E0A526');
  const dhoti = kind === 'man' ? '#F4F0E6' : shirt;
  const armA = pose === 'bend' ? -lean + 8 + 16 * sw : pose === 'carry' ? -170 : pose === 'row' ? -70 + 25 * sw : 12 + 4 * sw;
  const armB = pose === 'bend' ? -lean + 28 - 10 * sw : pose === 'carry' ? 10 : pose === 'row' ? -60 + 25 * sw : -10;
  const elbA = pose === 'carry' ? -40 : pose === 'bend' ? -10 : pose === 'row' ? -50 : -12;
  const seedlings = <g>{[-8, 0, 8].map((d) => <path key={d} d={`M0 0 q${d} -14 ${d * 1.6} -26`} stroke="#5E9A2A" strokeWidth={3} fill="none" />)}</g>;
  const hipY = -150;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      {/* back leg */}
      <g transform={`translate(-4 ${hipY}) rotate(${pose === 'bend' ? -10 : 4})`}>
        <path d="M-10 0 L10 0 L9 140 L-7 140 Z" fill={shade(skin, 0.85)} />
        <path d="M-7 140 L16 140 L18 150 L-8 150 Z" fill={shade(skin, 0.8)} />
      </g>
      {/* skirt of the dhoti / saree */}
      {kind === 'man'
        ? <path d={`M-22 ${hipY - 4} L24 ${hipY - 4} L${pose === 'bend' ? 30 : 22} ${hipY + 70} L${pose === 'bend' ? -24 : -20} ${hipY + 70} Z`} fill={dhoti} />
        : <path d={`M-24 ${hipY - 4} L26 ${hipY - 4} C34 ${hipY + 60} 36 ${hipY + 110} ${pose === 'bend' ? 38 : 30} ${hipY + 128} L${pose === 'bend' ? -30 : -26} ${hipY + 128} C-28 ${hipY + 90} -28 ${hipY + 50} -24 ${hipY - 4} Z`} fill={shirt} />}
      {kind === 'man' && <path d={`M-4 ${hipY} L8 ${hipY + 66}`} stroke="#D8D0BE" strokeWidth={4} />}
      {kind === 'woman' && [0, 1, 2].map((k) => <path key={k} d={`M${-10 + k * 12} ${hipY + 10} L${-14 + k * 16} ${hipY + 124}`} stroke={shade(shirt, 0.8)} strokeWidth={3} />)}
      {kind === 'woman' && <rect x={-28} y={hipY + 116} width={64} height={10} fill={drape} />}
      {/* front leg */}
      <g transform={`translate(6 ${hipY}) rotate(${pose === 'bend' ? 14 : -3})`}>
        <path d="M-10 70 L10 70 L9 140 L-7 140 Z" fill={skin} />
        <path d="M-7 140 L18 140 L20 150 L-8 150 Z" fill={shade(skin, 0.9)} />
      </g>
      {wet && <ellipse cx={0} cy={0} rx={60} ry={9} fill="#FFFFFF" opacity={0.35} />}
      {/* torso, head, arms pivot at the hip */}
      <g transform={`translate(0 ${hipY}) rotate(${lean})`}>
        <g>
          {/* back arm */}
          <g transform="translate(-2 -112)"><Arm a={armB} e={elbA + 6} sleeve={shade(shirt, 0.8)} skin={shade(skin, 0.85)} hold={pose === 'bend' ? seedlings : undefined} bangles={kind === 'woman'} /></g>
          {/* torso */}
          <path d="M-24 0 C-28 -50 -26 -90 -18 -118 L18 -118 C26 -92 28 -50 24 0 Z" fill={shirt} />
          <path d="M-24 0 C-28 -50 -26 -90 -18 -118 L-8 -118 C-14 -80 -16 -40 -12 0 Z" fill={shade(shirt, 0.85)} />
          {kind === 'man' && <>
            <path d="M14 -116 L4 -96 L18 -100" fill={shade(shirt, 0.9)} />
            {[-80, -60, -40].map((yy) => <circle key={yy} cx={14} cy={yy} r={2.5} fill="#B8B0A0" />)}
            <path d="M-26 -2 L26 -2" stroke={drape} strokeWidth={8} />
          </>}
          {kind === 'woman' && <>
            {/* pallu across the chest and over the shoulder */}
            <path d="M24 -10 C10 -50 -8 -90 -20 -120 L-6 -122 C6 -90 20 -60 28 -24 Z" fill={drape} />
            <path d="M-20 -120 C-30 -100 -34 -70 -32 -40 L-24 -40 C-24 -70 -20 -100 -12 -118 Z" fill={shade(drape, 0.85)} />
            <path d="M24 -10 C10 -50 -8 -90 -20 -120" stroke={shade(drape, 0.7)} strokeWidth={4} fill="none" />
          </>}
          <g transform="translate(4 -118)"><Head kind={kind} skin={skin} cloth={shirt} cloth2={drape} tilt={pose === 'bend' ? -50 : pose === 'carry' ? 0 : 4} /></g>
          {pose === 'carry' && <g transform="translate(6 -205)"><ellipse cx={0} cy={0} rx={30} ry={6} fill="#E0D2B0" /><path d="M-30 -2 C-36 -40 -20 -56 -10 -58 L10 -58 C20 -56 36 -40 30 -2 Z" fill="#B8742E" /><path d="M-30 -2 C-36 -40 -20 -56 -10 -58 L-2 -58 C-14 -50 -24 -30 -20 -2 Z" fill="#9A5E22" /><rect x={-12} y={-66} width={24} height={10} rx={3} fill="#C8843A" /></g>}
          {/* front arm */}
          <g transform="translate(6 -112)"><Arm a={armA} e={elbA} sleeve={shirt} skin={skin} hold={pose === 'bend' ? seedlings : undefined} bangles={kind === 'woman'} /></g>
        </g>
      </g>
    </g>
  );
};

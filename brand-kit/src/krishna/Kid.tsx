import React from 'react';

// Village children, drawn front-on with a big head (about 240 units tall at s=1, feet at 0,0).
// pose: run | jump | swing | sit | reach | stand | splash (waist-deep, waving)
export type KidPose = 'run' | 'jump' | 'swing' | 'sit' | 'reach' | 'stand' | 'splash';
export type KidProps = {
  x: number; y: number; s?: number; kind?: 'boy' | 'girl'; pose?: KidPose; t?: number; seed?: number;
  shirt?: string; bottom?: string; skin?: string; hair?: string; ribbon?: string; flip?: boolean; look?: number; talk?: boolean;
};
export const shade = (hex: string, k: number) => {
  const n = parseInt(hex.slice(1), 16), f = (c: number) => Math.max(0, Math.min(255, Math.round(c * k)));
  return `#${[(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => f(c).toString(16).padStart(2, '0')).join('')}`;
};

const Limb: React.FC<{x: number; y: number; a: number; len: number; w: number; c: string; end: string; endR: number; sleeve?: string; sleeveLen?: number}> = ({x, y, a, len, w, c, end, endR, sleeve, sleeveLen = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${a})`}>
    <rect x={-w / 2} y={0} width={w} height={len} rx={w / 2} fill={c} />
    {sleeve && <rect x={-w / 2 - 3} y={-4} width={w + 6} height={sleeveLen} rx={(w + 6) / 2} fill={sleeve} />}
    <circle cx={0} cy={len} r={endR} fill={end} />
  </g>
);

export const KidHead: React.FC<{kind: 'boy' | 'girl'; skin: string; hair: string; ribbon: string; t: number; seed: number; look?: number; open?: number}> = ({kind, skin, hair, ribbon, t, seed, look = 0, open = 1}) => {
  const blink = Math.sin(t * 1.7 + seed * 3) > 0.985 ? 0.15 : 1;
  return (
    <g>
      {kind === 'girl' && (
        <>
          {/* two plaits with ribbons */}
          {[-1, 1].map((sd) => (
            <g key={sd}>
              <path d={`M${sd * 34} -8 C${sd * 44} 20 ${sd * 42} 52 ${sd * 36} 74`} stroke={hair} strokeWidth={14} fill="none" strokeLinecap="round" />
              {[14, 34, 54].map((yy) => <path key={yy} d={`M${sd * 34} ${yy} l${sd * 10} 6`} stroke={shade(hair, 1.8)} strokeWidth={2} />)}
              <path d={`M${sd * 36} 72 l${sd * -12} 12 l${sd * 24} 0 Z`} fill={ribbon} />
            </g>
          ))}
        </>
      )}
      <ellipse cx={-40} cy={2} rx={8} ry={11} fill={shade(skin, 0.9)} />
      <ellipse cx={40} cy={2} rx={8} ry={11} fill={shade(skin, 0.9)} />
      <ellipse cx={0} cy={0} rx={40} ry={42} fill={skin} />
      <path d="M-40 4 C-38 30 -20 42 0 42 C-14 36 -30 24 -34 2 Z" fill={shade(skin, 0.88)} />
      {/* hair */}
      {kind === 'boy'
        ? <path d="M-42 0 C-46 -40 -10 -54 14 -48 C36 -44 46 -24 42 2 C38 -14 30 -22 18 -24 C10 -14 -10 -18 -20 -26 C-26 -16 -36 -10 -42 0 Z" fill={hair} />
        : <path d="M-43 6 C-48 -40 -10 -54 14 -48 C38 -42 48 -20 43 6 C40 -14 26 -26 2 -30 L0 -22 L-4 -30 C-24 -28 -38 -16 -43 6 Z" fill={hair} />}
      {kind === 'girl' && <circle cx={-26} cy={-30} r={7} fill={ribbon} />}
      {/* eyes, brows */}
      {[-15, 15].map((ex) => (
        <g key={ex}>
          <ellipse cx={ex + look * 3} cy={2} rx={6.5} ry={8 * blink} fill="#1A1210" />
          {blink > 0.5 && <circle cx={ex + 2 + look * 3} cy={-1} r={2.4} fill="#FFFFFF" />}
          <path d={`M${ex - 8} -13 q8 -5 16 0`} stroke={shade(hair, 1)} strokeWidth={3} fill="none" strokeLinecap="round" />
        </g>
      ))}
      <ellipse cx={-24} cy={16} rx={7} ry={4} fill="#E8857A" opacity={0.45} />
      <ellipse cx={24} cy={16} rx={7} ry={4} fill="#E8857A" opacity={0.45} />
      <path d="M-2 10 q2 5 5 4" stroke={shade(skin, 0.7)} strokeWidth={2.5} fill="none" strokeLinecap="round" />
      {/* happy open mouth */}
      <path d={`M-11 22 Q0 ${24 + 10 * open} 11 22 Q0 ${26} -11 22 Z`} fill="#7A2A22" stroke={shade(skin, 0.6)} strokeWidth={2} />
      {kind === 'girl' && <circle cx={0} cy={-16} r={2.6} fill="#C0392B" />}
    </g>
  );
};

export const Kid: React.FC<KidProps> = ({x, y, s = 1, kind = 'boy', pose = 'stand', t = 0, seed = 0, shirt, bottom, skin = '#8A5534', hair = '#1A1210', ribbon = '#E84A5F', flip, look = 0, talk}) => {
  const ph = t * 7 + seed * 1.9, sw = Math.sin(ph);
  const top = shirt ?? (kind === 'boy' ? '#F2C14E' : '#E85D75');
  const low = bottom ?? (kind === 'boy' ? '#2F5D8A' : shade(top, 0.82));
  let lift = 0, lean = 0, legA = [6, -6], armA = [24, -24], legLen = 86;
  if (pose === 'run') { lift = -10 * Math.abs(sw); lean = 6; legA = [34 * sw, -34 * sw]; armA = [-50 * sw + 10, -50 * -sw - 10]; }
  if (pose === 'jump') { const j = Math.abs(Math.sin(t * 3.2 + seed)); lift = -70 * j; legA = [18 * j + 4, -18 * j - 4]; armA = [150 + 10 * sw, -150 - 10 * sw]; }
  if (pose === 'reach') { lift = -6 - 4 * Math.abs(Math.sin(t * 2 + seed)); armA = [168 + 4 * Math.sin(t * 3), -30]; legA = [4, -4]; }
  if (pose === 'swing') { legA = [10 + 18 * Math.sin(t * 2.2), -10 - 18 * Math.sin(t * 2.2)]; armA = [172, -172]; legLen = 70; }
  if (pose === 'stand') { armA = [18 + 3 * Math.sin(t * 2 + seed), -18 - 3 * Math.sin(t * 2 + seed)]; }
  if (pose === 'splash') { armA = [120 + 50 * Math.sin(t * 5 + seed), -120 - 50 * Math.sin(t * 5 + seed + 1)]; lift = 4 * Math.sin(t * 3 + seed); }
  const hipY = -96;
  const sitting = pose === 'sit';
  return (
    <g transform={`translate(${x} ${y + lift}) scale(${flip ? -s : s} ${s})`}>
      <g transform={`rotate(${lean})`}>
        {/* legs */}
        {!sitting && pose !== 'splash' && [0, 1].map((k) => (
          <Limb key={k} x={k ? 11 : -11} y={hipY + 6} a={legA[k]} len={legLen} w={17} c={skin} end={shade(skin, 0.8)} endR={10} />
        ))}
        {sitting && (
          <g>
            <path d="M-62 -6 C-60 -30 -20 -34 0 -24 C20 -34 60 -30 62 -6 C40 4 -40 4 -62 -6 Z" fill={low} />
            <ellipse cx={-50} cy={-4} rx={13} ry={8} fill={shade(skin, 0.85)} />
            <ellipse cx={50} cy={-4} rx={13} ry={8} fill={shade(skin, 0.85)} />
          </g>
        )}
        <g transform={sitting ? 'translate(0 66)' : undefined}>
          {/* bottom: shorts or frock */}
          {kind === 'boy'
            ? (!sitting && <path d={`M-27 ${hipY - 8} L27 ${hipY - 8} L30 ${hipY + 30} L4 ${hipY + 30} L0 ${hipY + 12} L-4 ${hipY + 30} L-30 ${hipY + 30} Z`} fill={low} />)
            : <path d={`M-25 ${hipY - 40} L25 ${hipY - 40} L${sitting ? 54 : 44} ${hipY + (sitting ? 6 : 34)} L${sitting ? -54 : -44} ${hipY + (sitting ? 6 : 34)} Z`} fill={low} />}
          {kind === 'girl' && <path d={`M${sitting ? -54 : -44} ${hipY + (sitting ? 2 : 28)} L${sitting ? 54 : 44} ${hipY + (sitting ? 2 : 28)}`} stroke={shade(low, 0.7)} strokeWidth={6} />}
          {/* back arm */}
          <Limb x={-25} y={hipY - 62} a={sitting ? 28 : armA[0]} len={sitting ? 56 : 66} w={13} c={skin} end={skin} endR={9} sleeve={top} sleeveLen={24} />
          <Limb x={25} y={hipY - 62} a={sitting ? -28 : armA[1]} len={sitting ? 56 : 66} w={13} c={skin} end={skin} endR={9} sleeve={top} sleeveLen={24} />
          {/* torso */}
          <path d={`M-27 ${hipY - 68} C-30 ${hipY - 40} -28 ${hipY - 20} -26 ${hipY - 4} L26 ${hipY - 4} C28 ${hipY - 20} 30 ${hipY - 40} 27 ${hipY - 68} Q0 ${hipY - 76} -27 ${hipY - 68} Z`} fill={kind === 'girl' ? low : top} />
          {kind === 'girl' && <path d={`M-27 ${hipY - 68} Q0 ${hipY - 76} 27 ${hipY - 68} L24 ${hipY - 44} L-24 ${hipY - 44} Z`} fill={top} />}
          {kind === 'boy' && <path d={`M-10 ${hipY - 72} L0 ${hipY - 58} L10 ${hipY - 72}`} stroke={shade(top, 0.75)} strokeWidth={4} fill="none" />}
          <path d={`M-27 ${hipY - 68} C-30 ${hipY - 40} -28 ${hipY - 20} -26 ${hipY - 4} L-14 ${hipY - 4} C-18 ${hipY - 30} -18 ${hipY - 50} -14 ${hipY - 70} Z`} fill="#000" opacity={0.08} />
          <rect x={-8} y={hipY - 84} width={16} height={14} fill={shade(skin, 0.85)} />
          <g transform={`translate(0 ${hipY - 120}) rotate(${pose === 'run' ? -4 : 2 * Math.sin(t * 1.3 + seed)})`}>
            <KidHead kind={kind} skin={skin} hair={hair} ribbon={ribbon} t={t} seed={seed} look={look} open={talk ? 0.25 + 0.75 * Math.abs(Math.sin(t * 9)) : pose === 'sit' || pose === 'stand' ? 0.4 : 1} />
          </g>
        </g>
      </g>
    </g>
  );
};

// grandfather sitting on a cot, front-on, telling a story with one hand
export const Elder: React.FC<{x: number; y: number; s?: number; t?: number; pose?: 'tell' | 'shoulder' | 'listen'; talk?: boolean}> = ({x, y, s = 1, t = 0, pose = 'tell', talk = true}) => {
  const g = 20 * Math.sin(t * 2.2), skin = '#7A4A2C';
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {/* dhoti over the knees, sitting */}
      <path d="M-70 -10 C-72 -60 -40 -70 0 -66 C40 -70 72 -60 70 -10 L60 60 L-60 60 Z" fill="#F4F0E6" />
      <path d="M-4 -60 L-8 60" stroke="#D8D0BE" strokeWidth={4} />
      <rect x={-58} y={56} width={30} height={14} rx={6} fill={shade(skin, 0.85)} />
      <rect x={28} y={56} width={30} height={14} rx={6} fill={shade(skin, 0.85)} />
      {/* kurta */}
      <path d="M-50 -60 C-56 -120 -50 -160 -36 -176 L36 -176 C50 -160 56 -120 50 -60 Z" fill="#FFFFFF" />
      <path d="M-50 -60 C-56 -120 -50 -160 -36 -176 L-20 -176 C-32 -150 -36 -110 -30 -60 Z" fill="#E8E4DA" />
      {[-150, -130, -110].map((yy) => <circle key={yy} cx={0} cy={yy} r={3} fill="#C8C0B0" />)}
      {/* towel on the shoulder */}
      <path d="M22 -178 C40 -170 52 -150 54 -110 L40 -110 C38 -140 30 -160 14 -172 Z" fill="#C0392B" />
      {/* resting arm */}
      <Limb x={-40} y={-166} a={18} len={100} w={18} c={skin} end={skin} endR={12} sleeve="#FFFFFF" sleeveLen={60} />
      {/* storytelling arm / hand on the child's shoulder / resting */}
      {pose === 'tell' && (
        <g transform="translate(40 -166)">
          <Limb x={0} y={0} a={-40 + g * 0.3} len={56} w={18} c={skin} end={skin} endR={4} sleeve="#FFFFFF" sleeveLen={46} />
          <g transform={`rotate(${-40 + g * 0.3}) translate(0 56) rotate(${-150 + g})`}>
            <rect x={-8} y={0} width={16} height={50} rx={8} fill={skin} />
            <circle cx={0} cy={54} r={12} fill={skin} />
            <rect x={-2} y={56} width={5} height={18} rx={2} fill={skin} />
          </g>
        </g>
      )}
      {pose === 'shoulder' && (
        <g transform="translate(40 -166) rotate(-64)">
          <rect x={-9} y={0} width={18} height={118} rx={9} fill={skin} />
          <rect x={-12} y={-4} width={24} height={60} rx={12} fill="#FFFFFF" />
          <ellipse cx={0} cy={122} rx={16} ry={13} fill={skin} />
        </g>
      )}
      {pose === 'listen' && <Limb x={40} y={-166} a={-18} len={100} w={18} c={skin} end={skin} endR={12} sleeve="#FFFFFF" sleeveLen={60} />}
      <rect x={-10} y={-196} width={20} height={22} fill={shade(skin, 0.85)} />
      {/* head */}
      <g transform="translate(0 -238)">
        <ellipse cx={-42} cy={4} rx={9} ry={12} fill={shade(skin, 0.9)} />
        <ellipse cx={42} cy={4} rx={9} ry={12} fill={shade(skin, 0.9)} />
        <ellipse cx={0} cy={0} rx={42} ry={48} fill={skin} />
        <path d="M-42 4 C-40 34 -22 48 0 48 C-16 40 -32 28 -36 2 Z" fill={shade(skin, 0.88)} />
        <path d="M-44 -2 C-48 -30 -40 -40 -30 -42 C-34 -30 -36 -16 -38 0 Z M44 -2 C48 -30 40 -40 30 -42 C34 -30 36 -16 38 0 Z" fill="#EDEDED" />
        <path d="M-30 -40 C-20 -50 20 -50 30 -40 C20 -46 -20 -46 -30 -40 Z" fill="#DADADA" />
        <path d="M-28 -24 q14 -6 22 0 M6 -24 q14 -6 22 0" stroke="#EDEDED" strokeWidth={5} fill="none" strokeLinecap="round" />
        {[-17, 17].map((ex) => <g key={ex}><circle cx={ex} cy={-6} r={13} fill="rgba(255,255,255,.15)" stroke="#3A2A1A" strokeWidth={3} /><ellipse cx={ex} cy={-6} rx={4.5} ry={5.5} fill="#1A1210" /></g>)}
        <path d="M-4 -6 L4 -6" stroke="#3A2A1A" strokeWidth={3} />
        <path d="M-2 4 q3 8 6 6" stroke={shade(skin, 0.7)} strokeWidth={3} fill="none" />
        <path d="M-26 20 C-14 10 -4 14 0 18 C4 14 14 10 26 20 C16 24 6 22 0 22 C-6 22 -16 24 -26 20 Z" fill="#F2F2F2" />
        <path d={talk ? `M-10 28 Q0 ${32 + 6 * Math.abs(Math.sin(t * 8))} 10 28` : 'M-14 26 Q0 38 14 26'} stroke="#5A2A22" strokeWidth={4} fill="none" strokeLinecap="round" />
        <path d="M-10 -40 L10 -40" stroke="#C0392B" strokeWidth={0} />
        <ellipse cx={0} cy={-30} rx={4} ry={10} fill="#F2F2F2" opacity={0.0} />
        <path d="M-4 -34 L4 -34 L0 -22 Z" fill="#E0A526" opacity={0.9} />
      </g>
    </g>
  );
};

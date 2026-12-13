import React from 'react';
import {Full, Folds, Shine, Sparkles, SceneProps, W, H, ease, clamp01, dash, Flame, rnd} from './kit';

// Full-screen craft scenes. Stylised drawings made for this channel.

// ---------- 5. Karimnagar Silver Filigree: the whole screen is silver wire-work ----------
const FiligreeMotif: React.FC<{sw?: number}> = ({sw = 1}) => {
  const scroll = 'M0 0 C30 -30 70 -20 60 10 C52 30 28 22 34 8';
  const paths = (
    <>
      <circle r={92} />
      <circle r={70} />
      {[0, 90, 180, 270].map((a) => <path key={a} d={scroll} transform={`rotate(${a}) translate(14 -14)`} />)}
      {[45, 135, 225, 315].map((a) => <path key={a} d={scroll} transform={`rotate(${a}) translate(30 -6) scale(.7)`} />)}
      {Array.from({length: 8}).map((_, i) => <ellipse key={i} cx={0} cy={-26} rx={8} ry={18} transform={`rotate(${i * 45})`} />)}
      <circle r={8} />
    </>
  );
  return (
    <>
      <g fill="none" stroke="#3E444B" strokeWidth={9 * sw} strokeLinecap="round">{paths}</g>
      <g fill="none" stroke="#F3F6F9" strokeWidth={4.5 * sw} strokeLinecap="round">{paths}</g>
      {Array.from({length: 24}).map((_, i) => <circle key={i} r={4.5 * sw} cx={81 * Math.cos((i * Math.PI) / 12)} cy={81 * Math.sin((i * Math.PI) / 12)} fill="#FFFFFF" stroke="#3E444B" strokeWidth={2 * sw} />)}
    </>
  );
};
export const FiligreeScene: React.FC<SceneProps> = ({t, lt, u}) => (
  <Full>
    <defs>
      <linearGradient id={`fgb-${u}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#5D646C" /><stop offset="0.5" stopColor="#A9B1BA" /><stop offset="1" stopColor="#4C535A" /></linearGradient>
      <pattern id={`fg-${u}`} width={200} height={200} patternUnits="userSpaceOnUse" patternTransform={`rotate(${t * 2}) scale(${1 + 0.05 * Math.sin(t)})`}>
        <rect width={200} height={200} fill={`url(#fgb-${u})`} />
        <g transform="translate(100 100)"><FiligreeMotif /></g>
        {[[0, 0], [200, 0], [0, 200], [200, 200]].map(([x, y]) => (
          <g key={`${x}${y}`} transform={`translate(${x} ${y})`} fill="none">
            <circle r={18} stroke="#3E444B" strokeWidth={8} /><circle r={18} stroke="#F3F6F9" strokeWidth={4} />
          </g>
        ))}
      </pattern>
    </defs>
    <rect width={W} height={H} fill={`url(#fg-${u})`} />
    <g transform={`translate(540 1080) scale(${3.4 * (0.6 + 0.4 * ease(lt / 0.8))}) rotate(${t * 8})`}>
      <circle r={100} fill="#7D858E" opacity={0.9} />
      <FiligreeMotif sw={0.8} />
    </g>
    <Shine t={t} u={u} o={0.6} period={1.8} />
    <Sparkles t={t} n={22} seed={3} />
  </Full>
);

// ---------- 6. Nirmal Toys: wooden shelves packed with bright painted toys ----------
const Parrot: React.FC = () => (
  <g>
    <path d="M10 40 C30 90 20 130 0 170 C-10 130 -20 90 -10 40 Z" fill="#1E8C7E" />
    <ellipse cx={0} cy={10} rx={42} ry={64} fill="#2FB24F" />
    <circle cx={6} cy={-58} r={32} fill="#36C25A" />
    <path d="M30 -64 C58 -60 58 -30 34 -36 Z" fill="#E0262C" />
    <circle cx={14} cy={-64} r={7} fill="#111" /><circle cx={16} cy={-66} r={2.5} fill="#FFF" />
    <path d="M-30 -20 C-60 20 -40 60 -10 60" fill="none" stroke="#1E8C7E" strokeWidth={10} />
    <rect x={-40} y={70} width={80} height={14} rx={6} fill="#F2B134" />
  </g>
);
const Elephant: React.FC = () => (
  <g>
    <rect x={-70} y={10} width={30} height={70} fill="#8A8F96" /><rect x={40} y={10} width={30} height={70} fill="#8A8F96" />
    <ellipse cx={0} cy={0} rx={100} ry={62} fill="#9EA3AA" />
    <circle cx={-96} cy={-24} r={48} fill="#9EA3AA" />
    <path d="M-130 -10 C-150 40 -140 80 -116 90" fill="none" stroke="#9EA3AA" strokeWidth={22} strokeLinecap="round" />
    <path d="M-40 -58 H60 L50 30 H-30 Z" fill="#D7263D" />
    {[-20, 0, 20, 40].map((x) => <circle key={x} cx={x + 6} cy={-10} r={6} fill="#F2B134" />)}
    <circle cx={-110} cy={-34} r={6} fill="#111" />
    <path d="M-82 -40 C-60 -50 -60 0 -80 6" fill="#B5B9BF" />
  </g>
);
const FruitPlate: React.FC = () => (
  <g>
    <ellipse cx={0} cy={40} rx={110} ry={22} fill="#C0392B" />
    {[[-50, 0, '#F4A300'], [0, -10, '#E94F37'], [50, 0, '#F4D03F'], [-24, -40, '#7BC043'], [26, -42, '#F4A300']].map(([x, y, c], i) => (
      <g key={i}><ellipse cx={x as number} cy={y as number} rx={34} ry={30} fill={c as string} /><ellipse cx={(x as number) - 10} cy={(y as number) - 10} rx={8} ry={6} fill="#FFF" opacity={0.5} /></g>
    ))}
  </g>
);
const Deer: React.FC = () => (
  <g>
    {[-50, -30, 30, 50].map((x) => <rect key={x} x={x - 6} y={10} width={12} height={70} fill="#B5651D" />)}
    <ellipse cx={0} cy={0} rx={70} ry={36} fill="#D9822B" />
    {[-30, -10, 10, 30].map((x) => <circle key={x} cx={x} cy={-8} r={6} fill="#FFF3D6" />)}
    <path d="M50 -20 L80 -80 L100 -74 L72 -10 Z" fill="#D9822B" />
    <ellipse cx={98} cy={-84} rx={22} ry={14} fill="#D9822B" />
    <path d="M86 -96 L76 -130 M98 -98 L104 -134" stroke="#5A3A1A" strokeWidth={6} />
  </g>
);
export const NirmalToysScene: React.FC<SceneProps> = ({t, lt, u}) => {
  const toys = [Parrot, Elephant, FruitPlate, Deer];
  const shelves = [520, 920, 1320, 1720];
  return (
    <Full>
      <defs>
        <pattern id={`wd-${u}`} width={160} height={400} patternUnits="userSpaceOnUse">
          <rect width={160} height={400} fill="#8B5A2B" />
          <rect width={6} height={400} fill="#5E3A1A" />
          {[60, 170, 290].map((y) => <path key={y} d={`M20 ${y} C60 ${y - 20} 100 ${y + 20} 150 ${y}`} stroke="#6E4520" strokeWidth={4} fill="none" />)}
        </pattern>
      </defs>
      <g transform={`translate(${-lt * 30} 0) scale(${1.08 + lt * 0.015})`}>
        <rect x={-100} y={-100} width={W + 300} height={H + 200} fill={`url(#wd-${u})`} />
        {shelves.map((sy, r) => (
          <g key={sy}>
            <rect x={-100} y={sy} width={W + 300} height={44} fill="#4A2C12" />
            <rect x={-100} y={sy + 44} width={W + 300} height={30} fill="#000" opacity={0.25} />
            {Array.from({length: 4}).map((_, c) => {
              const Toy = toys[(r + c) % 4];
              const pop = ease((lt - 0.15 * (r + c)) / 0.4);
              const bob = 5 * Math.sin(t * 2.4 + r + c * 1.3);
              return (
                <g key={c} transform={`translate(${150 + c * 270 + (r % 2) * 60} ${sy - 95 + bob}) scale(${0.95 * pop}) rotate(${3 * Math.sin(t * 1.6 + c)})`}><Toy /></g>
              );
            })}
          </g>
        ))}
      </g>
      <Sparkles t={t} n={10} seed={6} />
    </Full>
  );
};

// ---------- 7. Nirmal Paintings: a black-lacquer panel with gold florals and a peacock ----------
export const NirmalPaintingScene: React.FC<SceneProps> = ({t, lt, u}) => {
  const d = ease(lt / 1.4), fillO = ease((lt - 0.5) / 0.8);
  const gold = `url(#ng-${u})`;
  return (
    <Full>
      <defs>
        <radialGradient id={`nb-${u}`} cx="50%" cy="45%" r="75%"><stop offset="0" stopColor="#2A221A" /><stop offset="1" stopColor="#050403" /></radialGradient>
        <linearGradient id={`ng-${u}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#9C7A2E" /><stop offset="0.5" stopColor="#FFE08A" /><stop offset="1" stopColor="#9C7A2E" /></linearGradient>
      </defs>
      <g transform={`translate(540 960) scale(${1.04 + lt * 0.02}) translate(-540 -960)`}>
        <rect width={W} height={H} fill={`url(#nb-${u})`} />
        <rect x={40} y={40} width={W - 80} height={H - 80} fill="none" stroke={gold} strokeWidth={16} {...dash(d)} />
        <rect x={80} y={80} width={W - 160} height={H - 160} fill="none" stroke={gold} strokeWidth={5} {...dash(d)} />
        {/* creepers down the sides */}
        {[120, 960].map((x) => (
          <g key={x}>
            <path d={`M${x} 140 ${Array.from({length: 16}).map((_, i) => `Q${x + (i % 2 ? 40 : -40)} ${170 + i * 100} ${x} ${220 + i * 100}`).join(' ')}`} stroke={gold} strokeWidth={6} fill="none" {...dash(d)} />
            {Array.from({length: 16}).map((_, i) => <ellipse key={i} cx={x + (i % 2 ? 26 : -26)} cy={200 + i * 100} rx={16} ry={9} fill="#3E8E41" opacity={fillO} transform={`rotate(${i % 2 ? 30 : -30} ${x + (i % 2 ? 26 : -26)} ${200 + i * 100})`} />)}
            {Array.from({length: 8}).map((_, i) => <circle key={i} cx={x} cy={270 + i * 200} r={12} fill="#D7263D" stroke={gold} strokeWidth={4} opacity={fillO} />)}
          </g>
        ))}
        {/* peacock with its fan */}
        <g transform="translate(540 820)">
          {Array.from({length: 13}).map((_, i) => {
            const a = (-150 + i * 25) * (Math.PI / 180) + 0.03 * Math.sin(t * 2 + i);
            const x = 330 * Math.cos(a), y = 330 * Math.sin(a);
            return (
              <g key={i}>
                <line x1={0} y1={60} x2={x} y2={y} stroke={gold} strokeWidth={4} {...dash(d)} />
                <ellipse cx={x} cy={y} rx={46} ry={62} transform={`rotate(${(a * 180) / Math.PI + 90} ${x} ${y})`} fill="#1E8C7E" stroke={gold} strokeWidth={5} opacity={fillO} />
                <circle cx={x} cy={y} r={22} fill="#123D8C" stroke={gold} strokeWidth={3} opacity={fillO} />
                <circle cx={x} cy={y} r={9} fill="#FFE08A" opacity={fillO} />
              </g>
            );
          })}
          <path d="M-40 160 C-70 60 -30 -10 0 -40 C20 -80 10 -140 30 -170 C50 -150 40 -90 40 -40 C70 0 80 100 40 160 Z" fill="#1F4FA8" stroke={gold} strokeWidth={6} opacity={fillO} />
          <circle cx={30} cy={-170} r={26} fill="#1F4FA8" stroke={gold} strokeWidth={5} opacity={fillO} />
          <path d="M52 -176 L84 -168 L54 -160 Z" fill={gold} opacity={fillO} />
          {[-20, 0, 20].map((dx) => <circle key={dx} cx={30 + dx} cy={-218} r={7} fill={gold} opacity={fillO} />)}
        </g>
        {/* lotus below */}
        <g transform="translate(540 1420)">
          {[-120, -60, 0, 60, 120].map((a, i) => (
            <path key={a} d="M0 0 C-50 -60 -40 -160 0 -200 C40 -160 50 -60 0 0 Z" transform={`rotate(${a * 0.5}) scale(${i === 2 ? 1.1 : 0.9})`}
              fill="#E85D75" stroke={gold} strokeWidth={6} opacity={fillO} />
          ))}
          <ellipse cx={0} cy={20} rx={260} ry={40} fill="#3E8E41" stroke={gold} strokeWidth={6} opacity={fillO} />
        </g>
      </g>
      <Shine t={t} u={u} o={0.25} />
      <Sparkles t={t} n={12} seed={7} c="#FFE08A" />
    </Full>
  );
};

// ---------- 8. Cheriyal scroll: a long red scroll of story panels moving up the screen ----------
const Figure: React.FC<{x: number; y: number; c: string; crown?: boolean; skin?: string; flip?: boolean}> = ({x, y, c, crown, skin = '#E8A87C', flip}) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`}>
    <path d="M-60 210 L-40 40 L40 40 L60 210 Z" fill={c} />
    <path d="M-40 40 C-70 60 -80 120 -60 150" stroke={skin} strokeWidth={18} fill="none" strokeLinecap="round" />
    <path d="M40 40 C80 30 90 -10 70 -40" stroke={skin} strokeWidth={18} fill="none" strokeLinecap="round" />
    <ellipse cx={0} cy={-20} rx={44} ry={56} fill={skin} />
    <path d="M-20 -30 Q-8 -40 6 -30 Q-8 -24 -20 -30 Z" fill="#FFF" stroke="#111" strokeWidth={3} />
    <circle cx={-6} cy={-31} r={5} fill="#111" />
    <path d="M-6 0 Q4 8 14 0" stroke="#B3202A" strokeWidth={5} fill="none" />
    {crown ? <path d="M-46 -60 L-36 -120 L-16 -80 L0 -130 L16 -80 L36 -120 L46 -60 Z" fill="#F2B134" stroke="#111" strokeWidth={3} />
      : <path d="M-46 -40 C-50 -90 50 -90 46 -40 C30 -70 -30 -70 -46 -40 Z" fill="#111" />}
    <path d="M-60 210 L60 210" stroke="#111" strokeWidth={4} />
  </g>
);
export const CheriyalScene: React.FC<SceneProps> = ({t, lt, u}) => {
  const panelH = 640, n = 6;
  const scroll = -lt * 140;
  const garments = [['#1F6FB2', '#F2B134', '#2E8B57'], ['#2E8B57', '#7A1E8C', '#F2B134'], ['#F2B134', '#1F6FB2', '#D35400']];
  return (
    <Full>
      <defs>
        <pattern id={`cb-${u}`} width={60} height={50} patternUnits="userSpaceOnUse">
          <rect width={60} height={50} fill="#F2C14E" />
          <path d="M0 50 L30 10 L60 50 Z" fill="#2E8B57" />
          <circle cx={30} cy={36} r={6} fill="#C8102E" />
        </pattern>
      </defs>
      <g transform={`translate(0 ${scroll}) rotate(${0.8 * Math.sin(t)} 540 960)`}>
        {Array.from({length: n}).map((_, i) => {
          const y = -200 + i * (panelH + 50);
          const gs = garments[i % 3];
          return (
            <g key={i}>
              <rect x={-20} y={y} width={W + 40} height={panelH} fill="#C8102E" />
              {Array.from({length: 8}).map((_, k) => <circle key={k} cx={rnd(k + i * 9, 3) * W} cy={y + 60 + rnd(k + i * 9, 5) * (panelH - 120)} r={10} fill="#F6E7C8" opacity={0.5} />)}
              <path d={`M0 ${y + panelH - 60} Q540 ${y + panelH - 110} ${W} ${y + panelH - 60} L${W} ${y + panelH} L0 ${y + panelH} Z`} fill="#2E8B57" />
              {[230, 540, 850].map((x, k) => <Figure key={k} x={x} y={y + 280} c={gs[k]} crown={(i + k) % 2 === 0} flip={k === 2} skin={k === 1 && i % 2 ? '#3D6FB6' : '#E8A87C'} />)}
              <rect x={-20} y={y + panelH} width={W + 40} height={50} fill={`url(#cb-${u})`} />
            </g>
          );
        })}
      </g>
      <Folds t={t} u={u} o={0.35} w={500} speed={10} />
    </Full>
  );
};

// ---------- 9. Adilabad Dokra: brass figures in a mud-walled workshop, furnace glow ----------
const BrassHorse: React.FC<{u: string}> = ({u}) => (
  <g fill={`url(#br-${u})`} stroke="#5A3D0C" strokeWidth={4}>
    {[-70, -40, 40, 70].map((x) => <path key={x} d={`M${x - 10} 30 L${x - 6} 150 L${x + 8} 150 L${x + 10} 30 Z`} />)}
    <ellipse cx={0} cy={0} rx={120} ry={60} />
    <path d="M80 -20 C100 -60 120 -90 140 -110 L175 -95 C160 -60 140 -20 120 10 Z" />
    <path d="M134 -112 C150 -150 200 -150 214 -118 C206 -96 178 -94 168 -96 Z" />
    <path d="M140 -130 L132 -160 L152 -138 Z" />
    <path d="M-110 -20 C-170 0 -180 70 -150 110" fill="none" strokeWidth={14} stroke="#B8862B" />
    {Array.from({length: 7}).map((_, i) => <circle key={i} cx={-80 + i * 26} cy={-6} r={10} fill="none" stroke="#5A3D0C" strokeWidth={3} />)}
    {Array.from({length: 6}).map((_, i) => <circle key={i} cx={-70 + i * 28} cy={22} r={7} fill="none" stroke="#5A3D0C" strokeWidth={3} />)}
    <circle cx={186} cy={-124} r={5} fill="#2A1A05" />
  </g>
);
const BrassElephant: React.FC<{u: string}> = ({u}) => (
  <g fill={`url(#br-${u})`} stroke="#5A3D0C" strokeWidth={4}>
    {[-60, -25, 25, 60].map((x) => <rect key={x} x={x - 14} y={20} width={28} height={80} />)}
    <ellipse cx={0} cy={0} rx={100} ry={64} />
    <circle cx={-100} cy={-30} r={50} />
    <path d="M-140 -10 C-160 50 -150 90 -120 100" fill="none" stroke="#B8862B" strokeWidth={20} />
    {Array.from({length: 5}).map((_, i) => <circle key={i} cx={-40 + i * 24} cy={-20} r={9} fill="none" stroke="#5A3D0C" strokeWidth={3} />)}
  </g>
);
const BrassLady: React.FC<{u: string}> = ({u}) => (
  <g fill={`url(#br-${u})`} stroke="#5A3D0C" strokeWidth={4}>
    <ellipse cx={0} cy={-190} rx={40} ry={30} />
    <circle cx={0} cy={-136} r={26} />
    <path d="M-20 -110 L20 -110 L60 120 L-60 120 Z" />
    <path d="M-16 -104 L-44 -180" strokeWidth={12} stroke="#B8862B" />
    {Array.from({length: 5}).map((_, i) => <path key={i} d={`M${-40 + i * 4} ${-40 + i * 30} L${40 - i * 4 + i * 8} ${-40 + i * 30}`} fill="none" strokeWidth={3} />)}
  </g>
);
export const DokraScene: React.FC<SceneProps> = ({t, lt, u}) => {
  const glow = 0.75 + 0.15 * Math.sin(t * 9) + 0.1 * Math.sin(t * 23);
  return (
    <Full>
      <defs>
        <pattern id={`md-${u}`} width={300} height={300} patternUnits="userSpaceOnUse">
          <rect width={300} height={300} fill="#8A5A3A" />
          {Array.from({length: 12}).map((_, i) => <ellipse key={i} cx={rnd(i, 2) * 300} cy={rnd(i, 4) * 300} rx={20 + rnd(i, 6) * 40} ry={10 + rnd(i, 8) * 20} fill={i % 2 ? '#7A4C2E' : '#9C6A46'} opacity={0.7} />)}
        </pattern>
        <linearGradient id={`br-${u}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#F7D774" /><stop offset="0.5" stopColor="#C8962E" /><stop offset="1" stopColor="#7A5414" /></linearGradient>
        <radialGradient id={`fg-${u}`} cx="50%" cy="100%" r="80%"><stop offset="0" stopColor="#FF8A1F" stopOpacity={0.85} /><stop offset="1" stopColor="#FF8A1F" stopOpacity={0} /></radialGradient>
      </defs>
      <g transform={`translate(540 1100) scale(${1.05 + lt * 0.03}) translate(-540 -1100)`}>
        <rect width={W} height={H} fill={`url(#md-${u})`} />
        <rect y={1350} width={W} height={570} fill="#4A2E1A" />
        <rect y={1340} width={W} height={20} fill="#3A2212" />
        <rect width={W} height={H} fill={`url(#fg-${u})`} opacity={glow} />
        {[160, 330, 520, 700, 880].map((x, i) => <Flame key={x} x={x} y={1920} size={2.4} t={t} ph={i} />)}
        <ellipse cx={540} cy={1440} rx={340} ry={40} fill="#000" opacity={0.35} />
        <g transform={`translate(230 ${1250 + 6 * Math.sin(t * 2)}) scale(${0.9 * ease(lt / 0.5)})`}><BrassElephant u={u} /></g>
        <g transform={`translate(850 ${1250 + 6 * Math.sin(t * 2 + 1)}) scale(${0.9 * ease((lt - 0.2) / 0.5)})`}><BrassLady u={u} /></g>
        <g transform={`translate(500 ${1270 + 4 * Math.sin(t * 1.5)}) scale(${1.5 * ease((lt - 0.1) / 0.6)})`}><BrassHorse u={u} /></g>
      </g>
      <Sparkles t={t} n={14} seed={9} c="#FFE7A1" box={[60, 700, 960, 700]} />
    </Full>
  );
};

// ---------- 10. Pembarthi Metal Craft: an embossed brass sheet with a big engraved kalash ----------
export const PembarthiScene: React.FC<SceneProps> = ({t, lt, u}) => (
  <Full>
    <defs>
      <linearGradient id={`pg-${u}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#B8862B" /><stop offset="0.5" stopColor="#F2D27A" /><stop offset="1" stopColor="#8A6418" /></linearGradient>
      <pattern id={`pp-${u}`} width={240} height={240} patternUnits="userSpaceOnUse" patternTransform={`translate(0 ${-lt * 40})`}>
        <rect width={240} height={240} fill={`url(#pg-${u})`} />
        <g transform="translate(120 120)">
          <circle r={92} fill="none" stroke="#6B4A10" strokeWidth={8} transform="translate(3 3)" />
          <circle r={92} fill="none" stroke="#FFF1C1" strokeWidth={5} />
          {Array.from({length: 8}).map((_, i) => (
            <g key={i} transform={`rotate(${i * 45})`}>
              <path d="M0 -10 C-22 -30 -18 -64 0 -74 C18 -64 22 -30 0 -10 Z" fill="#E3B54C" stroke="#6B4A10" strokeWidth={3} />
              <path d="M-4 -20 C-12 -36 -10 -56 0 -62" stroke="#FFF1C1" strokeWidth={3} fill="none" />
            </g>
          ))}
          <circle r={14} fill="#C8962E" stroke="#6B4A10" strokeWidth={3} />
          {Array.from({length: 20}).map((_, i) => <circle key={i} r={4} cx={106 * Math.cos((i * Math.PI) / 10)} cy={106 * Math.sin((i * Math.PI) / 10)} fill="#FFF1C1" />)}
        </g>
      </pattern>
    </defs>
    <rect width={W} height={H} fill={`url(#pp-${u})`} />
    <g transform={`translate(540 1150) scale(${1.9 * (0.7 + 0.3 * ease(lt / 0.7))}) rotate(${2 * Math.sin(t)})`}>
      <ellipse cx={0} cy={250} rx={200} ry={30} fill="#000" opacity={0.3} />
      <path d="M-70 -260 L70 -260 L60 -200 C220 -150 240 120 120 220 L-120 220 C-240 120 -220 -150 -60 -200 Z" fill={`url(#pg-${u})`} stroke="#5A3D0C" strokeWidth={6} />
      <ellipse cx={0} cy={-262} rx={100} ry={22} fill="#F2D27A" stroke="#5A3D0C" strokeWidth={6} />
      {[-120, -40, 60, 150].map((y, i) => <path key={y} d={`M${-150 + Math.abs(y) * 0.2} ${y} Q0 ${y + 24} ${150 - Math.abs(y) * 0.2} ${y}`} stroke="#5A3D0C" strokeWidth={i % 2 ? 4 : 8} fill="none" />)}
      {[-90, -30, 30, 90].map((x) => (
        <g key={x} transform={`translate(${x} 10)`}>
          {Array.from({length: 6}).map((_, i) => <ellipse key={i} cx={0} cy={-16} rx={7} ry={15} fill="none" stroke="#5A3D0C" strokeWidth={3} transform={`rotate(${i * 60})`} />)}
        </g>
      ))}
    </g>
    <Shine t={t} u={u} o={0.55} period={2} />
    <Sparkles t={t} n={14} seed={11} />
  </Full>
);

// ---------- 11. Hyderabad Lac Bangles: a Laad Bazaar wall of glittering bangle stacks ----------
export const LacScene: React.FC<SceneProps> = ({t, lt, u}) => {
  const pal = ['#D7263D', '#1E8C4E', '#F2B134', '#E5487E', '#7A1E8C', '#F26B1D', '#1F6FB2', '#C8A2C8'];
  return (
    <Full>
      <defs>
        <radialGradient id={`lw-${u}`} cx="50%" cy="40%" r="80%"><stop offset="0" stopColor="#7A1E2C" /><stop offset="1" stopColor="#2A0810" /></radialGradient>
      </defs>
      <rect width={W} height={H} fill={`url(#lw-${u})`} />
      <g transform={`translate(540 960) scale(${1.1 + lt * 0.03}) translate(-540 -960) translate(${-20 + lt * 12} 0)`}>
        {Array.from({length: 5}).map((_, r) => (
          <g key={r}>
            <rect x={-60} y={250 + r * 370 + 260} width={W + 120} height={26} fill="#3E2412" />
            {Array.from({length: 6}).map((_, c) => {
              const x = -30 + c * 210 + (r % 2) * 100, y0 = 250 + r * 370;
              const pop = ease((lt - 0.06 * (r * 3 + c)) / 0.35);
              return (
                <g key={c} transform={`translate(${x} ${y0}) scale(${pop})`}>
                  <rect x={-8} y={-30} width={16} height={290} fill="#5A3A1A" />
                  {Array.from({length: 14}).map((_, k) => {
                    const col = pal[(r * 3 + c + Math.floor(k / 3)) % pal.length];
                    return (
                      <g key={k} transform={`translate(0 ${k * 17})`}>
                        <ellipse rx={78} ry={18} fill="none" stroke="#00000055" strokeWidth={12} transform="translate(0 3)" />
                        <ellipse rx={78} ry={18} fill="none" stroke={col} strokeWidth={12} />
                        {k % 3 === 1 && Array.from({length: 7}).map((__, j) => <circle key={j} cx={-60 + j * 20} cy={16 - Math.abs(j - 3) * 2} r={4} fill={j % 2 ? '#FFF' : '#FFE08A'} />)}
                      </g>
                    );
                  })}
                </g>
              );
            })}
          </g>
        ))}
      </g>
      <Sparkles t={t} n={34} seed={13} r={18} />
    </Full>
  );
};

// ---------- 17. Nirmal Furniture: a teak cabinet with golden florals in a lamp-lit room ----------
const GoldFlower: React.FC<{x: number; y: number; s?: number; o: number; c?: string}> = ({x, y, s = 1, o, c = '#D7263D'}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    {Array.from({length: 6}).map((_, i) => <ellipse key={i} cx={0} cy={-22} rx={12} ry={22} fill="#E9B949" stroke="#7A5418" strokeWidth={2} transform={`rotate(${i * 60})`} />)}
    <circle r={12} fill={c} stroke="#E9B949" strokeWidth={3} />
  </g>
);
export const FurnitureScene: React.FC<SceneProps> = ({t, lt, u}) => {
  const paint = ease((lt - 0.2) / 1.2);
  return (
    <Full>
      <defs>
        <linearGradient id={`tk-${u}`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#5A2E12" /><stop offset="0.5" stopColor="#8A4B1F" /><stop offset="1" stopColor="#4A240C" /></linearGradient>
        <pattern id={`wp-${u}`} width={270} height={300} patternUnits="userSpaceOnUse">
          <rect width={270} height={300} fill="#6B3A18" />
          <rect x={20} y={20} width={230} height={260} fill="#5A2E12" stroke="#3E1E08" strokeWidth={6} />
          <rect x={40} y={40} width={190} height={220} fill="none" stroke="#8A4B1F" strokeWidth={4} />
        </pattern>
        <radialGradient id={`lp-${u}`} cx="20%" cy="12%" r="70%"><stop offset="0" stopColor="#FFD58A" stopOpacity={0.55} /><stop offset="1" stopColor="#FFD58A" stopOpacity={0} /></radialGradient>
      </defs>
      <g transform={`translate(540 1000) scale(${1.05 + lt * 0.03}) translate(-540 -1000)`}>
        <rect width={W} height={H} fill={`url(#wp-${u})`} />
        <rect y={1700} width={W} height={220} fill="#3A1E0C" />
        {/* cabinet */}
        <rect x={110} y={330} width={860} height={1380} rx={20} fill={`url(#tk-${u})`} stroke="#2A1206" strokeWidth={10} />
        <path d="M110 330 Q540 180 970 330 Z" fill="#7A4019" stroke="#2A1206" strokeWidth={8} />
        {Array.from({length: 14}).map((_, i) => <ellipse key={i} cx={160 + i * 58} cy={360} rx={20} ry={10} fill="#5A2E12" stroke="#E9B949" strokeWidth={2} opacity={0.6 + 0.4 * paint} />)}
        {[150, 555].map((x) => (
          <g key={x}>
            <rect x={x} y={400} width={375} height={1250} rx={12} fill="#4A240C" stroke="#2A1206" strokeWidth={8} />
            <rect x={x + 26} y={426} width={323} height={1198} rx={8} fill="none" stroke="#E9B949" strokeWidth={5} {...dash(paint)} />
            <path d={`M${x + 187} 1560 C${x + 80} 1360 ${x + 300} 1200 ${x + 187} 1000 C${x + 80} 820 ${x + 300} 640 ${x + 187} 470`} stroke="#E9B949" strokeWidth={7} fill="none" {...dash(paint)} />
            {[0, 1, 2, 3, 4].map((i) => <GoldFlower key={i} x={x + 187 + (i % 2 ? 70 : -70)} y={560 + i * 230} s={1.6} o={ease((lt - 0.3 - i * 0.18) / 0.3)} c={i % 2 ? '#1E8C4E' : '#D7263D'} />)}
          </g>
        ))}
        <circle cx={520} cy={1020} r={16} fill="#E9B949" /><circle cx={560} cy={1020} r={16} fill="#E9B949" />
      </g>
      <rect width={W} height={H} fill={`url(#lp-${u})`} />
      <Shine t={t} u={u} o={0.2} period={3} />
      <Sparkles t={t} n={10} seed={17} c="#FFE08A" />
    </Full>
  );
};

export {Folds, clamp01};

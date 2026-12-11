import React from 'react';
import {AbsoluteFill} from 'remotion';
import {brand} from './brand';
import {INDIA_PATH, CAPITALS} from './indiaPath';
import {Charminar, Taj, Camel, Palm, Tea} from './Icons';

// Profile picture options, 1080x1080. Everything sits inside the central circle that apps crop to.
export type AvatarVariant = 'tag' | 'ikat' | 'pin' | 'map';
const BG = 'radial-gradient(circle at 50% 40%, #4A3570 0%, #2A1D46 55%, #160F28 100%)';
const Y = brand.accent, INK = '#160F28', MAROON = '#8E1630';

const Mono: React.FC<{size: number; color: string; y?: number}> = ({size, color, y = 0}) => (
  <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `translateY(${y}px)`}}>
    <span style={{fontFamily: brand.font, fontWeight: 900, fontSize: size, letterSpacing: -size * 0.06, color, lineHeight: 1}}>IS</span>
  </div>
);

// 1. The yellow GI-style tag from the videos, with the monogram.
const TagMark: React.FC = () => (
  <AbsoluteFill style={{background: BG}}>
    <svg viewBox="0 0 1080 1080" style={{position: 'absolute', inset: 0}}>
      <path d="M540 120 C 470 160, 470 240, 540 262" stroke="#EDE6D6" strokeWidth="10" fill="none" strokeLinecap="round" />
      <g transform="rotate(-8 540 560)">
        <rect x="330" y="250" width="420" height="600" rx="56" fill="#0C0818" opacity=".35" transform="translate(18 26)" />
        <rect x="330" y="250" width="420" height="600" rx="56" fill={Y} />
        <circle cx="540" cy="330" r="34" fill={INK} /><circle cx="540" cy="330" r="18" fill={Y} />
      </g>
    </svg>
    <div style={{position: 'absolute', inset: 0, transform: 'rotate(-8deg) translateY(50px)'}}><Mono size={300} color={INK} /></div>
  </AbsoluteFill>
);

// 2. A ring of ikat diamonds (handloom India) around the monogram.
const IkatMark: React.FC = () => {
  const n = 18;
  return (
    <AbsoluteFill style={{background: BG}}>
      <svg viewBox="0 0 1080 1080" style={{position: 'absolute', inset: 0}}>
        <circle cx="540" cy="540" r="372" fill="none" stroke={Y} strokeWidth="6" opacity=".9" />
        {Array.from({length: n}).map((_, i) => {
          const a = (i / n) * Math.PI * 2, x = 540 + Math.sin(a) * 312, y = 540 - Math.cos(a) * 312;
          return (
            <g key={i} transform={`translate(${x} ${y}) rotate(${(a * 180) / Math.PI})`}>
              <path d="M0 -44 L30 0 L0 44 L-30 0 Z" fill={i % 2 ? MAROON : Y} />
              <path d="M0 -22 L15 0 L0 22 L-15 0 Z" fill={i % 2 ? Y : INK} />
            </g>
          );
        })}
      </svg>
      <Mono size={330} color={Y} y={6} />
    </AbsoluteFill>
  );
};

// 3. A map pin ("a story from this place") holding the monogram.
const PinMark: React.FC = () => (
  <AbsoluteFill style={{background: BG}}>
    <svg viewBox="0 0 1080 1080" style={{position: 'absolute', inset: 0}}>
      <ellipse cx="540" cy="900" rx="150" ry="26" fill="#0C0818" opacity=".45" />
      <path d="M540 900 C 470 790, 250 640, 250 470 A 290 290 0 1 1 830 470 C 830 640, 610 790, 540 900 Z" fill={Y} />
      <circle cx="540" cy="470" r="215" fill={INK} />
    </svg>
    <Mono size={250} color={Y} y={-70} />
  </AbsoluteFill>
);

// 4. Map of India (official boundary) with the channel name underneath.
// Night-blue look: white picture badges, each picture in its own color.
const W = '#FFFFFF';
const BADGES: {x: number; y: number; state: string; color: string; el: React.ReactNode}[] = [
  {x: 300, y: 300, state: 'Uttar Pradesh', color: '#5C6BC0', el: <Taj c={W} />},
  {x: 165, y: 330, state: 'Rajasthan', color: '#C68642', el: <Camel />},
  {x: 283, y: 600, state: 'Telangana', color: brand.home, el: <Charminar c={W} />},
  {x: 232, y: 828, state: 'Kerala', color: '#388E3C', el: <Palm />},
  {x: 655, y: 335, state: 'Assam', color: '#2E7D32', el: <Tea c={W} />},
];

// Fills the circle: yellow ring, soft glow, a big map with a dot on every state capital.
const MAP_S = 0.64, MAP_X = 540 - (800 * MAP_S) / 2, MAP_Y = 78;
const MapMark: React.FC = () => (
  <AbsoluteFill style={{background: brand.bg}}>
    <svg viewBox="0 0 1080 1080" style={{position: 'absolute', inset: 0}}>
      <defs>
        <radialGradient id="glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={Y} stopOpacity=".28" />
          <stop offset="100%" stopColor={Y} stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="540" cy="380" r="400" fill="url(#glow)" />
      <circle cx="540" cy="540" r="490" fill="none" stroke={Y} strokeWidth="4" opacity=".5" />
      <circle cx="540" cy="540" r="516" fill="none" stroke={Y} strokeWidth="14" />
      <g transform={`translate(${MAP_X} ${MAP_Y}) scale(${MAP_S})`}>
        <path d={INDIA_PATH} fill="#020A14" opacity=".5" transform="translate(14 22)" />
        <path d={INDIA_PATH} fill={brand.map} stroke={brand.map} strokeWidth="3" strokeLinejoin="round" />
        {Object.entries(CAPITALS)
          .filter(([k]) => !BADGES.some((b) => b.state === k))
          .map(([, [x, y]], i) => <circle key={i} cx={x} cy={y} r="8" fill="#6B5B45" opacity=".8" />)}
        {BADGES.map((b) => (
          <g key={b.state} transform={`translate(${b.x} ${b.y})`}>
            <circle r="62" fill="#020A14" opacity=".45" transform="translate(6 10)" />
            <circle r="62" fill={W} stroke={Y} strokeWidth="7" />
            <g transform="scale(0.95)" style={{color: b.color}}>{b.el}</g>
          </g>
        ))}
      </g>
    </svg>
    <div style={{position: 'absolute', left: 0, right: 0, top: 655, textAlign: 'center', fontFamily: brand.font, lineHeight: 0.96, textShadow: '0 6px 24px rgba(0,0,0,.55)'}}>
      <div style={{fontWeight: 900, fontSize: 118, letterSpacing: -3, color: Y}}>Indian State</div>
      <div style={{fontWeight: 900, fontSize: 118, letterSpacing: -3, color: Y}}>Stories</div>
    </div>
  </AbsoluteFill>
);

export const Avatar: React.FC<{variant: AvatarVariant}> = ({variant}) =>
  variant === 'tag' ? <TagMark /> : variant === 'ikat' ? <IkatMark /> : variant === 'map' ? <MapMark /> : <PinMark />;

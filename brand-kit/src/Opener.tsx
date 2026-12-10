import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, spring, Easing} from 'remotion';
import {brand} from './brand';
import {INDIA_PATH, CAPITALS} from './indiaPath';

// Same opening for every video (about 1.9 s, plays over the first words so it adds no length):
// India map -> pin drops on the story's state -> zoom into the pin and reveal the video.
export const OPENER_SECONDS = 1.9;
const MAP_W = 820, MAP_X = 130, MAP_Y = 400, K = MAP_W / 800;

export const Opener: React.FC<{state: keyof typeof CAPITALS | string}> = ({state}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  if (t > OPENER_SECONDS) return null;
  const cap = CAPITALS[state] ?? CAPITALS['Telangana'];
  const px = MAP_X + cap[0] * K, py = MAP_Y + cap[1] * K;
  const mapIn = spring({frame: f, fps, config: {damping: 200}, durationInFrames: 12});
  const pin = spring({frame: f - Math.round(0.35 * fps), fps, config: {damping: 9, stiffness: 160}});
  const pill = spring({frame: f - Math.round(0.6 * fps), fps, config: {damping: 14}});
  const zoom = interpolate(t, [1.2, OPENER_SECONDS], [1, 9], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.in(Easing.cubic)});
  const fade = interpolate(t, [1.5, OPENER_SECONDS], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{opacity: fade}}>
      <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 45%, #4A3570 0%, #2A1D46 55%, #160F28 100%)',
        transform: `scale(${zoom})`, transformOrigin: `${px}px ${py}px`}}>
        <div style={{position: 'absolute', top: 210, left: 0, right: 0, textAlign: 'center', fontFamily: brand.font, fontWeight: 900,
          fontSize: 64, letterSpacing: -1.5, color: brand.text, opacity: mapIn}}>
          Indian State <span style={{color: brand.accent}}>Stories</span>
        </div>
        <svg width={MAP_W} height={MAP_W * 918 / 800} viewBox="0 0 800 918"
          style={{position: 'absolute', left: MAP_X, top: MAP_Y, opacity: mapIn, transform: `scale(${0.92 + 0.08 * mapIn})`}}>
          <path d={INDIA_PATH} fill="#0C0818" opacity=".4" transform="translate(10 16)" />
          <path d={INDIA_PATH} fill={brand.accent} stroke={brand.accent} strokeWidth={3} strokeLinejoin="round" />
        </svg>
        {/* pin */}
        <svg width={90} height={120} viewBox="0 0 90 120" style={{position: 'absolute', left: px - 45, top: py - 118 - (1 - pin) * 260,
          opacity: Math.min(1, pin * 3)}}>
          <path d="M45 118 C 34 96, 4 72, 4 44 A 41 41 0 1 1 86 44 C 86 72, 56 96, 45 118 Z" fill={brand.ink} stroke="#fff" strokeWidth={5} />
          <circle cx={45} cy={44} r={16} fill={brand.accent} />
        </svg>
        <div style={{position: 'absolute', left: px + 50, top: py - 150, transform: `scale(${pill})`, transformOrigin: 'left center',
          background: brand.ink, color: brand.text, fontFamily: brand.font, fontWeight: 800, fontSize: 44, letterSpacing: 2,
          padding: '12px 24px 12px 20px', borderRadius: 14, borderLeft: `8px solid ${brand.accent}`, whiteSpace: 'nowrap'}}>
          {state.toUpperCase()}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

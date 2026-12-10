import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, spring} from 'remotion';
import {brand} from './brand';
import {INDIA_PATH, CAPITALS} from './indiaPath';

// Same end card for every video. Covers the last OUTRO_SECONDS, so it adds no length.
export const OUTRO_SECONDS = 3.2;
const MAP_W = 520, MAP_X = (1080 - MAP_W) / 2, MAP_Y = 330, K = MAP_W / 800;

export const Outro: React.FC<{state?: string}> = ({state}) => {
  const f = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const start = durationInFrames - Math.round(OUTRO_SECONDS * fps);
  const lf = f - start;
  if (lf < 0) return null;
  const sp = (s: number, damping = 14) => spring({frame: lf - Math.round(s * fps), fps, config: {damping}});
  const bg = interpolate(lf, [0, 10], [0, 1], {extrapolateRight: 'clamp'});
  const map = sp(0.1, 200), pin = sp(0.45, 9), l1 = sp(0.55), l2 = sp(0.75), btn = sp(1.0, 10);
  const pulse = 1 + 0.04 * Math.max(0, Math.sin((lf / fps - 1.4) * 6));
  const cap = state ? CAPITALS[state] : undefined;
  return (
    <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 40%, #4A3570 0%, #2A1D46 55%, #160F28 100%)', opacity: bg}}>
      <svg width={MAP_W} height={MAP_W * 918 / 800} viewBox="0 0 800 918"
        style={{position: 'absolute', left: MAP_X, top: MAP_Y, opacity: map, transform: `scale(${0.9 + 0.1 * map})`}}>
        <path d={INDIA_PATH} fill="#0C0818" opacity=".4" transform="translate(10 16)" />
        <path d={INDIA_PATH} fill={brand.accent} stroke={brand.accent} strokeWidth={3} strokeLinejoin="round" />
        {cap && (
          <g transform={`translate(${cap[0]} ${cap[1] - (1 - pin) * 200})`} opacity={Math.min(1, pin * 3)}>
            <path d="M0 0 C -9 -18, -34 -38, -34 -62 A 34 34 0 1 1 34 -62 C 34 -38, 9 -18, 0 0 Z" fill={brand.ink} stroke="#fff" strokeWidth={5} />
            <circle cx={0} cy={-62} r={13} fill={brand.accent} />
          </g>
        )}
      </svg>
      <div style={{position: 'absolute', top: 1000, left: 0, right: 0, textAlign: 'center', fontFamily: brand.font}}>
        <div style={{fontWeight: 800, fontSize: 64, color: brand.text, opacity: l1, transform: `translateY(${(1 - l1) * 20}px)`}}>Follow for more</div>
        <div style={{fontWeight: 900, fontSize: 98, letterSpacing: -2.5, lineHeight: 1.02, marginTop: 6, opacity: l2, transform: `translateY(${(1 - l2) * 24}px)`}}>
          <span style={{color: brand.text}}>Indian State </span><span style={{color: brand.accent}}>Stories</span>
        </div>
        <div style={{display: 'inline-flex', alignItems: 'center', gap: 18, marginTop: 44, background: brand.accent, color: brand.ink,
          fontWeight: 800, fontSize: 46, padding: '18px 44px', borderRadius: 999, transform: `scale(${btn * pulse})`,
          boxShadow: '0 12px 30px rgba(0,0,0,.35)'}}>
          <span style={{fontSize: 52, lineHeight: 1}}>+</span> Follow {brand.handle}
        </div>
      </div>
    </AbsoluteFill>
  );
};

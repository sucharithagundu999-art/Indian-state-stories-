import React from 'react';
import {useCurrentFrame, useVideoConfig, spring, interpolate} from 'remotion';
import {brand} from './brand';

// Callout label: a line draws from the target point, then a dark pill with an accent edge slides in.
// (Refs use a white pill with black text; ours is inverted with an accent bar.)
export const Callout: React.FC<{label: string; x: number; y: number; dx: number; dy: number; at: number}> =
({label, x, y, dx, dy, at}) => {
  const frame = useCurrentFrame() - at;
  const {fps} = useVideoConfig();
  if (frame < 0) return null;
  const line = interpolate(frame, [0, 8], [0, 1], {extrapolateRight: 'clamp'});
  const pill = spring({frame: frame - 6, fps, config: {damping: 14, stiffness: 180}});
  const len = Math.hypot(dx, dy);
  return (
    <>
      <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1} height={1}>
        <circle cx={x} cy={y} r={9 * Math.min(1, frame / 4)} fill={brand.accent} />
        <line x1={x} y1={y} x2={x + dx * line} y2={y + dy * line} stroke="white" strokeWidth={4}
              strokeDasharray={len} strokeLinecap="round" />
      </svg>
      <div style={{
        position: 'absolute', left: x + dx, top: y + dy, transform: `translate(-50%,-50%) scale(${pill})`,
        background: brand.ink, color: brand.text, fontFamily: brand.font, fontWeight: 800, fontSize: 36,
        letterSpacing: 2, padding: '14px 26px 14px 22px', borderRadius: 14, borderLeft: `8px solid ${brand.accent}`,
        boxShadow: '0 10px 30px rgba(0,0,0,.35)', whiteSpace: 'nowrap',
      }}>{label.toUpperCase()}</div>
    </>
  );
};

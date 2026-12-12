import React from 'react';
import {useCurrentFrame, useVideoConfig, interpolate} from 'remotion';
import {brand} from './brand';

// Side watermark: the handle runs up the left edge at mid-height. The left side is used because
// Instagram/YouTube put their buttons on the right; top and bottom are kept for titles and captions.
// Hidden during the opener and the end card (pass when the end card starts, in seconds from the end).
export const Handle: React.FC<{from?: number; outroSeconds?: number}> = ({from = 2.2, outroSeconds = 3.2}) => {
  const f = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const t = f / fps;
  const end = durationInFrames / fps - outroSeconds;
  const o = interpolate(t, [from, from + 0.6, end - 0.5, end], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  if (o <= 0) return null;
  return (
    <div style={{position: 'absolute', left: 52, top: 960, transform: 'translate(-50%, -50%) rotate(-90deg)', transformOrigin: 'center',
      opacity: 0.85 * o, whiteSpace: 'nowrap', fontFamily: brand.font, fontWeight: 800, fontSize: 40, letterSpacing: 3,
      color: brand.accent, WebkitTextStroke: `6px ${brand.ink}`, paintOrder: 'stroke fill'}}>
      {brand.handle}
    </div>
  );
};

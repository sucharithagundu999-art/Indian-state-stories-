import React from 'react';
import {useCurrentFrame, interpolate, Easing} from 'remotion';
import {brand} from './brand';

// Live data readout (refs: a "DEPTH 300 m" box). Ours: number counts up with a thin accent bar.
export const Readout: React.FC<{label: string; from: number; to: number; unit: string; start: number; end: number; top?: number}> =
({label, from, to, unit, start, end, top = 210}) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [start, end], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)});
  return (
    <div style={{position: 'absolute', left: 64, top, fontFamily: brand.font, color: brand.text, textShadow: '0 2px 12px rgba(0,0,0,.45)'}}>
      <div style={{fontSize: 26, fontWeight: 700, letterSpacing: 4, opacity: .75}}>{label.toUpperCase()}</div>
      <div style={{fontSize: 76, fontWeight: 900, fontVariantNumeric: 'tabular-nums'}}>
        {Math.round(from + (to - from) * p)}<span style={{fontSize: 40, marginLeft: 8, color: brand.accent}}>{unit}</span>
      </div>
      <div style={{height: 6, width: 220, background: 'rgba(255,255,255,.2)', borderRadius: 3}}>
        <div style={{height: 6, width: 220 * p, background: brand.accent, borderRadius: 3}} />
      </div>
    </div>
  );
};

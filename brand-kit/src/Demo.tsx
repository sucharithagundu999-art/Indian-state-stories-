import React from 'react';
import {AbsoluteFill, useCurrentFrame, interpolate, random} from 'remotion';
import {brand, Word} from './brand';
import {Captions} from './Captions';
import {Callout} from './Callout';
import {Readout} from './Readout';

// Sample script with hand-set timings (~2.7 words/s, matching the reference pace).
const script = 'Imagine you want to build a tunnel under the sea. First, you need a machine that eats rock.';
const words: Word[] = (() => {
  let t = 0.1;
  return script.split(' ').map((text) => {
    const d = 0.26 + text.length * 0.025 + (/[.,]$/.test(text) ? 0.18 : 0);
    const w = {text, start: t, end: t + d}; t += d + 0.03; return w;
  });
})();

const Scene: React.FC = () => {
  const f = useCurrentFrame();
  const push = interpolate(f, [0, 210], [1, 1.12]); // slow continuous camera push, no hard cuts
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg,#0E5E8C 0%,#0A3566 55%,#071A3A 100%)'}}>
      <AbsoluteFill style={{transform: `scale(${push})`}}>
        {/* light rays */}
        {[0, 1, 2].map((i) => (
          <div key={i} style={{position: 'absolute', top: -200, left: 180 + i * 300, width: 140, height: 1400,
            background: 'linear-gradient(180deg,rgba(255,255,255,.18),transparent)', transform: `rotate(${12 - i * 8}deg)`,
            opacity: 0.6 + 0.4 * Math.sin(f / 25 + i)}} />
        ))}
        {/* particles drifting up */}
        {Array.from({length: 40}).map((_, i) => {
          const x = random('x' + i) * 1080, y = (random('y' + i) * 1920 - f * (1 + random('s' + i) * 2) + 1920) % 1920;
          return <div key={i} style={{position: 'absolute', left: x, top: y, width: 6, height: 6, borderRadius: 3, background: 'rgba(255,255,255,.5)'}} />;
        })}
        {/* stand-in object: a tunnel boring machine silhouette */}
        <div style={{position: 'absolute', left: 190, top: 820, width: 700, height: 220, borderRadius: 110,
          background: 'linear-gradient(180deg,#3B4A63,#1C2538)', boxShadow: 'inset 0 6px 0 rgba(255,255,255,.12)'}} />
        <div style={{position: 'absolute', left: 120, top: 790, width: 280, height: 280, borderRadius: 140,
          background: 'repeating-conic-gradient(#9AA6B8 0 15deg,#6B778A 15deg 30deg)', transform: `rotate(${f * 3}deg)`}} />
      </AbsoluteFill>
      <Readout label="Depth below seabed" from={0} to={75} unit="m" start={20} end={190} />
      <Callout label="Cutter head" x={260} y={930} dx={160} dy={-300} at={95} />
      <div style={{position: 'absolute', top: 120, left: 64, fontFamily: brand.font, fontWeight: 700, fontSize: 28, color: 'rgba(255,255,255,.55)'}}>{brand.handle}</div>
      <Captions words={words} />
    </AbsoluteFill>
  );
};
export const Demo = Scene;

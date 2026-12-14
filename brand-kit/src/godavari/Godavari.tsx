import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, spring} from 'remotion';
import {brand, Word} from '../brand';
import {Captions} from '../Captions';
import {Handle} from '../Handle';
import {TE, e01, useTeluguFont} from './paint';
import {Origin, Farmland, IndiaMap, Holy, SPOTS, MiniMap, Tributaries, Paddy, Grand, SP} from './Scenes';
import {PLACES} from './geo';

// Video 06: Godavari, an anime-style journey in 7 scenes (60 s). Every scene is a full-screen painting.
// Silent draft with fixed timings until the voice is recorded. Script: videos/06-godavari/script.md
export const GODAVARI_FPS = 30;
const T = {s1: 0, s2: 7, s3: 14, s4: 22, s5: 32, s6: 40, s7: 51, end: 60};
export const GODAVARI_FRAMES = T.end * GODAVARI_FPS;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const HOLY = 2.5;

// English meaning of each narration line
const CAPS: [number, number, string][] = [
  [1.6, 6.6, 'Starting its journey in Maharashtra…'],
  [7.4, 13.6, 'touching Telangana\'s land, the river that supports lakhs of lives… Godavari!'],
  [14.4, 21.6, 'The Godavari is born near Trimbakeshwar in Maharashtra…'],
  [22.3, 27, 'From Basara to Dharmapuri…'], [27, 31.7, 'from Kaleshwaram to Bhadrachalam…'],
  [32.4, 39.6, 'Tributaries like Pranahita, Manjira and Maneru…'],
  [40.4, 50.5, 'Not only giving water to our farms…'],
  [51.4, 55.4, 'One river… many regions… lakhs of lives!'], [55.4, 59.6, 'This is Godavari, the lifeline of our Telangana!'],
];
const groups: Word[][] = CAPS.map(([a, b, text]) => {
  const ws = text.split(' ');
  const tot = ws.reduce((n, w) => n + w.length + 2, 0);
  let t = a;
  return ws.map((w) => { const d = ((b - a) * (w.length + 2)) / tot; const o = {text: w, start: t, end: t + d}; t += d; return o; });
});
const words = groups.flat();

type Seg = {from: number; to: number; C: React.FC<SP>};
const SEGS: Seg[] = [
  {from: T.s1, to: T.s2, C: Origin},
  {from: T.s2, to: T.s3, C: Farmland},
  {from: T.s3, to: T.s4, C: IndiaMap},
  ...SPOTS.map((spot, i) => ({from: T.s4 + i * HOLY, to: T.s4 + (i + 1) * HOLY, C: (p: SP) => <Holy {...p} spot={spot} />})),
  {from: T.s5, to: T.s6, C: Tributaries},
  {from: T.s6, to: T.s7, C: Paddy},
  {from: T.s7, to: T.end + 1, C: Grand},
];

export const Godavari: React.FC = () => {
  useTeluguFont();
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const sp = (s: number, d = 12, k = 140) => spring({frame: f - Math.round(s * fps), fps, config: {damping: d, stiffness: k}});
  const holyI = Math.floor((t - T.s4) / HOLY);
  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      {SEGS.map(({from, to, C}, i) => {
        const fadeIn = i === 0 ? 1 : interpolate(t, [from - 0.4, from + 0.1], [0, 1], clamp);
        if (t < from - 0.4 || t > to + 0.45) return null;
        const lt = t - from;
        const intro = i === 0 ? 1 : 1.08 - 0.08 * e01((t - from + 0.4) / 0.9);
        return (
          <AbsoluteFill key={i} style={{opacity: fadeIn, transform: `scale(${intro})`}}>
            <C t={t} lt={lt} />
          </AbsoluteFill>
        );
      })}
      {/* holy towns: name card + mini map that follows the river */}
      {t >= T.s4 - 0.2 && t < T.s5 && (() => {
        const i = Math.max(0, Math.min(3, holyI)), s = SPOTS[i], st = T.s4 + i * HOLY;
        const p = sp(st + 0.15, 12, 170);
        const fPrev = i === 0 ? PLACES.kandakurthi.f : PLACES[SPOTS[i - 1].id].f;
        const fNow = interpolate(t, [st, st + 0.8], [fPrev, PLACES[s.id].f], clamp);
        return (
          <AbsoluteFill style={{fontFamily: brand.font}}>
            <MiniMap f={fNow} t={t} />
            <div style={{position: 'absolute', left: 90, top: 180, transform: `translateX(${(1 - p) * -80}px)`, opacity: p}}>
              <div style={{fontFamily: TE, fontWeight: 900, fontSize: 96, color: '#FFFFFF', lineHeight: 1.1, textShadow: '0 6px 24px rgba(0,0,0,.45)', WebkitTextStroke: '3px rgba(0,0,0,.25)'}}>{s.te}</div>
              <div style={{fontWeight: 900, fontSize: 54, color: brand.accent, textShadow: '0 4px 16px rgba(0,0,0,.5)'}}>{s.en}</div>
              <div style={{display: 'inline-block', marginTop: 10, background: 'rgba(255,255,255,.94)', color: '#1A1410', fontWeight: 800, fontSize: 28, padding: '8px 18px', borderRadius: 14, maxWidth: 520}}>{s.sub}</div>
            </div>
          </AbsoluteFill>
        );
      })()}
      {/* ending: Telangana pride line + channel identity */}
      {t > T.s7 + 3.2 && (() => {
        const a = sp(T.s7 + 3.4), b = sp(T.s7 + 4.4);
        return (
          <AbsoluteFill style={{alignItems: 'center'}}>
            <div style={{position: 'absolute', top: 330, left: 40, right: 40, textAlign: 'center', transform: `scale(${a})`, opacity: a}}>
              <div style={{fontFamily: TE, fontWeight: 900, fontSize: 108, color: brand.accent, lineHeight: 1.15, WebkitTextStroke: '6px #2A1A10', paintOrder: 'stroke fill', textShadow: '0 8px 30px rgba(0,0,0,.5)'}}>మన తెలంగాణ –<br />మన గర్వం</div>
            </div>
            <div style={{position: 'absolute', top: 720, left: 0, right: 0, textAlign: 'center', opacity: b, transform: `translateY(${(1 - b) * 30}px)`}}>
              <div style={{display: 'inline-block', background: '#FFFFFF', color: '#1A1410', fontFamily: brand.font, fontWeight: 900, fontSize: 48, padding: '12px 34px', borderRadius: 50}}>Indian State Stories</div>
              <div style={{marginTop: 16, fontFamily: brand.font, fontWeight: 800, fontSize: 40, color: '#FFFFFF', textShadow: '0 4px 16px rgba(0,0,0,.6)'}}>Follow @indian.state.stories</div>
            </div>
          </AbsoluteFill>
        );
      })()}
      <Handle from={0.3} outroSeconds={0.01} />
      <Captions words={words} groups={groups} />
    </AbsoluteFill>
  );
};

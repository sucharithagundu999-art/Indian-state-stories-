import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig, spring, interpolate, Easing} from 'remotion';
import {brand} from '../brand';
import {Handle} from '../Handle';
import {Captions} from '../Captions';
import {Word} from '../brand';
import voice from './voice-timeline.json';
import {SceneProps, ease} from './kit';
import {IkatScene, GadwalScene, NarayanpetScene, GollabamaScene, DurrieScene, TeliaScene} from './Textiles';
import {FiligreeScene, NirmalToysScene, NirmalPaintingScene, CheriyalScene, DokraScene, PembarthiScene, LacScene, FurnitureScene} from './Crafts';
import {HaleemScene, MangoScene, RedgramScene, ChilliScene} from './Foods';

// Video 05: all 18 GI products of Telangana in one minute. Every product fills the whole screen with its own
// moving "world" (no flat background colour). Timings follow the recorded voice.
export const ALL18_FPS = 30;
type P = {id: string; name: string; place: string; line: string; year: string; cat: string; Scene: React.FC<SceneProps>};
export const PRODUCTS: P[] = [
  {id: 'ikat', name: 'Pochampally Ikat', place: 'Bhoodan Pochampally', line: 'Yarn tie-dyed before weaving', year: '2005', cat: 'Textiles', Scene: IkatScene},
  {id: 'gadwal', name: 'Gadwal Sarees', place: 'Gadwal', line: 'Cotton body, silk zari border', year: '2012', cat: 'Textiles', Scene: GadwalScene},
  {id: 'narayanpet', name: 'Narayanpet Sarees', place: 'Narayanpet', line: 'Checks & temple borders', year: '2013', cat: 'Textiles', Scene: NarayanpetScene},
  {id: 'gollabama', name: 'Siddipet Gollabhama', place: 'Siddipet', line: 'Milkmaid motifs on cotton', year: '2012', cat: 'Textiles', Scene: GollabamaScene},
  {id: 'filigree', name: 'Karimnagar Silver Filigree', place: 'Karimnagar', line: 'Art from fine silver wire', year: '2007', cat: 'Handicrafts', Scene: FiligreeScene},
  {id: 'toys', name: 'Nirmal Toys', place: 'Nirmal', line: 'Colourful toys of Poniki wood', year: '2009', cat: 'Handicrafts', Scene: NirmalToysScene},
  {id: 'paintings', name: 'Nirmal Paintings', place: 'Nirmal', line: 'Gold on black lacquer', year: '2019', cat: 'Handicrafts', Scene: NirmalPaintingScene},
  {id: 'cheriyal', name: 'Cheriyal Scrolls', place: 'Cheriyal, Siddipet', line: 'Stories painted on long scrolls', year: '2008', cat: 'Handicrafts', Scene: CheriyalScene},
  {id: 'dokra', name: 'Adilabad Dokra', place: 'Adilabad', line: 'Lost-wax brass casting', year: '2018', cat: 'Handicrafts', Scene: DokraScene},
  {id: 'pembarthi', name: 'Pembarthi Metal Craft', place: 'Pembarthi, Jangaon', line: 'Embossed brass sheet work', year: '2010', cat: 'Handicrafts', Scene: PembarthiScene},
  {id: 'lac', name: 'Hyderabad Lac Bangles', place: 'Laad Bazaar, Hyderabad', line: 'Glittering bangles by Charminar', year: '2024', cat: 'Handicrafts', Scene: LacScene},
  {id: 'haleem', name: 'Hyderabad Haleem', place: 'Hyderabad', line: 'Slow-cooked for hours', year: '2010', cat: 'Food', Scene: HaleemScene},
  {id: 'mango', name: 'Banaganapalle Mangoes', place: 'Telangana & Andhra Pradesh', line: 'Sweet golden mangoes', year: '2017', cat: 'Food', Scene: MangoScene},
  {id: 'redgram', name: 'Tandur Redgram', place: 'Tandur, Vikarabad', line: 'Our everyday kandi pappu', year: '2022', cat: 'Food', Scene: RedgramScene},
  {id: 'chilli', name: 'Warangal Chapata Chilli', place: 'Warangal', line: 'Round like a tomato', year: '2025', cat: 'Food', Scene: ChilliScene},
  {id: 'durrie', name: 'Warangal Durries', place: 'Warangal', line: 'Geometric hand-woven carpets', year: '2018', cat: 'Crafts', Scene: DurrieScene},
  {id: 'furniture', name: 'Nirmal Furniture', place: 'Nirmal', line: 'Teak with golden florals', year: '2008', cat: 'Crafts', Scene: FurnitureScene},
  {id: 'telia', name: 'Telia Rumal', place: 'Puttapaka', line: 'Same design on both sides', year: '2021', cat: 'Crafts', Scene: TeliaScene},
];

// ---- timeline: from the recorded voice (videos/05-telangana-18-gi-in-60s/voice/edit.py) ----
const VOICE_AT = 0.3, TR = 0.42;
const sh = (x: number) => x + VOICE_AT;
const vStarts = voice.starts as Record<string, number>;
const startOf = (i: number) => sh(vStarts[PRODUCTS[i].id]);
const HOOK = startOf(0);
const END_AT = sh(vStarts.end);
const phrases = voice.phrases.map((p) => ({...p, start: sh(p.start), end: sh(p.end)}));
const groups: Word[][] = phrases.map((p) => {
  const ws = p.text.split(' ');
  const total = ws.reduce((n, w) => n + w.length + 2, 0);
  let t = p.start;
  return ws.map((text) => { const d = ((p.end - p.start) * (text.length + 2)) / total; const w = {text, start: t, end: t + d}; t += d; return w; });
});
const words: Word[] = groups.flat();
export const ALL18_DURATION = Math.min(voice.duration + VOICE_AT + 0.6, 179.8);
export const ALL18_FRAMES = Math.ceil(ALL18_DURATION * ALL18_FPS);
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const INK = '#1A0F08';

export const All18: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const sp = (s: number, damping = 13, stiffness = 150) => spring({frame: f - Math.round(s * fps), fps, config: {damping, stiffness}});
  const visible = PRODUCTS.map((p, i) => ({p, i, s: startOf(i)})).filter(({i, s}) => t >= s - 0.05 && t < (i + 1 < PRODUCTS.length ? startOf(i + 1) : END_AT) + TR);
  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      {visible.map(({p, i, s}) => {
        const lt = t - s;
        const rev = ease(lt / TR);
        const shape = i % 3 === 0 ? `circle(${rev * 120}% at 50% 55%)`
          : i % 3 === 1 ? `polygon(0 0, ${rev * 200}% 0, ${rev * 200 - 60}% 100%, 0 100%)`
            : `inset(${(1 - rev) * 50}% 0 ${(1 - rev) * 50}% 0)`;
        const punch = 1 + 0.16 * (1 - ease(lt / 0.6));
        return (
          <AbsoluteFill key={p.id} style={{clipPath: shape, transform: `scale(${punch})`}}>
            <p.Scene t={t} lt={lt} u={`s${i}`} />
            <Title p={p} i={i} lt={lt} sp={(x) => sp(s + x)} />
          </AbsoluteFill>
        );
      })}
      {t < HOOK + TR && <Mosaic t={t} sp={sp} mode="hook" />}
      {t >= END_AT && <Mosaic t={t} sp={sp} mode="end" />}
      <Handle from={0.2} outroSeconds={0.01} />
      <Captions words={words} groups={groups} />
      <Sequence from={Math.round(VOICE_AT * ALL18_FPS)}><Audio src={staticFile('all18/narration.m4a')} /></Sequence>
    </AbsoluteFill>
  );
};

// name card over each world: number, category, name, place, one line, GI badge
const Title: React.FC<{p: P; i: number; lt: number; sp: (x: number) => number}> = ({p, i, lt, sp}) => {
  const a = sp(0.15), b = sp(0.3), c = sp(0.5), g = sp(0.75, 9, 170);
  return (
    <AbsoluteFill style={{fontFamily: brand.font}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 760, background: 'linear-gradient(rgba(0,0,0,.62), rgba(0,0,0,.35) 60%, rgba(0,0,0,0))'}} />
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 420, background: 'linear-gradient(rgba(0,0,0,0), rgba(0,0,0,.45))'}} />
      <div style={{position: 'absolute', top: 150, left: 110, right: 230, opacity: a, transform: `translateX(${(1 - a) * -60}px)`}}>
        <div style={{display: 'inline-flex', gap: 14, alignItems: 'center'}}>
          <span style={{background: brand.accent, color: INK, fontWeight: 900, fontSize: 40, padding: '6px 20px', borderRadius: 30}}>{i + 1}/18</span>
          <span style={{color: '#FFF', fontWeight: 800, fontSize: 32, letterSpacing: 4, textTransform: 'uppercase', opacity: 0.9}}>{p.cat}</span>
        </div>
      </div>
      <div style={{position: 'absolute', top: 230, left: 110, right: 230}}>
        <div style={{color: '#FFF', fontWeight: 900, fontSize: p.name.length > 18 ? 76 : 88, lineHeight: 1.02, letterSpacing: -2, textShadow: '0 6px 24px rgba(0,0,0,.6)',
          opacity: b, transform: `translateY(${(1 - b) * 40}px) scale(${0.9 + 0.1 * b})`, transformOrigin: 'left'}}>{p.name}</div>
        <div style={{marginTop: 14, opacity: c, transform: `translateY(${(1 - c) * 20}px)`}}>
          <div style={{color: brand.accent, fontWeight: 800, fontSize: 36, textShadow: '0 3px 12px rgba(0,0,0,.6)'}}>📍 {p.place}</div>
          <div style={{display: 'inline-block', marginTop: 12, background: 'rgba(255,255,255,.94)', color: INK, fontWeight: 800, fontSize: 34, padding: '8px 22px', borderRadius: 14}}>{p.line}</div>
        </div>
      </div>
      <div style={{position: 'absolute', top: 150, right: 60, width: 150, height: 150, borderRadius: 75, background: brand.accent, border: `7px solid ${INK}`,
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: INK, boxShadow: '0 10px 30px rgba(0,0,0,.45)',
        transform: `scale(${g}) rotate(${(1 - g) * -50}deg)`, opacity: Math.min(1, g * 2)}}>
        <div style={{fontWeight: 900, fontSize: 58, lineHeight: 1}}>GI</div>
        <div style={{fontWeight: 900, fontSize: 32}}>{p.year}</div>
      </div>
    </AbsoluteFill>
  );
};

// all 18 worlds as a moving picture wall: the hook ("18 GI tags in 60 seconds") and the ending
const Mosaic: React.FC<{t: number; sp: (s: number, d?: number, k?: number) => number; mode: 'hook' | 'end'}> = ({t, sp, mode}) => {
  const t0 = mode === 'hook' ? 0 : END_AT;
  const lt = t - t0;
  const out = mode === 'hook' ? interpolate(t, [HOOK - 0.1, HOOK + TR], [1, 0], clamp) : 1;
  const zoom = mode === 'hook' ? interpolate(t, [HOOK - 0.6, HOOK + TR], [1, 1.6], {...clamp, easing: Easing.in(Easing.cubic)}) : 1.0 + 0.03 * lt;
  const head = sp(t0 + 0.9, 12, 140), sub = sp(t0 + 1.4, 12, 140);
  return (
    <AbsoluteFill style={{opacity: out, fontFamily: brand.font}}>
      <AbsoluteFill style={{transform: `scale(${zoom})`}}>
        {PRODUCTS.map((p, i) => {
          const c = i % 3, r = Math.floor(i / 3);
          const order = mode === 'hook' ? i : 17 - i;
          const pop = sp(t0 + 0.05 + order * 0.045, 12, 170);
          return (
            <div key={p.id} style={{position: 'absolute', left: c * 360, top: r * 320, width: 360, height: 320, overflow: 'hidden',
              transform: `scale(${pop}) rotate(${(1 - pop) * (c - 1) * 12}deg)`, border: '3px solid rgba(0,0,0,.6)'}}>
              <div style={{position: 'absolute', left: -360, top: -800, width: 1080, height: 1920, transform: 'scale(.62)', transformOrigin: '50% 50%'}}>
                <p.Scene t={t} lt={1.6 + lt * 0.4} u={`m${mode}${i}`} />
              </div>
            </div>
          );
        })}
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 50%, rgba(0,0,0,.55) 0%, rgba(0,0,0,.25) 60%, rgba(0,0,0,0) 100%)'}} />
      <div style={{position: 'absolute', top: 640, left: 40, right: 40, textAlign: 'center'}}>
        {mode === 'hook' ? (
          <>
            <div style={{fontWeight: 800, fontSize: 52, letterSpacing: 8, color: '#FFF', opacity: head, textShadow: '0 4px 18px rgba(0,0,0,.7)'}}>TELANGANA'S</div>
            <div style={{fontWeight: 900, fontSize: 230, lineHeight: 0.95, color: brand.accent, transform: `scale(${head})`, WebkitTextStroke: `8px ${INK}`, paintOrder: 'stroke fill',
              textShadow: '0 10px 40px rgba(0,0,0,.6)'}}>18 GI<br />TAGS</div>
            <div style={{display: 'inline-block', marginTop: 24, background: '#FFF', color: INK, fontWeight: 900, fontSize: 56, padding: '10px 34px', borderRadius: 50,
              opacity: sub, transform: `scale(${sub})`}}>in 1 minute ⏱️</div>
          </>
        ) : (
          <>
            <div style={{fontWeight: 900, fontSize: 104, lineHeight: 1, color: brand.accent, transform: `scale(${head})`, WebkitTextStroke: `6px ${INK}`, paintOrder: 'stroke fill',
              textShadow: '0 10px 40px rgba(0,0,0,.6)'}}>18 products,<br />18 stories!</div>
            <div style={{display: 'inline-block', marginTop: 30, background: '#FFF', color: INK, fontWeight: 900, fontSize: 52, padding: '12px 34px', borderRadius: 50,
              opacity: sub, transform: `scale(${sub})`}}>Your favourite? 👇</div>
            <div style={{marginTop: 30, color: '#FFF', fontWeight: 800, fontSize: 44, opacity: sp(t0 + 1.9), textShadow: '0 4px 18px rgba(0,0,0,.7)'}}>Follow @indian.state.stories</div>
          </>
        )}
      </div>
    </AbsoluteFill>
  );
};

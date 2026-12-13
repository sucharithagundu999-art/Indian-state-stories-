import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig, interpolate, spring, Easing} from 'remotion';
import {brand, Word} from '../brand';
import voice from './voice-timeline.json';
import {TG_OUTLINE, TG_NEIGHBOURS, AP_OUTLINE, TG_PLACES, TG_CENTER, TG_WIDTH, MANGO_DISTRICTS} from '../tgMap';
import {Captions} from '../Captions';
import {Handle} from '../Handle';
import {Opener} from '../Opener';
import {Outro, OUTRO_SECONDS} from '../Outro';
import {HaleemArt, MangoArt, RedgramArt, ChilliArt, ArtProps} from './FoodArts';

// Video 03: Telangana GI food & agricultural products. Same format as episode 2: for each product, fly over the map to
// its place (pin + label + journey line), then the map tucks into the corner and the picture builds step by step.
// Script: videos/03-telangana-gi-food/script.md. Timings follow the recorded voice.
export const FOOD_FPS = 30;
const BG = 'radial-gradient(circle at 50% 36%, #5FA052 0%, #2F6B2A 50%, #0F2C10 100%)'; // leaf-green look
const INK = '#13240F', CREAM = '#F6E7C8';

type Step = {cue: string; label: string};
type Item = {place: string; name: string; district: string; title: string; Art: React.FC<ArtProps>; steps: Step[]; hero: number}; // hero: step shown in the hook/ending
type Scene = {id: string; text: string; item?: Item};

export const SCENES: Scene[] = [
  {id: 'hook', text: 'Mana Telangana GI Tags series lo, ippativaraku textiles, handicrafts and traditional art forms gurinchi telusukunnam. Ippudu episode 3 lo mana next category aina… Food and Agricultural Products! Chuddam. Oka famous Hyderabad dish nunchi, mana fields lo pandinche special crops varaku… ee products ki GI tag endhuku vachindho, vaati speciality enti? Ee episode lo telusukundham!'},
  {id: 'haleem', text: 'Mana first destination… Hyderabad! Ramzan season vachindhante Hyderabad streets antha Haleem aroma tho nindipothayi. Kaani Hyderabad Haleem just oka dish kaadhu; mana city food culture ki special identity. Meat, wheat, lentils, spices and ghee kalipi, hours paatu slow cooking chestharu. Tarvatha fried onions, mint and lemon tho serve chestharu. Ee traditional preparation and Hyderabad tho unna connection ki recognition ga, 2010 lo Hyderabad Haleem ki GI tag labhinchindhi.',
    item: {place: 'hyderabad', name: 'Hyderabad', district: "Telangana's capital", title: 'Hyderabad Haleem', Art: HaleemArt, hero: 4,
      steps: [{cue: 'Ramzan', label: 'Ramzan season'}, {cue: 'Meat', label: 'Meat, wheat, lentils, ghee'}, {cue: 'slow', label: 'Hours of slow cooking'},
        {cue: 'fried', label: 'Fried onions, mint, lemon'}, {cue: '2010', label: 'GI tag · 2010'}]}},
  {id: 'mango', text: 'Next… mango orchards loki veldham! Banaganapalle Mangoes sweet taste, smooth texture and golden-yellow colour ki famous. Ee mangoes Telangana tho paatu Andhra Pradesh lo kuda pandisthayi. Summer season lo fresh ga thinadaniki, juices and desserts prepare cheyadaniki popular. 2017 lo Banaganapalle Mangoes ki GI recognition labhinchindhi.',
    item: {place: 'banaganapalle', name: 'Banaganapalle', district: 'Nandyal district, Andhra Pradesh', title: 'Banaganapalle Mangoes', Art: MangoArt, hero: 1,
      steps: [{cue: 'sweet', label: 'Sweet, smooth, golden'}, {cue: 'Andhra', label: 'Telangana & Andhra Pradesh'}, {cue: 'juices', label: 'Juices & desserts'},
        {cue: '2017', label: 'GI tag · 2017'}]}},
  {id: 'redgram', text: 'Ippudu mana next stop… Tandur, Vikarabad district! Mana intlo roju vandukune kandi pappuki kuda GI identity undhani telusa? Adhe Tandur Redgram! Tandur, Basheerabad, Peddemul and Yalal areas lo ee panta pradhananga pandistharu. Ikkadi deep black soils and geographical conditions ee redgram ki unique characteristics isthayi. 2022 lo Tandur Redgram ki GI tag labhinchindhi.',
    item: {place: 'tandur', name: 'Tandur', district: 'Vikarabad district', title: 'Tandur Redgram', Art: RedgramArt, hero: 2,
      steps: [{cue: 'kandi', label: 'Kandi pappu'}, {cue: 'Tandur', label: 'Tandur Redgram'}, {cue: 'Basheerabad', label: 'Where it grows'},
        {cue: 'black', label: 'Deep black soil'}, {cue: '2022', label: 'GI tag · 2022'}]}},
  {id: 'chilli', text: 'Mana final destination… Warangal! Ikkada famous ayina Chapata Chilli ni Tomato Chilli ani kuda pilustharu. Endhukante, ee mirapakayalu long ga kakunda tomato laaga round and flat shape lo untayi. Veeti bright red colour and comparatively low pungency special features. Pickles tho paatu food processing lo natural colouring kosam kuda use chestharu. 2025 lo Warangal Chapata Chilli ki GI tag labhinchindhi. Idhi Telangana ki 18th GI-registered product!',
    item: {place: 'warangal', name: 'Warangal', district: 'Warangal district', title: 'Chapata Chilli', Art: ChilliArt, hero: 1,
      steps: [{cue: 'Tomato', label: "'Tomato Chilli'"}, {cue: 'long', label: 'Round & flat, not long'}, {cue: 'bright', label: 'Bright red, mild heat'},
        {cue: 'Pickles', label: 'Pickles & natural colour'}, {cue: '2025', label: "GI tag · 2025 · 18th GI"}]}},
  {id: 'ending', text: 'Oka famous Hyderabad dish nunchi, mana fields lo pandinche special crops varaku… prathi product mana Telangana pride ni chupisthundhi! Mana local flavours ni celebrate cheddham, mana farmers ni support cheddham! Next episode lo Telangana journey continue cheddham. Until then… keep exploring Telangana! Follow Indian State Stories!'},
];

// ---- timeline: from the recorded voice (videos/03-telangana-gi-food/voice/edit.py) ----
// The voice starts VOICE_AT seconds in, so the opener plays first.
const VOICE_AT = 1.4;
const sh = (x: number) => x + VOICE_AT;
const phrases = voice.phrases.map((p) => ({...p, start: sh(p.start), end: sh(p.end)}));
// Caption words: each phrase's words share its span in proportion to their length.
const groups: Word[][] = phrases.map((p) => {
  const ws = p.text.split(' ');
  const total = ws.reduce((n, w) => n + w.length + 2, 0);
  let t = p.start;
  return ws.map((text) => {
    const d = ((p.end - p.start) * (text.length + 2)) / total;
    const w = {text, start: t, end: t + d}; t += d; return w;
  });
});
const words: Word[] = groups.flat();
const vSteps = voice.steps as Record<string, number[]>;
const TL = SCENES.map((sc) => {
  const ps = phrases.filter((p) => p.scene === sc.id);
  const stepTimes = (vSteps[sc.id] ?? []).map(sh);
  if (sc.item && stepTimes.length !== sc.item.steps.length) throw new Error(`step count: ${sc.id}`);
  return {...sc, start: ps[0].start, end: ps[ps.length - 1].end, stepTimes};
});
const S = Object.fromEntries(TL.map((b) => [b.id, b])) as Record<string, (typeof TL)[number]>;
const items = TL.filter((b) => b.item);
const vc = voice.cues;
const hookCues = {textiles: sh(vc.textiles), handicrafts: sh(vc.handicrafts), art: sh(vc.art), food: sh(vc.food), dish: sh(vc.dish), crops: sh(vc.crops)};
// Mango scene: on "Telangana tho paatu Andhra Pradesh…" the map comes back: Andhra Pradesh lights up, then the 5 Telangana
// districts named in the 2011 GI application, one by one. It tucks away again during "juices and desserts".
const DIST_IDS = ['khammam', 'mahabubnagar', 'rangareddy', 'medak', 'adilabad'];
const distMoment = (() => {
  const ap = sh(vc.distAP), end = sh(vc.distEnd) + 1.1;
  const lit = Object.fromEntries(DIST_IDS.map((id, i) => [id, ap + 0.5 + i * 0.35]));
  return {start: sh(vc.distStart) - 0.2, ap, lit, end};
})();
const endCues = {next: sh(vc.next), until: sh(vc.until)};
export const FOOD_DURATION = Math.min(voice.duration + VOICE_AT, 179.8);
export const FOOD_FRAMES = Math.ceil(FOOD_DURATION * FOOD_FPS);
const OUTRO_LEN = Math.max(OUTRO_SECONDS, FOOD_DURATION - endCues.until + 0.2);

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const MAP_IN = 1.1, MAP_HOLD = 3.4, MAP_OUT = 0.9; // fly to a place, show it, tuck into the corner
const ART_IN = MAP_HOLD + 0.3;

// ---- map camera (2D with a squash for tilt): map point (fx, fy) lands at screen (cx, cy) ----
type Cam = {fx: number; fy: number; cx: number; cy: number; k: number; sq: number};
const OVER: Cam = {fx: TG_CENTER[0], fy: TG_CENTER[1], cx: 540, cy: 860, k: 800 / TG_WIDTH, sq: 0.8};
const INSET: Cam = {fx: TG_CENTER[0], fy: TG_CENTER[1], cx: 868, cy: 300, k: 290 / TG_WIDTH, sq: 1};
const DIST: Cam = {fx: TG_CENTER[0], fy: TG_CENTER[1], cx: 540, cy: 800, k: 860 / TG_WIDTH, sq: 0.8};
const END: Cam = {fx: TG_CENTER[0], fy: TG_CENTER[1], cx: 540, cy: 760, k: 700 / TG_WIDTH, sq: 0.8}; // leaves room for Banaganapalle (AP)
const FULL = (p: string): Cam => ({fx: TG_PLACES[p][0], fy: TG_PLACES[p][1], cx: 540, cy: 860, k: 1250 / TG_WIDTH, sq: 0.74});
const KEYS: [number, Cam][] = (() => {
  const keys: [number, Cam][] = [[0, OVER]];
  items.forEach((c, i) => {
    const from = i === 0 ? OVER : INSET;
    keys.push([c.start, from], [c.start + MAP_IN, FULL(c.item!.place)], [c.start + MAP_HOLD, FULL(c.item!.place)], [c.start + MAP_HOLD + MAP_OUT, INSET]);
    if (c.id === 'mango') keys.push([distMoment.start, INSET], [distMoment.start + 1.0, DIST], [distMoment.end - 0.8, DIST], [distMoment.end, INSET]);
  });
  keys.push([S.ending.start, INSET], [S.ending.start + 1.2, END]);
  return keys;
})();
const camAt = (t: number): Cam => {
  if (t <= KEYS[0][0]) return KEYS[0][1];
  for (let i = 0; i < KEYS.length - 1; i++) {
    const [t0, a] = KEYS[i], [t1, b] = KEYS[i + 1];
    if (t <= t1) {
      const p = t1 > t0 ? interpolate(t, [t0, t1], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)}) : 1;
      return Object.fromEntries(Object.keys(a).map((key) => [key, a[key as keyof Cam] + (b[key as keyof Cam] - a[key as keyof Cam]) * p])) as Cam;
    }
  }
  return KEYS[KEYS.length - 1][1];
};
const toScreen = (c: Cam, [x, y]: [number, number]) => [c.cx + (x - c.fx) * c.k, c.cy + (y - c.fy) * c.k * c.sq];
const distOn = (t: number) => interpolate(t, [distMoment.start, distMoment.start + 0.5, distMoment.end - 0.7, distMoment.end - 0.2], [0, 1, 1, 0], clamp);
const stepProgress = (t: number, times: number[]) => times.reduce((acc, ts) => acc + interpolate(t, [ts, ts + 0.9], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)}), 0);

type Sp = (s: number, damping?: number, stiffness?: number) => number;

export const Food: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const sp: Sp = (s, damping = 14, stiffness = 120) => spring({frame: f - Math.round(s * fps), fps, config: {damping, stiffness}});
  return (
    <AbsoluteFill style={{background: BG, overflow: 'hidden'}}>
      <Hook t={t} sp={sp} />
      <ItemStage t={t} sp={sp} />
      <MapLayer t={t} sp={sp} />
      <Ending t={t} sp={sp} />
      <Opener state="Telangana" bg={BG} />
      <Outro state="Telangana" seconds={OUTRO_LEN} bg={BG} />
      <Handle outroSeconds={OUTRO_LEN} />
      <Captions words={words} groups={groups} />
      <Sequence from={Math.round(VOICE_AT * FOOD_FPS)}><Audio src={staticFile('food/narration.m4a')} /></Sequence>
    </AbsoluteFill>
  );
};

// A product picture in a round frame (hook grid and ending callouts).
const Disc: React.FC<{item: Item; t: number; size: number; uid: string; white?: boolean}> = ({item, t, size, uid, white}) => (
  <svg viewBox="-300 -300 600 600" width={size} height={size}>
    <defs><clipPath id={`d-${uid}`}><circle r="290" /></clipPath></defs>
    <circle r="290" fill={white ? '#FFFFFF' : '#00000030'} />
    <g clipPath={`url(#d-${uid})`} transform="scale(0.86)"><item.Art s={item.hero} t={t} uid={uid} /></g>
    {white && <circle r="290" fill="none" stroke={brand.accent} strokeWidth="22" />}
  </svg>
);

// ---- hook: earlier categories ticked off, then the four products ----
const Hook: React.FC<{t: number; sp: Sp}> = ({t, sp}) => {
  const out = interpolate(t, [S.haleem.start - 0.5, S.haleem.start], [1, 0], clamp);
  if (out <= 0) return null;
  const done = [['Textiles', hookCues.textiles], ['Handicrafts', hookCues.handicrafts], ['Art forms', hookCues.art]] as const;
  const chipsOut = interpolate(t, [hookCues.dish - 0.4, hookCues.dish], [1, 0], clamp);
  const at = (i: number) => (i === 0 ? hookCues.dish : hookCues.crops + (i - 1) * 0.4);
  const title = sp(hookCues.food, 11);
  return (
    <AbsoluteFill style={{opacity: out}}>
      <div style={{position: 'absolute', top: 150, left: 0, right: 0, textAlign: 'center', fontFamily: brand.font}}>
        <div style={{fontWeight: 800, fontSize: 40, letterSpacing: 6, color: CREAM, opacity: sp(2.0)}}>TELANGANA · EPISODE 3</div>
        <div style={{fontWeight: 900, fontSize: 96, letterSpacing: -3, color: brand.accent, lineHeight: 1, transform: `scale(${title})`, opacity: title,
          textShadow: '0 6px 24px rgba(0,0,0,.35)'}}>GI Food &<br />Agriculture</div>
      </div>
      {/* the series so far */}
      <div style={{position: 'absolute', top: 640, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26, opacity: chipsOut}}>
        {done.map(([label, at0]) => {
          const p = sp(at0, 12, 180);
          return (
            <div key={label} style={{display: 'flex', alignItems: 'center', gap: 18, background: 'rgba(19,36,15,.55)', borderRadius: 44, padding: '14px 36px 14px 18px',
              transform: `scale(${p})`, opacity: p, fontFamily: brand.font, fontWeight: 900, fontSize: 54, color: '#FFFFFF'}}>
              <div style={{width: 58, height: 58, borderRadius: 29, background: brand.accent, color: INK, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 40}}>✓</div>
              {label}
            </div>
          );
        })}
        <div style={{background: brand.accent, color: INK, borderRadius: 44, padding: '14px 40px', fontFamily: brand.font, fontWeight: 900, fontSize: 58,
          transform: `scale(${title})`, opacity: title, boxShadow: '0 8px 24px rgba(0,0,0,.3)'}}>Next: Food & Crops</div>
      </div>
      {/* the four products */}
      {items.map((x, i) => {
        const it = x.item!;
        const p = sp(at(i), 11, 170);
        const col = i % 2, row = Math.floor(i / 2);
        const cx = 300 + col * 480, cy = 640 + row * 430;
        return (
          <div key={it.place} style={{position: 'absolute', left: cx - 180, top: cy - 180, width: 360, textAlign: 'center',
            transform: `scale(${p}) rotate(${(1 - p) * 12}deg)`, opacity: Math.min(1, p * 2)}}>
            <Disc item={it} t={t} size={340} uid={`h${i}`} />
            <div style={{fontFamily: brand.font, fontWeight: 800, fontSize: 36, color: '#FFFFFF', marginTop: 4, textShadow: '0 3px 10px rgba(0,0,0,.4)'}}>{it.title}</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ---- map: Telangana slab (Andhra Pradesh lights up for the mangoes), journey line, pins and labels ----
const MapLayer: React.FC<{t: number; sp: Sp}> = ({t, sp}) => {
  const vis = interpolate(t, [S.haleem.start - 0.4, S.haleem.start + 0.2], [0, 1], clamp);
  if (vis <= 0) return null;
  const c = camAt(t);
  const g = (dy = 0) => `translate(${c.cx} ${c.cy + dy}) scale(${c.k} ${c.k * c.sq}) translate(${-c.fx} ${-c.fy})`;
  const thick = 16 * Math.min(1, (c.k * TG_WIDTH) / 900);
  const cur = [...items].reverse().find((x) => t >= x.start);
  const inset = interpolate(c.k * TG_WIDTH, [320, 600], [1, 0], clamp);
  const visited = items.filter((x) => t >= x.start + MAP_IN * 0.8);
  const ap = Math.min(1, 0.7 + 0.3 * distOn(t)) * sp(S.mango.start + 0.4) * interpolate(t, [S.redgram.start - 0.2, S.redgram.start + 0.4], [1, 0], clamp)
    + (t > S.ending.start ? sp(S.ending.start + 1.2) * 0.5 : 0);
  return (
    <AbsoluteFill style={{opacity: vis}}>
      <div style={{position: 'absolute', left: 868 - 175, top: 300 - 175, width: 350, height: 350, borderRadius: 28,
        background: 'rgba(19,36,15,.35)', border: '3px solid rgba(246,231,200,.6)', opacity: inset}} />
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <defs><clipPath id="inset-clip"><rect x={868 - 172} y={300 - 172} width={344} height={344} rx={26} /></clipPath></defs>
        <g clipPath={inset > 0.5 ? 'url(#inset-clip)' : undefined}>
          <g transform={g()} opacity={1 - 0.6 * inset}>
            <path d={TG_NEIGHBOURS} fill="#4E8A3E" stroke="#1F4A1A" strokeWidth={2} vectorEffect="non-scaling-stroke" />
            <path d={AP_OUTLINE} fill="#F2C94C" opacity={0.85 * ap} stroke="#13240F" strokeWidth={3} vectorEffect="non-scaling-stroke" />
          </g>
          {Array.from({length: 6}).map((_, i) => (
            <g key={i} transform={g(thick * (1 - i / 6))}><path d={TG_OUTLINE} fill="#A8976A" /></g>
          ))}
          <g transform={g()}>
            <path d={TG_OUTLINE} fill={CREAM} stroke="#1F4A1A" strokeWidth={2.5} vectorEffect="non-scaling-stroke" />
            {distOn(t) > 0 && MANGO_DISTRICTS.map((d) => (
              <path key={d.id} d={d.d} fill="#F2B42B" stroke="#13240F" strokeWidth={2} vectorEffect="non-scaling-stroke"
                opacity={0.9 * distOn(t) * sp(distMoment.lit[d.id], 12, 200)} />
            ))}
            {items.slice(1).map((x, i) => {
              const a = TG_PLACES[items[i].item!.place], b = TG_PLACES[x.item!.place];
              const p = interpolate(t, [x.start, x.start + MAP_IN], [0, 1], clamp);
              if (p <= 0) return null;
              return <path key={i} d={`M${a[0]} ${a[1]} L${a[0] + (b[0] - a[0]) * p} ${a[1] + (b[1] - a[1]) * p}`}
                stroke={INK} strokeWidth={4} strokeDasharray="10 10" strokeLinecap="round" vectorEffect="non-scaling-stroke" opacity={0.7} />;
            })}
          </g>
        </g>
      </svg>
      {/* soft fade at the bottom so the map's frame edge never shows */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 1380, height: 540, background: 'linear-gradient(rgba(15,44,16,0), #0F2C10 75%)'}} />
      {visited.map((x) => {
        const [px, py] = toScreen(c, TG_PLACES[x.item!.place]);
        const isCur = cur === x && t < S.ending.start;
        const drop = sp(x.start + MAP_IN * 0.8, 9, 170);
        const big = isCur ? 1 - 0.55 * inset : 0;
        const hidden = inset > 0.5 && (Math.abs(px - 868) > 168 || Math.abs(py - 300) > 168);
        if (hidden) return null;
        return (
          <React.Fragment key={x.id}>
            <div style={{position: 'absolute', left: px - 11, top: py - 11, width: 22, height: 22, borderRadius: 11,
              background: INK, border: `4px solid ${brand.accent}`, opacity: isCur ? 0 : 1}} />
            {isCur && (
              <svg width={90} height={120} viewBox="0 0 90 120" style={{position: 'absolute', left: px - 45 * big, top: py - 118 * big - (1 - drop) * 200,
                width: 90 * big, height: 120 * big, opacity: Math.min(1, drop * 3)}}>
                <path d="M45 118 C 34 96, 4 72, 4 44 A 41 41 0 1 1 86 44 C 86 72, 56 96, 45 118 Z" fill={INK} stroke="#fff" strokeWidth={5} />
                <circle cx={45} cy={44} r={16} fill={brand.accent} />
              </svg>
            )}
          </React.Fragment>
        );
      })}
      <DistrictLabels t={t} sp={sp} c={c} />
      {cur && t < S.ending.start && <PlaceLabel t={t} sp={sp} c={c} scene={cur} />}
    </AbsoluteFill>
  );
};

// District names (and a heading) while the 2011 districts are lit.
const DistrictLabels: React.FC<{t: number; sp: Sp; c: Cam}> = ({t, sp, c}) => {
  const on = distOn(t);
  if (on <= 0) return null;
  const head = sp(distMoment.start + 0.4);
  return (
    <AbsoluteFill style={{opacity: on}}>
      <div style={{position: 'absolute', left: 56, top: 150, background: INK, borderLeft: `10px solid ${brand.accent}`, borderRadius: 18, padding: '16px 28px',
        fontFamily: brand.font, opacity: head, transform: `translateX(${(1 - head) * -60}px)`, maxWidth: 620}}>
        <div style={{fontWeight: 800, fontSize: 28, color: brand.accent, letterSpacing: 3}}>2011 GI APPLICATION</div>
        <div style={{fontWeight: 900, fontSize: 52, color: '#FFFFFF', lineHeight: 1.05}}>Also grown in 5<br />Telangana districts</div>
      </div>
      {(() => {
        const p = sp(distMoment.ap, 12, 200);
        const [x, y] = toScreen(c, [960, 1330]);
        return <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${p})`, opacity: p, background: INK, color: '#F2C94C',
          borderRadius: 30, padding: '8px 24px', fontFamily: brand.font, fontWeight: 900, fontSize: 40, letterSpacing: 2, whiteSpace: 'nowrap'}}>ANDHRA PRADESH</div>;
      })()}
      {MANGO_DISTRICTS.map((d) => {
        const p = sp(distMoment.lit[d.id], 12, 200);
        const [x, y] = toScreen(c, d.c);
        return (
          <div key={d.id} style={{position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${p})`, opacity: p,
            background: '#FFFFFF', color: INK, borderRadius: 30, padding: '8px 22px', fontFamily: brand.font, fontWeight: 900, fontSize: 36,
            whiteSpace: 'nowrap', boxShadow: '0 6px 18px rgba(0,0,0,.3)', border: `4px solid ${INK}`}}>{d.name}</div>
        );
      })}
    </AbsoluteFill>
  );
};

// White pill with a leader line: place name + district. Goes left of the pin when it would run off screen.
const PlaceLabel: React.FC<{t: number; sp: Sp; c: Cam; scene: (typeof TL)[number]}> = ({t, sp, c, scene}) => {
  const it = scene.item!;
  const show = sp(scene.start + MAP_IN, 13, 160) * interpolate(t, [scene.start + MAP_HOLD - 0.1, scene.start + MAP_HOLD + 0.3], [1, 0], clamp);
  if (show <= 0.01) return null;
  const [px, py] = toScreen(c, TG_PLACES[it.place]);
  const w = Math.max(it.name.length * 40, it.district.length * 17) + 56;
  const right = px + 70 + w < 1040;
  const lx = right ? px + 70 : Math.max(40, px - 40 - w), ly = py - 300;
  return (
    <>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: show}}>
        <path d={`M${px} ${py - 120} L${right ? lx + 20 : lx + w - 20} ${ly + 110}`} stroke="#FFFFFF" strokeWidth={5} />
        <circle cx={px} cy={py - 120} r={8} fill="#FFFFFF" />
      </svg>
      <div style={{position: 'absolute', left: lx, top: ly, transform: `scale(${show})`, transformOrigin: right ? 'left bottom' : 'right bottom',
        background: '#FFFFFF', borderRadius: 22, padding: '14px 28px', boxShadow: '0 10px 30px rgba(0,0,0,.3)', fontFamily: brand.font, whiteSpace: 'nowrap'}}>
        <div style={{fontWeight: 900, fontSize: 56, color: INK, letterSpacing: 1, lineHeight: 1}}>{it.name.toUpperCase()}</div>
        <div style={{fontWeight: 700, fontSize: 30, color: '#2F6B2A', marginTop: 4}}>{it.district}</div>
      </div>
    </>
  );
};

// ---- item stage: title, the picture building step by step, step chips ----
const ItemStage: React.FC<{t: number; sp: Sp}> = ({t, sp}) => {
  const i = items.findIndex((x, j) => t >= x.start + ART_IN - 0.2 && t < (items[j + 1]?.start ?? S.ending.start) + 0.4);
  if (i < 0) return null;
  const sc = items[i], it = sc.item!;
  const endT = items[i + 1]?.start ?? S.ending.start;
  const inP = sp(sc.start + ART_IN, 12, 120);
  const out = interpolate(t, [endT - 0.1, endT + 0.4], [1, 0], clamp) * (1 - distOn(t));
  const s = stepProgress(t, sc.stepTimes);
  const curStep = sc.stepTimes.reduce((acc, ts, j) => (t >= ts ? j : acc), -1);
  const chipPop = curStep >= 0 ? sp(sc.stepTimes[curStep], 12, 200) : 0;
  return (
    <AbsoluteFill style={{opacity: out}}>
      <div style={{position: 'absolute', left: 56, top: 150, transform: `translateX(${(1 - inP) * -60}px)`, opacity: inP,
        background: INK, borderLeft: `10px solid ${brand.accent}`, borderRadius: 18, padding: '16px 28px', fontFamily: brand.font, maxWidth: 560}}>
        <div style={{fontWeight: 800, fontSize: 28, color: brand.accent, letterSpacing: 3}}>GI TAG · {it.name.toUpperCase()}</div>
        <div style={{fontWeight: 900, fontSize: 64, color: '#FFFFFF', lineHeight: 1.02, letterSpacing: -1}}>{it.title}</div>
      </div>
      <div style={{position: 'absolute', left: 540 - 360, top: 800 - 360, width: 720, height: 720,
        transform: `scale(${0.6 + 0.4 * inP})`, opacity: inP, filter: 'drop-shadow(0 18px 30px rgba(0,0,0,.35))'}}>
        <svg viewBox="-300 -300 600 600" width={720} height={720}><it.Art s={s} t={t} /></svg>
      </div>
      <div style={{position: 'absolute', top: 1196, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 16, opacity: inP}}>
        {it.steps.map((st, j) => (
          <div key={j} style={{width: 46, height: 46, borderRadius: 23, display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: j <= curStep ? brand.accent : 'rgba(19,36,15,.5)', color: j <= curStep ? INK : CREAM,
            fontFamily: brand.font, fontWeight: 900, fontSize: 26, border: `3px solid ${j === curStep ? '#FFFFFF' : 'transparent'}`}}>{j + 1}</div>
        ))}
      </div>
      {curStep >= 0 && (
        <div style={{position: 'absolute', top: 1262, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: inP}}>
          <div style={{background: '#FFFFFF', color: INK, borderRadius: 40, padding: '10px 34px', fontFamily: brand.font, fontWeight: 900, fontSize: 46,
            transform: `scale(${0.85 + 0.15 * chipPop})`, boxShadow: '0 8px 24px rgba(0,0,0,.25)'}}>{it.steps[curStep].label}</div>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---- ending: every product back on the map with a callout, then "next episode" ----
const END_SPOTS: Record<string, [number, number]> = {
  tandur: [210, 590], hyderabad: [480, 490], warangal: [870, 600], banaganapalle: [820, 1090],
};
const Ending: React.FC<{t: number; sp: Sp}> = ({t, sp}) => {
  if (t < S.ending.start) return null;
  const c = camAt(t);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 150, left: 0, right: 0, textAlign: 'center', fontFamily: brand.font, opacity: sp(S.ending.start + 0.6)}}>
        <div style={{fontWeight: 800, fontSize: 40, letterSpacing: 6, color: CREAM}}>TELANGANA · FOOD & CROPS</div>
        <div style={{fontWeight: 900, fontSize: 92, color: brand.accent, lineHeight: 1, letterSpacing: -2, textShadow: '0 6px 24px rgba(0,0,0,.35)'}}>4 GI Tags</div>
      </div>
      {items.map((x, i) => {
        const it = x.item!;
        const [px, py] = toScreen(c, TG_PLACES[it.place]);
        const [bx, by] = END_SPOTS[it.place];
        const p = sp(S.ending.start + 1.2 + i * 0.35, 11, 170);
        return (
          <React.Fragment key={x.id}>
            <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: p}}>
              <path d={`M${px} ${py} L${bx} ${by}`} stroke="#FFFFFF" strokeWidth={4} />
              <circle cx={px} cy={py} r={9} fill={INK} stroke={brand.accent} strokeWidth={4} />
            </svg>
            <div style={{position: 'absolute', left: bx - 95, top: by - 95, width: 190, textAlign: 'center', transform: `scale(${p})`}}>
              <Disc item={it} t={t} size={190} uid={`e${i}`} white />
              <div style={{display: 'inline-block', fontFamily: brand.font, fontWeight: 800, fontSize: 28, color: '#FFFFFF', background: INK, borderRadius: 14, padding: '4px 14px', marginTop: -6, whiteSpace: 'nowrap'}}>{it.title}</div>
            </div>
          </React.Fragment>
        );
      })}
      <div style={{position: 'absolute', top: 1250, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: sp(endCues.next)}}>
        <div style={{background: INK, borderLeft: `10px solid ${brand.accent}`, borderRadius: 18, padding: '14px 30px', fontFamily: brand.font,
          transform: `scale(${sp(endCues.next, 11)})`}}>
          <div style={{fontWeight: 800, fontSize: 28, color: brand.accent, letterSpacing: 3}}>NEXT EPISODE</div>
          <div style={{fontWeight: 900, fontSize: 52, color: '#FFFFFF'}}>The Telangana journey continues</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig, interpolate, spring, Easing} from 'remotion';
import {brand, Word} from '../brand';
import voice from './voice-timeline.json';
import {TG_OUTLINE, TG_NEIGHBOURS, TG_PLACES, TG_CENTER, TG_WIDTH} from '../tgMap';
import {Captions} from '../Captions';
import {Handle} from '../Handle';
import {Opener} from '../Opener';
import {Outro, OUTRO_SECONDS} from '../Outro';
import {DurrieScene, TeliaScene} from '../all18/Textiles';
import {FurnitureScene} from '../all18/Crafts';
import {SceneProps} from '../all18/kit';
import {DurrieArt, FurnitureArt, TeliaArt, ArtProps, ThoranamIcon, PrayerRugIcon, WeaverIcon, TeakIcon, BrushIcon, CrownIcon, VillageIcon, IkatIcon} from './MoreArts';

// Video 04: more GI crafts of Telangana (Warangal durries, Nirmal furniture, Telia Rumal). Same format as episode 3,
// with more pictures (side cards that pop in on cue words) and more movement (drifting motifs, floating art, step "punch",
// slow push-in on the map). Script: videos/04-telangana-more-gi-crafts/script.md. Timings follow the recorded voice.
export const MORE_FPS = 30;
// No flat background: each craft's full-screen picture world moves behind everything (see Worlds below).
const SHADE = 'rgba(20,6,10,.55)';
const INK = '#2A0610', CREAM = '#F6E7C8', DEEP = '#2A0610';

type Step = {cue: string; label: string};
type Card = {cue: string; label: string; Icon: React.FC};
type Item = {place: string; name: string; district: string; title: string; Art: React.FC<ArtProps>; steps: Step[]; cards: Card[]; hero: number};
type Scene = {id: string; text: string; item?: Item};

export const SCENES: Scene[] = [
  {id: 'hook', text: 'Oka saari imagine cheyyandi… oka simple cotton thread tho beautiful carpet tayaru cheyochu… oka wooden block ni royal furniture ga marchochu… inka konni daaralatho rendu vaipula same design unna cloth kuda weave cheyochu! Idhantha mana Telangana artisans creativity! Mari aa three special crafts ento chuddam!'},
  {id: 'durrie', text: 'Mundhu Warangal ki veldham! Oka plain cotton thread… vere vere colours loki maaruthundhi. Traditional looms meedha weavers aa threads ni okkokkati interweave chesthu beautiful geometric patterns create chestharu. Oka carpet lo enni designs, enni colours untayo chusthe ascharyam vesthundhi! Shatranji designs and prayer rugs kuda ikkada famous. 2018 lo Warangal Durries ki GI tag vachhindhi!',
    item: {place: 'warangal', name: 'Warangal', district: 'Warangal district', title: 'Warangal Durries', Art: DurrieArt, hero: 4,
      steps: [{cue: 'colours', label: 'Threads dyed in colours'}, {cue: 'looms', label: 'Woven on traditional looms'}, {cue: 'geometric', label: 'Geometric patterns'},
        {cue: 'Shatranji', label: 'Shatranji designs'}, {cue: '2018', label: 'GI tag · 2018'}],
      cards: [{cue: 'Oka', label: 'Warangal', Icon: ThoranamIcon}, {cue: 'weavers', label: 'Weavers', Icon: WeaverIcon},
        {cue: 'prayer', label: 'Prayer rugs', Icon: PrayerRugIcon}]}},
  {id: 'furniture', text: 'Ippudu oka wooden masterpiece chuddam! Nirmal lo ordinary wood ni artists beautiful furniture ga marchestharu. Teakwood meedha intricate carving, smooth finishing, golden floral paintings… veeti combination furniture ki royal look isthundhi! Ee traditional craft ki 2008 lo GI tag vachhindhi.',
    item: {place: 'nirmal', name: 'Nirmal', district: 'Nirmal district', title: 'Nirmal Furniture', Art: FurnitureArt, hero: 4,
      steps: [{cue: 'ordinary', label: 'Ordinary wood'}, {cue: 'carving', label: 'Intricate carving'}, {cue: 'smooth', label: 'Smooth finishing'},
        {cue: 'golden', label: 'Golden floral paintings'}, {cue: '2008', label: 'GI tag · 2008'}],
      cards: [{cue: 'Teakwood', label: 'Teak wood', Icon: TeakIcon}, {cue: 'paintings', label: 'Hand-painted', Icon: BrushIcon},
        {cue: 'royal', label: 'A royal look', Icon: CrownIcon}]}},
  {id: 'telia', text: 'Mana final craft konchem different! Telia Rumal lo magic enti telusa? Cloth rendu vaipula almost same design kanipisthundhi! Cotton yarn ki traditional oil treatment ichi, tie-dye technique tho patterns create chesi, warp and weft rendu kalipi weave chestharu. Red, black, white colours veeti identity. 2021 lo Telia Rumal ki GI registration vachhindhi!',
    item: {place: 'puttapaka', name: 'Puttapaka', district: 'Nalgonda (now Yadadri Bhuvanagiri)', title: 'Telia Rumal', Art: TeliaArt, hero: 5,
      steps: [{cue: 'rendu', label: 'Same design on both sides'}, {cue: 'oil', label: 'Oil-treated yarn'}, {cue: 'tie-dye', label: 'Tie-dye patterns'}, {cue: 'warp', label: 'Warp & weft woven together'},
        {cue: 'Red', label: 'Red, black & white'}, {cue: '2021', label: 'GI tag · 2021'}],
      cards: [{cue: 'Telia', label: 'Puttapaka village', Icon: VillageIcon}, {cue: 'warp', label: 'Double ikat', Icon: IkatIcon}]}},
  {id: 'ending', text: 'Oka thread aina, oka wood piece aina… mana Telangana chethullo adhi oka kala ga maaruthundhi! Mana artisans ni encourage cheddham… mana heritage ni mundhu tharaalaku andiddham! Until then… keep exploring Telangana!'},
];

// ---- timeline: from the recorded voice (videos/04-telangana-more-gi-crafts/voice/edit.py) ----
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
const vSteps = voice.steps as Record<string, number[]>, vCards = voice.cards as Record<string, number[]>;
const TL = SCENES.map((sc) => {
  const ps = phrases.filter((p) => p.scene === sc.id);
  const stepTimes = (vSteps[sc.id] ?? []).map(sh), cardTimes = (vCards[sc.id] ?? []).map(sh);
  if (sc.item && (stepTimes.length !== sc.item.steps.length || cardTimes.length !== sc.item.cards.length)) throw new Error(`cue count: ${sc.id}`);
  return {...sc, start: ps[0].start, end: ps[ps.length - 1].end, stepTimes, cardTimes};
});
const S = Object.fromEntries(TL.map((b) => [b.id, b])) as Record<string, (typeof TL)[number]>;
const items = TL.filter((b) => b.item);
const vc = voice.cues;
const hookCues = {learned: sh(vc.learned), last: sh(vc.last), thread: sh(vc.thread), carpet: sh(vc.carpet), royal: sh(vc.royal), both: sh(vc.both), three: sh(vc.three)};
const endCues = {series: sh(vc.series), until: sh(vc.until)};
export const MORE_DURATION = Math.min(voice.duration + VOICE_AT, 179.8);
export const MORE_FRAMES = Math.ceil(MORE_DURATION * MORE_FPS);
const OUTRO_LEN = Math.max(OUTRO_SECONDS, MORE_DURATION - endCues.until + 0.2);

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const MAP_IN = 1.1, MAP_HOLD = 3.4, MAP_OUT = 0.9;
const ART_IN = MAP_HOLD + 0.3;

// ---- map camera ----
type Cam = {fx: number; fy: number; cx: number; cy: number; k: number; sq: number};
const OVER: Cam = {fx: TG_CENTER[0], fy: TG_CENTER[1], cx: 540, cy: 860, k: 800 / TG_WIDTH, sq: 0.8};
const INSET: Cam = {fx: TG_CENTER[0], fy: TG_CENTER[1], cx: 868, cy: 300, k: 290 / TG_WIDTH, sq: 1};
const FULL = (p: string, zoom = 1): Cam => ({fx: TG_PLACES[p][0], fy: TG_PLACES[p][1], cx: 540, cy: 860, k: (1250 * zoom) / TG_WIDTH, sq: 0.74});
const KEYS: [number, Cam][] = (() => {
  const keys: [number, Cam][] = [[0, OVER]];
  items.forEach((c, i) => {
    const from = i === 0 ? OVER : INSET;
    // fly in, then a slow push-in while the place is named, then tuck into the corner
    keys.push([c.start, from], [c.start + MAP_IN, FULL(c.item!.place)], [c.start + MAP_HOLD, FULL(c.item!.place, 1.1)], [c.start + MAP_HOLD + MAP_OUT, INSET]);
  });
  keys.push([S.ending.start, INSET], [S.ending.start + 1.2, OVER]);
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
const stepProgress = (t: number, times: number[]) => times.reduce((acc, ts) => acc + interpolate(t, [ts, ts + 0.9], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)}), 0);
const punch = (t: number, times: number[]) => times.reduce((m, ts) => (t >= ts ? Math.max(m, Math.exp(-(t - ts) * 4)) : m), 0);

type Sp = (s: number, damping?: number, stiffness?: number) => number;

export const More: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const sp: Sp = (s, damping = 14, stiffness = 120) => spring({frame: f - Math.round(s * fps), fps, config: {damping, stiffness}});
  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      <Worlds t={t} />
      <Hook t={t} sp={sp} />
      <ItemStage t={t} sp={sp} />
      <MapLayer t={t} sp={sp} />
      <Ending t={t} sp={sp} />
      <Opener state="Telangana" bg={SHADE} />
      <Outro state="Telangana" seconds={OUTRO_LEN} bg={SHADE} />
      <Handle outroSeconds={OUTRO_LEN} />
      <Captions words={words} groups={groups} />
      <Sequence from={Math.round(VOICE_AT * MORE_FPS)}><Audio src={staticFile('more/narration.m4a')} /></Sequence>
    </AbsoluteFill>
  );
};


// ---- full-screen picture worlds behind everything: the three crafts side by side in the hook and the ending,
// and each craft's own world while it is on screen (cross-fading between them) ----
const WORLD: Record<string, React.FC<SceneProps>> = {durrie: DurrieScene, furniture: FurnitureScene, telia: TeliaScene};
const Strips: React.FC<{t: number; u: string}> = ({t, u}) => (
  <AbsoluteFill>
    {['durrie', 'furniture', 'telia'].map((id, i) => {
      const Sc = WORLD[id];
      return (
        <div key={id} style={{position: 'absolute', left: i * 360, top: 0, width: 360, height: 1920, overflow: 'hidden', borderRight: i < 2 ? '6px solid rgba(0,0,0,.5)' : 'none'}}>
          <div style={{position: 'absolute', left: -360, top: (i % 2 ? -1 : 1) * 40 * Math.sin(t * 0.4), width: 1080, height: 1920}}>
            <Sc t={t} lt={2 + t * 0.2} u={`${u}${i}`} />
          </div>
        </div>
      );
    })}
  </AbsoluteFill>
);
const Worlds: React.FC<{t: number}> = ({t}) => {
  const ws: {key: string; from: number; to: number}[] = [
    {key: 'hook', from: -1, to: S.durrie.start},
    ...items.map((x, j) => ({key: x.id, from: x.start, to: items[j + 1]?.start ?? S.ending.start})),
    {key: 'ending', from: S.ending.start, to: 1e9},
  ];
  return (
    <AbsoluteFill>
      {ws.map(({key, from, to}) => {
        const o = interpolate(t, [from - 0.3, from + 0.3, to - 0.3, to + 0.3], [0, 1, 1, 0], clamp);
        if (o <= 0) return null;
        const Sc = WORLD[key];
        return (
          <AbsoluteFill key={key} style={{opacity: o}}>
            {Sc ? <Sc t={t} lt={t - from} u={`w${key}`} /> : <Strips t={t} u={`w${key}`} />}
          </AbsoluteFill>
        );
      })}
      <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 45%, rgba(20,6,10,.28) 0%, rgba(20,6,10,.5) 70%, rgba(20,6,10,.7) 100%)'}} />
    </AbsoluteFill>
  );
};

// A craft picture in a round frame (hook and ending).
const Disc: React.FC<{item: Item; t: number; size: number; uid: string; white?: boolean}> = ({item, t, size, uid, white}) => (
  <svg viewBox="-300 -300 600 600" width={size} height={size}>
    <defs><clipPath id={`d-${uid}`}><circle r="290" /></clipPath></defs>
    <circle r="290" fill={white ? '#FFFFFF' : '#00000030'} />
    <g clipPath={`url(#d-${uid})`} transform="scale(0.86)"><item.Art s={item.hero} t={t} uid={uid} /></g>
    {white && <circle r="290" fill="none" stroke={brand.accent} strokeWidth="22" />}
  </svg>
);

// ---- hook: carpet, furniture and rumal fly in big, then line up as "3 more GI crafts" ----
const Hook: React.FC<{t: number; sp: Sp}> = ({t, sp}) => {
  const out = interpolate(t, [S.durrie.start - 0.5, S.durrie.start], [1, 0], clamp);
  if (out <= 0) return null;
  const row = sp(hookCues.three, 13, 110);
  const enter = [hookCues.carpet, hookCues.royal, hookCues.both];
  const big = [[540, 640, 620], [300, 1090, 470], [790, 1090, 470]]; // x, y, size
  const small = [[200, 800, 300], [540, 800, 300], [880, 800, 300]];
  const from = [[-500, -160], [-200, 700], [700, 700]]; // fly-in offsets
  return (
    <AbsoluteFill style={{opacity: out}}>
      <div style={{position: 'absolute', top: 150, left: 0, right: 0, textAlign: 'center', fontFamily: brand.font}}>
        <div style={{fontWeight: 800, fontSize: 40, letterSpacing: 6, color: CREAM, opacity: sp(2.0)}}>TELANGANA · EPISODE 4</div>
        <div style={{fontWeight: 900, fontSize: 104, letterSpacing: -3, color: brand.accent, lineHeight: 1, transform: `scale(${row})`, opacity: row,
          textShadow: '0 6px 24px rgba(0,0,0,.35)'}}>3 More<br />GI Crafts</div>
      </div>
      {/* "in our GI tags journey…": the episodes so far tick in, then "the last 3" */}
      <div style={{position: 'absolute', top: 560, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18,
        fontFamily: brand.font, opacity: interpolate(t, [hookCues.thread - 0.7, hookCues.thread - 0.1], [1, 0], clamp)}}>
        {['Textiles', 'Handicrafts', 'Food'].map((x, i) => {
          const p = sp(hookCues.learned + i * 0.35, 11, 180);
          return (
            <div key={x} style={{fontWeight: 800, fontSize: 52, color: INK, background: CREAM, padding: '10px 34px', borderRadius: 40, opacity: p,
              transform: `translateX(${(1 - p) * (i % 2 ? 260 : -260)}px)`, boxShadow: '0 8px 24px rgba(0,0,0,.3)'}}>✓ {x}</div>
          );
        })}
        {(() => {
          const p = sp(hookCues.last, 10, 160);
          return (
            <div style={{marginTop: 40, textAlign: 'center', opacity: p, transform: `scale(${0.6 + 0.4 * p}) rotate(${(1 - p) * -8}deg)`}}>
              <div style={{fontWeight: 800, fontSize: 44, letterSpacing: 4, color: CREAM}}>NOW, THE LAST</div>
              <div style={{fontWeight: 900, fontSize: 150, lineHeight: 1, color: brand.accent, textShadow: '0 8px 28px rgba(0,0,0,.4)'}}>3 GI CRAFTS</div>
            </div>
          );
        })()}
      </div>
      {/* "a simple cotton thread": a yellow thread draws across the screen, then the carpet takes over */}
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: interpolate(t, [hookCues.carpet, hookCues.carpet + 0.6], [1, 0], clamp)}}>
        <path d="M-40 700 C200 560 300 860 540 700 C760 560 860 860 1120 700" stroke={brand.accent} strokeWidth={10} fill="none" strokeLinecap="round"
          pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - interpolate(t, [hookCues.thread, hookCues.thread + 1.0], [0, 1], clamp)} />
      </svg>
      {items.map((x, i) => {
        const it = x.item!;
        const p = sp(enter[i], 12, 120);
        const [bx, by, bs] = big[i], [sx, sy, ss] = small[i];
        const cx = bx + (sx - bx) * row + from[i][0] * (1 - p), cy = by + (sy - by) * row + from[i][1] * (1 - p);
        const size = bs + (ss - bs) * row;
        const bob = 10 * Math.sin(t * 1.6 + i * 2), tilt = (1 - p) * (i === 0 ? -30 : 25) + 2 * Math.sin(t * 1.1 + i);
        return (
          <div key={it.place} style={{position: 'absolute', left: cx - size / 2, top: cy - size / 2 + bob, width: size, textAlign: 'center',
            transform: `rotate(${tilt}deg)`, opacity: Math.min(1, p * 2)}}>
            <Disc item={it} t={t} size={size} uid={`h${i}`} />
            <div style={{fontFamily: brand.font, fontWeight: 800, fontSize: 34, color: '#FFFFFF', marginTop: 4, opacity: row, textShadow: '0 3px 10px rgba(0,0,0,.4)'}}>{it.title}</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ---- map ----
const MapLayer: React.FC<{t: number; sp: Sp}> = ({t, sp}) => {
  const vis = interpolate(t, [S.durrie.start - 0.4, S.durrie.start + 0.2], [0, 1], clamp);
  if (vis <= 0) return null;
  const c = camAt(t);
  const g = (dy = 0) => `translate(${c.cx} ${c.cy + dy}) scale(${c.k} ${c.k * c.sq}) translate(${-c.fx} ${-c.fy})`;
  const thick = 16 * Math.min(1, (c.k * TG_WIDTH) / 900);
  const cur = [...items].reverse().find((x) => t >= x.start);
  const inset = interpolate(c.k * TG_WIDTH, [320, 600], [1, 0], clamp);
  const visited = items.filter((x) => t >= x.start + MAP_IN * 0.8);
  return (
    <AbsoluteFill style={{opacity: vis}}>
      <div style={{position: 'absolute', left: 868 - 175, top: 300 - 175, width: 350, height: 350, borderRadius: 28,
        background: 'rgba(42,6,16,.35)', border: '3px solid rgba(246,231,200,.6)', opacity: inset}} />
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <defs><clipPath id="inset-clip"><rect x={868 - 172} y={300 - 172} width={344} height={344} rx={26} /></clipPath></defs>
        <g clipPath={inset > 0.5 ? 'url(#inset-clip)' : undefined}>
          <g transform={g()} opacity={1 - 0.6 * inset}>
            <path d={TG_NEIGHBOURS} fill="rgba(20,6,10,.45)" stroke="rgba(246,231,200,.5)" strokeWidth={2} vectorEffect="non-scaling-stroke" />
          </g>
          {Array.from({length: 6}).map((_, i) => (
            <g key={i} transform={g(thick * (1 - i / 6))}><path d={TG_OUTLINE} fill="#A8806A" /></g>
          ))}
          <g transform={g()}>
            <path d={TG_OUTLINE} fill={CREAM} stroke="#4A0E18" strokeWidth={2.5} vectorEffect="non-scaling-stroke" />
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
      <div style={{position: 'absolute', left: 0, right: 0, top: 1380, height: 540, background: 'linear-gradient(rgba(20,6,10,0), rgba(20,6,10,.7) 75%)'}} />
      {visited.map((x) => {
        const [px, py] = toScreen(c, TG_PLACES[x.item!.place]);
        const isCur = cur === x && t < S.ending.start;
        const drop = sp(x.start + MAP_IN * 0.8, 9, 170);
        const big = isCur ? 1 - 0.55 * inset : 0;
        const pulse = isCur ? 1 + 0.5 * ((t * 1.2) % 1) : 1;
        return (
          <React.Fragment key={x.id}>
            {isCur && inset < 0.5 && (
              <div style={{position: 'absolute', left: px - 40 * pulse, top: py - 40 * pulse * 0.6, width: 80 * pulse, height: 80 * pulse * 0.6, borderRadius: '50%',
                border: `5px solid ${brand.accent}`, opacity: 1.5 - pulse}} />
            )}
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
      {cur && t < S.ending.start && <PlaceLabel t={t} sp={sp} c={c} scene={cur} />}
    </AbsoluteFill>
  );
};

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
        <div style={{fontWeight: 700, fontSize: 30, color: '#9E1F33', marginTop: 4}}>{it.district}</div>
      </div>
    </>
  );
};

// ---- item stage: title, floating picture that builds step by step, side picture cards, step chips ----
const CARD_SLOTS = [[118, 600], [962, 640], [962, 1010]];
const ItemStage: React.FC<{t: number; sp: Sp}> = ({t, sp}) => {
  const i = items.findIndex((x, j) => t >= x.start + ART_IN - 0.2 && t < (items[j + 1]?.start ?? S.ending.start) + 0.4);
  if (i < 0) return null;
  const sc = items[i], it = sc.item!;
  const endT = items[i + 1]?.start ?? S.ending.start;
  const inP = sp(sc.start + ART_IN, 12, 120);
  const out = interpolate(t, [endT - 0.1, endT + 0.4], [1, 0], clamp);
  const s = stepProgress(t, sc.stepTimes);
  const curStep = sc.stepTimes.reduce((acc, ts, j) => (t >= ts ? j : acc), -1);
  const chipPop = curStep >= 0 ? sp(sc.stepTimes[curStep], 12, 200) : 0;
  const bump = punch(t, sc.stepTimes);
  const floatY = 10 * Math.sin(t * 1.4), rot = 1.4 * Math.sin(t * 0.9);
  return (
    <AbsoluteFill style={{opacity: out}}>
      <div style={{position: 'absolute', left: 56, top: 150, transform: `translateX(${(1 - inP) * -60}px)`, opacity: inP,
        background: INK, borderLeft: `10px solid ${brand.accent}`, borderRadius: 18, padding: '16px 28px', fontFamily: brand.font, maxWidth: 560}}>
        <div style={{fontWeight: 800, fontSize: 28, color: brand.accent, letterSpacing: 3}}>GI TAG · {it.name.toUpperCase()}</div>
        <div style={{fontWeight: 900, fontSize: 64, color: '#FFFFFF', lineHeight: 1.02, letterSpacing: -1}}>{it.title}</div>
      </div>
      {/* glow behind the art, pulsing on each step */}
      <div style={{position: 'absolute', left: 540 - 380, top: 800 - 380, width: 760, height: 760, borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(255,210,63,.28) 0%, rgba(255,210,63,0) 65%)', opacity: inP * (0.5 + 0.5 * bump), transform: `scale(${1 + 0.1 * bump})`}} />
      <div style={{position: 'absolute', left: 540 - 360, top: 800 - 360 + floatY, width: 720, height: 720,
        transform: `scale(${(0.6 + 0.4 * inP) * (1 + 0.05 * bump)}) rotate(${rot}deg)`, opacity: inP, filter: 'drop-shadow(0 18px 30px rgba(0,0,0,.35))'}}>
        <svg viewBox="-300 -300 600 600" width={720} height={720}><it.Art s={s} t={t} uid={`st${i}`} /></svg>
      </div>
      {/* side picture cards */}
      {it.cards.map((cd, j) => {
        const at = Math.max(sc.cardTimes[j], sc.start + ART_IN + 0.3 + j * 0.25);
        const p = sp(at, 11, 170);
        const [x, y] = CARD_SLOTS[j];
        const bob = 8 * Math.sin(t * 1.8 + j * 1.7);
        return (
          <div key={j} style={{position: 'absolute', left: x - 85, top: y - 85 + bob, width: 170, textAlign: 'center',
            transform: `scale(${p}) rotate(${(1 - p) * (j % 2 ? 20 : -20)}deg)`, opacity: Math.min(1, p * 2)}}>
            <svg viewBox="-110 -110 220 220" width={170} height={170}>
              <circle r="104" fill="#FFFFFF" /><circle r="104" fill="none" stroke={brand.accent} strokeWidth="9" />
              <g transform="scale(.82)"><cd.Icon /></g>
            </svg>
            <div style={{display: 'inline-block', marginTop: -6, background: INK, color: '#FFFFFF', borderRadius: 14, padding: '4px 14px',
              fontFamily: brand.font, fontWeight: 800, fontSize: 26, whiteSpace: 'nowrap'}}>{cd.label}</div>
          </div>
        );
      })}
      <div style={{position: 'absolute', top: 1196, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 16, opacity: inP}}>
        {it.steps.map((st, j) => (
          <div key={j} style={{width: 46, height: 46, borderRadius: 23, display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: j <= curStep ? brand.accent : 'rgba(42,6,16,.5)', color: j <= curStep ? INK : CREAM, transform: `scale(${j === curStep ? 1 + 0.25 * bump : 1})`,
            fontFamily: brand.font, fontWeight: 900, fontSize: 26, border: `3px solid ${j === curStep ? '#FFFFFF' : 'transparent'}`}}>{j + 1}</div>
        ))}
      </div>
      {curStep >= 0 && (
        <div style={{position: 'absolute', top: 1262, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: inP}}>
          <div style={{background: '#FFFFFF', color: INK, borderRadius: 40, padding: '10px 34px', fontFamily: brand.font, fontWeight: 900, fontSize: 46,
            transform: `scale(${0.85 + 0.15 * chipPop}) translateY(${(1 - chipPop) * 20}px)`, boxShadow: '0 8px 24px rgba(0,0,0,.25)'}}>{it.steps[curStep].label}</div>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---- ending: the three crafts back on the map, then the series so far ----
const END_SPOTS: Record<string, [number, number]> = {nirmal: [230, 470], warangal: [870, 610], puttapaka: [820, 1060]};
const SERIES = ['Textiles', 'Handicrafts', 'Food', 'More crafts'];
const Ending: React.FC<{t: number; sp: Sp}> = ({t, sp}) => {
  if (t < S.ending.start) return null;
  const c = camAt(t);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 150, left: 0, right: 0, textAlign: 'center', fontFamily: brand.font, opacity: sp(S.ending.start + 0.6)}}>
        <div style={{fontWeight: 800, fontSize: 40, letterSpacing: 6, color: CREAM}}>TELANGANA</div>
        <div style={{fontWeight: 900, fontSize: 92, color: brand.accent, lineHeight: 1, letterSpacing: -2, textShadow: '0 6px 24px rgba(0,0,0,.35)'}}>3 More GI Crafts</div>
      </div>
      {items.map((x, i) => {
        const it = x.item!;
        const [px, py] = toScreen(c, TG_PLACES[it.place]);
        const [bx, by] = END_SPOTS[it.place];
        const p = sp(S.ending.start + 1.2 + i * 0.35, 11, 170);
        const bob = 6 * Math.sin(t * 1.7 + i * 2);
        return (
          <React.Fragment key={x.id}>
            <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: p}}>
              <path d={`M${px} ${py} L${bx} ${by + bob}`} stroke="#FFFFFF" strokeWidth={4} />
              <circle cx={px} cy={py} r={9} fill={INK} stroke={brand.accent} strokeWidth={4} />
            </svg>
            <div style={{position: 'absolute', left: bx - 100, top: by - 100 + bob, width: 200, textAlign: 'center', transform: `scale(${p})`}}>
              <Disc item={it} t={t} size={200} uid={`e${i}`} white />
              <div style={{display: 'inline-block', fontFamily: brand.font, fontWeight: 800, fontSize: 28, color: '#FFFFFF', background: INK, borderRadius: 14, padding: '4px 14px', marginTop: -6, whiteSpace: 'nowrap'}}>{it.title}</div>
            </div>
          </React.Fragment>
        );
      })}
      {/* the GI series so far */}
      <div style={{position: 'absolute', top: 1236, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, opacity: sp(endCues.series)}}>
        <div style={{fontFamily: brand.font, fontWeight: 800, fontSize: 28, letterSpacing: 4, color: brand.accent, background: DEEP, borderRadius: 12, padding: '4px 16px'}}>GI TAGS OF TELANGANA</div>
        <div style={{display: 'flex', gap: 12}}>
          {SERIES.map((name, i) => {
            const p = sp(endCues.series + 0.2 + i * 0.18, 11, 190);
            return (
              <div key={name} style={{display: 'flex', alignItems: 'center', gap: 8, background: '#FFFFFF', color: INK, borderRadius: 30, padding: '8px 18px 8px 10px',
                fontFamily: brand.font, fontWeight: 900, fontSize: 30, transform: `scale(${p})`, opacity: p, whiteSpace: 'nowrap'}}>
                <div style={{width: 34, height: 34, borderRadius: 17, background: brand.accent, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22}}>✓</div>
                {name}
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

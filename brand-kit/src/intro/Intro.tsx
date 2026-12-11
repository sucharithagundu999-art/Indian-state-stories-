import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, spring, Easing} from 'remotion';
import {brand, Word} from '../brand';
import voice from './voice-timeline.json';
import {INDIA_PATH, CAPITALS} from '../indiaPath';
import {TELANGANA_PATH, STATE_BORDERS_PATH} from '../statePaths';
import {Charminar, Taj, Camel, Palm, Tea, TagIcon, PinIcon, FoodIcon, DamIcon, RiverIcon, TempleIcon, BathukammaIcon,
  CropIcon, EconomyIcon, BookIcon, FortIcon, LeaderIcon, GeoIcon} from '../Icons';
import {Captions} from '../Captions';
import {Audio, staticFile} from 'remotion';
import {Outro} from '../Outro';

// Video 00: channel intro, timed to the recorded voice (videos/00-channel-intro/voice/edit.py writes voice-timeline.json).
// India map (tilted 3D slab) -> a story in every state -> welcome -> Telangana lifts out -> the Telangana topics
// -> episode 1 (GI tags) -> follow.
export const INTRO_FPS = 30;
// Caption words: each phrase's words share its span in proportion to their length.
const groups: Word[][] = voice.phrases.map((p) => {
  const ws = p.text.split(' ');
  const total = ws.reduce((n, w) => n + w.length + 2, 0);
  let t = p.start;
  return ws.map((text) => {
    const d = ((p.end - p.start) * (text.length + 2)) / total;
    const w = {text, start: t, end: t + d}; t += d; return w;
  });
});
const words = groups.flat();
const sceneStart = (id: string) => voice.phrases.find((p) => p.scene === id)!.start;
export const T = {
  stories: sceneStart('stories'), welcome: sceneStart('welcome'), channel: sceneStart('channel'), telangana: sceneStart('telangana'),
  topics: sceneStart('topics'), explore: sceneStart('explore'), episode: sceneStart('episode'), follow: sceneStart('follow'),
  states: voice.cues.states, uts: voice.cues.uts,
};
export const INTRO_DURATION = voice.duration;
export const INTRO_FRAMES = Math.ceil(INTRO_DURATION * INTRO_FPS);
export const OUTRO_LEN = INTRO_DURATION - T.follow + 0.2; // end card covers the whole "follow" part

// Color looks. `pics` gives every picture its own color (null = all pictures in the accent color).
type Theme = {bg: string; map: string; side: string; border: string; dim: string; dimMax: number; tg: string; tgSide: string; tgEdge: string;
  badgeBg: string; ring: string; accent: string; text: string; chipBg: string; chipText: string; pics: Record<string, string> | null};
const COLORFUL = {gi: '#F2A900', places: '#E53935', food: '#D9772B', dams: '#1E88E5', rivers: '#039BE5', temples: '#FF6F00',
  festivals: '#E91E63', crops: '#43A047', economy: '#00897B', literature: '#8E24AA', history: '#8D6E63', leaders: '#3949AB',
  firsts: '#F9A825', geography: '#6D4C41', taj: '#5C6BC0', camel: '#C68642', tea: '#2E7D32', palm: '#388E3C', charminar: '#8D6E63'};
export const THEMES: Record<string, Theme> = {
  purple: {bg: 'radial-gradient(circle at 50% 40%, #4A3570 0%, #2A1D46 55%, #160F28 100%)', map: brand.accent, side: '#B98A12',
    border: '#160F28', dim: '#160F28', dimMax: 0.45, tg: brand.accent, tgSide: '#B98A12', tgEdge: '#FFF6C8',
    badgeBg: '#160F28', ring: brand.accent, accent: brand.accent, text: '#FFFFFF', chipBg: brand.ink, chipText: '#FFFFFF', pics: null},
  night: {bg: 'radial-gradient(circle at 50% 40%, #1E5A8C 0%, #10304F 55%, #061424 100%)', map: '#F3E6C8', side: '#B9A57E',
    border: '#6B5B45', dim: '#061424', dimMax: 0.5, tg: '#FF8A1F', tgSide: '#B85A0A', tgEdge: '#FFE0B8',
    badgeBg: '#FFFFFF', ring: brand.accent, accent: brand.accent, text: '#FFFFFF', chipBg: '#0B2238', chipText: '#FFFFFF', pics: COLORFUL},
  day: {bg: 'linear-gradient(180deg, #7CC8F2 0%, #BFE6FA 45%, #FFF1D6 100%)', map: '#4CAF50', side: '#2E7D32',
    border: '#1B5E20', dim: '#FFFFFF', dimMax: 0.4, tg: brand.accent, tgSide: '#C99A10', tgEdge: '#FFFFFF',
    badgeBg: '#FFFFFF', ring: '#FF8F00', accent: '#E65100', text: '#0E2A47', chipBg: '#FFFFFF', chipText: '#0E2A47', pics: COLORFUL},
};
let TH: Theme = THEMES.purple; // set by <Intro theme=...> before children render
const pc = (k: string) => (TH.pics ? TH.pics[k] : TH.ring);

// Topic chips: one per topic word, appearing as it is spoken.
// Each topic has a picture: it pops up big over Telangana as the topic is said, and sits in the chip.
const TOPICS: {label: string; key: string; pic: (c: string) => React.ReactNode}[] = [
  {label: 'Famous places', key: 'places', pic: (c) => <PinIcon c={c} />}, {label: 'Food', key: 'food', pic: (c) => <FoodIcon c={c} />},
  {label: 'Temples', key: 'temples', pic: (c) => <TempleIcon c={c} />}, {label: 'Festivals', key: 'festivals', pic: () => <BathukammaIcon />},
  {label: 'Rivers', key: 'rivers', pic: () => <RiverIcon />}, {label: 'Dams', key: 'dams', pic: (c) => <DamIcon c={c} />},
  {label: 'Geography', key: 'geography', pic: (c) => <GeoIcon c={c} />}, {label: 'Crops', key: 'crops', pic: () => <CropIcon />},
  {label: 'Economy', key: 'economy', pic: () => <EconomyIcon />}, {label: 'Literature', key: 'literature', pic: (c) => <BookIcon c={c} />},
  {label: 'Leaders', key: 'leaders', pic: (c) => <LeaderIcon c={c} />}, {label: 'History', key: 'history', pic: (c) => <FortIcon c={c} />},
  {label: 'GI tags', key: 'gi', pic: (c) => <TagIcon c={c} />},
];
const GI = TOPICS.length - 1;
const topicStarts = TOPICS.map((tp) => (voice.topics as Record<string, number>)[tp.key]);
const currentTopic = (t: number) => (t >= T.episode ? GI : topicStarts.slice(0, GI).reduce((cur, s, i) => (t >= s ? i : cur), -1));

const MAP_K = 900 / 800, MAP_W = 900, MAP_H = 918 * MAP_K;
const TG_C = [300, 590]; // Telangana centre in map units
// Picture badges that stand up on the map: the first wave with "every state has a story", more with "welcome".
const BADGES: {x: number; y: number; key: string; wave: number; el: (c: string) => React.ReactNode}[] = [
  {x: 300, y: 300, key: 'taj', wave: 0, el: (c) => <Taj c={c} />}, {x: 165, y: 330, key: 'camel', wave: 0, el: () => <Camel />},
  {x: 655, y: 335, key: 'tea', wave: 0, el: (c) => <Tea c={c} />}, {x: 232, y: 828, key: 'palm', wave: 0, el: () => <Palm />},
  {x: 335, y: 730, key: 'temples', wave: 1, el: (c) => <TempleIcon c={c} />}, {x: 238, y: 188, key: 'crops', wave: 1, el: () => <CropIcon />},
  {x: 150, y: 540, key: 'history', wave: 1, el: (c) => <FortIcon c={c} />}, {x: 545, y: 455, key: 'literature', wave: 1, el: (c) => <BookIcon c={c} />},
];

// Camera keyframes: focus point (map units), where it sits on screen, zoom, tilt (deg), spin (deg).
type Cam = {fx: number; fy: number; sy: number; zoom: number; tilt: number; spin: number};
const CAMS: [number, Cam][] = [
  [0, {fx: 400, fy: 470, sy: 880, zoom: 0.92, tilt: 8, spin: 0}],
  [T.stories, {fx: 400, fy: 470, sy: 900, zoom: 0.96, tilt: 28, spin: -4}],
  [T.welcome, {fx: 400, fy: 470, sy: 920, zoom: 1.0, tilt: 30, spin: 4}],
  [T.channel, {fx: 400, fy: 480, sy: 940, zoom: 1.04, tilt: 36, spin: -3}],
  [T.telangana, {fx: TG_C[0], fy: TG_C[1], sy: 760, zoom: 2.3, tilt: 34, spin: 0}],
  [T.topics, {fx: TG_C[0], fy: TG_C[1], sy: 520, zoom: 2.1, tilt: 22, spin: 0}],
  [T.episode, {fx: TG_C[0], fy: TG_C[1], sy: 500, zoom: 2.3, tilt: 26, spin: 0}],
];
const FLY = 1.0;
const camAt = (t: number): Cam => {
  let cur = CAMS[0][1];
  for (const [start, c] of CAMS.slice(1)) {
    if (t <= start) break;
    const p = interpolate(t, [start, start + FLY], [0, 1], {extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)});
    cur = Object.fromEntries(Object.keys(c).map((k) => [k, interpolate(p, [0, 1], [cur[k as keyof Cam], c[k as keyof Cam]])])) as Cam;
  }
  return cur;
};

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

export const Intro: React.FC<{theme?: string}> = ({theme = 'night'}) => {
  TH = THEMES[theme] ?? THEMES.purple;
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const sp = (s: number, damping = 14, stiffness = 120) => spring({frame: f - Math.round(s * fps), fps, config: {damping, stiffness}});
  const cam = camAt(t);
  const drift = Math.sin(t * 0.6) * 1.5; // gentle idle motion so nothing is ever still

  const mapIn = sp(0, 200);
  const borders = interpolate(t, [0.4, 2.2], [0, 1], clamp);
  const lift = sp(T.telangana + 0.3, 12, 90);        // Telangana rises out of the map
  const dim = interpolate(t, [T.telangana + 0.2, T.telangana + 0.8], [0, TH.dimMax], clamp);
  const badgesOut = interpolate(t, [T.telangana, T.telangana + 0.5], [1, 0], clamp);
  const LAYERS = 9;

  return (
    <AbsoluteFill style={{background: TH.bg, overflow: 'hidden'}}>
      {/* 3D map */}
      <AbsoluteFill style={{perspective: 1700, perspectiveOrigin: `540px ${cam.sy - 200}px`}}>
        <div style={{
          position: 'absolute', width: MAP_W, height: MAP_H,
          left: 540 - cam.fx * MAP_K, top: cam.sy - cam.fy * MAP_K,
          transformOrigin: `${cam.fx * MAP_K}px ${cam.fy * MAP_K}px`,
          transform: `rotateX(${cam.tilt}deg) rotateZ(${cam.spin + drift}deg) scale(${cam.zoom * (0.85 + 0.15 * mapIn)})`,
          transformStyle: 'preserve-3d', opacity: 0.5 + 0.5 * mapIn,
        }}>
          {/* shadow + slab sides */}
          <svg viewBox="0 0 800 918" width={MAP_W} height={MAP_H} style={{position: 'absolute', transform: 'translateZ(-40px)', opacity: 0.45}}>
            <path d={INDIA_PATH} fill="#07040F" transform="translate(6 10)" />
          </svg>
          {Array.from({length: LAYERS}).map((_, i) => (
            <svg key={i} viewBox="0 0 800 918" width={MAP_W} height={MAP_H} style={{position: 'absolute', transform: `translateZ(${-(LAYERS - i) * 2.2}px)`}}>
              <path d={INDIA_PATH} fill={TH.side} stroke={TH.side} strokeWidth={3} />
            </svg>
          ))}
          {/* top face */}
          <svg viewBox="0 0 800 918" width={MAP_W} height={MAP_H} style={{position: 'absolute'}}>
            <path d={INDIA_PATH} fill={TH.map} stroke={TH.map} strokeWidth={3} strokeLinejoin="round" />
            <path d={STATE_BORDERS_PATH} fill="none" stroke={TH.border} strokeOpacity={0.55} strokeWidth={1.6}
              pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - borders} />
            {Object.entries(CAPITALS).filter(([k]) => k !== 'Telangana').map(([k, [x, y]], i) => {
              const p = sp(T.stories + 0.1 + i * 0.03, 10, 200);
              return <circle key={k} cx={x} cy={y} r={7 * p} fill={TH.border} opacity={0.75 * (0.25 + 0.75 * badgesOut)} />;
            })}
            <path d={INDIA_PATH} fill={TH.dim} opacity={dim} />
          </svg>
          {/* Telangana: lifts out of the slab */}
          {Array.from({length: 8}).map((_, i) => (
            <svg key={`tg${i}`} viewBox="0 0 800 918" width={MAP_W} height={MAP_H}
              style={{position: 'absolute', transform: `translateZ(${0.5 + (i / 8) * 34 * lift}px)`}}>
              <path d={TELANGANA_PATH} fill={i < 7 ? TH.tgSide : TH.tg} stroke={i < 7 ? TH.tgSide : TH.tg} strokeWidth={2} />
            </svg>
          ))}
          <svg viewBox="0 0 800 918" width={MAP_W} height={MAP_H} style={{position: 'absolute', transform: `translateZ(${0.6 + 34 * lift}px)`}}>
            <path d={TELANGANA_PATH} fill={TH.tg} stroke={TH.tgEdge} strokeWidth={3 * lift} strokeLinejoin="round" />
            <g transform={`translate(${TG_C[0]} ${TG_C[1]}) scale(${0.5 * sp(T.telangana + 0.6, 12) * interpolate(t, [T.topics - 0.3, T.topics], [1, 0], clamp)})`}><circle r="62" fill={TH.badgeBg} stroke={TH.ring} strokeWidth="6" /><g style={{color: pc('charminar')}}><Charminar c={TH.badgeBg} /></g></g>
          </svg>
          {/* picture badges stand up out of the map */}
          {BADGES.map((b, i) => {
            const p = sp((b.wave ? T.welcome + 0.8 + (i - 4) * 0.3 : T.stories + 0.4 + i * 0.35), 10, 160) * badgesOut;
            return (
              <div key={i} style={{position: 'absolute', left: b.x * MAP_K - 60, top: b.y * MAP_K - 120, width: 120, height: 120,
                transformOrigin: '60px 120px', transform: `translateZ(2px) rotateX(${-cam.tilt}deg) scale(${p})`}}>
                <svg viewBox="-70 -70 140 140" width={120} height={120}>
                  <circle r="62" fill={TH.badgeBg} stroke={TH.ring} strokeWidth="7" />
                  <g transform="scale(0.95)" style={{color: pc(b.key)}}>{b.el(TH.badgeBg)}</g>
                </svg>
              </div>
            );
          })}
        </div>
      </AbsoluteFill>

      <Headline t={t} sp={sp} />
      <TopicPicture t={t} sp={sp} />
      <TopicChips t={t} sp={sp} />
      <Outro state="Telangana" seconds={OUTRO_LEN} />
      <Captions words={words} groups={groups} />
      <Audio src={staticFile('intro/narration.m4a')} />
    </AbsoluteFill>
  );
};

type Sp = (s: number, damping?: number, stiffness?: number) => number;

// Text at the top of the screen for each part.
const Headline: React.FC<{t: number; sp: Sp}> = ({t, sp}) => {
  const show = (a: number, b: number) => interpolate(t, [a, a + 0.3, b - 0.3, b], [0, 1, 1, 0], clamp);
  const count = (s: number, n: number) => Math.round(interpolate(t, [s, s + 1.0], [0, n], {...clamp, easing: Easing.out(Easing.cubic)}));
  const big: React.CSSProperties = {fontFamily: brand.font, fontWeight: 900, color: TH.accent, letterSpacing: -2, lineHeight: 1};
  const small: React.CSSProperties = {fontFamily: brand.font, fontWeight: 800, color: TH.text, fontSize: 40, letterSpacing: 3, marginTop: 8};
  const pill: React.CSSProperties = {background: TH.chipBg, borderLeft: `8px solid ${TH.accent}`, boxShadow: '0 8px 24px rgba(0,0,0,.25)', borderRadius: 16, padding: '14px 30px'};
  return (
    <>
      <div style={{position: 'absolute', top: 190, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 40, opacity: show(-1, T.stories + 0.2)}}>
        <div style={{...pill, transform: `scale(${0.6 + 0.4 * sp(0)})`, textAlign: 'center'}}>
          <div style={{...big, fontSize: 120}}>{count(T.states - 0.9, 28)}</div><div style={{...small, color: TH.chipText}}>STATES</div>
        </div>
        <div style={{...pill, transform: `scale(${sp(T.uts - 0.4)})`, textAlign: 'center'}}>
          <div style={{...big, fontSize: 120}}>{count(T.uts - 0.2, 8)}</div><div style={{...small, color: TH.chipText}}>UNION TERRITORIES</div>
        </div>
      </div>
      <div style={{position: 'absolute', top: 210, left: 60, right: 60, textAlign: 'center', opacity: show(T.stories + 0.2, T.welcome)}}>
        <div style={{...big, fontSize: 92, transform: `scale(${sp(T.stories + 0.2)})`}}>Every state,</div>
        <div style={{...big, fontSize: 92, color: TH.text, transform: `scale(${sp(T.stories + 0.4)})`}}>a story</div>
      </div>
      <div style={{position: 'absolute', top: 200, left: 40, right: 40, textAlign: 'center', opacity: show(T.welcome, T.telangana)}}>
        <div style={{...big, fontSize: 60, color: TH.text, letterSpacing: 4, transform: `scale(${sp(T.welcome)})`}}>WELCOME TO</div>
        <div style={{...big, fontSize: 96, marginTop: 6, transform: `scale(${sp(T.welcome + 0.3, 10)})`}}>Indian State Stories</div>
        <div style={{...small, fontSize: 38, marginTop: 22, opacity: interpolate(t, [T.channel, T.channel + 0.4], [0, 1], clamp)}}>EVERY STATE · IN DETAIL · ANIMATED</div>
      </div>
      <div style={{position: 'absolute', top: 200, left: 0, right: 0, textAlign: 'center', opacity: show(T.telangana + 0.3, T.topics + 0.1)}}>
        <div style={{...big, fontSize: 60, color: TH.text, letterSpacing: 6}}>STARTING WITH</div>
        <div style={{...big, fontSize: 130, transform: `scale(${sp(T.telangana + 0.5, 10)})`}}>TELANGANA</div>
      </div>
      <div style={{position: 'absolute', top: 150, left: 0, right: 0, textAlign: 'center', opacity: show(T.topics + 0.2, 999)}}>
        <div style={{...big, fontSize: 64}}>TELANGANA</div>
        <div style={{...small, fontSize: 34}}>{t < T.episode ? 'THE SERIES' : 'EPISODE 1'}</div>
      </div>
    </>
  );
};

// The topic list: chips pop in a grid as each topic is said; at "First episode" GI tags is picked.
const TopicChips: React.FC<{t: number; sp: Sp}> = ({t, sp}) => {
  const out = interpolate(t, [T.follow - 0.4, T.follow], [1, 0], clamp);
  if (t < T.topics - 0.1 || out <= 0) return null;
  const pick = sp(topicStarts[GI] + 0.3, 13, 110);
  const cols = 3, rowH = 92, top = 880;
  return (
    <>
      {TOPICS.map(({label: tp, key, pic}, i) => {
        const p = sp(topicStarts[i], 11, 220);
        const row = Math.floor(i / cols), n = Math.min(cols, TOPICS.length - row * cols), col = i % cols;
        const x = 540 + (col - (n - 1) / 2) * 330, y = top + row * rowH;
        const isGi = i === GI;
        const gx = isGi ? interpolate(pick, [0, 1], [x, 540]) : x;
        const gy = isGi ? interpolate(pick, [0, 1], [y, 1060]) : y;
        const now = currentTopic(t) === i && t < T.episode;
        const sc = (isGi ? 1 + 0.9 * pick : 1) * (now ? 1.12 : 1);
        const op = isGi ? 1 : 1 - pick * 0.85;
        return (
          <div key={tp} style={{position: 'absolute', left: gx, top: gy, transform: `translate(-50%, -50%) scale(${p * sc})`, opacity: op * out,
            background: TH.chipBg, color: now || (isGi && pick > 0.5) ? TH.accent : TH.chipText,
            border: `${now ? 5 : 3}px solid ${TH.pics ? pc(key) : TH.accent}`, borderRadius: 40, padding: '6px 24px 6px 12px', whiteSpace: 'nowrap',
            display: 'flex', alignItems: 'center', gap: 8,
            fontFamily: brand.font, fontWeight: 800, fontSize: 38, boxShadow: '0 8px 24px rgba(0,0,0,.35)'}}>
            <svg viewBox="-55 -55 110 110" width={50} height={50} style={{color: pc(key)}}>{pic(TH.chipBg)}</svg>
            {tp}
          </div>
        );
      })}
    </>
  );
};

// The big picture over Telangana: swaps to the topic being said, with a pop each time.
const TopicPicture: React.FC<{t: number; sp: Sp}> = ({t, sp}) => {
  const cur = currentTopic(t);
  const out = interpolate(t, [T.follow - 0.4, T.follow], [1, 0], clamp);
  if (cur < 0 || out <= 0) return null;
  const since = t >= T.episode ? T.episode + 0.2 : topicStarts[cur];
  const pop = sp(since, 9, 260);
  const r = t >= T.episode ? 150 : 130;
  return (
    <div style={{position: 'absolute', left: 540 - r, top: 545 - r, width: r * 2, height: r * 2, opacity: out,
      transform: `scale(${0.6 + 0.4 * pop}) rotate(${(1 - pop) * -10}deg)`, filter: 'drop-shadow(0 14px 30px rgba(0,0,0,.5))'}}>
      <svg viewBox="-70 -70 140 140" width={r * 2} height={r * 2}>
        <circle r="64" fill={TH.badgeBg} stroke={TH.pics ? pc(TOPICS[cur].key) : TH.ring} strokeWidth="5" />
        <g transform="scale(0.92)" style={{color: pc(TOPICS[cur].key)}}>{TOPICS[cur].pic(TH.badgeBg)}</g>
      </svg>
    </div>
  );
};


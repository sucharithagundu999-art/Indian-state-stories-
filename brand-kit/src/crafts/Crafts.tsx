import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig, interpolate, spring, Easing} from 'remotion';
import {brand, Word} from '../brand';
import voice from './voice-timeline.json';
import {TG_OUTLINE, TG_NEIGHBOURS, TG_PLACES, TG_CENTER, TG_WIDTH} from '../tgMap';
import {Captions} from '../Captions';
import {Handle} from '../Handle';
import {Opener} from '../Opener';
import {Outro, OUTRO_SECONDS} from '../Outro';
import {NirmalArt, CheriyalArt, FiligreeArt, DokraArt, PembarthiArt, LacArt, ArtProps} from './Arts';

// Video 02: Telangana GI handicrafts. For each craft: fly over the Telangana map to the place (pin + label + journey
// line), then the map tucks into the corner and the craft picture builds step by step as the process is described.
// Script: videos/02-telangana-gi-handicrafts/script.md. Timings follow the recorded voice.
export const CRAFTS_FPS = 30;
const BG = 'radial-gradient(circle at 50% 36%, #D9774A 0%, #A9452A 50%, #5A1E12 100%)'; // terracotta look
const INK = '#2B140C', CREAM = '#F6E7C8';

type Step = {cue: string; label: string};
type Craft = {place: string; name: string; district: string; title: string; Art: React.FC<ArtProps>; steps: Step[]; extra?: Step};
type Scene = {id: string; text: string; craft?: Craft};

export const SCENES: Scene[] = [
  {id: 'hook', text: 'Oka chinna wooden bomma nunchi… oka beautiful silver jewellery varaku… Mana Telangana crafts just decorative items kaadhu. Vandala samvatsarala history, generations nunchi vasthunna skills, mana culture… anni veetilo untayi. Ee roju GI tag pondina mana Telangana handicrafts chuddam!'},
  {id: 'nirmal', text: 'Mana first destination Nirmal! Ikkada famous wooden toys untayi. Veetini local Poniki wood tho chestharu. Wood ni shapes lo cut chesi, pieces join chestharu. Tarvatha tamarind seeds, sawdust paste apply chesi, dry ayyaka smooth ga finish chesi, bright colours tho paint chestharu. Birds, animals, fruits… anni Nirmal toys lo kanipisthayi.',
    craft: {place: 'nirmal', name: 'Nirmal', district: 'Nirmal district', title: 'Nirmal Toys', Art: NirmalArt,
      steps: [{cue: 'Poniki', label: 'Poniki wood'}, {cue: 'cut', label: 'Cut & join'}, {cue: 'tamarind', label: 'Special paste'}, {cue: 'paint', label: 'Smooth & paint'}],
      extra: {cue: 'Birds', label: 'Birds, animals, fruits'}}},
  {id: 'cheriyal', text: 'Next, Cheriyal! Television, cinema leni rojullo stories ela cheppevaru? Answer… Cheriyal scroll paintings! Khadi cloth meedha, red background tho, bright colours tho paint chestharu. Ramayanam, Mahabharatam, folk stories ni long scrolls meedha comic strip laga sequence lo vestharu. Storytellers ee scrolls tho villages lo stories cheppevaru!',
    craft: {place: 'cheriyal', name: 'Cheriyal', district: 'Siddipet district', title: 'Cheriyal Scrolls', Art: CheriyalArt,
      steps: [{cue: 'Khadi', label: 'Cotton cloth'}, {cue: 'red', label: 'Red background'}, {cue: 'Ramayanam', label: 'Stories, panel by panel'}, {cue: 'Storytellers', label: 'For village storytellers'}]}},
  {id: 'karimnagar', text: 'Next stop Karimnagar! Ikkada Silver Filigree, chala delicate metal craft. Silver ni mould cheyyaru. Very thin wires ga chesi, twist chesi, curl chesi, small patterns create chestharu. Flowers, leaves, birds… chusthunte silver tho lace work chesinattu untundhi! Chala patience and precision kavali.',
    craft: {place: 'karimnagar', name: 'Karimnagar', district: 'Karimnagar district', title: 'Silver Filigree', Art: FiligreeArt,
      steps: [{cue: 'thin', label: 'Thin silver wires'}, {cue: 'twist', label: 'Twist & curl'}, {cue: 'Flowers', label: 'Flowers & leaves'}, {cue: 'patience', label: 'Patience & precision'}]}},
  {id: 'adilabad', text: 'Next, Adilabad! Ikkada Dokra, oka ancient metal-casting craft. Special enti ante… lost-wax casting! First wax tho design chestharu. Daani chuttu clay mould vestharu. Heat chesthe wax karigi bayataki vasthundhi, lopala empty space migiluthundhi. Aa space loki molten metal pour chestharu. Cool ayyaka mould pagalakodithe… metal sculpture ready! Animals, tribal figures… anni Dokra lo untayi.',
    craft: {place: 'adilabad', name: 'Adilabad', district: 'Adilabad district', title: 'Dokra Metal Craft', Art: DokraArt,
      steps: [{cue: 'wax', label: 'Wax model'}, {cue: 'clay', label: 'Clay mould'}, {cue: 'Heat', label: 'Melt the wax out'}, {cue: 'molten', label: 'Pour molten metal'}, {cue: 'Cool', label: 'Break the mould'}]}},
  {id: 'pembarthi', text: 'Ippudu Pembarthi, Jangaon district! Ikkada brass sheets meedha handwork tho intricate designs chestharu. Mythological figures, floral patterns, traditional motifs… Temple decorations nunchi lamps varaku. Plain metal sheet ni artwork ga marchadam veella speciality!',
    craft: {place: 'pembarthi', name: 'Pembarthi', district: 'Jangaon district', title: 'Pembarthi Brass', Art: PembarthiArt,
      steps: [{cue: 'brass', label: 'Brass sheet'}, {cue: 'handwork', label: 'Hand-worked designs'}, {cue: 'Temple', label: 'Temple décor & lamps'}]}},
  {id: 'hyderabad', text: 'Last destination… Hyderabad! Charminar daggara Laad Bazaar lac bangles ki kuda GI tag undhi telusa? Natural lac ni heat chesi, colours mix chesi, bangles ga shape chestharu. Tarvatha stones, beads tho decorate chestharu. Red, green, pink, golden… Hyderabad wedding shopping lo veetiki special place undhi!',
    craft: {place: 'hyderabad', name: 'Hyderabad', district: 'Laad Bazaar, Charminar', title: 'Lac Bangles', Art: LacArt,
      steps: [{cue: 'Natural', label: 'Heat the lac'}, {cue: 'colours', label: 'Mix colours'}, {cue: 'bangles', label: 'Shape into bangles'}, {cue: 'stones', label: 'Stones & beads'}]}},
  {id: 'ending', text: 'Nirmal toys nunchi lac bangles varaku… prathi craft ki oka identity, oka history undhi. Ivi just products kaadhu, generations nunchi mana culture ni kaapaaduthunna artisans talent. Mana traditions bathakalante, local artisans ni support cheyyali! Next episode: Telangana GI food and agriculture. Until then… keep exploring Telangana!'},
];

// ---- timeline: from the recorded voice (videos/02-telangana-gi-handicrafts/voice/edit.py) ----
// The voice starts VOICE_AT seconds in, so the opener plays first. Capped to stay under 3:00.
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
const steps = voice.steps as Record<string, number[]>;
const TL = SCENES.map((sc) => {
  const ps = phrases.filter((p) => p.scene === sc.id);
  const stepTimes = (steps[sc.id] ?? []).map(sh);
  if (sc.craft && stepTimes.length !== sc.craft.steps.length + (sc.craft.extra ? 1 : 0)) throw new Error(`step count: ${sc.id}`);
  return {...sc, start: ps[0].start, end: ps[ps.length - 1].end, stepTimes};
});
const S = Object.fromEntries(TL.map((b) => [b.id, b])) as Record<string, (typeof TL)[number]>;
const crafts = TL.filter((b) => b.craft);
const vc = voice.cues;
const hookCues = {wooden: sh(vc.wooden), silver: sh(vc.silver), crafts: sh(vc.crafts)};
const endCues = {next: sh(vc.next), until: sh(vc.until)};
export const CRAFTS_DURATION = Math.min(voice.duration + VOICE_AT, 179.8);
export const CRAFTS_FRAMES = Math.ceil(CRAFTS_DURATION * CRAFTS_FPS);
const OUTRO_LEN = Math.max(OUTRO_SECONDS, CRAFTS_DURATION - endCues.until + 0.2);

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const MAP_IN = 1.1, MAP_HOLD = 3.4, MAP_OUT = 0.9; // fly to a place, show it, tuck into the corner
const ART_IN = MAP_HOLD + 0.3;

// ---- map camera (2D with a squash for tilt): map point (fx, fy) lands at screen (cx, cy) ----
type Cam = {fx: number; fy: number; cx: number; cy: number; k: number; sq: number};
// k is pixels per map unit; sizes below are Telangana's width on screen.
const OVER: Cam = {fx: TG_CENTER[0], fy: TG_CENTER[1], cx: 540, cy: 860, k: 800 / TG_WIDTH, sq: 0.8};
const INSET: Cam = {fx: TG_CENTER[0], fy: TG_CENTER[1], cx: 868, cy: 300, k: 290 / TG_WIDTH, sq: 1};
const FULL = (p: string): Cam => ({fx: TG_PLACES[p][0], fy: TG_PLACES[p][1], cx: 540, cy: 860, k: 1250 / TG_WIDTH, sq: 0.74});
const KEYS: [number, Cam][] = (() => {
  const keys: [number, Cam][] = [[0, OVER]];
  crafts.forEach((c, i) => {
    const from = i === 0 ? OVER : INSET;
    keys.push([c.start, from], [c.start + MAP_IN, FULL(c.craft!.place)], [c.start + MAP_HOLD, FULL(c.craft!.place)], [c.start + MAP_HOLD + MAP_OUT, INSET]);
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
const finalStep = (c: Craft) => c.steps.length + (c.extra ? 1 : 0);

type Sp = (s: number, damping?: number, stiffness?: number) => number;

export const Crafts: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const sp: Sp = (s, damping = 14, stiffness = 120) => spring({frame: f - Math.round(s * fps), fps, config: {damping, stiffness}});
  return (
    <AbsoluteFill style={{background: BG, overflow: 'hidden'}}>
      <Hook t={t} sp={sp} />
      <CraftStage t={t} sp={sp} />
      <MapLayer t={t} sp={sp} />
      <Ending t={t} sp={sp} />
      <Opener state="Telangana" bg={BG} />
      <Outro state="Telangana" seconds={OUTRO_LEN} bg={BG} />
      <Handle outroSeconds={OUTRO_LEN} />
      <Captions words={words} groups={groups} />
      <Sequence from={Math.round(VOICE_AT * CRAFTS_FPS)}><Audio src={staticFile('crafts/narration.m4a')} /></Sequence>
    </AbsoluteFill>
  );
};

// ---- hook: the six crafts pop up in a grid ----
const Hook: React.FC<{t: number; sp: Sp}> = ({t, sp}) => {
  const out = interpolate(t, [S.nirmal.start - 0.5, S.nirmal.start], [1, 0], clamp);
  if (out <= 0) return null;
  const order = [0, 2, 1, 3, 4, 5]; // wooden toy first, silver second
  const at = (i: number) => (i === 0 ? hookCues.wooden : i === 1 ? hookCues.silver : hookCues.crafts + (i - 2) * 0.45);
  return (
    <AbsoluteFill style={{opacity: out}}>
      <div style={{position: 'absolute', top: 150, left: 0, right: 0, textAlign: 'center', fontFamily: brand.font}}>
        <div style={{fontWeight: 800, fontSize: 40, letterSpacing: 6, color: CREAM, opacity: sp(2.0)}}>TELANGANA · EPISODE 2</div>
        <div style={{fontWeight: 900, fontSize: 104, letterSpacing: -3, color: brand.accent, lineHeight: 1, transform: `scale(${sp(2.2, 11)})`,
          textShadow: '0 6px 24px rgba(0,0,0,.35)'}}>GI Handicrafts</div>
      </div>
      {order.map((ci, i) => {
        const c = crafts[ci].craft!;
        const p = sp(at(i), 11, 170);
        const col = i % 3, row = Math.floor(i / 3);
        const x = 200 + col * 340, y = 560 + row * 400;
        return (
          <div key={c.place} style={{position: 'absolute', left: x - 150, top: y - 150, width: 300, textAlign: 'center',
            transform: `scale(${p}) rotate(${(1 - p) * 12}deg)`, opacity: Math.min(1, p * 2)}}>
            <svg viewBox="-300 -300 600 600" width={300} height={300}>
              <circle r="292" fill="#00000026" />
              <c.Art s={finalStep(c)} t={t} uid={`h${i}`} />
            </svg>
            <div style={{fontFamily: brand.font, fontWeight: 800, fontSize: 36, color: '#FFFFFF', marginTop: 6, textShadow: '0 3px 10px rgba(0,0,0,.4)'}}>{c.title}</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ---- map: Telangana slab, journey line, pins and labels ----
const MapLayer: React.FC<{t: number; sp: Sp}> = ({t, sp}) => {
  const vis = interpolate(t, [S.nirmal.start - 0.4, S.nirmal.start + 0.2], [0, 1], clamp);
  if (vis <= 0) return null;
  const c = camAt(t);
  const g = (dy = 0) => `translate(${c.cx} ${c.cy + dy}) scale(${c.k} ${c.k * c.sq}) translate(${-c.fx} ${-c.fy})`;
  const thick = 16 * Math.min(1, (c.k * TG_WIDTH) / 900);
  const cur = [...crafts].reverse().find((x) => t >= x.start);
  const inset = interpolate(c.k * TG_WIDTH, [320, 600], [1, 0], clamp);
  const visited = crafts.filter((x) => t >= x.start + MAP_IN * 0.8);
  return (
    <AbsoluteFill style={{opacity: vis}}>
      {/* corner card behind the small map */}
      <div style={{position: 'absolute', left: 868 - 175, top: 300 - 175, width: 350, height: 350, borderRadius: 28,
        background: 'rgba(43,20,12,.35)', border: '3px solid rgba(246,231,200,.6)', opacity: inset}} />
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <defs><clipPath id="inset-clip"><rect x={868 - 172} y={300 - 172} width={344} height={344} rx={26} /></clipPath></defs>
        <g clipPath={inset > 0.5 ? 'url(#inset-clip)' : undefined}>
          <g transform={g()} opacity={1 - 0.6 * inset}>
            <path d={TG_NEIGHBOURS} fill="#C46A42" stroke="#7E3219" strokeWidth={2} vectorEffect="non-scaling-stroke" />
          </g>
          {Array.from({length: 6}).map((_, i) => (
            <g key={i} transform={g(thick * (1 - i / 6))}><path d={TG_OUTLINE} fill="#B98A5E" /></g>
          ))}
          <g transform={g()}>
            <path d={TG_OUTLINE} fill={CREAM} stroke="#8A3A1E" strokeWidth={2.5} vectorEffect="non-scaling-stroke" />
            {/* journey line */}
            {crafts.slice(1).map((x, i) => {
              const a = TG_PLACES[crafts[i].craft!.place], b = TG_PLACES[x.craft!.place];
              const p = interpolate(t, [x.start, x.start + MAP_IN], [0, 1], clamp);
              if (p <= 0) return null;
              return <path key={i} d={`M${a[0]} ${a[1]} L${a[0] + (b[0] - a[0]) * p} ${a[1] + (b[1] - a[1]) * p}`}
                stroke={INK} strokeWidth={4} strokeDasharray="10 10" strokeLinecap="round" vectorEffect="non-scaling-stroke" opacity={0.7} />;
            })}
          </g>
        </g>
      </svg>
      {/* pins (screen space so they stand up) */}
      {visited.map((x) => {
        const [px, py] = toScreen(c, TG_PLACES[x.craft!.place]);
        const isCur = cur === x && t < S.ending.start;
        const drop = sp(x.start + MAP_IN * 0.8, 9, 170);
        const big = isCur ? 1 - 0.55 * inset : 0;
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
      {cur && t < S.ending.start && <PlaceLabel t={t} sp={sp} c={c} scene={cur} />}
    </AbsoluteFill>
  );
};

// White pill with a leader line, like a map annotation: place name + district.
const PlaceLabel: React.FC<{t: number; sp: Sp; c: Cam; scene: (typeof TL)[number]}> = ({t, sp, c, scene}) => {
  const cr = scene.craft!;
  const show = sp(scene.start + MAP_IN, 13, 160) * interpolate(t, [scene.start + MAP_HOLD - 0.1, scene.start + MAP_HOLD + 0.3], [1, 0], clamp);
  if (show <= 0.01) return null;
  const [px, py] = toScreen(c, TG_PLACES[cr.place]);
  const lx = px + (px > 700 ? -330 : 70), ly = py - 300;
  return (
    <>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: show}}>
        <path d={`M${px} ${py - 120} L${lx + (px > 700 ? 300 : 20)} ${ly + 110}`} stroke="#FFFFFF" strokeWidth={5} />
        <circle cx={px} cy={py - 120} r={8} fill="#FFFFFF" />
      </svg>
      <div style={{position: 'absolute', left: lx, top: ly, transform: `scale(${show})`, transformOrigin: px > 700 ? 'right bottom' : 'left bottom',
        background: '#FFFFFF', borderRadius: 22, padding: '14px 28px', boxShadow: '0 10px 30px rgba(0,0,0,.3)', fontFamily: brand.font, whiteSpace: 'nowrap'}}>
        <div style={{fontWeight: 900, fontSize: 56, color: INK, letterSpacing: 1, lineHeight: 1}}>{cr.name.toUpperCase()}</div>
        <div style={{fontWeight: 700, fontSize: 30, color: '#A9452A', marginTop: 4}}>{cr.district}</div>
      </div>
    </>
  );
};

// ---- craft stage: title, the picture building step by step, step chips ----
const CraftStage: React.FC<{t: number; sp: Sp}> = ({t, sp}) => {
  const i = crafts.findIndex((x, j) => t >= x.start + ART_IN - 0.2 && t < (crafts[j + 1]?.start ?? S.ending.start) + 0.4);
  if (i < 0) return null;
  const sc = crafts[i], cr = sc.craft!;
  const endT = crafts[i + 1]?.start ?? S.ending.start;
  const inP = sp(sc.start + ART_IN, 12, 120);
  const out = interpolate(t, [endT - 0.1, endT + 0.4], [1, 0], clamp);
  const s = stepProgress(t, sc.stepTimes);
  const all = [...cr.steps, ...(cr.extra ? [cr.extra] : [])];
  const curStep = sc.stepTimes.reduce((acc, ts, j) => (t >= ts ? j : acc), -1);
  const chipPop = curStep >= 0 ? sp(sc.stepTimes[curStep], 12, 200) : 0;
  return (
    <AbsoluteFill style={{opacity: out}}>
      <div style={{position: 'absolute', left: 56, top: 150, transform: `translateX(${(1 - inP) * -60}px)`, opacity: inP,
        background: INK, borderLeft: `10px solid ${brand.accent}`, borderRadius: 18, padding: '16px 28px', fontFamily: brand.font, maxWidth: 560}}>
        <div style={{fontWeight: 800, fontSize: 28, color: brand.accent, letterSpacing: 3}}>GI TAG · {cr.name.toUpperCase()}</div>
        <div style={{fontWeight: 900, fontSize: 64, color: '#FFFFFF', lineHeight: 1.02, letterSpacing: -1}}>{cr.title}</div>
      </div>
      <div style={{position: 'absolute', left: 540 - 360, top: 800 - 360, width: 720, height: 720,
        transform: `scale(${0.6 + 0.4 * inP})`, opacity: inP, filter: 'drop-shadow(0 18px 30px rgba(0,0,0,.35))'}}>
        <svg viewBox="-300 -300 600 600" width={720} height={720}><cr.Art s={s} t={t} /></svg>
      </div>
      {/* step dots + current step */}
      <div style={{position: 'absolute', top: 1196, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 16, opacity: inP}}>
        {all.map((st, j) => (
          <div key={j} style={{width: 46, height: 46, borderRadius: 23, display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: j <= curStep ? brand.accent : 'rgba(43,20,12,.45)', color: j <= curStep ? INK : CREAM,
            fontFamily: brand.font, fontWeight: 900, fontSize: 26, border: `3px solid ${j === curStep ? '#FFFFFF' : 'transparent'}`}}>{j + 1}</div>
        ))}
      </div>
      {curStep >= 0 && (
        <div style={{position: 'absolute', top: 1262, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: inP}}>
          <div style={{background: '#FFFFFF', color: INK, borderRadius: 40, padding: '10px 34px', fontFamily: brand.font, fontWeight: 900, fontSize: 46,
            transform: `scale(${0.85 + 0.15 * chipPop})`, boxShadow: '0 8px 24px rgba(0,0,0,.25)'}}>{all[curStep].label}</div>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---- ending: every craft back on the map, a callout to its place, then "next episode" ----
const END_SPOTS: Record<string, [number, number]> = {
  adilabad: [250, 470], nirmal: [185, 720], hyderabad: [200, 1010], karimnagar: [900, 520], cheriyal: [940, 790], pembarthi: [900, 1060],
};
const Ending: React.FC<{t: number; sp: Sp}> = ({t, sp}) => {
  if (t < S.ending.start) return null;
  const c = camAt(t);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 150, left: 0, right: 0, textAlign: 'center', fontFamily: brand.font, opacity: sp(S.ending.start + 0.6)}}>
        <div style={{fontWeight: 800, fontSize: 40, letterSpacing: 6, color: CREAM}}>TELANGANA</div>
        <div style={{fontWeight: 900, fontSize: 92, color: brand.accent, lineHeight: 1, letterSpacing: -2, textShadow: '0 6px 24px rgba(0,0,0,.35)'}}>6 GI Crafts</div>
      </div>
      {crafts.map((x, i) => {
        const [px, py] = toScreen(c, TG_PLACES[x.craft!.place]);
        const [bx, by] = END_SPOTS[x.craft!.place];
        const p = sp(S.ending.start + 1.2 + i * 0.35, 11, 170);
        const cr = x.craft!;
        return (
          <React.Fragment key={x.id}>
            <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: p}}>
              <path d={`M${px} ${py} L${bx} ${by}`} stroke="#FFFFFF" strokeWidth={4} />
              <circle cx={px} cy={py} r={9} fill={INK} stroke={brand.accent} strokeWidth={4} />
            </svg>
            <div style={{position: 'absolute', left: bx - 85, top: by - 85, width: 170, textAlign: 'center', transform: `scale(${p})`}}>
              <svg viewBox="-300 -300 600 600" width={170} height={170}>
                <defs><clipPath id={`eb${i}`}><circle r="290" /></clipPath></defs>
                <circle r="290" fill="#FFFFFF" />
                <g clipPath={`url(#eb${i})`} transform="scale(0.86)"><cr.Art s={finalStep(cr)} t={t} uid={`e${i}`} /></g>
                <circle r="290" fill="none" stroke={brand.accent} strokeWidth="22" />
              </svg>
              <div style={{fontFamily: brand.font, fontWeight: 800, fontSize: 28, color: '#FFFFFF', textShadow: '0 2px 8px rgba(0,0,0,.6)', marginTop: -4}}>{cr.title}</div>
            </div>
          </React.Fragment>
        );
      })}
      <div style={{position: 'absolute', top: 1250, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: sp(endCues.next)}}>
        <div style={{background: INK, borderLeft: `10px solid ${brand.accent}`, borderRadius: 18, padding: '14px 30px', fontFamily: brand.font,
          transform: `scale(${sp(endCues.next, 11)})`}}>
          <div style={{fontWeight: 800, fontSize: 28, color: brand.accent, letterSpacing: 3}}>NEXT EPISODE</div>
          <div style={{fontWeight: 900, fontSize: 52, color: '#FFFFFF'}}>GI Food & Agriculture</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

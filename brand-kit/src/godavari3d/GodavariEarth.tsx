import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate} from 'remotion';
import * as THREE from 'three';
import {brand} from '../brand';
import {Handle} from '../Handle';
import {TE, e01, useTeluguFont} from '../godavari/paint';
import {Shot, Orbit, Proj, toScreen, LineSpec} from './Earth';
import {LINES, STATES} from './data';
import {Origin, Farmland, Holy, SPOTS, Paddy, Grand} from '../godavari/Scenes';
import {Confluence} from './Confluence';

// Video 06 (3D version): the Godavari over real satellite terrain, in the style of a documentary fly-over.
// Only key points on screen (no running captions). Silent; timings follow the 7-scene voice script.
export const GE_FPS = 30;
export const GE_FRAMES = 60 * GE_FPS;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ACC = brand.accent, RIVER = '#2E9BFF', TRIB = '#7CCBFF';

// ---------- helpers ----------
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const orbitAt = (keys: [number, Orbit][], t: number): Orbit => {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [t1, b] = keys[i], [t0, a] = keys[i - 1];
    if (t <= t1) {
      const k = e01((t - t0) / (t1 - t0));
      return {lon: lerp(a.lon, b.lon, k), lat: lerp(a.lat, b.lat, k), range: Math.exp(lerp(Math.log(a.range), Math.log(b.range), k)), heading: lerp(a.heading, b.heading, k), tilt: lerp(a.tilt, b.tilt, k)};
    }
  }
  return keys[keys.length - 1][1];
};
// a point along the Godavari between two longitudes, with the downstream bearing
const along = (lonA: number, lonB: number) => {
  const pts = LINES.godavari.filter(([lo]) => lo >= lonA && lo <= lonB);
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot((pts[i][0] - pts[i - 1][0]) * 0.95, pts[i][1] - pts[i - 1][1]));
  const L = cum[cum.length - 1];
  const at = (u: number): [number, number] => {
    const d = Math.max(0, Math.min(1, u)) * L;
    let i = 1; while (i < cum.length - 1 && cum[i] < d) i++;
    const k = (d - cum[i - 1]) / (cum[i] - cum[i - 1] || 1);
    return [lerp(pts[i - 1][0], pts[i][0], k), lerp(pts[i - 1][1], pts[i][1], k)];
  };
  return (u: number) => {
    const [lon, lat] = at(u), [a0, b0] = at(u - 0.12), [a1, b1] = at(u + 0.12);
    return {lon, lat, heading: (Math.atan2((a1 - a0) * 0.95, b1 - b0) * 180) / Math.PI};
  };
};

// ---------- overlay pieces (reference look: dark boxes, bold type, yellow accents) ----------
const shadow = '0 4px 18px rgba(0,0,0,.55)';
const Box: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
  <div style={{background: 'rgba(10,12,14,.84)', borderRadius: 14, padding: '14px 26px', boxShadow: '0 10px 30px rgba(0,0,0,.35)', ...style}}>{children}</div>
);
const Pin: React.FC<{cam: THREE.PerspectiveCamera; proj: Proj; lon: number; lat: number; title: string; te?: string; sub?: string; o: number; side?: 1 | -1; stem?: number}> = ({cam, proj, lon, lat, title, te, sub, o, side = 1, stem = 150}) => {
  const s = toScreen(cam, proj.p3(lon, lat));
  if (!s.ok || o <= 0) return null;
  return (
    <div style={{position: 'absolute', left: s.x, top: s.y, opacity: o, transform: `scale(${0.85 + 0.15 * o})`, transformOrigin: '0 0'}}>
      <div style={{position: 'absolute', left: -13, top: -13, width: 26, height: 26, borderRadius: 13, background: ACC, border: '5px solid #fff', boxShadow: '0 0 0 10px rgba(255,210,63,.3)'}} />
      <div style={{position: 'absolute', left: -2, top: -stem * o, width: 4, height: stem * o, background: '#fff'}} />
      <Box style={{position: 'absolute', top: -stem * o - 10, left: Math.min(760, Math.max(320, s.x)) - s.x, transform: 'translate(-50%, -100%)', whiteSpace: 'nowrap', borderLeft: `8px solid ${ACC}`, padding: '12px 24px'}}>
        {te && <div style={{fontFamily: TE, fontWeight: 800, fontSize: 40, color: ACC, lineHeight: 1.15}}>{te}</div>}
        <div style={{fontFamily: brand.font, fontWeight: 900, fontSize: 44, color: '#fff', letterSpacing: 2, lineHeight: 1.1}}>{title}</div>
        {sub && <div style={{fontFamily: brand.font, fontWeight: 600, fontSize: 26, color: 'rgba(255,255,255,.85)', marginTop: 4}}>{sub}</div>}
      </Box>
    </div>
  );
};
const Tag: React.FC<{cam: THREE.PerspectiveCamera; proj: Proj; lon: number; lat: number; text: string; te?: string; o: number; color?: string; size?: number}> = ({cam, proj, lon, lat, text, te, o, color = '#fff', size = 40}) => {
  const s = toScreen(cam, proj.p3(lon, lat));
  if (!s.ok || o <= 0) return null;
  return (
    <div style={{position: 'absolute', left: s.x, top: s.y, transform: 'translate(-50%,-50%)', opacity: o, textAlign: 'center', whiteSpace: 'nowrap'}}>
      <div style={{fontFamily: brand.font, fontWeight: 900, fontSize: size, color, letterSpacing: 4, textShadow: '0 3px 14px rgba(0,0,0,.8), 0 0 3px rgba(0,0,0,.9)'}}>{text}</div>
      {te && <div style={{fontFamily: TE, fontWeight: 800, fontSize: size * 0.7, color, textShadow: '0 3px 14px rgba(0,0,0,.8)'}}>{te}</div>}
    </div>
  );
};
// top counter box: "1,465 km"
const Counter: React.FC<{value: number; unit: string; sub: string; o: number; y?: number}> = ({value, unit, sub, o, y = 210}) => (
  <div style={{position: 'absolute', top: y, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: o, transform: `translateY(${(1 - o) * -30}px)`}}>
    <Box style={{textAlign: 'center', padding: '16px 40px'}}>
      <div style={{fontFamily: brand.font, fontWeight: 900, fontSize: 120, color: '#fff', letterSpacing: 10, lineHeight: 1, fontVariantNumeric: 'tabular-nums'}}>
        {Math.round(value).toLocaleString('en-IN')}<span style={{fontSize: 48, color: ACC, letterSpacing: 2, marginLeft: 10}}>{unit}</span>
      </div>
      <div style={{fontFamily: brand.font, fontWeight: 800, fontSize: 28, color: ACC, letterSpacing: 4, marginTop: 8}}>{sub}</div>
    </Box>
  </div>
);
const TopTag: React.FC<{title: string; te?: string; sub?: string; o: number; y?: number}> = ({title, te, sub, o, y = 210}) => (
  <div style={{position: 'absolute', top: y, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: o, transform: `translateY(${(1 - o) * -30}px)`}}>
    <Box style={{textAlign: 'center', borderBottom: `6px solid ${ACC}`}}>
      {te && <div style={{fontFamily: TE, fontWeight: 800, fontSize: 52, color: ACC, lineHeight: 1.2}}>{te}</div>}
      <div style={{fontFamily: brand.font, fontWeight: 900, fontSize: 56, color: '#fff', letterSpacing: 4}}>{title}</div>
      {sub && <div style={{fontFamily: brand.font, fontWeight: 600, fontSize: 28, color: 'rgba(255,255,255,.85)'}}>{sub}</div>}
    </Box>
  </div>
);
// state shapes drawn over the terrain (projected each frame)
const STATE_STYLE: Record<string, {fill: string; fo: number; stroke: string; sw: number; dash?: string}> = {
  Telangana: {fill: '#FFD23F', fo: 0.28, stroke: '#FFD23F', sw: 6},
  'Andhra Pradesh': {fill: '#FF8A3D', fo: 0.22, stroke: '#FFFFFF', sw: 5},
  Maharashtra: {fill: '#FFFFFF', fo: 0.06, stroke: 'rgba(255,255,255,.85)', sw: 3, dash: '14 10'},
};
const StateMap: React.FC<{cam: THREE.PerspectiveCamera; proj: Proj; o: number; names?: string[]}> = ({cam, proj, o, names = ['Maharashtra', 'Andhra Pradesh', 'Telangana']}) => (
  <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: o}}>
    {names.map((n) => {
      const st = STATE_STYLE[n];
      return (STATES[n] ?? []).map((ring, k) => {
        const d = ring.map(([lo, la], i) => { const q = toScreen(cam, proj.p3(lo, la)); return `${i ? 'L' : 'M'}${q.x.toFixed(1)} ${q.y.toFixed(1)}`; }).join(' ') + 'Z';
        return (
          <g key={n + k}>
            <path d={d} fill={st.fill} fillOpacity={st.fo} stroke="rgba(0,0,0,.55)" strokeWidth={st.sw + 5} strokeLinejoin="round" strokeDasharray={st.dash} />
            <path d={d} fill="none" stroke={st.stroke} strokeWidth={st.sw} strokeLinejoin="round" strokeDasharray={st.dash} />
          </g>
        );
      });
    })}
  </svg>
);
const win = (t: number, a: number, b: number, fi = 0.4, fo = 0.4) => e01((t - a) / fi) * (1 - e01((t - (b - fo)) / fo));

// ---------- shots ----------
type Ctx = {t: number; lt: number};
type ShotDef = {from: number; to: number; flash?: boolean; render: (c: Ctx) => React.ReactNode};

const SRC = {lon: 73.528, lat: 19.935};
const flowKal = along(79.45, 80.45);
const flowBhadra = along(80.4, 81.3);

const HOLY: {id: string; region: string; lon: number; lat: number; te: string; en: string; sub: string; head: number}[] = [
  {id: 'basara', region: 'basara', lon: 77.957, lat: 18.878, te: 'బాసర', en: 'BASARA', sub: 'Gnana Saraswati Temple · Nirmal', head: 20},
  {id: 'dharmapuri', region: 'dharma', lon: 79.095, lat: 18.948, te: 'ధర్మపురి', en: 'DHARMAPURI', sub: 'Lakshmi Narasimha Temple · Jagtial', head: -30},
  {id: 'kaleshwaram', region: 'kal', lon: 79.906, lat: 18.812, te: 'కాళేశ్వరం', en: 'KALESHWARAM', sub: 'Godavari meets Pranahita · Bhupalpally', head: 40},
  {id: 'bhadrachalam', region: 'bhadra', lon: 80.893, lat: 17.668, te: 'భద్రాచలం', en: 'BHADRACHALAM', sub: 'Sri Sita Ramachandra Swamy Temple · Kothagudem', head: -20},
];

const SHOTS: ShotDef[] = [
  // 1. 0-7: descend over the Western Ghats onto Brahmagiri (real map), dive into the pin,
  //    then the painted spring and the lush green stream flowing through the forest
  {from: 0, to: 7, render: ({t, lt}) => {
    const dive = e01((lt - 2.9) / 0.7);          // painted world fades in
    const flash = Math.sin(Math.PI * e01((lt - 2.8) / 0.9));
    return (
      <>
        {dive < 1 && (
          <Shot region="source" haze="#F1D9B8" orbit={orbitAt([[0, {...SRC, range: 22, heading: 70, tilt: 40}], [2.6, {...SRC, range: 10, heading: 100, tilt: 58}], [3.6, {...SRC, range: 2.2, heading: 115, tilt: 62}]], lt)}
            overlay={(cam, proj) => (
              <>
                <Pin cam={cam} proj={proj} {...SRC} te="త్రయంబకేశ్వర్" title="TRIMBAKESHWAR" sub="Brahmagiri hills · Nashik, Maharashtra" o={win(lt, 1.0, 3.1, 0.45, 0.3)} />
                <TopTag te="ఒక నది ప్రయాణం…" title="WHERE IT BEGINS" o={win(lt, 0.4, 3.2, 0.5, 0.4)} />
              </>
            )} />
        )}
        {dive > 0 && (
          <AbsoluteFill style={{opacity: dive}}>
            <Origin t={t} lt={2.75 + (lt - 3.2)} />
          </AbsoluteFill>
        )}
        <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 52%, rgba(255,250,230,1) 0%, rgba(255,240,200,.85) 35%, rgba(255,240,200,0) 75%)', opacity: 0.9 * flash}} />
      </>
    );
  }},
  // 2. 7-14: painted stream grows into the great river (title), then the real river near Kaleshwaram
  {from: 7, to: 10.6, render: ({t, lt}) => <Farmland t={t} lt={1.3 + lt} />},
  {from: 10.6, to: 14, flash: true, render: ({lt}) => {
    const p = flowKal(0.3 + 0.4 * (lt / 3.4));
    return (
      <Shot region="kal" haze="#E7DCC4" orbit={{lon: p.lon, lat: p.lat, range: 20 - lt * 1.5, heading: p.heading, tilt: 64}}
        overlay={() => (
          <div style={{position: 'absolute', top: 230, left: 0, right: 0, textAlign: 'center', opacity: e01((lt + 0.2) / 0.5)}}>
            <div style={{fontFamily: brand.font, fontWeight: 900, fontSize: 72, color: '#fff', letterSpacing: 16, textShadow: shadow}}>GODAVARI</div>
            <div style={{display: 'inline-block', marginTop: 14}}><Box><div style={{fontFamily: brand.font, fontWeight: 800, fontSize: 32, color: '#fff', letterSpacing: 6}}>DAKSHIN GANGA · <span style={{fontFamily: TE, color: ACC}}>దక్షిణ గంగ</span></div></Box></div>
          </div>
        )} />
    );
  }},
  // 3. 14-22: the whole basin, north up, Telangana and Andhra Pradesh fully in view; the river draws to the sea
  {from: 14, to: 22, render: ({lt}) => {
    const p = e01((lt - 1.2) / 4.8);
    return (
      <Shot region="basin" haze="#D9E1E6" orbit={orbitAt([[0, {lon: 78.75, lat: 16.9, range: 2550, heading: 0, tilt: 12}], [8, {lon: 78.75, lat: 16.9, range: 2400, heading: 0, tilt: 15}]], lt)}
        lines={[{name: 'godavari', p, color: RIVER, r: 4.5, glow: 0.35}]}
        overlay={(cam, proj) => (
          <>
            <StateMap cam={cam} proj={proj} o={e01((lt - 0.2) / 0.6)} />
            <Counter value={1465 * p} unit="km" sub="LENGTH OF THE GODAVARI" o={e01((lt - 1) / 0.5)} />
            <Tag cam={cam} proj={proj} lon={75.9} lat={18.4} text="MAHARASHTRA" o={e01((lt - 0.6) / 0.6)} size={30} />
            <Tag cam={cam} proj={proj} lon={79.1} lat={17.7} text="TELANGANA" te="తెలంగాణ" o={e01((lt - 2.8) / 0.6)} size={34} color={ACC} />
            <Tag cam={cam} proj={proj} lon={79.4} lat={14.9} text="ANDHRA PRADESH" te="ఆంధ్రప్రదేశ్" o={e01((lt - 4.2) / 0.6)} size={30} />
            <Tag cam={cam} proj={proj} lon={83.2} lat={14.6} text="BAY OF BENGAL" o={e01((lt - 5.4) / 0.6)} size={26} color="#CFF4FF" />
            <Pin cam={cam} proj={proj} {...SRC} title="TRIMBAKESHWAR" sub="Origin" o={win(lt, 0.4, 8.4, 0.5)} stem={110} />
            <div style={{position: 'absolute', bottom: 300, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: e01((lt - 6) / 0.5)}}>
              <Box style={{borderLeft: `8px solid ${ACC}`}}><div style={{fontFamily: brand.font, fontWeight: 900, fontSize: 40, color: '#fff', letterSpacing: 2}}>2nd LONGEST RIVER IN INDIA</div></Box>
            </div>
          </>
        )} />
    );
  }},
  // 4. 22-32: four holy towns, 2.5 s each: the real place (pin), then the painted temple
  ...HOLY.flatMap((h, i): ShotDef[] => [
    {from: 22 + i * 2.5, to: 23.25 + i * 2.5, flash: i > 0, render: ({lt}) => (
      <Shot region={h.region} haze="#EADFC9" orbit={orbitAt([[0, {lon: h.lon, lat: h.lat, range: 15, heading: h.head, tilt: 52}], [1.6, {lon: h.lon, lat: h.lat, range: 9, heading: h.head + 18, tilt: 60}]], lt)}
        overlay={(cam, proj) => <Pin cam={cam} proj={proj} lon={h.lon} lat={h.lat} te={h.te} title={h.en} sub={h.sub} o={e01((lt + 0.1) / 0.3)} side={i % 2 ? -1 : 1} stem={190} />} />
    )},
    {from: 23.25 + i * 2.5, to: 24.5 + i * 2.5, flash: true, render: ({t, lt}) => (
      <AbsoluteFill>
        <Holy t={t} lt={1 + lt} spot={SPOTS[i]} />
        <div style={{position: 'absolute', top: 310, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
          <Box style={{textAlign: 'center', borderBottom: `6px solid ${ACC}`}}>
            <div style={{fontFamily: TE, fontWeight: 800, fontSize: 52, color: ACC, lineHeight: 1.2}}>{h.te}</div>
            <div style={{fontFamily: brand.font, fontWeight: 900, fontSize: 50, color: '#fff', letterSpacing: 4}}>{h.en}</div>
            <div style={{fontFamily: brand.font, fontWeight: 600, fontSize: 26, color: 'rgba(255,255,255,.85)'}}>{h.sub}</div>
          </Box>
        </div>
      </AbsoluteFill>
    )},
  ]),
  // 5. 32-40: Telangana; tributaries join one by one
  {from: 32, to: 35.6, render: ({lt}) => (
    <Shot region="basin" haze="#DCE3E2" orbit={orbitAt([[0, {lon: 80.6, lat: 16.3, range: 1850, heading: 0, tilt: 6}], [3.6, {lon: 80.3, lat: 17.0, range: 1500, heading: 0, tilt: 10}]], lt)}
      lines={[
        {name: 'godavari', p: 1, color: RIVER, r: 3.2, glow: 0.3},
        {name: 'manjira', p: e01((lt - 0.4) / 1.0), color: TRIB, r: 2.6, glow: 0.3},
        {name: 'maneru', p: e01((lt - 1.0) / 1.0), color: TRIB, r: 2.6, glow: 0.3},
        {name: 'pranahita', p: e01((lt - 1.6) / 1.0), color: TRIB, r: 2.6, glow: 0.3},
      ]}
      overlay={(cam, proj) => (
        <>
          <StateMap cam={cam} proj={proj} o={1} names={['Andhra Pradesh', 'Telangana']} />
          <Tag cam={cam} proj={proj} lon={80.2} lat={14.6} text="ANDHRA PRADESH" o={1} size={26} />
          <Tag cam={cam} proj={proj} lon={77.55} lat={17.85} text="MANJIRA" te="మంజీరా" o={e01((lt - 1.0) / 0.4)} color={ACC} size={38} />
          <Tag cam={cam} proj={proj} lon={79.0} lat={18.05} text="MANERU" te="మానేరు" o={e01((lt - 1.6) / 0.4)} color={ACC} size={38} />
          <Tag cam={cam} proj={proj} lon={80.1} lat={19.3} text="PRANAHITA" te="ప్రాణహిత" o={e01((lt - 2.2) / 0.4)} color={ACC} size={38} />
          <Tag cam={cam} proj={proj} lon={82.6} lat={17.55} text="GODAVARI" o={e01((lt - 0.5) / 0.5)} color={RIVER} size={30} />
        </>
      )} />
  )},
  {from: 35.6, to: 40, flash: true, render: ({t, lt}) => <Confluence t={t} lt={lt} />},
  // 6. 40-51: low over the real fields, then the painted paddy fields and village
  {from: 40, to: 44.5, render: ({lt}) => (
    <Shot region="farms" haze="#F0DDB8" exposure={1.04} orbit={orbitAt([[0, {lon: 78.9, lat: 18.83, range: 7, heading: 10, tilt: 62}], [4.9, {lon: 78.94, lat: 18.86, range: 4.6, heading: 26, tilt: 67}]], lt)} />
  )},
  {from: 44.5, to: 51, flash: true, render: ({t, lt}) => <Paddy t={t} lt={2.6 + lt * 0.85} />},
  // 7a. 51-55.5: the painted river glowing at dusk
  {from: 51, to: 55.5, render: ({t, lt}) => (
    <AbsoluteFill>
      <Grand t={t} lt={lt * 1.4} />
      <div style={{position: 'absolute', top: 260, left: 0, right: 0, textAlign: 'center', fontFamily: TE, fontWeight: 800, fontSize: 64, color: '#fff', textShadow: '0 6px 30px rgba(0,0,0,.6)', lineHeight: 1.35}}>
        {['ఒక నది…', 'ఎన్నో ప్రాంతాలు…', 'లక్షలాది జీవితాలు!'].map((x, k) => <div key={x} style={{opacity: e01((lt - 0.3 - k * 1.2) / 0.5), color: k === 2 ? ACC : '#fff'}}>{x}</div>)}
      </div>
    </AbsoluteFill>
  )},
  // 7b. 55.5-60: pull back over Telangana; end card
  {from: 55.5, to: 60.5, flash: true, render: ({lt}) => (
    <Shot region="basin" haze="#E6D3BE" orbit={orbitAt([[0, {lon: 80.6, lat: 17.4, range: 750, heading: -15, tilt: 30}], [4.5, {lon: 80.2, lat: 16.0, range: 2100, heading: 0, tilt: 8}]], lt)}
      lines={[{name: 'godavari', p: 1, color: RIVER, r: 3.6, glow: 0.4}]}
      overlay={(cam, proj) => (
        <AbsoluteFill style={{background: `linear-gradient(rgba(0,0,0,${0.45 * e01((lt - 0.8) / 1)}), rgba(0,0,0,0) 50%)`}}>
          <StateMap cam={cam} proj={proj} o={e01((lt - 0.2) / 0.8)} names={['Andhra Pradesh', 'Telangana']} />
          <div style={{position: 'absolute', top: 250, left: 0, right: 0, textAlign: 'center', opacity: e01((lt - 0.6) / 0.6)}}>
            <div style={{fontFamily: TE, fontWeight: 800, fontSize: 86, color: '#fff', lineHeight: 1.3, textShadow: '0 6px 30px rgba(0,0,0,.6)'}}>మన తెలంగాణ జీవనాడి</div>
            <div style={{fontFamily: TE, fontWeight: 800, fontSize: 150, color: ACC, lineHeight: 1.2, textShadow: '0 8px 40px rgba(0,0,0,.6)'}}>గోదావరి</div>
          </div>
          <div style={{position: 'absolute', bottom: 470, left: 0, right: 0, textAlign: 'center', opacity: e01((lt - 1.8) / 0.6)}}>
            <div style={{display: 'inline-block', background: '#fff', color: '#111', borderRadius: 40, padding: '10px 34px', fontFamily: brand.font, fontWeight: 900, fontSize: 40}}>Indian State Stories</div>
            <div style={{marginTop: 16, fontFamily: brand.font, fontWeight: 800, fontSize: 40, color: '#fff', textShadow: shadow}}>Follow @indian.state.stories</div>
          </div>
          <div style={{position: 'absolute', bottom: 150, left: 0, right: 0, textAlign: 'center', fontFamily: brand.font, fontWeight: 600, fontSize: 20, color: 'rgba(255,255,255,.8)', textShadow: shadow, opacity: e01((lt - 1) / 0.6)}}>
            Imagery: Sentinel-2 cloudless by EOX (contains modified Copernicus Sentinel data 2020) · Elevation: AWS Terrain Tiles
          </div>
        </AbsoluteFill>
      )} />
  )},
];

const XF = 0.35; // cross-fade
export const GodavariEarth: React.FC = () => {
  useTeluguFont();
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      {SHOTS.map((s, i) => {
        if (t < s.from - XF || t >= s.to + (i === SHOTS.length - 1 ? 1 : 0)) return null;
        const o = i === 0 ? 1 : interpolate(t, [s.from - XF, s.from], [0, 1], clamp);
        return <AbsoluteFill key={i} style={{opacity: o}}>{s.render({t, lt: t - s.from})}</AbsoluteFill>;
      })}
      {SHOTS.filter((s) => s.flash).map((s, i) => {
        const k = Math.sin(Math.PI * e01((t - (s.from - 0.45)) / 0.9));
        return k > 0 ? <AbsoluteFill key={`f${i}`} style={{background: 'radial-gradient(circle at 50% 50%, rgba(255,250,230,1) 0%, rgba(255,240,200,.8) 40%, rgba(255,240,200,0) 80%)', opacity: 0.8 * k}} /> : null;
      })}
      {t >= 22 - XF && t < 32 && (
        <div style={{position: 'absolute', top: 200, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: win(t, 21.7, 32.1, 0.4, 0.4)}}>
          <Box style={{display: 'flex', gap: 18, alignItems: 'center', padding: '12px 26px'}}>
            {HOLY.map((x, k) => <div key={x.id} style={{width: 22, height: 22, borderRadius: 11, background: k <= Math.floor((t - 22) / 2.5) ? ACC : 'rgba(255,255,255,.3)'}} />)}
            <div style={{fontFamily: brand.font, fontWeight: 800, fontSize: 30, color: '#fff', letterSpacing: 3, marginLeft: 6}}>HOLY TOWNS ON THE GODAVARI</div>
          </Box>
        </div>
      )}
      {t >= 32 - XF && t < 40 && <TopTag te="ఉపనదులు" title="TRIBUTARIES" o={win(t, 32.1, 40.1, 0.5, 0.4)} />}
      {t >= 40 && t < 51 && (
        <div style={{position: 'absolute', top: 220, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22, opacity: 1 - e01((t - 50.6) / 0.4)}}>
          {([['🌾', 'WATER FOR FARMS', 'వ్యవసాయానికి నీరు', 0.6], ['💧', 'DRINKING WATER', 'తాగునీరు', 3.2], ['🛶', 'LIVELIHOODS', 'జీవనోపాధి', 5.8]] as const).map(([ic, en, te, at]) => {
            const o = e01((t - 40 - at) / 0.5);
            return (
              <div key={en} style={{opacity: o, transform: `translateX(${(1 - o) * -60}px)`}}>
                <Box style={{display: 'flex', alignItems: 'center', gap: 20, borderLeft: `8px solid ${ACC}`, minWidth: 620}}>
                  <div style={{fontSize: 64}}>{ic}</div>
                  <div>
                    <div style={{fontFamily: brand.font, fontWeight: 900, fontSize: 46, color: '#fff', letterSpacing: 2}}>{en}</div>
                    <div style={{fontFamily: TE, fontWeight: 700, fontSize: 32, color: ACC}}>{te}</div>
                  </div>
                </Box>
              </div>
            );
          })}
        </div>
      )}
      {/* cinematic vignette */}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,.38) 100%)', pointerEvents: 'none'}} />
      <Handle from={0.3} outroSeconds={0.01} />
    </AbsoluteFill>
  );
};

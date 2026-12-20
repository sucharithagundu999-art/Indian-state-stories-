import React from 'react';
import {AbsoluteFill} from 'remotion';
import {brand} from '../brand';
import {INDIA_PATH, INDIA_VIEWBOX} from '../indiaPath';
import {TELANGANA_PATH, STATE_BORDERS_PATH} from '../statePaths';
import {TE, useTeluguFont} from '../godavari/paint';

// Instagram "Introduce yourself" post, 1080x1350 still.
const ACC = brand.accent;
const TOPICS: [string, string, string][] = [
  ['🌊', 'నదుల ప్రయాణం', 'RIVERS'],
  ['🏺', 'GI కళలు & వంటకాలు', 'CRAFTS & FOOD'],
  ['🚰', 'పథకాల వెనుక కథలు', 'SCHEMES'],
  ['🛕', 'చరిత్ర & సంస్కృతి', 'HISTORY & CULTURE'],
];
export const IntroPost: React.FC = () => {
  useTeluguFont();
  return (
    <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 42%, #3A2614 0%, #22160C 55%, #120B06 100%)', fontFamily: brand.font, color: '#fff'}}>
      {/* faint dotted texture */}
      <AbsoluteFill style={{backgroundImage: 'radial-gradient(rgba(255,210,63,.08) 2px, transparent 2px)', backgroundSize: '34px 34px'}} />
      {/* header */}
      <div style={{position: 'absolute', top: 70, left: 0, right: 0, textAlign: 'center'}}>
        <div style={{fontFamily: TE, fontWeight: 800, fontSize: 54, color: ACC}}>నమస్కారం! 🙏</div>
        <div style={{fontWeight: 900, fontSize: 92, letterSpacing: 4, lineHeight: 1.05, marginTop: 6}}>INDIAN STATE<br />STORIES</div>
        <div style={{fontFamily: TE, fontWeight: 700, fontSize: 36, color: 'rgba(255,255,255,.9)', marginTop: 14}}>మన రాష్ట్రాల కథలు · మ్యాప్‌లతో, మన తెలుగులో</div>
      </div>
      {/* India map with Telangana glowing */}
      <svg viewBox={INDIA_VIEWBOX} style={{position: 'absolute', left: 230, top: 400, width: 620, height: 711}}>
        <defs>
          <filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="9" /></filter>
        </defs>
        <path d={INDIA_PATH} fill="#F3E6C8" opacity={0.95} />
        <path d={STATE_BORDERS_PATH} fill="none" stroke="#C9B48E" strokeWidth={1.2} />
        <path d={TELANGANA_PATH} fill={ACC} filter="url(#glow)" opacity={0.9} />
        <path d={TELANGANA_PATH} fill="#FF8A1F" stroke="#fff" strokeWidth={2.5} />
      </svg>
      {/* Telangana callout */}
      <div style={{position: 'absolute', left: 505, top: 800, display: 'flex', alignItems: 'center', gap: 0}}>
        <div style={{width: 90, height: 4, background: '#fff'}} />
        <div style={{background: 'rgba(10,12,14,.86)', borderLeft: `8px solid ${ACC}`, borderRadius: 12, padding: '10px 20px', boxShadow: '0 10px 30px rgba(0,0,0,.4)'}}>
          <div style={{fontFamily: TE, fontWeight: 800, fontSize: 34, color: ACC, lineHeight: 1.2}}>తెలంగాణతో మొదలు</div>
          <div style={{fontWeight: 900, fontSize: 24, letterSpacing: 2}}>STARTING WITH TELANGANA</div>
        </div>
      </div>
      {/* topics */}
      <div style={{position: 'absolute', top: 1040, left: 60, right: 60, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18}}>
        {TOPICS.map(([ic, te, en]) => (
          <div key={en} style={{display: 'flex', alignItems: 'center', gap: 16, background: 'rgba(10,12,14,.78)', borderRadius: 16, padding: '14px 20px', borderLeft: `7px solid ${ACC}`}}>
            <div style={{fontSize: 50}}>{ic}</div>
            <div>
              <div style={{fontFamily: TE, fontWeight: 800, fontSize: 30, color: ACC, lineHeight: 1.2}}>{te}</div>
              <div style={{fontWeight: 900, fontSize: 20, letterSpacing: 2}}>{en}</div>
            </div>
          </div>
        ))}
      </div>
      {/* footer */}
      <div style={{position: 'absolute', bottom: 44, left: 0, right: 0, textAlign: 'center'}}>
        <div style={{display: 'inline-block', background: ACC, color: '#111', borderRadius: 40, padding: '10px 34px', fontWeight: 900, fontSize: 34}}>Follow {brand.handle}</div>
      </div>
    </AbsoluteFill>
  );
};

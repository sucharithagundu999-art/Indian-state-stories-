import React from 'react';
import {Full, W, H, e01, rnd, smooth, ribbon, centre, ridge, Cloud, Palm, RoundTree, Birds, Mist, Temple, TE} from '../godavari/paint';
import {Kid, KidHead, Elder} from './Kid';

// Painted story scenes for the Krishna video: Chinnu and his grandfather (Tatayya). 1080x1920.
type SP = {t: number; lt: number};

// ---------- speech bubble (key words only) ----------
export const Bubble: React.FC<{x: number; y: number; text: string; o: number; tail?: 'left' | 'right' | 'down'; w?: number; color?: string}> = ({x, y, text, o, tail = 'down', w = 560, color = '#1A1410'}) => {
  if (o <= 0) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%, -100%) scale(${0.7 + 0.3 * o})`, transformOrigin: '50% 100%', opacity: o, width: w}}>
      <div style={{background: '#FFFDF4', borderRadius: 40, padding: '22px 30px', boxShadow: '0 12px 34px rgba(0,0,0,.3)', border: '4px solid #1A1410', textAlign: 'center', fontFamily: TE, fontWeight: 800, fontSize: 44, lineHeight: 1.3, color}}>{text}</div>
      <svg width="80" height="56" style={{position: 'absolute', left: tail === 'left' ? 60 : tail === 'right' ? w - 140 : w / 2 - 40, top: '100%', marginTop: -6}}>
        <path d={tail === 'left' ? 'M10 0 L4 52 L50 0' : tail === 'right' ? 'M30 0 L76 52 L70 0' : 'M20 0 L40 52 L60 0'} fill="#FFFDF4" stroke="#1A1410" strokeWidth={4} strokeLinejoin="round" />
        <rect x={0} y={0} width={80} height={6} fill="#FFFDF4" />
      </svg>
    </div>
  );
};

// ---------- 1. bus from Hyderabad to grandma's village ----------
export const Charminar: React.FC<{x: number; y: number; s?: number; c?: string}> = ({x, y, s = 1, c = '#C9A27A'}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill={c}>
    <rect x={-120} y={-170} width={240} height={170} />
    <path d="M-60 0 L-60 -90 Q0 -150 60 -90 L60 0 Z" fill="#8A6A4A" />
    <rect x={-130} y={-190} width={260} height={24} />
    <rect x={-110} y={-240} width={220} height={50} />
    {[-118, 118].map((mx) => (
      <g key={mx}>
        <rect x={mx - 16} y={-420} width={32} height={420} />
        {[-260, -330, -400].map((by) => <rect key={by} x={mx - 24} y={by} width={48} height={12} />)}
        <path d={`M${mx - 16} -420 Q${mx} -470 ${mx + 16} -420 Z`} />
        <rect x={mx - 2} y={-490} width={4} height={30} />
      </g>
    ))}
  </g>
);
export const BusRide: React.FC<SP> = ({t, lt}) => {
  const pan = -lt * 260;
  const bob = 3 * Math.sin(t * 14);
  return (
    <Full>
      <defs>
        <linearGradient id="br-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFB45A" /><stop offset="0.6" stopColor="#FFE0A0" /><stop offset="1" stopColor="#FFF2D2" /></linearGradient>
      </defs>
      <rect width={W} height={H} fill="url(#br-sky)" />
      <circle cx={820} cy={520} r={110} fill="#FFF4D0" />
      <Cloud x={300} y={420} s={0.7} shade="#F7D3A0" />
      {/* city skyline (left) then fields */}
      <g transform={`translate(${pan * 0.35} 0)`}>
        {Array.from({length: 9}).map((_, i) => <rect key={i} x={-80 + i * 110} y={900 - 120 - rnd(i, 2) * 260} width={90} height={400} fill="#D9A878" opacity={0.75} />)}
        <Charminar x={420} y={1120} s={0.9} />
        <path d={ridge(1020, 60, 3, 10)} fill="#B9C56A" transform="translate(1000 0)" />
      </g>
      <g transform={`translate(${(pan * 0.7) % 1080} 0)`}>
        {Array.from({length: 14}).map((_, i) => <RoundTree key={i} x={i * 160 - 20} y={1180} s={0.8} c="#4E7E36" hl="#6E9E46" t={t} />)}
        {Array.from({length: 7}).map((_, i) => <Palm key={i} x={i * 330 + 60} y={1180} s={0.7} c="#3F6A2E" t={t} />)}
      </g>
      <rect x={0} y={1170} width={W} height={760} fill="#8DBF4A" />
      {/* road */}
      <rect x={0} y={1380} width={W} height={160} fill="#5A5048" />
      <g transform={`translate(${(pan * 1.6) % 240} 0)`}>{Array.from({length: 8}).map((_, i) => <rect key={i} x={i * 240 - 240} y={1452} width={120} height={14} fill="#F2E6C8" />)}</g>
      <rect x={0} y={1540} width={W} height={400} fill="#7FB043" />
      {/* the bus */}
      <g transform={`translate(560 ${1420 + bob})`}>
        <ellipse cx={0} cy={86} rx={330} ry={16} fill="#000" opacity={0.18} />
        <rect x={-320} y={-230} width={640} height={300} rx={36} fill="#D8432E" />
        <rect x={-320} y={-60} width={640} height={30} fill="#F2E6C8" />
        <rect x={-320} y={-230} width={640} height={40} rx={20} fill="#B8331F" />
        {[-250, -150, -50, 50, 150].map((wx) => <rect key={wx} x={wx} y={-180} width={80} height={90} rx={10} fill="#BFE3E8" />)}
        <rect x={250} y={-180} width={56} height={200} rx={8} fill="#BFE3E8" />
        {/* Chinnu waving from the window */}
        <g transform="translate(90 -110)">
          <KidHead kind="boy" skin="#8A5534" hair="#1A1210" ribbon="#E84A5F" t={t} seed={1} look={1} />
          <g transform={`translate(30 10) rotate(${-140 + 25 * Math.sin(t * 8)})`}><rect x={-7} y={0} width={14} height={60} rx={7} fill="#8A5534" /><circle cx={0} cy={64} r={10} fill="#8A5534" /></g>
        </g>
        <rect x={-30} y={-90} width={80} height={10} fill="#BFE3E8" />
        {[-200, 200].map((wx) => <g key={wx} transform={`translate(${wx} 70) rotate(${t * 400})`}><circle r={54} fill="#2A2A2A" /><circle r={24} fill="#9A9A9A" /><rect x={-4} y={-24} width={8} height={48} fill="#5A5A5A" /></g>)}
      </g>
      {/* dust puffs */}
      {Array.from({length: 5}).map((_, i) => { const k = ((t * 1.5 + i * 0.2) % 1); return <circle key={i} cx={220 - 200 * k} cy={1490 - 30 * k} r={20 + 30 * k} fill="#E8D6B0" opacity={0.6 * (1 - k)} />; })}
      <Birds t={t} y={640} n={4} c="#7A4A2A" />
    </Full>
  );
};

// ---------- 2. evening on the riverbank: Chinnu and Tatayya, a leaf floating by ----------
const ShoreTemples: React.FC<{o: number}> = ({o}) => (
  <g opacity={o}>
    <path d="M560 960 C640 860 760 820 900 850 C980 870 1060 900 1180 900 L1180 1000 L560 1000 Z" fill="#7A6A4A" />
    <Temple x={840} y={880} s={0.42} c="#F2E3C4" trim="#C7853E" />
    {[680, 980, 1050].map((sx, i) => <g key={sx} transform={`translate(${sx} ${930 - i * 6}) scale(0.55)`}><path d="M-40 0 L-40 -60 C-40 -150 -16 -190 0 -200 C16 -190 40 -150 40 -60 L40 0 Z" fill="#E8D2A8" />{[0, 1, 2, 3].map((k) => <rect key={k} x={-42} y={-60 - k * 30} width={84} height={6} fill="#C7A06A" />)}<circle cx={0} cy={-206} r={10} fill="#C7853E" /></g>)}
  </g>
);
export const leafAt = (lt: number, speed = 70): [number, number] => [140 + ((lt * speed) % 1000), 1620 + 10 * Math.sin(lt * 2)];
export const RiverBank: React.FC<SP & {temples?: number; zoom?: number; zx?: number; zy?: number; dusk?: number; chinnuTalk?: boolean; elder?: 'tell' | 'shoulder' | 'listen'; elderTalk?: boolean; leafSpeed?: number; look?: number}> = ({t, lt, temples = 0, zoom = 0, zx = 540, zy = 1500, dusk = 0, chinnuTalk, elder = 'listen', elderTalk = false, leafSpeed = 70, look = 0}) => {
  const z = 1 + zoom;
  const [lx, ly] = leafAt(lt, leafSpeed);
  return (
    <Full>
      <defs>
        <linearGradient id="rb-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={dusk ? '#9A3E2A' : '#E47A3C'} /><stop offset="0.55" stopColor={dusk ? '#E8823E' : '#F7AE5E'} /><stop offset="1" stopColor="#FFDC94" /></linearGradient>
        <linearGradient id="rb-water" gradientUnits="userSpaceOnUse" x1="0" y1="1460" x2="0" y2="1920"><stop offset="0" stopColor="#E8A85A" /><stop offset="0.3" stopColor="#4E9A90" /><stop offset="1" stopColor="#2A6A60" /></linearGradient>
      </defs>
      <g transform={`translate(${zx} ${zy}) scale(${z}) translate(${-zx} ${-zy})`}>
        <rect width={W} height={H} fill="url(#rb-sky)" />
        <circle cx={300} cy={760} r={220} fill="#FFE7A0" opacity={0.35} />
        <circle cx={300} cy={780} r={95} fill="#FFF1C8" />
        <Cloud x={760} y={420} s={0.6} light="#FFD9A8" shade="#F2A870" o={0.8} />
        <Birds t={t} y={520} n={5} c="#5A2E1E" />
        <path d="M-100 980 Q300 900 640 960 T1180 940 L1180 1080 L-100 1080 Z" fill="#9A7A4A" />
        <ShoreTemples o={temples} />
        {Array.from({length: 8}).map((_, i) => <RoundTree key={i} x={i * 150 - 30} y={1060} s={0.85} c="#3E6A2E" hl="#5E8A3E" t={t} />)}
        {[40, 1020].map((px) => <Palm key={px} x={px} y={1080} s={0.9} c="#2E4A22" t={t} />)}
        {/* fields beyond the bank */}
        <rect x={-100} y={1060} width={1300} height={200} fill="#8DB34A" />
        {Array.from({length: 6}).map((_, r) => <path key={r} d={`M-100 ${1080 + r * 28} L1200 ${1076 + r * 28}`} stroke="#A6C23A" strokeWidth={6} />)}
        {/* the bank: grass and stone steps */}
        <path d="M-100 1230 C300 1210 700 1240 1200 1220 L1200 1480 L-100 1480 Z" fill="#6E9A3A" />
        {Array.from({length: 3}).map((_, i) => <rect key={i} x={-100} y={1380 + i * 34} width={1300} height={34} fill={i % 2 ? '#C9A97A' : '#D8BC8E'} />)}
        {/* Tatayya and Chinnu sitting on the steps, facing the river (and us) */}
        <Elder x={400} y={1430} s={1.2} t={t} pose={elder} talk={elderTalk} />
        <Kid x={625} y={1450} s={1.15} kind="boy" pose="sit" t={t} seed={1} shirt="#F2C14E" bottom="#2F5D8A" look={look} talk={chinnuTalk} />
        {/* the river in front */}
        <rect x={-100} y={1478} width={1300} height={460} fill="url(#rb-water)" />
        {Array.from({length: 8}).map((_, i) => <rect key={i} x={300 - (50 - i * 4) + 12 * Math.sin(t * 2 + i)} y={1500 + i * 30} width={(100 - i * 8)} height={7} rx={3} fill="#FFE7A0" opacity={0.55 - i * 0.05} />)}
        {Array.from({length: 12}).map((_, i) => <path key={i} d={`M${((t * 40 + i * 190) % 1300) - 100} ${1530 + (i % 5) * 80} l90 0`} stroke="#FFFFFF" strokeWidth={4} opacity={0.3} />)}
        {/* reflections of the two */}
        {/* the little leaf */}
        <g transform={`translate(${lx} ${ly}) rotate(${8 * Math.sin(t * 1.6)})`}>
          <ellipse cx={0} cy={10} rx={70} ry={10} fill="#1E5048" opacity={0.4} />
          <path d="M-60 0 C-30 -34 30 -34 64 0 C30 26 -30 26 -60 0 Z" fill="#5E9E3A" />
          <path d="M-60 0 L64 0" stroke="#3E6A22" strokeWidth={4} />
          {[-30, 0, 30].map((k) => <path key={k} d={`M${k} 0 l16 -14 M${k} 0 l16 14`} stroke="#3E6A22" strokeWidth={3} />)}
          <path d="M64 0 l18 -6" stroke="#3E6A22" strokeWidth={4} />
        </g>
      </g>
      {dusk > 0 && <rect width={W} height={H} fill="#6A2A1A" opacity={0.12 * dusk} />}
    </Full>
  );
};
// screen position of the leaf (for the glowing drop riding on it)
export const leafScreen = (lt: number, zoom = 0, zx = 540, zy = 1500, speed = 70): [number, number] => {
  const [x, y] = leafAt(lt, speed), z = 1 + zoom;
  return [zx + (x - zx) * z, zy + (y - 28 - zy) * z];
};

// ---------- 3. the source: a thin stream in the misty Western Ghats becomes a great river ----------
const SPRING = smooth([[560, 620, 6], [520, 760, 12], [600, 900, 22], [500, 1060, 40], [620, 1240, 70], [480, 1460, 120], [600, 1700, 200], [480, 1980, 300]], 10);
export const KrishnaSpring: React.FC<SP> = ({t, lt}) => {
  const z = 1.5 - 0.5 * e01(lt / 5), fy = 800;
  return (
    <Full>
      <defs>
        <linearGradient id="ks-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#E8D8A8" /><stop offset="0.6" stopColor="#F4E8C4" /><stop offset="1" stopColor="#F8F0D8" /></linearGradient>
        <linearGradient id="ks-w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#BDEDE6" /><stop offset="1" stopColor="#3E9C9A" /></linearGradient>
      </defs>
      <rect width={W} height={H} fill="url(#ks-sky)" />
      <g transform={`translate(540 ${fy}) scale(${z}) translate(-540 ${-fy})`}>
        <path d={ridge(520, 160, 2, 8)} fill="#A9BE8A" />
        <Mist t={t} y={560} o={0.6} u="ks1" />
        <path d={ridge(640, 180, 5, 9)} fill="#6E9A5A" />
        {/* waterfalls on the far cliffs */}
        {[200, 880].map((wx, i) => <g key={wx}><rect x={wx - 6} y={560 + i * 30} width={12} height={180} fill="#E8FBFF" opacity={0.9} />{Array.from({length: 4}).map((_, k) => <rect key={k} x={wx - 4} y={560 + i * 30 + ((t * 160 + k * 45) % 180)} width={8} height={20} fill="#FFFFFF" />)}</g>)}
        <path d={ridge(780, 200, 8, 9)} fill="#3E7A3A" />
        <Mist t={t} y={760} o={0.45} u="ks2" speed={26} />
        <rect x={-100} y={900} width={1300} height={1100} fill="#2F6A30" />
        {/* rocks around the source */}
        {[[470, 640, 60], [650, 650, 70], [430, 780, 50], [690, 820, 60], [400, 980, 70], [720, 1050, 80]].map(([rx, ry, r], i) => <ellipse key={i} cx={rx} cy={ry} rx={r} ry={r * 0.6} fill={i % 2 ? '#7A7A6A' : '#8A8A78'} />)}
        <path d={ribbon(SPRING)} fill="url(#ks-w)" />
        <path d={centre(SPRING)} fill="none" stroke="#FFFFFF" strokeWidth={4} strokeDasharray="30 70" strokeDashoffset={-t * 90} opacity={0.7} />
        {Array.from({length: 14}).map((_, i) => <RoundTree key={i} x={rnd(i, 4) < 0.5 ? rnd(i, 6) * 360 : 720 + rnd(i, 6) * 360} y={1000 + rnd(i, 8) * 900} s={0.9 + rnd(i, 3) * 0.6} c="#1F4D2C" hl="#2E6B3A" t={t} />)}
      </g>
      <Mist t={t} y={1700} o={0.35} u="ks3" />
    </Full>
  );
};
export const springPoint = (lt: number, u: number): [number, number] => {
  const z = 1.5 - 0.5 * e01(lt / 5), fy = 800;
  const f = Math.max(0, Math.min(1, u)) * (SPRING.length - 1), i = Math.min(SPRING.length - 2, Math.floor(f)), k = f - i;
  const x = SPRING[i][0] + (SPRING[i + 1][0] - SPRING[i][0]) * k, y = SPRING[i][1] + (SPRING[i + 1][1] - SPRING[i][1]) * k;
  return [540 + (x - 540) * z, fy + (y - fy) * z];
};

// ---------- 4. Srisailam: the temple on the hill above the Krishna gorge ----------
const GORGE = smooth([[700, 1000, 60], [560, 1200, 110], [640, 1420, 170], [480, 1680, 240], [580, 2000, 320]], 10);
export const Srisailam: React.FC<SP> = ({t, lt}) => {
  const z = 1.12 - 0.12 * e01(lt / 5);
  return (
    <Full>
      <defs><linearGradient id="ss-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#F2A65A" /><stop offset="0.6" stopColor="#FFD58A" /><stop offset="1" stopColor="#FFEFC6" /></linearGradient></defs>
      <rect width={W} height={H} fill="url(#ss-sky)" />
      <g transform={`translate(540 1000) scale(${z}) translate(-540 -1000)`}>
        <circle cx={250} cy={520} r={90} fill="#FFF6D8" />
        <path d={ridge(820, 120, 4, 8)} fill="#8A9A5A" opacity={0.7} />
        {/* left forested cliff */}
        <path d="M-100 820 C100 780 300 820 460 900 C520 1100 480 1500 420 1960 L-100 1960 Z" fill="#3E6A2E" />
        {/* right hill with the temple */}
        <path d="M1200 700 C1000 690 860 740 780 860 C740 1000 780 1500 820 1960 L1200 1960 Z" fill="#4E7A36" />
        <path d="M1200 700 C1000 690 860 740 780 860 C860 820 1000 800 1200 820 Z" fill="#6E9A46" />
        <rect x={720} y={640} width={360} height={70} fill="#E8D2A8" />
        {Array.from({length: 9}).map((_, i) => <rect key={i} x={720 + i * 40} y={626} width={22} height={18} fill="#D8BC8E" />)}
        <Temple x={850} y={710} s={0.5} c="#F2E3C4" trim="#C7853E" lights={0.6} t={t} />
        {/* flags */}
        <path d={`M950 540 l0 -90 l${40 + 6 * Math.sin(t * 6)} 14 l${-40 - 6 * Math.sin(t * 6)} 14`} stroke="#5A3A1A" strokeWidth={4} fill="#E8892E" />
        {/* the river deep below */}
        <path d={ribbon(GORGE.map(([x, y, w]) => [x, y, w * 1.2]))} fill="#7A6A4A" />
        <path d={ribbon(GORGE)} fill="#3E8C84" />
        <path d={centre(GORGE)} fill="none" stroke="#FFFFFF" strokeWidth={5} strokeDasharray="40 100" strokeDashoffset={-t * 110} opacity={0.6} />
        {Array.from({length: 18}).map((_, i) => <RoundTree key={i} x={i < 9 ? rnd(i, 2) * 400 : 800 + rnd(i, 2) * 380} y={950 + rnd(i, 5) * 900} s={0.8 + rnd(i, 7) * 0.5} c="#24502A" hl="#356A36" t={t} />)}
      </g>
      <Birds t={t} y={460} n={5} c="#6A3A2A" />
    </Full>
  );
};
export const gorgePoint = (lt: number, u: number): [number, number] => {
  const z = 1.12 - 0.12 * e01(lt / 5);
  const f = Math.max(0, Math.min(1, u)) * (GORGE.length - 1), i = Math.min(GORGE.length - 2, Math.floor(f)), k = f - i;
  const x = GORGE[i][0] + (GORGE[i + 1][0] - GORGE[i][0]) * k, y = GORGE[i][1] + (GORGE[i + 1][1] - GORGE[i][1]) * k;
  return [540 + (x - 540) * z, 1000 + (y - 1000) * z];
};

// ---------- 5. Alampur: Jogulamba temple and the Navabrahma temples near the Krishna–Tungabhadra meeting ----------
export const Shikhara: React.FC<{x: number; y: number; s?: number; c?: string}> = ({x, y, s = 1, c = '#E2C694'}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-70} y={-60} width={140} height={60} fill={c} />
    <rect x={-80} y={-70} width={160} height={14} fill="#B89660" />
    <path d="M-52 -70 C-52 -180 -26 -240 0 -260 C26 -240 52 -180 52 -70 Z" fill={c} />
    {[0, 1, 2, 3, 4].map((k) => <path key={k} d={`M${-50 + k * 2} ${-90 - k * 32} L${50 - k * 2} ${-90 - k * 32}`} stroke="#B89660" strokeWidth={6} />)}
    <path d="M0 -260 L0 -90" stroke="#C9A572" strokeWidth={10} />
    <ellipse cx={0} cy={-268} rx={22} ry={10} fill="#B89660" />
    <path d="M0 -300 L0 -276" stroke="#8A6A3A" strokeWidth={6} />
    <rect x={-18} y={-44} width={36} height={44} fill="#5A3A1A" />
  </g>
);
const TUNGA = smooth([[-100, 1500, 120], [200, 1560, 150], [480, 1640, 180], [700, 1700, 220]], 8);
const KRI = smooth([[1200, 1420, 140], [980, 1520, 170], [780, 1640, 200], [560, 1800, 320], [400, 2000, 380]], 8);
export const Alampur: React.FC<SP> = ({t, lt}) => {
  const pan = -60 * e01(lt / 6);
  return (
    <Full>
      <defs><linearGradient id="al-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#F59E52" /><stop offset="0.6" stopColor="#FFD58A" /><stop offset="1" stopColor="#FFEFC6" /></linearGradient></defs>
      <rect width={W} height={H} fill="url(#al-sky)" />
      <circle cx={820} cy={560} r={100} fill="#FFF6D8" />
      <g transform={`translate(${pan} 0)`}>
        <path d="M-100 1000 Q300 940 700 980 T1300 960 L1300 1100 L-100 1100 Z" fill="#B08A5A" opacity={0.7} />
        <rect x={-100} y={1080} width={1400} height={900} fill="#C9AE7A" />
        <path d="M-100 1080 L1300 1080 L1300 1120 L-100 1120 Z" fill="#B89A66" />
        {/* the nine Navabrahma temples */}
        {Array.from({length: 9}).map((_, i) => <Shikhara key={i} x={20 + i * 125} y={1260 + (i % 2) * 50} s={0.75 + (i % 3) * 0.08} c={i % 2 ? '#E2C694' : '#D8B884'} />)}
        {/* Jogulamba temple (front, centre) */}
        <Temple x={560} y={1480} s={0.8} c="#F4E6C8" trim="#C7853E" lights={0.5} t={t} />
        {[200, 980].map((px) => <Palm key={px} x={px} y={1400} s={0.8} c="#3F6A2E" t={t} />)}
        {/* the two rivers meeting in front */}
        <path d={ribbon(TUNGA)} fill="#58A8A0" />
        <path d={ribbon(KRI)} fill="#3E8C84" />
        {[TUNGA, KRI].map((r, k) => <path key={k} d={centre(r)} fill="none" stroke="#FFFFFF" strokeWidth={5} strokeDasharray="40 100" strokeDashoffset={-t * 100} opacity={0.6} />)}
      </g>
      <Birds t={t} y={520} n={4} c="#6A3A2A" />
    </Full>
  );
};

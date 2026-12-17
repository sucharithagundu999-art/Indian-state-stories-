import React, {useMemo} from 'react';
import {AbsoluteFill} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';

// Inside a Hyderabad overhead tank: concrete cylinder, slab roof with one small hatch, water, Ravi.
// Units are metres. Floor at y=0, roof at y=ROOF, hatch centred in the roof.
export const W = 1080, H = 1920;
export const R = 6, ROOF = 9, HATCH = 0.45;     // radius, roof height, half-size of the hatch
export const WET = 8.55;                           // the old high-water mark on the wall

const rnd = (i: number, s = 1) => { const x = Math.sin(i * 127.1 * s + s * 311.7) * 43758.5453; return x - Math.floor(x); };

// procedural concrete: shutter-board bands, stains, a wet line
const concrete = (() => {
  let tex: THREE.CanvasTexture | null = null;
  return () => {
    if (tex) return tex;
    const c = document.createElement('canvas'); c.width = 1024; c.height = 512;
    const g = c.getContext('2d')!;
    g.fillStyle = '#9A958A'; g.fillRect(0, 0, 1024, 512);
    for (let i = 0; i < 9000; i++) { const v = 120 + rnd(i, 3) * 70; g.fillStyle = `rgba(${v},${v - 4},${v - 12},${0.25 + rnd(i, 5) * 0.3})`; g.fillRect(rnd(i, 7) * 1024, rnd(i, 9) * 512, 2 + rnd(i, 2) * 5, 2 + rnd(i, 4) * 5); }
    for (let y = 0; y < 512; y += 42) { g.fillStyle = 'rgba(60,55,48,.18)'; g.fillRect(0, y, 1024, 2); }
    for (let i = 0; i < 70; i++) { const x = rnd(i, 13) * 1024; const grd = g.createLinearGradient(0, 0, 0, 512); grd.addColorStop(0, 'rgba(70,60,45,.28)'); grd.addColorStop(1, 'rgba(70,60,45,0)'); g.fillStyle = grd; g.fillRect(x, 0, 6 + rnd(i, 17) * 22, 200 + rnd(i, 19) * 300); }
    tex = new THREE.CanvasTexture(c); tex.wrapS = THREE.RepeatWrapping; tex.repeat.set(3, 1); tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };
})();

// ---------- Ravi ----------
export type Pose = {
  aL?: [number, number]; aR?: [number, number]; eL?: number; eR?: number; // shoulder [forward, sideways], elbow bend (rad)
  lL?: [number, number]; lR?: [number, number]; kL?: number; kR?: number; // hip [forward, sideways], knee bend
  head?: number; // nod (rad, + looks up)
  fear?: number; // 0..1 wide eyes, raised inner brows, open mouth
  smile?: number;
};
const SKIN = '#8A5A3C', SHIRT = '#E0A526', CHECK = '#B97C12', PANTS = '#2B3550', HAIR = '#141010';
const Limb: React.FC<{len: number; r: number; color: string; rot: [number, number]; bend: number; len2: number; r2: number; color2: string; flip?: number}> = ({len, r, color, rot, bend, len2, r2, color2, flip = 1}) => (
  <group rotation={[rot[0], 0, rot[1] * flip]}>
    <mesh position={[0, -len / 2, 0]}><capsuleGeometry args={[r, len - 2 * r, 6, 12]} /><meshStandardMaterial color={color} roughness={0.8} /></mesh>
    <group position={[0, -len, 0]} rotation={[bend, 0, 0]}>
      <mesh position={[0, -len2 / 2, 0]}><capsuleGeometry args={[r2, len2 - 2 * r2, 6, 12]} /><meshStandardMaterial color={color2} roughness={0.8} /></mesh>
    </group>
  </group>
);
export const Ravi: React.FC<{pos: [number, number, number]; rot?: [number, number, number]; pose?: Pose}> = ({pos, rot = [0, 0, 0], pose = {}}) => {
  const {aL = [0, 0.15], aR = [0, 0.15], eL = 0.2, eR = 0.2, lL = [0, 0.05], lR = [0, 0.05], kL = 0.1, kR = 0.1, head = 0, fear = 0.6, smile = 0} = pose;
  return (
    <group position={pos} rotation={rot}>
      {/* hips at origin */}
      <mesh position={[0, 0.3, 0]}><capsuleGeometry args={[0.17, 0.32, 6, 14]} /><meshStandardMaterial color={SHIRT} roughness={0.75} /></mesh>
      {[-0.08, 0.08].map((x) => <mesh key={x} position={[x, 0.32, 0.165]}><boxGeometry args={[0.01, 0.5, 0.01]} /><meshStandardMaterial color={CHECK} /></mesh>)}
      <mesh position={[0, 0.02, 0]}><capsuleGeometry args={[0.16, 0.08, 6, 12]} /><meshStandardMaterial color={PANTS} roughness={0.85} /></mesh>
      <group position={[0, 0.62, 0]} rotation={[-head, 0, 0]}>
        <mesh position={[0, 0.07, 0]}><cylinderGeometry args={[0.05, 0.06, 0.12, 10]} /><meshStandardMaterial color={SKIN} /></mesh>
        <mesh position={[0, 0.24, 0]} scale={[0.92, 1.08, 1]}><sphereGeometry args={[0.13, 20, 16]} /><meshStandardMaterial color={SKIN} roughness={0.6} /></mesh>
        <mesh position={[0, 0.3, -0.015]} scale={[0.98, 0.75, 1]}><sphereGeometry args={[0.135, 20, 14, 0, Math.PI * 2, 0, Math.PI / 1.9]} /><meshStandardMaterial color={HAIR} roughness={0.35} /></mesh>
        {/* face: ears, eyes, brows, nose, mouth */}
        {[-1, 1].map((sx) => (
          <group key={sx}>
            <mesh position={[sx * 0.118, 0.235, 0]} scale={[0.5, 1, 0.8]}><sphereGeometry args={[0.032, 10, 8]} /><meshStandardMaterial color={SKIN} roughness={0.6} /></mesh>
            <mesh position={[sx * 0.046, 0.262, 0.112]} scale={[1.2, 0.85 + 0.45 * fear, 0.5]}><sphereGeometry args={[0.024, 14, 10]} /><meshStandardMaterial color="#F4EFE6" roughness={0.3} /></mesh>
            <mesh position={[sx * 0.046, 0.262 + 0.004 * fear, 0.124]}><sphereGeometry args={[0.0125 - 0.003 * fear, 10, 8]} /><meshBasicMaterial color="#1A0E08" /></mesh>
            <mesh position={[sx * 0.046 - sx * 0.004, 0.268, 0.134]}><sphereGeometry args={[0.0035, 6, 5]} /><meshBasicMaterial color="#FFFFFF" /></mesh>
            <mesh position={[sx * 0.048, 0.292 + 0.012 * fear, 0.118]} rotation={[0, 0, sx * (-0.12 - 0.45 * fear)]}><boxGeometry args={[0.05, 0.009, 0.012]} /><meshStandardMaterial color={HAIR} /></mesh>
          </group>
        ))}
        <mesh position={[0, 0.232, 0.128]} scale={[1, 1.3, 1]}><sphereGeometry args={[0.014, 10, 8]} /><meshStandardMaterial color="#7A4C31" roughness={0.6} /></mesh>
        <mesh position={[0, 0.188 - 0.006 * fear, 0.113]} scale={[1.1 - 0.3 * fear + 0.3 * smile, 0.25 + 0.75 * fear, 0.45]}><sphereGeometry args={[0.022, 12, 10]} /><meshBasicMaterial color="#3A1510" /></mesh>
      </group>
      <group position={[-0.23, 0.5, 0]}><Limb len={0.3} r={0.055} color={SHIRT} rot={aL} bend={-eL} len2={0.3} r2={0.045} color2={SKIN} flip={-1} /></group>
      <group position={[0.23, 0.5, 0]}><Limb len={0.3} r={0.055} color={SHIRT} rot={aR} bend={-eR} len2={0.3} r2={0.045} color2={SKIN} /></group>
      <group position={[-0.09, -0.05, 0]}><Limb len={0.44} r={0.075} color={PANTS} rot={lL} bend={kL} len2={0.44} r2={0.06} color2={PANTS} flip={-1} /></group>
      <group position={[0.09, -0.05, 0]}><Limb len={0.44} r={0.075} color={PANTS} rot={lR} bend={kR} len2={0.44} r2={0.06} color2={PANTS} /></group>
    </group>
  );
};

// ---------- light / time of day ----------
export type Tod = 'day' | 'evening' | 'night' | 'dawn';
const SKY: Record<Tod, {hatch: string; beam: number; amb: number; fog: string; wall: string}> = {
  day: {hatch: '#FFF6DE', beam: 1, amb: 1.5, fog: '#16302F', wall: '#D8D2C4'},
  evening: {hatch: '#FFB066', beam: 0.85, amb: 1.25, fog: '#2A2420', wall: '#E2B890'},
  night: {hatch: '#BFD4FF', beam: 0.5, amb: 0.75, fog: '#0B1420', wall: '#8C9AB8'},
  dawn: {hatch: '#FFD2A6', beam: 0.7, amb: 1.1, fog: '#1E2430', wall: '#DCC2A8'},
};

const Rig: React.FC<{pos: THREE.Vector3; look: THREE.Vector3; fov: number; roll: number}> = ({pos, look, fov, roll}) => {
  const {camera} = useThree();
  const c = camera as THREE.PerspectiveCamera;
  c.fov = fov; c.near = 0.05; c.far = 60; c.aspect = W / H;
  c.position.copy(pos);
  const dir = look.clone().sub(pos).normalize();
  if (Math.abs(dir.y) > 0.97) c.up.set(Math.sin(roll), 0, -Math.cos(roll)); else c.up.set(Math.sin(roll), Math.cos(roll), 0);
  c.lookAt(look);
  c.updateProjectionMatrix(); c.updateMatrixWorld();
  return null;
};

export type TankProps = {
  t: number; level: number; tod: Tod;
  cam: {pos: [number, number, number]; look: [number, number, number]; fov?: number; roll?: number};
  ravi?: {pos: [number, number, number]; rot?: [number, number, number]; pose?: Pose} | null;
  splash?: number;        // 0..1 burst at Ravi
  showWet?: number;       // 0..1 how visible the wet line is
  wetFrom?: number;       // a recent higher level: wall stays dark (wet) between it and the water
  topView?: boolean;
  inflow?: number;        // 0..1 water pouring from the inlet pipe
  waterColor?: string;
};

const Ripples: React.FC<{x: number; z: number; y: number; t: number; strength: number}> = ({x, z, y, t, strength}) => (
  <>
    {[0, 1, 2, 3].map((k) => {
      const p = (t * 0.45 + k / 4) % 1;
      return (
        <mesh key={k} position={[x, y + 0.01, z]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.35 + p * 2.2, 0.4 + p * 2.2, 48]} />
          <meshBasicMaterial color="#DFFBFF" transparent opacity={0.35 * (1 - p) * strength} depthWrite={false} />
        </mesh>
      );
    })}
  </>
);

const Splash: React.FC<{x: number; z: number; y: number; p: number}> = ({x, z, y, p}) => (
  <>
    {Array.from({length: 44}).map((_, i) => {
      const a = rnd(i, 3) * Math.PI * 2, v = 1.2 + rnd(i, 5) * 2.2, up = 2 + rnd(i, 7) * 3;
      const tt = p * 0.9;
      const px = x + Math.cos(a) * v * tt, pz = z + Math.sin(a) * v * tt, py = y + up * tt - 4.9 * tt * tt;
      if (py < y - 0.05) return null;
      return <mesh key={i} position={[px, py, pz]}><sphereGeometry args={[0.018 + rnd(i, 9) * 0.03, 6, 5]} /><meshBasicMaterial color="#E8FCFF" transparent opacity={0.75 * (1 - p)} /></mesh>;
    })}
    <mesh position={[x, y + 0.02, z]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.2 + p * 2.5, 0.5 + p * 2.6, 48]} /><meshBasicMaterial color="#FFFFFF" transparent opacity={0.7 * (1 - p)} depthWrite={false} /></mesh>
  </>
);

export const TankScene: React.FC<TankProps> = ({t, level, tod, cam, ravi, splash = 0, showWet = 1, wetFrom, inflow = 0}) => {
  const sk = SKY[tod];
  const tex = useMemo(() => concrete(), []);
  const pos = new THREE.Vector3(...cam.pos), look = new THREE.Vector3(...cam.look);
  const rx = ravi?.pos[0] ?? 0, rz = ravi?.pos[2] ?? 0;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <ThreeCanvas width={W} height={H} camera={{fov: 60, near: 0.05, far: 60}} gl={{antialias: true}}>
        <Rig pos={pos} look={look} fov={cam.fov ?? 60} roll={cam.roll ?? 0} />
        <fog attach="fog" args={[sk.fog, 9, 34]} />
        <ambientLight intensity={sk.amb} color="#9FC8C8" />
        <hemisphereLight args={[sk.hatch, '#0E4A4A', 0.6 * sk.amb]} />
        <spotLight position={[0, ROOF + 6, 0]} angle={0.42} penumbra={0.8} intensity={70 * sk.beam} distance={40} decay={1.6} color={sk.hatch} />
        <pointLight position={[0, level + 1.2, 0]} intensity={1.5 * sk.beam} distance={10} color={sk.hatch} />
        {/* walls */}
        <mesh position={[0, ROOF / 2, 0]}><cylinderGeometry args={[R, R, ROOF, 64, 1, true]} /><meshStandardMaterial map={tex} color={sk.wall} side={THREE.BackSide} roughness={0.95} /></mesh>
        {/* wet line + darker band just below it */}
        <mesh position={[0, WET, 0]}><cylinderGeometry args={[R - 0.01, R - 0.01, 0.14, 64, 1, true]} /><meshBasicMaterial color="#1E1A12" side={THREE.BackSide} transparent opacity={0.85 * showWet} /></mesh>
        <mesh position={[0, WET + 0.08, 0]}><cylinderGeometry args={[R - 0.012, R - 0.012, 0.025, 64, 1, true]} /><meshBasicMaterial color="#F4E6BE" side={THREE.BackSide} transparent opacity={0.7 * showWet} /></mesh>
        <mesh position={[0, WET - 0.35, 0]}><cylinderGeometry args={[R - 0.012, R - 0.012, 0.56, 64, 1, true]} /><meshBasicMaterial color="#3E4A2A" side={THREE.BackSide} transparent opacity={0.35 * showWet} /></mesh>
        <mesh position={[0, (WET + level) / 2, 0]} visible={WET > level + 0.05}><cylinderGeometry args={[R - 0.02, R - 0.02, Math.max(0.01, WET - level), 64, 1, true]} /><meshBasicMaterial color="#3D3A30" side={THREE.BackSide} transparent opacity={0.22 * showWet} /></mesh>
        {wetFrom !== undefined && wetFrom > level + 0.02 && <mesh position={[0, (wetFrom + level) / 2, 0]}><cylinderGeometry args={[R - 0.025, R - 0.025, wetFrom - level, 64, 1, true]} /><meshBasicMaterial color="#2E2A22" side={THREE.BackSide} transparent opacity={0.45} /></mesh>}
        {/* roof slab with the hatch */}
        {(() => {
          const big = R + 1, side = big - HATCH, mid = HATCH + side / 2;
          const slabs: [number, number, number, number][] = [[-mid, 0, side, big * 2], [mid, 0, side, big * 2], [0, -mid, HATCH * 2, side], [0, mid, HATCH * 2, side]];
          return slabs.map(([x, z, w, d], i) => (
            <mesh key={i} position={[x, ROOF + 0.15, z]}><boxGeometry args={[w, 0.3, d]} /><meshStandardMaterial map={tex} color={sk.wall} roughness={0.95} /></mesh>
          ));
        })()}
        {/* the sky through the hatch */}
        <mesh position={[0, ROOF + 0.33, 0]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[HATCH * 2, HATCH * 2]} /><meshBasicMaterial color={sk.hatch} side={THREE.DoubleSide} /></mesh>
        {/* light shaft */}
        <mesh position={[0, (ROOF + level) / 2, 0]}><cylinderGeometry args={[HATCH * 1.1, HATCH * 3.2, ROOF - level, 32, 1, true]} /><meshBasicMaterial color={sk.hatch} transparent opacity={0.05 * sk.beam} side={THREE.DoubleSide} depthWrite={false} blending={THREE.AdditiveBlending} /></mesh>
        {/* broken rusty ladder high on the wall */}
        <group rotation={[0, 1.1, 0]}>
          {[-0.22, 0.22].map((x) => <mesh key={x} position={[x, ROOF - 0.55, -R + 0.12]}><boxGeometry args={[0.05, 1.1, 0.05]} /><meshStandardMaterial color="#7A3E1E" roughness={1} /></mesh>)}
          {[0, 1, 2].map((k) => <mesh key={k} position={[0, ROOF - 0.2 - k * 0.32, -R + 0.12]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.022, 0.022, 0.44, 8]} /><meshStandardMaterial color="#8B4A22" roughness={1} /></mesh>)}
          <mesh position={[0.1, ROOF - 1.28, -R + 0.16]} rotation={[0.2, 0, 0.5]}><cylinderGeometry args={[0.022, 0.022, 0.4, 8]} /><meshStandardMaterial color="#6E3418" roughness={1} /></mesh>
        </group>
        {/* inlet pipe through the wall */}
        <group rotation={[0, -1.25, 0]}>
          <mesh position={[0, ROOF - 1.4, -R + 0.35]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.2, 0.2, 0.8, 20]} /><meshStandardMaterial color="#5E6A70" roughness={0.6} metalness={0.3} /></mesh>
          <mesh position={[0, ROOF - 1.4, -R + 0.76]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.2, 0.04, 8, 20]} /><meshStandardMaterial color="#4A5458" /></mesh>
          {inflow > 0 && (() => {
            const top = ROOF - 1.45, h = Math.max(0.05, top - level), z0 = -R + 0.85;
            return (
              <>
                <mesh position={[0, top - h / 2, z0 + 0.15]}><cylinderGeometry args={[0.13 * inflow, 0.22 * inflow, h, 16, 1, true]} /><meshBasicMaterial color="#D8F6FF" transparent opacity={0.55 + 0.15 * Math.sin(t * 30)} depthWrite={false} /></mesh>
                <mesh position={[0, top - h / 2, z0 + 0.15]}><cylinderGeometry args={[0.06 * inflow, 0.1 * inflow, h, 12, 1, true]} /><meshBasicMaterial color="#FFFFFF" transparent opacity={0.6} depthWrite={false} /></mesh>
                {Array.from({length: 18}).map((_, i) => {
                  const p = (t * 1.6 + i / 18) % 1, a = rnd(i, 3) * Math.PI * 2;
                  return <mesh key={i} position={[Math.cos(a) * 0.7 * p, level + 0.6 * p * (1 - p) * 2, z0 + 0.15 + Math.sin(a) * 0.7 * p]}><sphereGeometry args={[0.035, 6, 5]} /><meshBasicMaterial color="#EFFCFF" transparent opacity={(1 - p) * inflow} /></mesh>;
                })}
                {[0, 1, 2].map((k) => { const p = (t * 1.2 + k / 3) % 1; return <mesh key={k} position={[0, level + 0.02, z0 + 0.15]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.25 + p * 1.6, 0.35 + p * 1.6, 40]} /><meshBasicMaterial color="#FFFFFF" transparent opacity={0.6 * (1 - p) * inflow} depthWrite={false} /></mesh>; })}
              </>
            );
          })()}
        </group>
        {/* water volume + surface */}
        <mesh position={[0, level / 2, 0]}><cylinderGeometry args={[R - 0.03, R - 0.03, level, 64, 1, true]} /><meshBasicMaterial color="#0E5E60" side={THREE.BackSide} transparent opacity={0.6} /></mesh>
        <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[R, 64]} /><meshBasicMaterial color="#073A3C" /></mesh>
        <mesh position={[0, level, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[R - 0.02, 64]} />
          <meshStandardMaterial color="#1E8C8A" transparent opacity={0.72} roughness={0.45} metalness={0} depthWrite={false} side={THREE.DoubleSide} />
        </mesh>
        {/* glint of the hatch on the water */}
        <mesh position={[0.15 * Math.sin(t), level + 0.015, 0.1 * Math.cos(t * 0.8)]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.9, 32]} /><meshBasicMaterial color={sk.hatch} transparent opacity={0.22 * sk.beam} depthWrite={false} blending={THREE.AdditiveBlending} /></mesh>
        <Ripples x={rx} z={rz} y={level} t={t} strength={ravi ? 1 : 0} />
        {splash > 0 && splash < 1 && <Splash x={rx} z={rz} y={level} p={splash} />}
        {ravi && <Ravi {...ravi} />}
      </ThreeCanvas>
    </AbsoluteFill>
  );
};

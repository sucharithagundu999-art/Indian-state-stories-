import React, {useMemo} from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig, interpolate, spring, Easing} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {brand} from '../brand';
import {Captions} from '../Captions';
import {Callout} from '../Callout';
import {Readout} from '../Readout';
import {Opener} from '../Opener';
import {Outro} from '../Outro';
import {timeline, cue, sceneIndex, SceneId} from './scenes';
import * as T from './textures';

export const GI_FPS = 30;
export const GI_FRAMES = Math.ceil(timeline.duration * GI_FPS);
const STAGE = 60; // distance between stages along x
const sx = (id: SceneId) => sceneIndex(id) * STAGE;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ease = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});

// ---------- camera: one continuous path, flying between stages ----------
type Cam = {pos: THREE.Vector3; look: THREE.Vector3};
const SHOT: Record<SceneId, {a0: number; da: number; r0: number; r1: number; y: number; ly: number; lx?: number}> = {
  hook:        {a0: -0.3, da: 0.22, r0: 36, r1: 29, y: 8, ly: 6.5},
  what:        {a0: 0.15, da: -0.2, r0: 31, r1: 28, y: 7, ly: 5.5},
  who:         {a0: -0.45, da: 0.3, r0: 36, r1: 32, y: 12, ly: 4.5},
  why:         {a0: 0.0, da: 0.15, r0: 33, r1: 30, y: 7, ly: 6},
  telangana:   {a0: 0.2, da: -0.25, r0: 38, r1: 35, y: 8, ly: 6},
  pochampally: {a0: -0.3, da: 0.3, r0: 32, r1: 28, y: 7.5, ly: 6.5},
  gadwal:      {a0: 0.3, da: -0.25, r0: 33, r1: 29, y: 7.5, ly: 6.5},
  narayanpet:  {a0: -0.25, da: 0.25, r0: 31, r1: 27, y: 7.5, ly: 6.5},
  gollabhama:  {a0: 0.2, da: -0.2, r0: 31, r1: 25, y: 5, ly: 5},
  diff:        {a0: 0.0, da: 0.12, r0: 31, r1: 28, y: 8, ly: 7},
  cta:         {a0: -0.2, da: 0.3, r0: 34, r1: 42, y: 8, ly: 6},
};
const camIn = (i: number, lt: number): Cam => {
  const s = timeline.scenes[i], sh = SHOT[s.id as SceneId];
  const len = s.end - s.start + 0.6;
  const p = Math.min(1, Math.max(0, lt / len));
  const a = sh.a0 + sh.da * p, r = sh.r0 + (sh.r1 - sh.r0) * p, x0 = i * STAGE;
  return {pos: new THREE.Vector3(x0 + Math.sin(a) * r, sh.y, Math.cos(a) * r), look: new THREE.Vector3(x0 + (sh.lx ?? 0), sh.ly, 0)};
};
const FLY = 1.0; // seconds of flight into each new stage
const currentScene = (t: number) => {
  let i = 0;
  timeline.scenes.forEach((s, k) => { if (t >= s.start - 0.2) i = k; });
  return i;
};
export const cameraAt = (t: number): Cam => {
  const i = currentScene(t), s = timeline.scenes[i];
  const lt = t - (s.start - 0.2);
  const cur = camIn(i, lt);
  if (i === 0 || lt >= FLY) return cur;
  const prev = camIn(i - 1, t - (timeline.scenes[i - 1].start - 0.2));
  const k = Easing.inOut(Easing.cubic)(lt / FLY);
  const pos = prev.pos.clone().lerp(cur.pos, k); pos.y += Math.sin(k * Math.PI) * 4; // arc up while flying
  return {pos, look: prev.look.clone().lerp(cur.look, k)};
};

const Rig: React.FC = () => {
  const f = useCurrentFrame();
  const {camera} = useThree();
  const c = cameraAt(f / GI_FPS);
  camera.position.copy(c.pos); camera.lookAt(c.look);
  return null;
};

// ---------- building blocks ----------
const Fabric: React.FC<{tex: THREE.Texture; w: number; h: number; position: [number, number, number]; t: number; amp?: number; rotY?: number; opacity?: number; scaleY?: number}> =
({tex, w, h, position, t, amp = 0.35, rotY = 0, opacity = 1, scaleY = 1}) => {
  const geo = useMemo(() => new THREE.PlaneGeometry(w, h, 24, 36), [w, h]);
  const base = useMemo(() => Float32Array.from(geo.attributes.position.array as Float32Array), [geo]);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = base[i * 3], y = base[i * 3 + 1];
    const hang = (h / 2 - y) / h; // 0 at the rod, 1 at the hem
    pos.setZ(i, amp * hang * (Math.sin(x * 0.9 + t * 1.6) + 0.5 * Math.sin(y * 0.7 - t * 1.1)));
  }
  pos.needsUpdate = true; geo.computeVertexNormals();
  return (
    <group position={position} rotation-y={rotY} scale={[1, Math.max(scaleY, 0.001), 1]}>
      <mesh geometry={geo} position-y={-h / 2} castShadow>
        <meshStandardMaterial map={tex} side={THREE.DoubleSide} roughness={0.85} transparent={opacity < 1} opacity={opacity} />
      </mesh>
      <mesh rotation-z={Math.PI / 2} position-y={0.05}><cylinderGeometry args={[0.12, 0.12, w + 0.8, 12]} /><meshStandardMaterial color="#6B4A2E" /></mesh>
    </group>
  );
};

const Tag: React.FC<{face: THREE.Texture; position: [number, number, number]; rot?: [number, number, number]; scale?: number}> =
({face, position, rot = [0, 0, 0], scale = 1}) => {
  const mats = useMemo(() => {
    const edge = new THREE.MeshStandardMaterial({color: '#D9AE1F'});
    return [edge, edge, edge, edge, new THREE.MeshStandardMaterial({map: face, roughness: 0.6}), new THREE.MeshStandardMaterial({color: '#FFD23F'})];
  }, [face]);
  return (
    <group position={position} rotation={rot} scale={Math.max(scale, 0.001)}>
      <mesh material={mats} castShadow><boxGeometry args={[2, 3, 0.08]} /></mesh>
      <mesh position-y={2.1}><cylinderGeometry args={[0.025, 0.025, 1.4, 6]} /><meshStandardMaterial color="#EDE6D6" /></mesh>
    </group>
  );
};

const Floor: React.FC<{x: number}> = ({x}) => (
  <group position-x={x}>
    <mesh rotation-x={-Math.PI / 2} receiveShadow><circleGeometry args={[16, 64]} /><meshStandardMaterial color="#2E2236" /></mesh>
    <mesh rotation-x={-Math.PI / 2} position-y={0.02}><ringGeometry args={[11, 11.25, 96]} /><meshStandardMaterial color="#FFD23F" emissive="#FFD23F" emissiveIntensity={0.25} /></mesh>
  </group>
);

// ---------- the world ----------
const World: React.FC = () => {
  const f = useCurrentFrame();
  const fps = GI_FPS;
  const t = f / fps;
  const tex = useMemo(() => ({
    ikat: T.ikat(), gBody: T.gadwalBody(), gBorder: T.gadwalBorder(), nar: T.narayanpet(), gol: T.gollabhama(), fake: T.plainFake(),
    threads: Array.from({length: 11}, (_, i) => T.tiedThread(i)), doc: T.docFace(),
    gi: T.tagFace('Geographical\nIndication', 'Registered'),
    tags: [T.tagFace('Hyderabadi\nHaleem', 'Telangana'), T.tagFace('Pochampally\nIkat', 'Telangana'), T.tagFace('Gadwal\nSarees', 'Telangana'),
      T.tagFace('Narayanpet\nSarees', 'Telangana'), T.tagFace('Siddipet\nGollabhama', 'Telangana')],
  }), []);
  const target = useMemo(() => new THREE.Object3D(), []);
  const stageX = currentScene(t) * STAGE;
  target.position.set(stageX, 0, 0);
  const sp = (at: number, damping = 12) => spring({frame: f - Math.round(at * fps), fps, config: {damping}});

  // hook: tag swings in
  const hookIn = sp(cue('hook', 'gurthu'), 9);
  const swing = Math.sin((t - cue('hook', 'gurthu')) * 5) * 0.5 * Math.exp(-(t - cue('hook', 'gurthu')) * 1.2) * (t > cue('hook', 'gurthu') ? 1 : 0);
  // who: stamp
  const stampT = cue('who', 'apply');
  const stampY = interpolate(t, [stampT - 0.5, stampT, stampT + 0.6, stampT + 1.2], [6, 1.55, 1.55, 6], clamp);
  // why: X over the fake
  const xIn = sp(cue('why', 'vaadakoodadhu'), 14);
  // pochampally: threads become cloth
  const weave = ease(t, cue('pochampally', 'tarvaatha'), cue('pochampally', 'tarvaatha') + 1.4);
  // gadwal: border slides in and locks
  const join = ease(t, cue('gadwal', 'Anchu') - 0.5, cue('gadwal', 'Anchu') + 0.5);
  // diff: highlighted swatch
  const diffKeys = ['Pochampally', 'Gadwal', 'Narayanpet', 'Gollabhama'].map((k) => cue('diff', k));
  const diffActive = diffKeys.reduce((a, k, i) => (t >= k ? i : a), -1);

  return (
    <>
      <Rig />
      <hemisphereLight args={['#FFE7C2', '#2A1D3A', 1.0]} />
      <primitive object={target} />
      <directionalLight target={target} position={[stageX + 10, 22, 14]} intensity={2.4} castShadow shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-18} shadow-camera-right={18} shadow-camera-top={18} shadow-camera-bottom={-18} />
      {timeline.scenes.map((s, i) => <Floor key={s.id} x={i * STAGE} />)}

      {/* 0 hook */}
      <group position-x={sx('hook')}>
        <Fabric tex={tex.ikat} w={7} h={10.5} position={[0, 11.5, 0]} t={t} />
        <Tag face={tex.gi} position={[3.6, 5 + (1 - hookIn) * 9, 1.4]} rot={[0, -0.3, swing]} scale={0.9} />
      </group>

      {/* 1 what */}
      <group position-x={sx('what')}>
        <Tag face={tex.gi} position={[0, 7.5, 0]} rot={[0, Math.sin(t * 0.8) * 0.35, 0]} scale={1.5} />
        <group position={[-4, 0, 3]} scale={Math.max(sp(cue('what', 'place')), 0.001)}>
          <mesh position-y={0.4} receiveShadow><cylinderGeometry args={[2.4, 2.6, 0.8, 32]} /><meshStandardMaterial color="#6E8B3D" /></mesh>
          <mesh position-y={2.6} castShadow><sphereGeometry args={[0.6, 20, 14]} /><meshStandardMaterial color="#FFD23F" /></mesh>
          <mesh position-y={1.5}><coneGeometry args={[0.45, 1.6, 20]} /><meshStandardMaterial color="#FFD23F" /></mesh>
        </group>
        <group position={[4, 0, 3]} scale={Math.max(sp(cue('what', 'quality')), 0.001)}>
          <Fabric tex={tex.ikat} w={3} h={4} position={[0, 4.6, 0]} t={t} amp={0.15} />
        </group>
      </group>

      {/* 2 who */}
      <group position-x={sx('who')}>
        <group position={[0, 0, -5]}>
          <mesh position-y={0.5} castShadow receiveShadow><boxGeometry args={[12, 1, 6]} /><meshStandardMaterial color="#E8DCC6" /></mesh>
          {[-4.5, -2.7, -0.9, 0.9, 2.7, 4.5].map((x) => (
            <mesh key={x} position={[x, 3.5, 2.2]} castShadow><cylinderGeometry args={[0.35, 0.4, 5, 16]} /><meshStandardMaterial color="#F3EBDD" /></mesh>
          ))}
          <mesh position-y={3.5} castShadow><boxGeometry args={[11, 5, 4]} /><meshStandardMaterial color="#CDBFA6" /></mesh>
          <mesh position-y={6.3} castShadow><boxGeometry args={[12.4, 0.6, 6.2]} /><meshStandardMaterial color="#F3EBDD" /></mesh>
          <mesh position-y={7.6} rotation-y={Math.PI / 2} scale={[3.1, 1.3, 6.2]} castShadow><cylinderGeometry args={[1, 1, 1, 3]} /><meshStandardMaterial color="#F3EBDD" /></mesh>
        </group>
        <mesh position={[0, 0.7, 4]} castShadow receiveShadow><boxGeometry args={[6, 1.4, 4]} /><meshStandardMaterial color="#5B3B26" /></mesh>
        <mesh position={[0, 1.42, 4]} rotation-x={-Math.PI / 2} receiveShadow><planeGeometry args={[2.6, 3.55]} /><meshStandardMaterial map={tex.doc} /></mesh>
        {t > stampT && <mesh position={[0.4, 1.44, 4.9]} rotation-x={-Math.PI / 2}><circleGeometry args={[0.55, 32]} /><meshStandardMaterial color="#FFD23F" emissive="#FFD23F" emissiveIntensity={0.3} /></mesh>}
        <group position={[0.4, stampY, 4.9]}>
          <mesh position-y={0.15} castShadow><cylinderGeometry args={[0.6, 0.6, 0.3, 24]} /><meshStandardMaterial color="#0B1020" /></mesh>
          <mesh position-y={0.9} castShadow><cylinderGeometry args={[0.18, 0.22, 1.3, 12]} /><meshStandardMaterial color="#8A5A34" /></mesh>
          <mesh position-y={1.7} castShadow><sphereGeometry args={[0.4, 16, 12]} /><meshStandardMaterial color="#8A5A34" /></mesh>
        </group>
      </group>

      {/* 3 why */}
      <group position-x={sx('why')}>
        <Fabric tex={tex.ikat} w={5} h={8} position={[-3.6, 10, 0]} t={t} amp={0.25} />
        <Tag face={tex.gi} position={[-1.2, 4.2, 0.8]} rot={[0, -0.2, Math.sin(t * 2) * 0.05]} scale={0.6} />
        <Fabric tex={tex.fake} w={5} h={8} position={[3.6, 10, 0]} t={t} amp={0.25} opacity={1 - 0.55 * xIn} />
        <group position={[3.6, 6, 0.8]} scale={Math.max(xIn, 0.001)}>
          {[0.78, -0.78].map((r) => <mesh key={r} rotation-z={r}><boxGeometry args={[6.5, 0.6, 0.2]} /><meshStandardMaterial color="#E5322D" emissive="#E5322D" emissiveIntensity={0.4} /></mesh>)}
        </group>
      </group>

      {/* 4 telangana */}
      <group position-x={sx('telangana')}>
        {tex.tags.map((face, i) => {
          const a = (i - 2) * 0.33;
          return <Tag key={i} face={face} position={[Math.sin(a) * 9, 6 + Math.sin(t * 1.5 + i) * 0.15, Math.cos(a) * 9 - 9]} rot={[0, -a, 0]}
            scale={1.25 * sp(timeline.scenes[sceneIndex('telangana')].start + 0.3 + i * 0.35)} />;
        })}
      </group>

      {/* 5 pochampally */}
      <group position-x={sx('pochampally')}>
        {tex.threads.map((th, i) => (
          <mesh key={i} position={[-3.5 + i * 0.7, 6.25, 0]} scale={[1, Math.max(1 - weave, 0.001), 1]} castShadow>
            <cylinderGeometry args={[0.13, 0.13, 10.5, 10]} /><meshStandardMaterial map={th} />
          </mesh>
        ))}
        <Fabric tex={tex.ikat} w={7} h={10.5} position={[0, 11.5, 0.3]} t={t} scaleY={weave} />
      </group>

      {/* 6 gadwal */}
      <group position-x={sx('gadwal')}>
        <Fabric tex={tex.gBody} w={6} h={10.5} position={[-1.2, 11.5, 0]} t={t} amp={0.2} />
        <Fabric tex={tex.gBorder} w={2.2} h={10.5} position={[2.9 + (1 - join) * 9, 11.5, 0]} t={t} amp={0.2} />
        {t > cue('gadwal', 'Kupadam') && Array.from({length: 14}).map((_, i) => (
          <mesh key={i} position={[1.8 + (i % 2 ? 0.12 : -0.12), 1.6 + i * 0.7, 0.25]}><boxGeometry args={[0.32, 0.35, 0.08]} />
            <meshStandardMaterial color={i % 2 ? '#8E1630' : '#E9D8B4'} emissive="#FFD23F" emissiveIntensity={0.15} /></mesh>
        ))}
      </group>

      {/* 7 narayanpet */}
      <group position-x={sx('narayanpet')}>
        <Fabric tex={tex.nar} w={7} h={10.5} position={[0, 11.5, 0]} t={t} />
      </group>

      {/* 8 gollabhama */}
      <group position-x={sx('gollabhama')}>
        <Fabric tex={tex.gol} w={7} h={10.5} position={[0, 11.5, 0]} t={t} amp={0.2} />
      </group>

      {/* 9 diff */}
      <group position-x={sx('diff')}>
        {[tex.ikat, tex.gBorder, tex.nar, tex.gol].map((tx, i) => (
          <Fabric key={i} tex={tx} w={3.6} h={4.4} position={[(i % 2 ? 2.2 : -2.2), i < 2 ? 12.4 : 6.6, diffActive === i ? 1.5 : 0]} t={t} amp={0.12} />
        ))}
      </group>

      {/* 10 cta */}
      <group position-x={sx('cta')}>
        {[tex.ikat, tex.gBody, tex.nar, tex.gol].map((tx, i) => {
          const a = (i - 1.5) * 0.5;
          return <Fabric key={i} tex={tx} w={4} h={8} position={[Math.sin(a) * 10, 10, Math.cos(a) * 10 - 10]} rotY={-a} t={t + i} amp={0.2} />;
        })}
        <Tag face={tex.gi} position={[0, 4.6, 2]} rot={[0, Math.sin(t) * 0.4, 0]} scale={1.2} />
      </group>
    </>
  );
};

// ---------- 2D overlays ----------
const useProject = () => {
  const {width, height} = useVideoConfig();
  const f = useCurrentFrame();
  const cam = useMemo(() => new THREE.PerspectiveCamera(40, width / height, 0.1, 800), [width, height]);
  const c = cameraAt(f / GI_FPS);
  cam.position.copy(c.pos); cam.lookAt(c.look); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
  return (id: SceneId, x: number, y: number, z: number) => {
    const p = new THREE.Vector3(sx(id) + x, y, z).project(cam);
    return {x: (p.x + 1) / 2 * width, y: (1 - p.y) / 2 * height};
  };
};

type Lbl = {scene: SceneId; label: string; at: number; p: [number, number, number]; dx: number; dy: number};
const LABELS: Lbl[] = [
  {scene: 'what', label: 'Place', at: cue('what', 'place'), p: [-4, 3.2, 3], dx: 80, dy: -240},
  {scene: 'what', label: 'Product', at: cue('what', 'quality'), p: [4, 3.5, 3], dx: -80, dy: -280},
  {scene: 'who', label: 'GI Registry · Chennai', at: cue('who', 'Chennai'), p: [0, 7.5, -3], dx: 230, dy: -150},
  {scene: 'why', label: 'GI tagged', at: cue('why', 'peru'), p: [-3.6, 6, 0.4], dx: 60, dy: -300},
  {scene: 'why', label: 'Fake', at: cue('why', 'vaadakoodadhu'), p: [3.6, 6, 0.4], dx: -60, dy: -300},
  {scene: 'pochampally', label: 'Tie + dye yarn', at: cue('pochampally', 'daaram'), p: [-2.1, 7, 0.2], dx: 120, dy: -330},
  {scene: 'pochampally', label: 'Blurred edges', at: cue('pochampally', 'blur'), p: [0.3, 6.5, 0.5], dx: 140, dy: -320},
  {scene: 'gadwal', label: 'Cotton / silk body', at: cue('gadwal', 'Body'), p: [-2.5, 7, 0.3], dx: 60, dy: -300},
  {scene: 'gadwal', label: 'Silk + zari border', at: cue('gadwal', 'Anchu'), p: [2.9, 8, 0.3], dx: -80, dy: -380},
  {scene: 'gadwal', label: 'Kupadam join', at: cue('gadwal', 'Kupadam'), p: [1.8, 4, 0.3], dx: 60, dy: 170},
  {scene: 'narayanpet', label: 'Checks', at: cue('narayanpet', 'checks'), p: [-1.5, 7, 0.3], dx: -60, dy: -340},
  {scene: 'narayanpet', label: 'Zari border', at: cue('narayanpet', 'zari'), p: [1.5, 1.7, 0.3], dx: 200, dy: -230},
  {scene: 'gollabhama', label: 'Golla bhama motif', at: cue('gollabhama', 'bomma'), p: [-0.7, 2.2, 0.3], dx: 60, dy: -330},
];
const DIFF_TXT = ['Daaram lo', 'Join lo', 'Checks lo', 'Bomma lo'];

const Overlays: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const proj = useProject();
  const i = currentScene(t), s = timeline.scenes[i];
  const next = timeline.scenes[i + 1]?.start ?? timeline.duration;
  const fade = interpolate(t, [s.start + 0.5, s.start + 0.9, next - 0.5, next - 0.2], [0, 1, 1, 0], clamp);
  const diffKeys = ['Pochampally', 'Gadwal', 'Narayanpet', 'Gollabhama'].map((k) => cue('diff', k));
  return (
    <>
      <div style={{position: 'absolute', top: 120, left: 64, fontFamily: brand.font, fontWeight: 700, fontSize: 28, color: 'rgba(255,255,255,.7)'}}>{brand.handle}</div>
      {s.title && (
        <div style={{position: 'absolute', top: 190, left: 64, right: 64, fontFamily: brand.font, fontWeight: 900, fontSize: 76, lineHeight: 1.02,
          letterSpacing: -1.5, color: brand.text, opacity: fade, transform: `translateY(${(1 - fade) * 16}px)`, textShadow: '0 4px 20px rgba(0,0,0,.5)'}}>
          {s.title}
          <div style={{width: 120, height: 8, background: brand.accent, borderRadius: 4, marginTop: 14}} />
        </div>
      )}
      {s.id === 'who' && t >= cue('who', '10') - 0.2 && <Readout label="Validity" from={0} to={10} unit="years" start={Math.round(cue('who', '10') * fps)} end={Math.round((cue('who', '10') + 1.2) * fps)} top={350} />}
      {LABELS.filter((l) => l.scene === s.id).map((l, k) => {
        const p = proj(l.scene, ...l.p);
        return <div key={k} style={{opacity: fade}}><Callout label={l.label} x={p.x} y={p.y} dx={l.dx} dy={l.dy} at={Math.round(l.at * fps)} /></div>;
      })}
      {s.id === 'diff' && diffKeys.map((k, n) => {
        const p = proj('diff', n % 2 ? 2.2 : -2.2, (n < 2 ? 12.4 : 6.6) - 4.4, 0);
        const a = spring({frame: f - Math.round(k * fps), fps, config: {damping: 14}});
        return t >= k ? (
          <div key={n} style={{position: 'absolute', left: p.x, top: p.y - 30, transform: `translate(-50%,-100%) scale(${a})`, background: brand.ink,
            color: brand.text, borderTop: `6px solid ${brand.accent}`, borderRadius: 12, padding: '10px 14px', fontFamily: brand.font, fontWeight: 800,
            fontSize: 30, whiteSpace: 'nowrap', opacity: fade}}>{DIFF_TXT[n]}</div>
        ) : null;
      })}
      {s.id === 'cta' && (
        <div style={{position: 'absolute', top: 300, left: 0, right: 0, textAlign: 'center', fontFamily: brand.font, opacity: fade}}>
          <div style={{fontWeight: 900, fontSize: 84, color: brand.accent, letterSpacing: -2, textShadow: '0 4px 20px rgba(0,0,0,.5)'}}>{brand.name}</div>
          <div style={{fontWeight: 700, fontSize: 40, color: brand.accent, marginTop: 8}}>{brand.handle}</div>
        </div>
      )}
    </>
  );
};

export const GiTags: React.FC = () => {
  const {width, height} = useVideoConfig();
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg,#3A2A5C 0%,#24193D 50%,#120C22 100%)'}}>
      <ThreeCanvas width={width} height={height} shadows camera={{fov: 40, near: 0.1, far: 800}}>
        <World />
      </ThreeCanvas>
      <Overlays />
      <Opener state="Telangana" />
      <Captions words={timeline.words} groups={timeline.groups} />
      <Outro state="Telangana" />
      <Audio src={staticFile('gi/narration.m4a')} />
    </AbsoluteFill>
  );
};

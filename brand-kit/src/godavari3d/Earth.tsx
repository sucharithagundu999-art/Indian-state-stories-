import React, {useEffect, useMemo, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, staticFile} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {REGIONS, LINES, STATES, Region} from './data';

// Real terrain: Sentinel-2 cloudless imagery (EOX) draped on AWS Terrain Tiles elevation, in km.
export const W = 1080, H = 1920;
const R = 6371;
const rad = (d: number) => (d * Math.PI) / 180;
const merc = (lat: number) => Math.log(Math.tan(Math.PI / 4 + rad(lat) / 2));

export type Proj = {
  reg: Region; wkm: number; hkm: number;
  X: (lon: number) => number; Z: (lat: number) => number;
  hAt: (lon: number, lat: number) => number; // terrain height in km (exaggerated)
  p3: (lon: number, lat: number, lift?: number) => THREE.Vector3;
};

const cache: Record<string, {heights: Uint16Array; tex: THREE.Texture} | undefined> = {};
const pending: Record<string, Promise<void> | undefined> = {};
const load = (name: string) => {
  if (!pending[name]) {
    pending[name] = (async () => {
      const buf = await (await fetch(staticFile(`gv3d/${name}.bin`))).arrayBuffer();
      const tex = await new THREE.TextureLoader().loadAsync(staticFile(`gv3d/${name}.jpg`));
      tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
      cache[name] = {heights: new Uint16Array(buf), tex};
    })();
  }
  return pending[name]!;
};

export const makeProj = (name: string, heights: Uint16Array): Proj => {
  const reg = REGIONS[name];
  const mn = merc(reg.n), ms = merc(reg.s), mid = (mn + ms) / 2;
  const latc = (2 * Math.atan(Math.exp(mid)) - Math.PI / 2);
  const cosc = Math.cos(latc), lonc = (reg.w + reg.e) / 2;
  const X = (lon: number) => R * rad(lon - lonc) * cosc;
  const Z = (lat: number) => -R * (merc(lat) - mid) * cosc;
  const hAt = (lon: number, lat: number) => {
    const u = Math.min(1, Math.max(0, (lon - reg.w) / (reg.e - reg.w))) * (reg.gw - 1);
    const v = Math.min(1, Math.max(0, (mn - merc(lat)) / (mn - ms))) * (reg.gh - 1);
    const i = Math.min(reg.gw - 2, Math.floor(u)), j = Math.min(reg.gh - 2, Math.floor(v)), fu = u - i, fv = v - j;
    const g = (a: number, b: number) => heights[b * reg.gw + a];
    const m = (g(i, j) * (1 - fu) + g(i + 1, j) * fu) * (1 - fv) + (g(i, j + 1) * (1 - fu) + g(i + 1, j + 1) * fu) * fv;
    return (m / 1000) * reg.ex;
  };
  return {reg, wkm: R * rad(reg.e - reg.w) * cosc, hkm: R * (mn - ms) * cosc, X, Z, hAt, p3: (lon, lat, lift = 0) => new THREE.Vector3(X(lon), hAt(lon, lat) + lift, Z(lat))};
};

export const useRegion = (name: string) => {
  const [handle] = useState(() => (cache[name] ? null : delayRender(`terrain ${name}`)));
  const [ready, setReady] = useState(!!cache[name]);
  useEffect(() => {
    if (cache[name]) return;
    load(name).then(() => { setReady(true); if (handle !== null) continueRender(handle); });
  }, [name, handle]);
  return useMemo(() => (ready && cache[name] ? {...cache[name]!, proj: makeProj(name, cache[name]!.heights)} : null), [ready, name]);
};

// camera: orbit around a ground target
export type Orbit = {lon: number; lat: number; range: number; heading: number; tilt: number};
export const FOV = 52;
export const camFor = (o: Orbit, proj: Proj) => {
  const T = proj.p3(o.lon, o.lat);
  const h = rad(o.heading), tl = rad(Math.min(88, Math.max(1, o.tilt)));
  const f = new THREE.Vector3(Math.sin(h), 0, -Math.cos(h));
  const pos = T.clone().addScaledVector(f, -o.range * Math.sin(tl)).add(new THREE.Vector3(0, o.range * Math.cos(tl), 0));
  const cam = new THREE.PerspectiveCamera(FOV, W / H, o.range * 0.02, o.range * 30);
  cam.position.copy(pos); cam.up.copy(f); cam.lookAt(T); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
  return cam;
};
export const toScreen = (cam: THREE.PerspectiveCamera, v: THREE.Vector3) => {
  const p = v.clone().project(cam);
  return {x: ((p.x + 1) / 2) * W, y: ((1 - p.y) / 2) * H, ok: p.z < 1 && p.z > -1};
};

const Rig: React.FC<{cam: THREE.PerspectiveCamera}> = ({cam}) => {
  const {camera} = useThree();
  const c = camera as THREE.PerspectiveCamera;
  c.fov = cam.fov; c.near = cam.near; c.far = cam.far; c.aspect = W / H;
  c.position.copy(cam.position); c.up.copy(cam.up); c.quaternion.copy(cam.quaternion);
  c.updateProjectionMatrix(); c.updateMatrixWorld();
  return null;
};

const Ground: React.FC<{proj: Proj; heights: Uint16Array; tex: THREE.Texture}> = ({proj, heights, tex}) => {
  const geo = useMemo(() => {
    const {gw, gh, ex} = proj.reg;
    const g = new THREE.PlaneGeometry(proj.wkm, proj.hkm, gw - 1, gh - 1);
    g.rotateX(-Math.PI / 2);
    const pos = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) pos.setY(i, (heights[i] / 1000) * ex);
    g.computeVertexNormals();
    return g;
  }, [proj, heights]);
  return <mesh geometry={geo}><meshLambertMaterial map={tex} /></mesh>;
};

export type LineSpec = {name: string; pts?: [number, number][]; p: number; color: string; r: number; glow?: number; o?: number};
const Tube: React.FC<{proj: Proj; spec: LineSpec}> = ({proj, spec}) => {
  const {geo, segs} = useMemo(() => {
    const {reg} = proj, mx = (reg.e - reg.w) * 0.02, my = (reg.n - reg.s) * 0.02;
    const raw = (spec.pts ?? LINES[spec.name]).filter(([lo, la]) => lo > reg.w + mx && lo < reg.e - mx && la < reg.n - my && la > reg.s + my);
    const step = Math.max(proj.wkm, proj.hkm) / 260;
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i < raw.length; i++) {
      const [a0, b0] = raw[i];
      if (i === 0) { pts.push(proj.p3(a0, b0, spec.r * 1.2)); continue; }
      const [a1, b1] = raw[i - 1];
      const d = Math.hypot(proj.X(a0) - proj.X(a1), proj.Z(b0) - proj.Z(b1)), n = Math.max(1, Math.ceil(d / step));
      for (let k = 1; k <= n; k++) { const lo = a1 + ((a0 - a1) * k) / n, la = b1 + ((b0 - b1) * k) / n; pts.push(proj.p3(lo, la, spec.r * 1.2)); }
    }
    if (pts.length < 2) return {geo: null, segs: 0};
    const segs = pts.length * 2, curve = new THREE.CatmullRomCurve3(pts);
    return {geo: [new THREE.TubeGeometry(curve, segs, spec.r, 6, false), new THREE.TubeGeometry(curve, segs, spec.r * 2.8, 6, false)], segs};
  }, [proj, spec.name, spec.pts, spec.r]);
  if (!geo) return null;
  const count = Math.floor(Math.max(0, Math.min(1, spec.p)) * segs) * 36;
  geo[0].setDrawRange(0, count); geo[1].setDrawRange(0, count);
  return (
    <>
      <mesh geometry={geo[0]} renderOrder={10}><meshBasicMaterial color={spec.color} transparent opacity={spec.o ?? 1} depthTest={false} /></mesh>
      {spec.glow ? <mesh geometry={geo[1]} renderOrder={9}><meshBasicMaterial color={spec.color} transparent opacity={spec.glow * (spec.o ?? 1)} depthTest={false} depthWrite={false} /></mesh> : null}
    </>
  );
};

export const stateRings = (names: string[]) => names.flatMap((n) => STATES[n] ?? []);

export type ShotProps = {
  region: string; orbit: Orbit; lines?: LineSpec[];
  overlay?: (cam: THREE.PerspectiveCamera, proj: Proj) => React.ReactNode;
  haze?: string; exposure?: number;
};
export const Shot: React.FC<ShotProps> = ({region, orbit, lines = [], overlay, haze = '#E9D9C0', exposure = 1}) => {
  const r = useRegion(region);
  if (!r) return null;
  const cam = camFor(orbit, r.proj);
  return (
    <AbsoluteFill style={{background: `linear-gradient(#A9C6DD, ${haze} 38%)`}}>
      <AbsoluteFill style={{filter: `saturate(1.25) contrast(1.08) brightness(${exposure})`}}>
        <ThreeCanvas width={W} height={H} camera={{fov: FOV, near: 0.1, far: 10000}} gl={{antialias: true}}>
          <Rig cam={cam} />
          <fog attach="fog" args={[haze, orbit.range * 0.9, orbit.range * 3.6]} />
          <ambientLight intensity={1.6} />
          <directionalLight position={[-1, 0.9, 0.6]} intensity={1.4} />
          <Ground proj={r.proj} heights={r.heights} tex={r.tex} />
          {lines.map((l, i) => <Tube key={i} proj={r.proj} spec={l} />)}
        </ThreeCanvas>
      </AbsoluteFill>
      {overlay?.(cam, r.proj)}
    </AbsoluteFill>
  );
};

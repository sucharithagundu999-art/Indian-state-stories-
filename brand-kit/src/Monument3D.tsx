import React, {useMemo} from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, spring, Easing} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {brand, timeWords} from './brand';
import {Captions} from './Captions';
import {Callout} from './Callout';
import {Readout} from './Readout';

// Sample Telugu-English script (draft; check wording and facts before publishing).
const words = timeWords('Meeru 1591 lo Hyderabad lo unnaru anukondi. City madhyalo oka monument kadutunnaru. Naalugu minars, prathi okkati 56 metres.');

const ease = (f: number, a: number, b: number) =>
  interpolate(f, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)});

// Camera path shared by the 3D scene and the 2D label projection.
const cameraAt = (f: number) => {
  const a = interpolate(f, [0, 240], [0.9, 2.2]);
  const r = interpolate(f, [0, 240], [40, 31]);
  const y = interpolate(f, [0, 240], [8, 13]);
  return {pos: new THREE.Vector3(Math.sin(a) * r, y, Math.cos(a) * r), look: new THREE.Vector3(0, 7.5, 0)};
};

const CameraRig: React.FC = () => {
  const f = useCurrentFrame();
  const {camera} = useThree();
  const c = cameraAt(f);
  camera.position.copy(c.pos);
  camera.lookAt(c.look);
  return null;
};

const sand = '#E9C9A0', stone = '#D9A877', shade = '#B9855A';
const corners: [number, number][] = [[-3.2, -3.2], [3.2, -3.2], [3.2, 3.2], [-3.2, 3.2]];
const MINAR = 11; // scene units; label says 56 m

const Scene: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const base = ease(f, 0, 45);
  const grow = ease(f, 40, 120);
  const dome = spring({frame: f - 115, fps, config: {damping: 12}});
  return (
    <>
      <CameraRig />
      <hemisphereLight args={['#FFE9C7', '#6B4A2E', 0.9]} />
      <directionalLight position={[12, 20, 8]} intensity={2.2} castShadow shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-20} shadow-camera-right={20} shadow-camera-top={20} shadow-camera-bottom={-20} />
      {/* plaza */}
      <mesh rotation-x={-Math.PI / 2} receiveShadow><circleGeometry args={[40, 64]} /><meshStandardMaterial color="#CFA97E" /></mesh>
      <mesh rotation-x={-Math.PI / 2} position-y={0.02} receiveShadow><ringGeometry args={[9, 9.6, 64]} /><meshStandardMaterial color="#F4E2C6" /></mesh>
      {/* core building rises out of the ground */}
      <group scale={[1, Math.max(base, 0.001), 1]}>
        <mesh position-y={3} castShadow receiveShadow><boxGeometry args={[6.4, 6, 6.4]} /><meshStandardMaterial color={stone} /></mesh>
        <mesh position-y={6.4} castShadow><boxGeometry args={[6.9, 0.5, 6.9]} /><meshStandardMaterial color={sand} /></mesh>
        <mesh position-y={7.6} castShadow><boxGeometry args={[5.2, 2.2, 5.2]} /><meshStandardMaterial color={stone} /></mesh>
        {[0, 1, 2, 3].map((i) => {
          const a = (i * Math.PI) / 2;
          return (
            <group key={i} rotation-y={a} position={[Math.sin(a) * 3.21, 0, Math.cos(a) * 3.21]}>
              <mesh position-y={1.6}><boxGeometry args={[2.6, 3.2, 0.05]} /><meshStandardMaterial color="#5A3A22" /></mesh>
              <mesh position-y={3.2} rotation-x={Math.PI / 2}><cylinderGeometry args={[1.3, 1.3, 0.05, 24, 1, false, -Math.PI / 2, Math.PI]} /><meshStandardMaterial color="#5A3A22" /></mesh>
            </group>
          );
        })}
      </group>
      {/* four minars grow, then domes pop */}
      {corners.map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <mesh position-y={(MINAR * grow) / 2} scale={[1, Math.max(grow, 0.001), 1]} castShadow>
            <cylinderGeometry args={[0.55, 0.75, MINAR, 16]} /><meshStandardMaterial color={sand} />
          </mesh>
          {[0.45, 0.7, 0.9].map((h, j) => grow > h ? (
            <mesh key={j} position-y={MINAR * h} castShadow><cylinderGeometry args={[0.95, 0.95, 0.25, 16]} /><meshStandardMaterial color={shade} /></mesh>
          ) : null)}
          <mesh position-y={MINAR + 0.4} scale={Math.max(dome, 0.001)} castShadow>
            <sphereGeometry args={[0.8, 20, 14]} /><meshStandardMaterial color="#F1DDB8" />
          </mesh>
        </group>
      ))}
    </>
  );
};

export const Monument3D: React.FC = () => {
  const f = useCurrentFrame();
  const {width, height} = useVideoConfig();
  // project the top of one minar to screen space so the 2D label sticks to the 3D object
  const cam = useMemo(() => new THREE.PerspectiveCamera(40, width / height, 0.1, 500), [width, height]);
  const c = cameraAt(f);
  cam.position.copy(c.pos); cam.lookAt(c.look); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
  const p = new THREE.Vector3(3.2, MINAR * 0.6, 3.2).project(cam);
  const sx = (p.x + 1) / 2 * width, sy = (1 - p.y) / 2 * height;
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg,#F6B26B 0%,#F7D9A8 40%,#9CC7DE 100%)'}}>
      <ThreeCanvas width={width} height={height} shadows camera={{fov: 40, near: 0.1, far: 500}}>
        <Scene />
      </ThreeCanvas>
      <Readout label="Minar height" from={0} to={56} unit="m" start={40} end={120} />
      <Callout label="Minar · 56 m" x={sx} y={sy} dx={sx > width / 2 ? -230 : 230} dy={Math.max(-170, 520 - sy)} at={125} />
      <div style={{position: 'absolute', top: 120, left: 64, fontFamily: brand.font, fontWeight: 700, fontSize: 28, color: 'rgba(255,255,255,.9)', textShadow: '0 2px 10px rgba(0,0,0,.45)'}}>{brand.handle}</div>
      <Captions words={words} />
    </AbsoluteFill>
  );
};

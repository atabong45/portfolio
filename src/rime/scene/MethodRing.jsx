import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { makeFrost } from './materials';
import { local, store, METHOD_Z } from '../store';

// "How I design": six crystals on a hexagon, one per step. As the method chapter scrolls they
// light up one after another, a filament joins them, and the heart of the ring wakes up.
const COLORS = ['#7FD4FF', '#7CFFCB', '#9C8CFF', '#7FD4FF', '#7CFFCB', '#C58CFF'];
const R = 3.3;
const spot = i => {
  const a = Math.PI / 2 - (i / 6) * Math.PI * 2;
  return new THREE.Vector3(Math.cos(a) * R, Math.sin(a) * R, 0);
};

function Crystal({ index, frost }) {
  const core = useRef();
  const shell = useRef();
  const halo = useRef();
  const p = useMemo(() => spot(index), [index]);
  const color = COLORS[index];
  useFrame(state => {
    const l = local('method');
    // each crystal owns one sixth of the chapter, with a short ramp
    const on = THREE.MathUtils.clamp((l * 6.6 - index) / 0.8, 0, 1);
    const t = state.clock.elapsedTime;
    core.current.material.emissiveIntensity = 0.08 + on * 2.2 + (on > 0.99 ? Math.sin(t * 2 + index) * 0.25 : 0);
    core.current.scale.setScalar(0.55 + on * 0.25);
    halo.current.material.opacity = on * 0.55;
    halo.current.scale.setScalar(1 + on * 0.6 + Math.sin(t * 1.5 + index) * 0.05);
    if (!store.reduced) shell.current.rotation.y = t * 0.4 + index;
  });
  return (
    <group position={p}>
      <mesh ref={shell} material={frost} scale={[0.55, 1.15, 0.55]}><octahedronGeometry args={[0.9, 0]} /></mesh>
      <mesh ref={core}>
        <octahedronGeometry args={[0.5, 0]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.1} toneMapped={false} />
      </mesh>
      <mesh ref={halo}>
        <ringGeometry args={[0.95, 1.02, 48]} />
        <meshBasicMaterial color={color} transparent opacity={0} toneMapped={false} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
    </group>
  );
}

export default function MethodRing({ position = [0, 0, METHOD_Z] }) {
  const root = useRef();
  const heart = useRef();
  const light = useRef();
  const frost = useMemo(() => makeFrost({ color: '#dff3ff' }), []);
  // The filament: a closed hexagon drawn progressively.
  const filament = useMemo(() => {
    const pts = Array.from({ length: 7 }, (_, i) => spot(i % 6));
    const g = new THREE.BufferGeometry().setFromPoints(pts);
    const m = new THREE.LineBasicMaterial({ color: '#7CFFCB', transparent: true, opacity: 0.8, toneMapped: false });
    const line = new THREE.Line(g, m);
    g.setDrawRange(0, 0);
    return line;
  }, []);
  // Spokes from the heart to each crystal, faint until the whole ring is lit.
  const spokes = useMemo(() => {
    const pts = [];
    for (let i = 0; i < 6; i++) pts.push(new THREE.Vector3(), spot(i).multiplyScalar(0.72));
    const g = new THREE.BufferGeometry().setFromPoints(pts);
    return new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: '#7FD4FF', transparent: true, opacity: 0, toneMapped: false }));
  }, []);

  useFrame((state, dt) => {
    const l = local('method');
    const t = state.clock.elapsedTime;
    const lit = THREE.MathUtils.clamp(l * 6.6, 0, 6);
    filament.geometry.setDrawRange(0, Math.min(7, Math.floor(lit) + 1));
    const done = THREE.MathUtils.clamp((l - 0.85) / 0.15, 0, 1);
    spokes.material.opacity = done * 0.5;
    heart.current.material.emissiveIntensity = 0.2 + done * 2.4;
    heart.current.scale.setScalar(0.6 + done * 0.35 + Math.sin(t * 2) * 0.02);
    light.current.intensity = 4 + lit * 3 + done * 14;
    if (!store.reduced) {
      root.current.rotation.z += dt * 0.05;
      heart.current.rotation.x = t * 0.3;
      heart.current.rotation.y = t * 0.45;
    }
  });

  return (
    <group position={position}>
      <group ref={root}>
        {COLORS.map((_, i) => <Crystal key={i} index={i} frost={frost} />)}
        <primitive object={filament} />
        <primitive object={spokes} />
      </group>
      <mesh ref={heart}>
        <icosahedronGeometry args={[0.8, 0]} />
        <meshStandardMaterial color="#cfe9ff" emissive="#7FD4FF" emissiveIntensity={0.2} wireframe toneMapped={false} />
      </mesh>
      <pointLight ref={light} color="#9ff6ff" intensity={4} distance={16} />
    </group>
  );
}

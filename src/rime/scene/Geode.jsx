import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { makeIce } from './materials';
import { local, store } from '../store';

// Hero: a cluster of long ice crystals growing out of a glowing core. Scrolling opens the cluster.
export default function Geode() {
  const group = useRef();
  const core = useRef();
  const crystals = useRef([]);
  const ice = useMemo(() => makeIce({ thickness: 1.6 }), []);
  const geo = useMemo(() => new THREE.OctahedronGeometry(0.55, 0), []);

  // Directions spread over a sphere (golden spiral), each crystal a different length.
  const spikes = useMemo(() => {
    const n = 13, out = [];
    for (let i = 0; i < n; i++) {
      const y = 1 - (i / (n - 1)) * 2, r = Math.sqrt(1 - y * y), th = i * 2.399963;
      const dir = new THREE.Vector3(Math.cos(th) * r, y * 0.8, Math.sin(th) * r).normalize();
      const len = 0.9 + ((i * 37) % 10) / 10 * 0.9;
      const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
      out.push({ dir, len, q });
    }
    return out;
  }, []);

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;
    const open = local('hero');
    if (!store.reduced) group.current.rotation.y += dt * 0.12;
    group.current.rotation.x = Math.sin(t * 0.3) * 0.08 + store.pointer.y * 0.15;
    crystals.current.forEach((m, i) => {
      if (!m) return;
      const s = spikes[i];
      const push = 0.15 + open * 0.9;
      m.position.copy(s.dir).multiplyScalar(s.len * 0.5 + push);
    });
    const pulse = 1 + Math.sin(t * 1.6) * 0.06;
    core.current.scale.setScalar((0.55 + open * 0.25) * pulse);
  });

  return (
    <group ref={group} position={[2.4, 0, 0]}>
      <mesh ref={core}>
        <icosahedronGeometry args={[1, 2]} />
        <meshBasicMaterial color="#9ff6ff" toneMapped={false} />
      </mesh>
      <pointLight color="#7fd4ff" intensity={30} distance={12} />
      {spikes.map((s, i) => (
        <mesh key={i} ref={el => (crystals.current[i] = el)} geometry={geo} material={ice} quaternion={s.q} scale={[0.45, s.len * 1.1, 0.45]} />
      ))}
    </group>
  );
}

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { makeFrost } from './materials';
import { local, store, CORE_Z } from '../store';

const tmp = new THREE.Object3D();
const up = new THREE.Vector3(0, 1, 0);

// Finale: a crystal sphere made of shards. Mid-section it bursts apart, by the end it has reformed.
export default function Core({ position = [0, 0, CORE_Z] }) {
  const mesh = useRef();
  const heart = useRef();
  const mat = useMemo(() => makeFrost({ color: '#e6f4ff' }), []);
  const geo = useMemo(() => new THREE.TetrahedronGeometry(0.42, 0), []);

  // One shard per face of an icosphere, pointing outward from the centre.
  const pieces = useMemo(() => {
    const ico = new THREE.IcosahedronGeometry(2.2, 1).toNonIndexed();
    const a = ico.attributes.position, out = [];
    let seed = 11;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < a.count; i += 3) {
      const c = new THREE.Vector3(
        (a.getX(i) + a.getX(i + 1) + a.getX(i + 2)) / 3,
        (a.getY(i) + a.getY(i + 1) + a.getY(i + 2)) / 3,
        (a.getZ(i) + a.getZ(i + 1) + a.getZ(i + 2)) / 3,
      );
      const n = c.clone().normalize();
      out.push({ c, n, q: new THREE.Quaternion().setFromUnitVectors(up, n), spin: new THREE.Vector3(rnd(), rnd(), rnd()).multiplyScalar(6), dist: 3 + rnd() * 6 });
    }
    return out;
  }, []);

  useFrame(state => {
    const t = state.clock.elapsedTime;
    const l = local('core');
    // 0 → burst peak at 45% → fully reformed by 90%
    const burst = l < 0.45 ? Math.sin((l / 0.45) * Math.PI / 2) : Math.cos(Math.min(1, (l - 0.45) / 0.45) * Math.PI / 2);
    const e = burst * burst * (3 - 2 * burst);
    pieces.forEach((p, i) => {
      tmp.position.copy(p.c).addScaledVector(p.n, e * p.dist);
      tmp.quaternion.copy(p.q);
      tmp.rotateX(e * p.spin.x); tmp.rotateY(e * p.spin.y);
      tmp.scale.setScalar(1 - e * 0.3);
      tmp.updateMatrix();
      mesh.current.setMatrixAt(i, tmp.matrix);
    });
    mesh.current.instanceMatrix.needsUpdate = true;
    if (!store.reduced) mesh.current.rotation.y = t * 0.15;
    heart.current.scale.setScalar(0.45 + e * 0.5 + Math.sin(t * 2) * 0.03);
    heart.current.material.color.setHSL(0.52 - e * 0.08, 1, 0.7);
  });

  return (
    <group position={position}>
      <instancedMesh ref={mesh} args={[geo, mat, pieces.length]} frustumCulled={false} />
      <mesh ref={heart}><icosahedronGeometry args={[1, 3]} /><meshBasicMaterial color="#9ff6ff" toneMapped={false} /></mesh>
      <pointLight color="#9ff6ff" intensity={40} distance={14} />
    </group>
  );
}

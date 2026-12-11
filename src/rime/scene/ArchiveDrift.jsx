import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { store, ARCHIVE_Z } from '../store';

// The archive: smaller, older pieces of work, drifting in a slow orbit past the main corridor.
const tmp = new THREE.Object3D();
export default function ArchiveDrift({ count = 7 }) {
  const mesh = useRef();
  const geo = useMemo(() => new THREE.OctahedronGeometry(0.28, 0), []);
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#9C8CFF', emissive: '#9C8CFF', emissiveIntensity: 1.4, toneMapped: false }), []);
  const items = useMemo(() => Array.from({ length: count }, (_, i) => ({
    a: (i / count) * Math.PI * 2,
    r: 3.4 + (i % 3) * 0.9,
    y: ((i * 37) % 7) / 7 - 0.5,
    z: ARCHIVE_Z - 10 - (i % 4) * 2.5,
  })), [count]);
  useFrame(state => {
    const t = store.reduced ? 0 : state.clock.elapsedTime;
    items.forEach((it, i) => {
      const a = it.a + t * 0.12;
      tmp.position.set(Math.cos(a) * it.r, it.y * 2 + Math.sin(a) * 1.2, it.z);
      tmp.rotation.set(t * 0.6 + i, t * 0.4, 0);
      tmp.scale.setScalar(1 + Math.sin(t * 2 + i) * 0.12);
      tmp.updateMatrix();
      mesh.current.setMatrixAt(i, tmp.matrix);
    });
    mesh.current.instanceMatrix.needsUpdate = true;
  });
  return <instancedMesh ref={mesh} args={[geo, mat, count]} frustumCulled={false} />;
}

import { useMemo, useRef, useLayoutEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { makeFrost } from './materials';
import { store } from '../store';

const tmp = new THREE.Object3D();

// Hundreds of floating ice shards between the geode and the work, leaving a clear corridor for the camera.
// `z0` is the nearest depth, `len` how far the field runs, `path` the corridor centre at a given depth.
const rimePath = z => { const f = Math.min(1, Math.max(0, (0.5 - z) / 32.5)); return [-2.6 * (1 - f), 1.1 * (1 - f)]; };

export default function ShardField({ count = 260, z0 = -4, len = 40, path = rimePath, gap = null }) {
  const mesh = useRef();
  const mat = useMemo(() => makeFrost(), []);
  const geo = useMemo(() => {
    const g = new THREE.OctahedronGeometry(0.5, 0);
    g.scale(0.35, 1.6, 0.35);
    return g;
  }, []);

  const shards = useMemo(() => {
    const out = [];
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    while (out.length < count) {
      const z = z0 - rnd() * len;
      // `gap` = [depth, half-width]: a clearing (the method ring sits there)
      if (gap && Math.abs(z - gap[0]) < gap[1]) { rnd(); rnd(); rnd(); rnd(); rnd(); rnd(); continue; }
      // the corridor follows the camera route, so the camera never flies through a shard
      const [cx, cy] = path(z);
      const ang = rnd() * Math.PI * 2, rad = 1.8 + rnd() * 9;
      out.push({
        p: new THREE.Vector3(cx + Math.cos(ang) * rad, cy + Math.sin(ang) * rad * 0.7, z),
        r: new THREE.Euler(rnd() * 3, rnd() * 3, rnd() * 3),
        s: 0.4 + rnd() * 1.4,
        spin: (rnd() - 0.5) * 0.6,
      });
    }
    return out;
  }, [count, z0, len, path, gap]);

  const place = t => {
    shards.forEach((s, i) => {
      tmp.position.copy(s.p);
      tmp.position.y += Math.sin(t * 0.4 + i) * 0.15;
      tmp.rotation.set(s.r.x + t * s.spin, s.r.y + t * s.spin * 0.7, s.r.z);
      tmp.scale.setScalar(s.s);
      tmp.updateMatrix();
      mesh.current.setMatrixAt(i, tmp.matrix);
    });
    mesh.current.instanceMatrix.needsUpdate = true;
  };

  useLayoutEffect(() => place(0));
  useFrame(state => { if (!store.reduced) place(state.clock.elapsedTime); });

  return <instancedMesh ref={mesh} args={[geo, mat, shards.length]} frustumCulled={false} />;
}

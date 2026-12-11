import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { store } from '../store';

const smooth = t => t * t * (3 - 2 * t);
const pos = new THREE.Vector3();
const aim = new THREE.Vector3();

// Moves the camera along the route as the page scrolls, eased, with a little pointer parallax.
export default function CameraRig() {
  const { camera } = useThree();
  const look = useRef(new THREE.Vector3(0, 0, 0));

  useFrame((_, dt) => {
    const kf = store.keyframes;
    if (!kf.length) return;
    const p = store.progress;
    let a = kf[0], b = kf[0], t = 0;
    for (let i = 1; i < kf.length; i++) {
      if (p <= kf[i].p) { a = kf[i - 1]; b = kf[i]; t = (p - a.p) / Math.max(1e-4, b.p - a.p); break; }
      a = b = kf[i];
    }
    t = Math.min(1, Math.max(0, t));
    // Reduced motion: cut between viewpoints instead of flying.
    t = store.reduced ? (t < 0.5 ? 0 : 1) : smooth(t);

    pos.lerpVectors(a.pos, b.pos, t);
    aim.lerpVectors(a.look, b.look, t);
    if (!store.reduced) {
      pos.x += store.pointer.x * 0.35;
      pos.y += store.pointer.y * 0.22;
      const k = 1 - Math.exp(-4 * Math.min(dt, 0.1));
      camera.position.lerp(pos, k);
      look.current.lerp(aim, k);
    } else {
      camera.position.copy(pos);
      look.current.copy(aim);
    }
    camera.lookAt(look.current);
  });

  return null;
}

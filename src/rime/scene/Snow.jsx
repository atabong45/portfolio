import { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { store } from '../store';

// Fine snow drifting through the whole descent.
export default function Snow({ count = 1600 }) {
  const points = useRef();
  const { camera } = useThree();
  const { positions, speeds } = useMemo(() => {
    const positions = new Float32Array(count * 3), speeds = new Float32Array(count);
    let seed = 3;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (rnd() - 0.5) * 30;
      positions[i * 3 + 1] = (rnd() - 0.5) * 16;
      positions[i * 3 + 2] = 4 - rnd() * 66; // relative to the camera
      speeds[i] = 0.2 + rnd() * 0.5;
    }
    return { positions, speeds };
  }, [count]);

  useFrame((state, dt) => {
    points.current.position.z = camera.position.z;
    if (store.reduced) return;
    const a = points.current.geometry.attributes.position;
    const t = state.clock.elapsedTime;
    for (let i = 0; i < count; i++) {
      let y = a.array[i * 3 + 1] - speeds[i] * dt;
      if (y < -8) y = 8;
      a.array[i * 3 + 1] = y;
      a.array[i * 3] += Math.sin(t * 0.5 + i) * dt * 0.08;
    }
    a.needsUpdate = true;
  });

  return (
    <points ref={points} frustumCulled={false}>
      <bufferGeometry><bufferAttribute attach="attributes-position" args={[positions, 3]} /></bufferGeometry>
      <pointsMaterial size={0.05} color="#dff3ff" transparent opacity={0.8} depthWrite={false} blending={THREE.AdditiveBlending} sizeAttenuation />
    </points>
  );
}

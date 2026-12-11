import { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { RoundedBox, Float } from '@react-three/drei';
import { makeIce } from './materials';
import { store, workSpot } from '../store';
import { looks } from '../content';

const glow = (c, i = 0.38) => <meshStandardMaterial color={c} emissive={c} emissiveIntensity={i} toneMapped={false} roughness={0.3} />;

// The glowing thing frozen inside each block of ice: one shape per project.
function Shape({ kind, color }) {
  switch (kind) {
    case 'planet':
      return (<>
        <mesh><sphereGeometry args={[0.5, 48, 48]} />{glow(color)}</mesh>
        <mesh rotation={[1.2, 0.2, 0]}><torusGeometry args={[0.85, 0.035, 12, 96]} />{glow('#E6F6FF')}</mesh>
      </>);
    case 'knot':
      return <mesh><torusKnotGeometry args={[0.55, 0.16, 180, 24, 2, 3]} />{glow(color)}</mesh>;
    case 'lattice':
      return (<>
        <mesh><dodecahedronGeometry args={[0.6, 0]} />{glow(color, 0.3)}</mesh>
        <mesh scale={1.35}><dodecahedronGeometry args={[0.6, 0]} /><meshBasicMaterial color={color} wireframe toneMapped={false} /></mesh>
      </>);
    case 'cell':
      return (<>
        <mesh><sphereGeometry args={[0.5, 40, 40]} />{glow(color)}</mesh>
        {[[0.85, 0.3, 0], [-0.7, -0.4, 0.3], [0.1, 0.8, -0.5]].map((p, i) => (
          <mesh key={i} position={p}><sphereGeometry args={[0.16, 20, 20]} />{glow('#E6E1FF')}</mesh>
        ))}
      </>);
    case 'book':
      return <mesh rotation={[0.3, 0.4, 0]}><boxGeometry args={[1.1, 0.22, 0.85]} />{glow(color)}</mesh>;
    case 'cube':
      return <mesh rotation={[0.5, 0.6, 0]}><boxGeometry args={[0.85, 0.85, 0.85]} />{glow(color)}</mesh>;
    case 'gear':
      return (<>
        <mesh><torusGeometry args={[0.6, 0.2, 16, 6]} />{glow(color)}</mesh>
        <mesh rotation={[0, 0, 0.5]}><torusGeometry args={[0.28, 0.06, 12, 40]} />{glow('#E6F6FF')}</mesh>
      </>);
    case 'plum':
      return (<>
        <mesh scale={[1, 0.92, 1]}><sphereGeometry args={[0.6, 48, 48]} />{glow(color)}</mesh>
        <mesh position={[0, 0.62, 0]} rotation={[0, 0, 0.4]}><cylinderGeometry args={[0.03, 0.03, 0.3, 8]} />{glow('#E6F6FF')}</mesh>
      </>);
    case 'bars':
      return (<>
        {[[-0.5, 0.35], [0, 0.75], [0.5, 0.5]].map(([x, h], i) => (
          <mesh key={i} position={[x, h / 2 - 0.4, 0]}><boxGeometry args={[0.32, h, 0.32]} />{glow(i === 1 ? '#E6F6FF' : color)}</mesh>
        ))}
      </>);
    case 'cluster':
      return (<>
        {[[0.6, 0.4, 0], [-0.55, 0.3, 0.2], [0.1, -0.6, 0.3], [-0.2, 0.6, -0.4], [0.5, -0.3, -0.4]].map((p, i) => (
          <mesh key={i} position={p}><sphereGeometry args={[0.17, 20, 20]} />{glow(i % 2 ? color : '#E6E1FF')}</mesh>
        ))}
      </>);
    case 'gem':
      return <mesh scale={[0.8, 1.1, 0.8]}><octahedronGeometry args={[0.75, 0]} />{glow(color)}</mesh>;
    default:
      return <mesh scale={[0.7, 0.95, 0.7]}><icosahedronGeometry args={[0.7, 0]} />{glow(color)}</mesh>;
  }
}

function Artefact({ index }) {
  const { x, y, z } = workSpot(index);
  const { shape, color } = looks[index % looks.length];
  const root = useRef();
  const inner = useRef();
  const ice = useMemo(() => makeIce({ thickness: 2.2, roughness: 0.14, attenuation: color }), [color]);
  const { camera } = useThree();
  useFrame((_, dt) => {
    // Far-away blocks are lost in the fog: skip them.
    root.current.visible = Math.abs(camera.position.z - z) < 48;
    if (store.reduced) return;
    inner.current.rotation.y += dt * 0.35;
    inner.current.rotation.x += dt * 0.14;
  });
  return (
    <group ref={root} position={[x, y, z]}>
      <Float speed={store.reduced ? 0 : 1.2} rotationIntensity={0.3} floatIntensity={0.6}>
        <group ref={inner}><Shape kind={shape} color={color} /></group>
        <RoundedBox args={[2.6, 2.6, 2.6]} radius={0.22} smoothness={4} material={ice} />
      </Float>
    </group>
  );
}

// One light for all of them: it travels to whichever block the camera is closest to.
function GlowLight({ count }) {
  const light = useRef();
  const { camera } = useThree();
  useFrame(() => {
    let best = 0, d = Infinity;
    for (let i = 0; i < count; i++) {
      const dz = Math.abs(workSpot(i).z - camera.position.z);
      if (dz < d) { d = dz; best = i; }
    }
    const { x, y, z } = workSpot(best);
    light.current.position.set(x, y, z);
    light.current.color.set(looks[best % looks.length].color);
  });
  return <pointLight ref={light} intensity={6} distance={8} />;
}

export default function Artefacts({ count }) {
  return (
    <>
      {Array.from({ length: count }, (_, i) => <Artefact key={i} index={i} />)}
      <GlowLight count={count} />
    </>
  );
}

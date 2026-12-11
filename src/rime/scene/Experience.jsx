import { Environment, Lightformer } from '@react-three/drei';
import { EffectComposer, Bloom, Noise, Vignette, ChromaticAberration } from '@react-three/postprocessing';
import * as THREE from 'three';
import CameraRig from './CameraRig';
import Geode from './Geode';
import ShardField from './ShardField';
import Artefacts from './Artefacts';
import Core from './Core';
import Snow from './Snow';
import MethodRing from './MethodRing';
import Aurora from './Aurora';
import ArchiveDrift from './ArchiveDrift';
import { store, STACK_Z, METHOD_Z, CORE_Z } from '../store';
import { projects, archive } from '../content';

// Everything inside the canvas. Reflections come from light panels rendered once into an
// environment map, so there is nothing to download.
const straight = () => [0, 0];
const methodGap = [METHOD_Z, 5];

export default function Experience() {
  const small = store.small;
  return (
    <>
      <color attach="background" args={['#04060B']} />
      <fogExp2 attach="fog" args={['#04060B', 0.045]} />
      <ambientLight intensity={0.15} />
      <directionalLight position={[4, 6, 5]} intensity={1.2} color="#cfe9ff" />

      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={3} color="#cfe9ff" position={[0, 5, -6]} scale={[12, 2, 1]} />
        <Lightformer form="rect" intensity={2} color="#7fd4ff" position={[-6, 0, 2]} rotation-y={Math.PI / 2} scale={[8, 3, 1]} />
        <Lightformer form="rect" intensity={1.5} color="#9c8cff" position={[6, -1, 0]} rotation-y={-Math.PI / 2} scale={[8, 3, 1]} />
        <Lightformer form="ring" intensity={2} color="#7cffcb" position={[0, -4, 4]} scale={4} />
      </Environment>

      <CameraRig />
      <Geode />
      <ShardField count={small ? 130 : 260} />
      <ShardField count={small ? 120 : 260} z0={STACK_Z + 6} len={STACK_Z + 6 - CORE_Z} path={straight} gap={methodGap} />
      <Artefacts count={projects.length} />
      <ArchiveDrift count={archive.length} />
      <MethodRing />
      <Core />
      <Aurora />
      <Snow count={small ? 420 : 960} />

      <EffectComposer multisampling={0} disableNormalPass>
        <Bloom mipmapBlur intensity={0.6} luminanceThreshold={0.6} luminanceSmoothing={0.2} />
        {!small && <ChromaticAberration offset={new THREE.Vector2(0.0007, 0.0005)} radialModulation modulationOffset={0.4} />}
        <Noise premultiply opacity={0.35} />
        <Vignette offset={0.25} darkness={0.85} />
      </EffectComposer>
    </>
  );
}

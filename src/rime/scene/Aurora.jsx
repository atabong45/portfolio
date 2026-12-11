import { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { store } from '../store';

// A northern-lights curtain hanging in the sky. It travels with the camera, so it is always
// there above the corridor, drifting slowly. Additive and fog-free: it only adds light.
const vertex = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`;
const fragment = /* glsl */ `
  varying vec2 vUv;
  uniform float uTime;
  uniform float uStrength;
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
  }
  float fbm(vec2 p) { float v = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { v += a * noise(p); p *= 2.03; a *= 0.5; } return v; }
  void main() {
    vec2 uv = vUv;
    float t = uTime * 0.035;
    float x = uv.x * 3.0;
    float band = fbm(vec2(x * 1.1 + t, t * 0.6));
    float base = 0.22 + band * 0.32;
    float d = uv.y - base;
    float rays = fbm(vec2(x * 9.0 + band * 3.0, t * 2.5));
    float curtain = smoothstep(0.0, 0.04, d) * exp(-max(d, 0.0) * 3.2);
    float a = curtain * (0.25 + rays * 1.1);
    a *= smoothstep(0.0, 0.18, uv.x) * smoothstep(1.0, 0.82, uv.x);
    vec3 mint = vec3(0.49, 1.0, 0.80), violet = vec3(0.61, 0.55, 1.0), glacier = vec3(0.50, 0.83, 1.0);
    vec3 col = mix(mint, violet, clamp(d * 2.6, 0.0, 1.0));
    col = mix(col, glacier, band * 0.45);
    gl_FragColor = vec4(col * a * uStrength, 1.0);
  }
`;

const offset = new THREE.Vector3();

export default function Aurora() {
  const mesh = useRef();
  const { camera } = useThree();
  const mat = useMemo(() => new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    uniforms: { uTime: { value: 0 }, uStrength: { value: 0.5 } },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    fog: false,
  }), []);
  useFrame((state, dt) => {
    if (!store.reduced) mat.uniforms.uTime.value += dt;
    // brighter in the open stretches (the opening, the skills chapter, the method ring), fainter in between
    const p = store.progress;
    const target = 0.32 + 0.3 * Math.max(Math.sin(p * Math.PI * 3.2) ** 2, p > 0.7 ? 0.8 : 0);
    mat.uniforms.uStrength.value += (target - mat.uniforms.uStrength.value) * Math.min(1, dt * 2);
    offset.set(0, 11, -42);
    mesh.current.position.copy(camera.position).add(offset);
  });
  return (
    <mesh ref={mesh} material={mat} rotation={[0.28, 0, 0]} renderOrder={-1} frustumCulled={false}>
      <planeGeometry args={[150, 34, 1, 1]} />
    </mesh>
  );
}

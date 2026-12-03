'use client';

/* Les objets Three.js (matériaux, uniformes) sont mutés image par image dans useFrame : c'est le modèle impératif
   de React Three Fiber, hors du cycle de rendu React. La règle du compilateur React ne s'applique pas ici. */
/* eslint-disable react-hooks/immutability */

import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { FacetId } from '@/content/schema';
import { faceAngle, faceFromAngle, nearestAngle } from '@/lib/facet';
import { beamFragment, beamVertex, prismCapFragment, prismSideFragment, prismVertex } from '@/shaders/prism';

export type PrismFacet = { id: FacetId; face: number; spectrum: number; label: string; color: string };

type Props = {
  facets: PrismFacet[];
  active: FacetId | null;
  onSelect: (id: FacetId) => void;
  onReady: () => void;
  onDecline: () => void;
  reducedMotion: boolean;
};

const RADIUS = 1;
const HEIGHT = 2.3;
const APOTHEM = RADIUS * Math.cos(Math.PI / 6);
const THETA_START = -Math.PI / 6; // face 0 centrée sur +Z
const PAPER = new THREE.Color('#ece8e1');

/** Convertit une couleur CSS (y compris oklch) en THREE.Color via le moteur du navigateur. */
function cssColor(value: string): THREE.Color {
  const probe = document.createElement('span');
  probe.style.color = value;
  probe.style.display = 'none';
  document.body.appendChild(probe);
  const resolved = getComputedStyle(probe).color;
  probe.remove();
  const ctx = document.createElement('canvas').getContext('2d');
  if (!ctx) return PAPER.clone();
  ctx.fillStyle = resolved;
  ctx.fillRect(0, 0, 1, 1);
  const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
  return new THREE.Color(r! / 255, g! / 255, b! / 255).convertSRGBToLinear();
}

function labelTexture(text: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 96;
  const ctx = canvas.getContext('2d')!;
  const family = getComputedStyle(document.documentElement).getPropertyValue('--font-geist-mono').trim() || 'monospace';
  ctx.font = `500 44px ${family}`;
  ctx.fillStyle = '#ece8e1';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if ('letterSpacing' in ctx) (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = '6px';
  ctx.fillText(text.toUpperCase(), 256, 50);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function Prism({ facets, active, onSelect, onDecline, reducedMotion }: Omit<Props, 'onReady'>) {
  const group = useRef<THREE.Group>(null);
  const invalidate = useThree((s) => s.invalidate);
  const gl = useThree((s) => s.gl);

  const accent = useMemo(() => {
    const f = facets.find((x) => x.id === active);
    return f ? cssColor(f.color) : PAPER.clone();
  }, [facets, active]);

  const geometry = useMemo(() => new THREE.CylinderGeometry(RADIUS, RADIUS, HEIGHT, 6, 1, false, THETA_START), []);

  const uniforms = useMemo(
    () => ({ uAccent: { value: new THREE.Color() }, uPaper: { value: PAPER.clone() }, uGlow: { value: 1 }, uBeamY: { value: 0 } }),
    [],
  );
  const materials = useMemo(() => {
    const make = (fragmentShader: string, side: THREE.Side) =>
      new THREE.ShaderMaterial({
        vertexShader: prismVertex,
        fragmentShader,
        uniforms,
        transparent: true,
        depthWrite: false,
        side,
      });
    return {
      back: [make(prismSideFragment, THREE.BackSide), make(prismCapFragment, THREE.BackSide), make(prismCapFragment, THREE.BackSide)],
      front: [make(prismSideFragment, THREE.FrontSide), make(prismCapFragment, THREE.FrontSide), make(prismCapFragment, THREE.FrontSide)],
    };
  }, [uniforms]);

  const labels = useMemo(
    () =>
      facets.map((f) => {
        const mat = new THREE.MeshBasicMaterial({ map: labelTexture(f.label), transparent: true, depthWrite: false, opacity: 0.4 });
        return { id: f.id, face: f.face, mat };
      }),
    [facets],
  );
  const labelGeo = useMemo(() => new THREE.PlaneGeometry(0.86, 0.16), []);

  // État d'animation, hors React pour ne pas re-rendre à chaque image.
  const anim = useRef({
    angle: 0,
    target: 0,
    tiltX: 0,
    tiltY: 0,
    tiltTX: 0,
    tiltTY: 0,
    accent: new THREE.Color(),
    started: false,
    dragging: false,
    dragFrom: 0,
    dragAngle: 0,
    moved: 0,
    // moniteur de performance : temps et images en animation continue
    perfTime: 0,
    perfFrames: 0,
    declined: false,
  });

  // Cible de rotation selon la facette active.
  useEffect(() => {
    const a = anim.current;
    const face = facets.find((f) => f.id === active)?.face ?? 0;
    const target = active ? faceAngle(face) : faceAngle(0) - Math.PI / 6; // lumière blanche : sur une arête
    if (!a.started) {
      a.started = true;
      a.target = target;
      a.angle = reducedMotion ? target : target + (Math.PI * 2) / 3;
      a.accent.copy(accent);
    } else {
      a.target = nearestAngle(a.angle, target);
    }
    invalidate();
  }, [active, facets, accent, reducedMotion, invalidate]);

  // Glisser pour tourner, aimantation sur la face la plus proche au relâcher.
  useEffect(() => {
    const el = gl.domElement;
    const a = anim.current;
    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      a.dragging = true;
      a.dragFrom = e.clientX;
      a.dragAngle = a.angle;
      a.moved = 0;
    };
    const onMove = (e: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      if (a.dragging) {
        const dx = e.clientX - a.dragFrom;
        a.moved = Math.max(a.moved, Math.abs(dx));
        if (a.moved > 4) {
          if (!el.hasPointerCapture(e.pointerId)) el.setPointerCapture(e.pointerId);
          a.target = a.dragAngle + dx * 0.012;
          a.angle = a.target;
        }
      } else if (!reducedMotion) {
        const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
        a.tiltTY = nx * 0.1;
        a.tiltTX = ny * 0.08;
      }
      invalidate();
    };
    const onUp = () => {
      if (!a.dragging) return;
      a.dragging = false;
      if (a.moved > 4) {
        const face = faceFromAngle(a.angle);
        a.target = nearestAngle(a.angle, faceAngle(face));
        const f = facets.find((x) => x.face === face);
        if (f && f.id !== active) onSelect(f.id);
        invalidate();
      }
    };
    const onLeave = () => {
      a.tiltTX = 0;
      a.tiltTY = 0;
      invalidate();
    };
    el.addEventListener('pointerdown', onDown);
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerup', onUp);
    el.addEventListener('pointercancel', onUp);
    el.addEventListener('pointerleave', onLeave);
    return () => {
      el.removeEventListener('pointerdown', onDown);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerup', onUp);
      el.removeEventListener('pointercancel', onUp);
      el.removeEventListener('pointerleave', onLeave);
    };
  }, [gl, facets, active, onSelect, invalidate, reducedMotion]);

  useFrame((_, delta) => {
    const a = anim.current;
    const dt = Math.min(delta, 0.1);
    const k = reducedMotion ? 1 : 1 - Math.exp(-dt * 5.5);
    a.angle += (a.target - a.angle) * k;
    a.tiltX += (a.tiltTX - a.tiltX) * (1 - Math.exp(-dt * 6));
    a.tiltY += (a.tiltTY - a.tiltY) * (1 - Math.exp(-dt * 6));
    a.accent.lerp(accent, reducedMotion ? 1 : 1 - Math.exp(-dt * 4));
    uniforms.uAccent.value.copy(a.accent);

    if (group.current) {
      group.current.rotation.set(a.tiltX, a.angle + a.tiltY, 0);
    }
    const activeFace = facets.find((f) => f.id === active)?.face;
    for (const l of labels) {
      const goal = l.face === activeFace ? 1 : 0.32;
      l.mat.opacity += (goal - l.mat.opacity) * (1 - Math.exp(-dt * 6));
    }

    const moving =
      Math.abs(a.target - a.angle) > 0.0005 ||
      Math.abs(a.tiltTX - a.tiltX) > 0.0005 ||
      Math.abs(a.tiltTY - a.tiltY) > 0.0005 ||
      Math.abs(a.accent.r - accent.r) + Math.abs(a.accent.g - accent.g) + Math.abs(a.accent.b - accent.b) > 0.002;

    // Moniteur : au moins 3 s d'animation cumulée sous 40 i/s → expérience allégée (conception 6.4).
    if (moving && delta < 0.25 && !a.declined) {
      a.perfTime += delta;
      a.perfFrames += 1;
      if (a.perfTime > 3) {
        if (a.perfFrames / a.perfTime < 40) {
          a.declined = true;
          onDecline();
        }
        a.perfTime = 0;
        a.perfFrames = 0;
      }
    }
    if (moving || a.dragging) invalidate();
  });

  const onClick = (e: ThreeEvent<MouseEvent>) => {
    if (anim.current.moved > 4) return;
    e.stopPropagation();
    const local = group.current!.worldToLocal(e.point.clone());
    const theta = Math.atan2(local.x, local.z);
    const face = ((Math.round(theta / (Math.PI / 3)) % 6) + 6) % 6;
    const f = facets.find((x) => x.face === face);
    if (f) onSelect(f.id);
  };

  return (
    <group ref={group}>
      <mesh geometry={geometry} material={materials.back} renderOrder={1} />
      <mesh geometry={geometry} material={materials.front} renderOrder={2} onClick={onClick} />
      {labels.map((l) => {
        const t = l.face * (Math.PI / 3);
        return (
          <mesh
            key={l.id}
            geometry={labelGeo}
            material={l.mat}
            renderOrder={3}
            position={[Math.sin(t) * (APOTHEM + 0.004), -HEIGHT / 2 + 0.22, Math.cos(t) * (APOTHEM + 0.004)]}
            rotation={[0, t, 0]}
          />
        );
      })}
    </group>
  );
}

function makeBeam(color: THREE.Color, spread: number, fadeIn: number, fadeOut: number) {
  return new THREE.ShaderMaterial({
    vertexShader: beamVertex,
    fragmentShader: beamFragment,
    uniforms: {
      uColor: { value: color },
      uIntensity: { value: 0 },
      uSpread: { value: spread },
      uFadeIn: { value: fadeIn },
      uFadeOut: { value: fadeOut },
    },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
}

function Beams({ facets, active, reducedMotion }: Pick<Props, 'facets' | 'active' | 'reducedMotion'>) {
  const invalidate = useThree((s) => s.invalidate);

  const incoming = useMemo(() => makeBeam(PAPER.clone(), 0.12, 0.55, 0.02), []);
  const outgoing = useMemo(
    () =>
      [...facets]
        .sort((a, b) => a.spectrum - b.spectrum)
        .map((f) => ({ id: f.id, spectrum: f.spectrum, mat: makeBeam(cssColor(f.color), 0.42, 0.04, 0.6), length: { v: 4 } })),
    [facets],
  );
  const quad = useMemo(() => {
    const g = new THREE.PlaneGeometry(1, 1);
    g.translate(0.5, 0, 0); // origine du faisceau à gauche
    return g;
  }, []);
  const refs = useRef<(THREE.Mesh | null)[]>([]);

  useEffect(() => invalidate(), [active, invalidate]);

  useFrame((_, delta) => {
    const k = reducedMotion ? 1 : 1 - Math.exp(-Math.min(delta, 0.1) * 4);
    let moving = false;
    const inTarget = 1.15;
    incoming.uniforms.uIntensity!.value += (inTarget - incoming.uniforms.uIntensity!.value) * k;
    if (Math.abs(inTarget - incoming.uniforms.uIntensity!.value) > 0.002) moving = true;
    outgoing.forEach((b, i) => {
      const isActive = b.id === active;
      const goal = active ? (isActive ? 1.1 : 0.3) : 0.55;
      const goalLen = active ? (isActive ? 7.5 : 3.6) : 4.6;
      const u = b.mat.uniforms.uIntensity!;
      u.value += (goal - u.value) * k;
      b.length.v += (goalLen - b.length.v) * k;
      const mesh = refs.current[i];
      if (mesh) mesh.scale.set(b.length.v, 0.7, 1);
      if (Math.abs(goal - u.value) > 0.002 || Math.abs(goalLen - b.length.v) > 0.01) moving = true;
    });
    if (moving) invalidate();
  });

  const step = THREE.MathUtils.degToRad(5.2);
  return (
    <group>
      <mesh geometry={quad} material={incoming} position={[-7.2, 0, 0]} scale={[6.3, 0.3, 1]} renderOrder={0} />
      {outgoing.map((b, i) => (
        <mesh
          key={b.id}
          ref={(m) => {
            refs.current[i] = m;
          }}
          geometry={quad}
          material={b.mat}
          position={[APOTHEM * 0.9, 0, 0]}
          rotation={[0, 0, (2.5 - b.spectrum) * step]}
          scale={[4, 0.7, 1]}
          renderOrder={4}
        />
      ))}
    </group>
  );
}

export default function PrismScene(props: Props) {
  const { onReady, onDecline } = props;
  return (
    <Canvas
      className="prism-canvas"
      frameloop="demand"
      dpr={[1, 1.5]}
      camera={{ position: [0, 0.5, 7.4], fov: 30, near: 0.1, far: 50 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      aria-hidden="true"
      onCreated={({ gl, camera }) => {
        camera.lookAt(0.6, 0, 0);
        gl.domElement.addEventListener('webglcontextlost', onDecline, { once: true });
        requestAnimationFrame(onReady);
      }}
    >
      <group position={[0.15, 0, 0]}>
        <Beams facets={props.facets} active={props.active} reducedMotion={props.reducedMotion} />
        <Prism {...props} />
      </group>
    </Canvas>
  );
}

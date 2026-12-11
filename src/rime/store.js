// One mutable store shared by the DOM (scroll) and the 3D scene (useFrame).
// Plain object on purpose: the scene reads it every frame without React re-renders.
import * as THREE from 'three';
import { projects } from './content';

export const store = {
  progress: 0, // whole-page scroll, 0 to 1
  sections: {}, // id -> { start, end } in page progress
  keyframes: [], // camera keyframes resolved to page progress
  pointer: { x: 0, y: 0 },
  reduced: typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  small: typeof window !== 'undefined' && window.innerWidth < 760,
};

const clamp = v => Math.min(1, Math.max(0, v));

// Local progress inside one section: 0 when it reaches the top of the screen, 1 when it leaves.
export function local(id) {
  const s = store.sections[id];
  if (!s) return 0;
  return clamp((store.progress - s.start) / Math.max(1e-4, s.end - s.start));
}

const v = (x, y, z) => new THREE.Vector3(x, y, z);

// Where each project's frozen object floats. They zig-zag down the corridor, one every STEP units.
export const STEP = 13;
export const workSpot = i => ({ x: i % 2 === 0 ? -5 : 5, y: [0, 1, -1][i % 3], z: -50 - i * STEP });
const LAST = workSpot(projects.length - 1).z;
export const ARCHIVE_Z = LAST - 4; // the archive chapter, just past the last project
export const STACK_Z = LAST - 16; // where the skills chapter hangs
export const METHOD_Z = LAST - 46; // the ring of six method crystals
export const CORE_Z = LAST - 86; // the finale

// The camera's route. Each point is pinned to the start or end of a DOM section.
const work = projects.flatMap((_, i) => {
  const o = workSpot(i), s = o.x < 0 ? 1 : -1, id = `work-${i}`;
  return [
    { id, at: 'start', pos: v(o.x + s * 2.3, o.y + 0.4, o.z + 4.8), look: v(o.x, o.y, o.z) },
    { id, at: 'end', pos: v(o.x + s * 2.9, o.y + 0.1, o.z + 3.6), look: v(o.x, o.y, o.z) },
  ];
});

export const route = [
  { id: 'hero', at: 'start', pos: v(1.6, 0.4, 8.5), look: v(1.2, 0, 0) },
  { id: 'hero', at: 'end', pos: v(0.2, 0.2, 5.2), look: v(1.8, 0, 0) },
  { id: 'void', at: 'start', pos: v(-2.6, 1.1, 0.5), look: v(0, 0, -12) },
  { id: 'void', at: 'end', pos: v(0, 0, -32), look: v(0, 0, -46) },
  { id: 'journey', at: 'start', pos: v(0, 0, -32), look: v(0, 0, -46) },
  { id: 'journey', at: 'end', pos: v(0.4, 0.2, -40), look: v(0, 0, -56) },
  ...work,
  { id: 'archive', at: 'start', pos: v(-0.6, 0.4, ARCHIVE_Z), look: v(0.4, 0, ARCHIVE_Z - 16) },
  { id: 'archive', at: 'end', pos: v(0.4, 0.1, ARCHIVE_Z - 6), look: v(0, 0, ARCHIVE_Z - 22) },
  { id: 'stack', at: 'start', pos: v(0, 0.3, STACK_Z - 2), look: v(0, 0, STACK_Z - 18) },
  { id: 'stack', at: 'end', pos: v(0, 0, STACK_Z - 8), look: v(0, 0, STACK_Z - 24) },
  // The method ring: arrive from above and to the left, settle facing it as its crystals light up.
  { id: 'method', at: 'start', pos: v(-3.2, 1.6, METHOD_Z + 13), look: v(0, 0, METHOD_Z) },
  { id: 'method', at: 'end', pos: v(1.4, 0.3, METHOD_Z + 6.2), look: v(0, 0, METHOD_Z) },
  { id: 'core', at: 'start', pos: v(0, 0, CORE_Z + 8.5), look: v(0, 0, CORE_Z) },
  { id: 'core', at: 'end', pos: v(0, 0, CORE_Z + 5.8), look: v(0, 0, CORE_Z) },
  { id: 'contact', at: 'start', pos: v(0, 0.2, CORE_Z + 5.2), look: v(0, 0, CORE_Z) },
];

// Read each [data-section] element's scroll range and resolve the route to page progress.
export function measure() {
  const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  document.querySelectorAll('[data-section]').forEach(el => {
    const top = el.offsetTop;
    const span = Math.max(1, el.offsetHeight - window.innerHeight);
    store.sections[el.dataset.section] = { start: clamp(top / max), end: clamp((top + span) / max) };
  });
  store.keyframes = route
    .filter(k => store.sections[k.id])
    .map(k => ({ ...k, p: store.sections[k.id][k.at] }))
    .sort((a, b) => a.p - b.p);
  store.small = window.innerWidth < 760;
}

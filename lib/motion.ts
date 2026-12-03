'use client';

/**
 * GSAP n'est pas dans le JS initial : chargé au premier besoin (ou à l'inactivité du navigateur),
 * puis gardé en mémoire. Les plugins Flip et SplitText sont gratuits depuis GSAP 3.13.
 */
type Motion = {
  gsap: typeof import('gsap').gsap;
  Flip: typeof import('gsap/Flip').Flip;
  SplitText: typeof import('gsap/SplitText').SplitText;
};

let cache: Motion | null = null;
let pending: Promise<Motion> | null = null;

export function loadMotion(): Promise<Motion> {
  if (cache) return Promise.resolve(cache);
  pending ??= Promise.all([import('gsap'), import('gsap/Flip'), import('gsap/SplitText')]).then(([g, f, s]) => {
    g.gsap.registerPlugin(f.Flip, s.SplitText);
    cache = { gsap: g.gsap, Flip: f.Flip, SplitText: s.SplitText };
    return cache;
  });
  return pending;
}

export function motionReady(): Motion | null {
  return cache;
}

export function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

type Scroll = { gsap: typeof import('gsap').gsap; ScrollTrigger: typeof import('gsap/ScrollTrigger').ScrollTrigger };
let scrollCache: Promise<Scroll> | null = null;

/** GSAP + ScrollTrigger, chargés seulement sur les pages qui en ont besoin (vue éclatée). */
export function loadScroll(): Promise<Scroll> {
  scrollCache ??= Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).then(([g, s]) => {
    g.gsap.registerPlugin(s.ScrollTrigger);
    return { gsap: g.gsap, ScrollTrigger: s.ScrollTrigger };
  });
  return scrollCache;
}

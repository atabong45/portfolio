'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { useUi } from '@/lib/store';

const MIN_R = 60;
const MAX_R = 260;
const LONG_PRESS_MS = 420;

type Ring = { move: (x: number, y: number, over: boolean) => void; resize: (r: number) => void; destroy: () => void };

function isTyping(target: EventTarget | null): boolean {
  const el = target as HTMLElement | null;
  return !!el && (el.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName));
}

/**
 * Radiographie (conception 5.4) : une lentille révèle la couche « plan » des éléments `.xray`.
 * Aucun état React par mouvement : les positions sont écrites en variables CSS dans une boucle rAF.
 * Souris : la lentille suit le pointeur. Tactile : bascule en vue plan avec balayage, appui long = lentille locale.
 */
export function XrayController() {
  const xray = useUi((s) => s.xray);
  const setXray = useUi((s) => s.setXray);
  const tier = useUi((s) => s.tier);
  const pathname = usePathname();
  const reticle = useRef<HTMLDivElement>(null);
  const radius = useRef(130);

  // Raccourcis : R bascule, Échap éteint.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || isTyping(e.target)) return;
      if (e.key === 'r' || e.key === 'R') setXray(!useUi.getState().xray);
      else if (e.key === 'Escape' && useUi.getState().xray) setXray(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [setXray]);

  // Appui long (tactile) : lentille locale, que le mode soit actif ou non.
  useEffect(() => {
    let timer = 0;
    let target: HTMLElement | null = null;
    const place = (t: Touch) => {
      if (!target) return;
      const r = (target.querySelector<HTMLElement>(':scope > .xray-plan') ?? target).getBoundingClientRect();
      target.style.setProperty('--x', `${t.clientX - r.left}px`);
      target.style.setProperty('--y', `${t.clientY - r.top}px`);
    };
    const onStart = (e: TouchEvent) => {
      const el = (e.target as HTMLElement).closest<HTMLElement>('.xray');
      if (!el || e.touches.length !== 1) return;
      const touch = e.touches[0]!;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        target = el;
        el.classList.add('touched');
        document.documentElement.classList.add('xray-touch');
        place(touch);
      }, LONG_PRESS_MS);
    };
    const onMove = (e: TouchEvent) => {
      if (target) place(e.touches[0]!);
      else window.clearTimeout(timer);
    };
    const onEnd = () => {
      window.clearTimeout(timer);
      target?.classList.remove('touched');
      target = null;
      document.documentElement.classList.remove('xray-touch');
    };
    document.addEventListener('touchstart', onStart, { passive: true });
    document.addEventListener('touchmove', onMove, { passive: true });
    document.addEventListener('touchend', onEnd);
    document.addEventListener('touchcancel', onEnd);
    return () => {
      document.removeEventListener('touchstart', onStart);
      document.removeEventListener('touchmove', onMove);
      document.removeEventListener('touchend', onEnd);
      document.removeEventListener('touchcancel', onEnd);
    };
  }, []);

  // Lentille à la souris, active seulement en mode radiographie.
  useEffect(() => {
    const root = document.documentElement;
    const coarse = window.matchMedia('(pointer: coarse)').matches;
    root.classList.toggle('xray-coarse', xray && coarse);
    if (!xray || coarse) return;

    const els = Array.from(document.querySelectorAll<HTMLElement>('.xray'));
    const visible = new Set<HTMLElement>();
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) visible.add(e.target as HTMLElement);
        else visible.delete(e.target as HTMLElement);
      }
    });
    els.forEach((el) => io.observe(el));

    let px = -9999;
    let py = -9999;
    let frame = 0;
    let ring: Ring | null = null;
    let cancelled = false;

    if (tier === 'c' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      void import('@/lib/xray-ring')
        .then((m) => {
          if (!cancelled) ring = m.createRing(radius.current);
        })
        .catch(() => undefined);
    }

    // Seuls les éléments que la lentille touche sont repeints ; les autres reçoivent une position hors champ une fois.
    const touched = new Set<HTMLElement>();
    const update = () => {
      frame = 0;
      let over = false;
      const rr = radius.current;
      for (const el of visible) {
        const plan = el.querySelector<HTMLElement>(':scope > .xray-plan') ?? el;
        const r = plan.getBoundingClientRect();
        const near = px >= r.left - rr && px <= r.right + rr && py >= r.top - rr && py <= r.bottom + rr;
        if (near) {
          // Les coordonnées du masque sont relatives à la couche plan (qui peut déborder de l'élément).
          el.style.setProperty('--x', `${px - r.left}px`);
          el.style.setProperty('--y', `${py - r.top}px`);
          touched.add(el);
          if (px >= r.left && px <= r.right && py >= r.top && py <= r.bottom) over = true;
        } else if (touched.has(el)) {
          el.style.setProperty('--x', '-9999px');
          el.style.setProperty('--y', '-9999px');
          touched.delete(el);
        }
      }
      const ret = reticle.current;
      if (ret) {
        ret.style.transform = `translate3d(${px}px, ${py}px, 0)`;
        ret.classList.toggle('over', over);
      }
      ring?.move(px, py, over);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      px = e.clientX;
      py = e.clientY;
      schedule();
    };
    const onWheel = (e: WheelEvent) => {
      if (!e.altKey) {
        schedule();
        return;
      }
      e.preventDefault();
      radius.current = Math.min(MAX_R, Math.max(MIN_R, radius.current - Math.sign(e.deltaY) * 12));
      root.style.setProperty('--xr-r', `${radius.current}px`);
      ring?.resize(radius.current);
      schedule();
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      cancelled = true;
      io.disconnect();
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('wheel', onWheel);
      ring?.destroy();
      for (const el of els) {
        el.style.removeProperty('--x');
        el.style.removeProperty('--y');
      }
    };
  }, [xray, tier, pathname]);

  return <div ref={reticle} className="xray-reticle" aria-hidden="true" />;
}

'use client';

import { useEffect, useRef } from 'react';
import { finalRegion, openingScene, type Rect } from '@/lib/isolation';

type Mode = 'full' | 'short';

/** Durées en secondes (conception 5.1). Version courte au niveau « léger ». */
const T = {
  full: { points: 0.3, cutsEnd: 1.5, redEnd: 2.1, beamEnd: 2.75, end: 3.2 },
  short: { points: 0.15, cutsEnd: 0.65, redEnd: 0.9, beamEnd: 0.9, end: 1.3 },
} as const;

const POINT = [127, 168, 255]; // --color-bp-line
const PAPER = [236, 232, 225];
const ANOMALY = [255, 61, 46]; // --color-anomaly : seul endroit du site où elle apparaît

const clamp = (x: number) => Math.min(1, Math.max(0, x));
const ease = (x: number) => 1 - Math.pow(1 - clamp(x), 3);
const mix = (a: number[], b: number[], k: number) => a.map((v, i) => Math.round(v + (b[i]! - v) * k));
const rgba = (c: number[], a: number) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;

/**
 * Ouverture « anomalie isolée » : un vrai arbre d'isolation découpe un nuage de points jusqu'à isoler un point,
 * qui devient le faisceau entrant dans le prisme. Jouée une fois par session, décidée avant l'affichage par le
 * script de niveau (attribut data-opening). Passable à tout instant, sans clignotement (une seule montée en intensité).
 */
export function AnomalyOpening({ skip, label }: { skip: string; label: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const overlay = useRef<HTMLDivElement>(null);
  const caption = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    const requested = root.dataset.opening as Mode | undefined;
    const cv = canvas.current;
    const box = overlay.current;
    if (!requested || !cv || !box) return;
    // L'écran noir existe depuis le premier affichage : si la page s'est hydratée tard (appareil lent),
    // on raccourcit ou on saute l'animation pour rester sous le filet de sécurité CSS (4,2 s ou 2,4 s).
    const elapsed = performance.now() / 1000;
    const safety = requested === 'full' ? 4.1 : 2.3;
    const mode: Mode | null =
      requested === 'full' && elapsed + T.full.end <= safety ? 'full' : elapsed + T.short.end <= safety ? 'short' : null;
    if (!mode) {
      try {
        sessionStorage.setItem('opening', '1');
      } catch {
        /* rien */
      }
      delete root.dataset.opening;
      return;
    }
    try {
      sessionStorage.setItem('opening', '1');
    } catch {
      /* rien */
    }

    const ctx = cv.getContext('2d');
    if (!ctx) {
      delete root.dataset.opening;
      return;
    }
    const times = T[mode];
    const scene = openingScene();
    const target = finalRegion(scene.cuts, scene.anomaly);
    if (caption.current) caption.current.textContent = label.replace('{depth}', String(scene.cuts.length));

    let w = 0;
    let h = 0;
    let size = 0;
    let ox = 0;
    let oy = 0;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      cv.width = w * dpr;
      cv.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      size = Math.min(w, h) * (w < 700 ? 0.86 : 0.7);
      ox = (w - size) / 2;
      oy = (h - size) / 2;
    };
    resize();
    const X = (v: number) => ox + v * size;
    const Y = (v: number) => oy + v * size;

    // Point d'arrivée du faisceau : l'entrée du prisme si elle est visible, sinon le bord droit.
    const stage = document.querySelector('.hero-stage')?.getBoundingClientRect();
    const beamTo =
      stage && stage.width > 0 && stage.bottom > 0 && stage.top < h
        ? { x: stage.left + stage.width * 0.38, y: stage.top + stage.height * 0.5 }
        : { x: w + 40, y: h * 0.45 };

    let raf = 0;
    let done = false;
    const start = performance.now();
    const nCuts = scene.cuts.length;

    const finish = () => {
      if (done) return;
      done = true;
      cancelAnimationFrame(raf);
      box.classList.add('opening-out');
      window.setTimeout(() => {
        delete root.dataset.opening;
        box.classList.remove('opening-out');
      }, 320);
      removeListeners();
    };

    const drawRect = (r: Rect, alpha: number) => {
      ctx.strokeStyle = rgba(PAPER, alpha);
      ctx.lineWidth = 1;
      ctx.strokeRect(X(r.x0), Y(r.y0), (r.x1 - r.x0) * size, (r.y1 - r.y0) * size);
    };

    const frame = (now: number) => {
      const t = (now - start) / 1000;
      ctx.clearRect(0, 0, w, h);

      const appear = ease(t / times.points);
      const fadeOthers = 1 - ease((t - times.redEnd) / (times.end - times.redEnd) * 1.6);
      const cutSpan = (times.cutsEnd - times.points) / Math.max(nCuts, 1);

      // Nuage de points
      ctx.fillStyle = rgba(POINT, 0.55 * appear * fadeOthers);
      for (const p of scene.points) ctx.fillRect(X(p.x) - 1, Y(p.y) - 1, 2, 2);

      // Découpes successives, chacune tracée dans la région courante
      for (let i = 0; i < nCuts; i++) {
        const c = scene.cuts[i]!;
        const k = ease((t - times.points - i * cutSpan) / (cutSpan * 0.8));
        if (k <= 0) break;
        const r = c.region;
        ctx.strokeStyle = rgba(PAPER, 0.75 * fadeOthers);
        ctx.lineWidth = 1;
        ctx.beginPath();
        if (c.axis === 'x') {
          ctx.moveTo(X(c.value), Y(r.y0));
          ctx.lineTo(X(c.value), Y(r.y0 + (r.y1 - r.y0) * k));
        } else {
          ctx.moveTo(X(r.x0), Y(c.value));
          ctx.lineTo(X(r.x0 + (r.x1 - r.x0) * k), Y(c.value));
        }
        ctx.stroke();
      }
      if (t > times.cutsEnd - 0.1) drawRect(target, 0.5 * fadeOthers);

      // Anomalie : une seule montée en intensité (pas de clignotement), puis faisceau
      const red = ease((t - times.cutsEnd) / (times.redEnd - times.cutsEnd));
      const ax = X(scene.anomaly.x);
      const ay = Y(scene.anomaly.y);
      const beam = mode === 'full' ? ease((t - times.redEnd) / (times.beamEnd - times.redEnd)) : 0;
      const color = mix(mix(POINT, ANOMALY, red), PAPER, beam * 0.85);
      const fadeAll = 1 - ease((t - times.beamEnd) / (times.end - times.beamEnd));

      if (beam > 0) {
        const bx = ax + (beamTo.x - ax) * beam;
        const by = ay + (beamTo.y - ay) * beam;
        const grad = ctx.createLinearGradient(ax, ay, bx, by);
        grad.addColorStop(0, rgba(mix(ANOMALY, PAPER, 0.3), 0.9 * fadeAll));
        grad.addColorStop(1, rgba(PAPER, 0.95 * fadeAll));
        ctx.strokeStyle = grad;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.lineTo(bx, by);
        ctx.stroke();
      }
      const halo = ctx.createRadialGradient(ax, ay, 0, ax, ay, 18);
      halo.addColorStop(0, rgba(color, 0.35 * red * fadeAll));
      halo.addColorStop(1, rgba(color, 0));
      ctx.fillStyle = halo;
      ctx.fillRect(ax - 18, ay - 18, 36, 36);
      ctx.fillStyle = rgba(color, Math.max(appear, red) * fadeAll);
      ctx.beginPath();
      ctx.arc(ax, ay, 2.5 + red * 1.5, 0, Math.PI * 2);
      ctx.fill();

      if (caption.current) {
        caption.current.style.opacity = String(red * fadeOthers);
        caption.current.style.transform = `translate(${ax + 14}px, ${ay - 26}px)`;
      }
      box.style.setProperty('--bg', String(1 - ease((t - times.beamEnd) / (times.end - times.beamEnd))));

      if (t >= times.end) finish();
      else raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    const onKey = () => finish();
    const onPointer = (e: Event) => {
      if ((e.target as HTMLElement).closest('.opening-skip')) return;
      finish();
    };
    const opts = { passive: true } as const;
    window.addEventListener('keydown', onKey);
    window.addEventListener('wheel', finish, opts);
    window.addEventListener('touchstart', finish, opts);
    box.addEventListener('pointerdown', onPointer);
    window.addEventListener('resize', resize);
    function removeListeners() {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('wheel', finish);
      window.removeEventListener('touchstart', finish);
      box?.removeEventListener('pointerdown', onPointer);
      window.removeEventListener('resize', resize);
    }
    const skipBtn = box.querySelector<HTMLButtonElement>('.opening-skip');
    skipBtn?.addEventListener('click', finish);
    return () => {
      skipBtn?.removeEventListener('click', finish);
      cancelAnimationFrame(raf);
      removeListeners();
      if (!done) delete root.dataset.opening;
    };
  }, [label]);

  return (
    <div ref={overlay} className="opening">
      <canvas ref={canvas} aria-hidden="true" />
      <p ref={caption} className="opening-label mono" aria-hidden="true" />
      <button type="button" className="opening-skip btn">
        {skip}
      </button>
    </div>
  );
}

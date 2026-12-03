'use client';

import { useEffect, useRef, useState } from 'react';
import { loadScroll, prefersReducedMotion } from '@/lib/motion';
import { useUi } from '@/lib/store';
import type { LayerView } from '@/lib/view';

type Labels = { title: string; hint: string; layer: string };

/**
 * Vue éclatée (conception 5.5) : les couches du projet, empilées, se séparent au défilement.
 * Du vrai HTML en transformations CSS 3D (lisible, indexable). Sans JS : couches déjà séparées.
 * Niveau complet : perspective isométrique ; léger : séparation verticale ; texte ou mouvement réduit : liste fixe.
 */
export function ExplodedView({ layers, labels, id }: { layers: LayerView[]; labels: Labels; id: string }) {
  const tier = useUi((s) => s.tier);
  const track = useRef<HTMLDivElement>(null);
  const stack = useRef<HTMLOListElement>(null);
  const [active, setActive] = useState(0);
  const [scrubbed, setScrubbed] = useState(false);

  useEffect(() => {
    if (tier === 't' || prefersReducedMotion() || !track.current || !stack.current) return;
    let kill: (() => void) | undefined;
    let cancelled = false;
    void loadScroll().then(({ gsap, ScrollTrigger }) => {
      if (cancelled || !track.current || !stack.current) return;
      setScrubbed(true);
      stack.current.style.setProperty('--p', '0');
      const tween = gsap.to(stack.current, {
        '--p': 1,
        ease: 'none',
        scrollTrigger: { trigger: track.current, start: 'top 20%', end: 'bottom 85%', scrub: 0.6 },
      });
      requestAnimationFrame(() => ScrollTrigger.refresh());
      kill = () => {
        tween.scrollTrigger?.kill();
        tween.kill();
      };
    });
    return () => {
      cancelled = true;
      kill?.();
      setScrubbed(false);
    };
  }, [tier]);

  const current = layers[active];

  return (
    <section className="exploded section shell" aria-labelledby={`${id}-title`}>
      <header className="section-head">
        <p className="mono coord">B · 02</p>
        <h2 id={`${id}-title`} className="section-title display">
          {labels.title}
        </h2>
        <p className="dim">{labels.hint}</p>
      </header>
      <div ref={track} className={`exploded-track${scrubbed ? ' is-scrubbed' : ''}`}>
        <div className="exploded-sticky">
          <div className="exploded-stage">
            <ol ref={stack} className="exploded-stack" style={{ ['--n' as string]: layers.length }}>
              {layers.map((l, i) => (
                <li
                  key={l.id}
                  className="plate"
                  data-active={i === active}
                  style={{ ['--i' as string]: i, ['--k' as string]: layers.length - 1 - i }}
                >
                  <button
                    type="button"
                    className="plate-face"
                    aria-pressed={i === active}
                    onClick={() => setActive(i)}
                    onMouseEnter={() => setActive(i)}
                    onFocus={() => setActive(i)}
                  >
                    <span className="mono plate-index">{String(i + 1).padStart(2, '0')}</span>
                    <span className="plate-title">{l.title}</span>
                  </button>
                  <ul className="plate-chips">
                    {l.components.map((c) => (
                      <li key={c.name}>
                        {c.name}
                        {c.note && <span className="sr-only"> : {c.note}</span>}
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ol>
          </div>
          {current && (
            <aside className="exploded-legend" aria-hidden="true">
              <p className="mono coord">
                {labels.layer} {String(active + 1).padStart(2, '0')} / {String(layers.length).padStart(2, '0')}
              </p>
              <p className="legend-title display">{current.title}</p>
              <ul>
                {current.components.map((c) => (
                  <li key={c.name}>
                    <span>{c.name}</span>
                    {c.note && <span className="dim"> · {c.note}</span>}
                  </li>
                ))}
              </ul>
            </aside>
          )}
        </div>
      </div>
    </section>
  );
}

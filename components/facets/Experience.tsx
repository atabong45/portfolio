'use client';

import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, type ReactNode } from 'react';
import { AnomalyOpening } from '@/components/opening/AnomalyOpening';
import { PrismStage } from '@/components/prism/PrismStage';
import type { PrismFacet } from '@/components/prism/PrismScene';
import type { FacetId } from '@/content/schema';
import { tintVar } from '@/lib/facet';
import { loadMotion, motionReady, prefersReducedMotion } from '@/lib/motion';
import { facetFromPath } from '@/lib/paths';
import { useUi } from '@/lib/store';
import type { FigureView, WhiteLightView } from '@/lib/view';

/** Libellés de l'en-tête seulement : le spectre et les projets sont des composants serveur (aucune donnée en double côté client). */
export type ExperienceLabels = {
  selector: string;
  selectorHint: string;
  projectsCta: string;
  cvCta: string;
  contactCta: string;
  proofs: string;
  stageCaption: string;
  skip: string;
  openingLabel: string;
};

export type HeroNote = { label: string; value: string };

/** Ce dont l'en-tête a besoin d'une facette : ni principe, ni outils, ni points forts (rendus côté serveur). */
export type HeroFacet = {
  id: FacetId;
  path: string;
  face: number;
  spectrum: number;
  label: string;
  subtitle: string;
  proofs: FigureView[];
};

type Props = {
  initialFacet: FacetId | null;
  facets: HeroFacet[];
  white: WhiteLightView;
  identity: { name: string; title: string; hook: string };
  links: { projects: string; cv: string; contact: string; quickRead: string };
  titles: Record<FacetId | 'white', string>;
  labels: ExperienceLabels;
  /** Annotations révélées par la radiographie sur l'en-tête. */
  notes: HeroNote[];
  /** Ordre des projets (slugs) pour chaque vue : appliqué au DOM serveur sans le réhydrater. */
  orders: Record<FacetId | 'white', string[]>;
  /** Sections rendues côté serveur (spectre, projets). */
  children: ReactNode;
};

function isTyping(target: EventTarget | null): boolean {
  const el = target as HTMLElement | null;
  return !!el && (el.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName));
}

/** Réordonne les cartes du DOM serveur (rang, extras repliés) selon l'ordre de la vue. */
function applyOrder(root: HTMLElement, slugs: string[]) {
  const grid = root.querySelector<HTMLElement>('.project-grid');
  if (!grid) return;
  const limit = Number(grid.dataset.limit ?? slugs.length);
  slugs.forEach((slug, i) => {
    const li = grid.querySelector<HTMLElement>(`[data-flip-id="${slug}"]`);
    if (!li) return;
    li.dataset.rank = String(i);
    li.dataset.extra = String(i >= limit);
    grid.appendChild(li);
  });
}

/**
 * Accueil orienté par une facette. La facette vit dans l'URL : chaque vue est une page statique lisible sans JS ;
 * avec JS, changer de facette met à jour l'URL (history.pushState) sans recharger, ce qui garde le prisme monté.
 */
export function Experience({ initialFacet, facets, white, identity, links, titles, labels, notes, orders, children }: Props) {
  const pathname = usePathname();
  // L'URL est la source de vérité ; au premier rendu serveur, la facette de la page statique.
  const fromPath = pathname ? facetFromPath(pathname) : undefined;
  const facet: FacetId | null = fromPath === undefined ? initialFacet : fromPath;
  const tier = useUi((s) => s.tier);
  const hydrateTier = useUi((s) => s.hydrateTier);
  const flipState = useRef<ReturnType<NonNullable<ReturnType<typeof motionReady>>['Flip']['getState']> | null>(null);
  const previous = useRef<FacetId | null>(facet);
  const root = useRef<HTMLDivElement>(null);

  const current = facet ? facets.find((f) => f.id === facet)! : null;
  const prismFacets: PrismFacet[] = useMemo(
    () => facets.map((f) => ({ id: f.id, face: f.face, spectrum: f.spectrum, label: f.label, color: tintVar(f.id) })),
    [facets],
  );

  useEffect(() => hydrateTier(), [hydrateTier]);

  // Préchargement discret de GSAP quand le navigateur est inactif (sauf niveau texte ou mouvement réduit).
  useEffect(() => {
    if (tier === 't' || prefersReducedMotion()) return;
    const id = window.setTimeout(() => void loadMotion(), 1800);
    return () => window.clearTimeout(id);
  }, [tier]);

  const navigate = useCallback(
    (next: FacetId | null) => {
      if (next === facet) return;
      const m = motionReady();
      if (m && !prefersReducedMotion() && tier !== 't') {
        flipState.current = m.Flip.getState(root.current!.querySelectorAll('[data-flip-id]'));
      } else {
        void loadMotion().catch(() => undefined);
      }
      const target = next ? facets.find((f) => f.id === next)!.path : white.path;
      // Next relaie pushState à son routeur : usePathname change, la page reste montée (pas de rechargement).
      window.history.pushState(null, '', target);
    },
    [facet, facets, white.path, tier],
  );

  // Titre du document synchronisé avec la facette (y compris retour arrière).
  useEffect(() => {
    document.title = titles[facet ?? 'white'];
    try {
      // Mémorisé pour ouvrir le bon onglet « Lu sous l'angle… » sur les fiches projet.
      if (facet) sessionStorage.setItem('lastFacet', facet);
      else sessionStorage.removeItem('lastFacet');
    } catch {
      /* stockage indisponible */
    }
  }, [facet, titles]);

  // Liens de facette partout dans la page (sélecteur, en-tête, spectre) : interceptés sans rechargement.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[data-facet-link]');
      if (!a) return;
      e.preventDefault();
      const id = (a.dataset.facetLink || null) as FacetId | null;
      a.closest('details')?.removeAttribute('open');
      if (a.closest('.site-header')) {
        document.getElementById('contenu')?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
      }
      navigate(id);
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, [navigate]);

  // Raccourcis : 1–6 facettes (ordre des faces), 0 lumière blanche, L lecture rapide.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || isTyping(e.target)) return;
      if (/^[0-6]$/.test(e.key)) {
        const n = Number(e.key);
        navigate(n === 0 ? null : (facets.find((f) => f.face === n - 1)?.id ?? null));
      } else if (e.key === 'l' || e.key === 'L') {
        window.location.assign(links.quickRead);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [navigate, facets, links.quickRead]);

  // Changement de facette : le DOM serveur des projets est réordonné à la main (jamais réhydraté), puis animé.
  useLayoutEffect(() => {
    if (previous.current === facet) return;
    previous.current = facet;
    const state = flipState.current;
    flipState.current = null;
    const rootEl = root.current;
    if (!rootEl) return;
    applyOrder(rootEl, orders[facet ?? 'white']);
    const m = motionReady();
    if (!m || prefersReducedMotion() || tier === 't') return;
    const { gsap, Flip, SplitText } = m;
    if (state) {
      Flip.from(state, { duration: 0.7, ease: 'power2.inOut', absolute: false, simple: true });
    }
    const sub = rootEl.querySelector<HTMLElement>('.hero-sub-text');
    if (sub) {
      const split = SplitText.create(sub, { type: 'words' });
      gsap.from(split.words, {
        opacity: 0,
        y: '0.35em',
        duration: 0.55,
        ease: 'expo.out',
        stagger: 0.012,
        onComplete: () => split.revert(),
      });
    }
    gsap.from(rootEl.querySelectorAll('.proof'), { opacity: 0, y: 8, duration: 0.5, ease: 'expo.out', stagger: 0.06 });
  }, [facet, tier, orders]);

  const proofs = current ? current.proofs : white.proofs;
  const lead = current ? current.label : white.label;
  const subtitle = current ? current.subtitle : white.subtitle;

  function onSelectorKey(e: React.KeyboardEvent<HTMLUListElement>) {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
    const items = Array.from(e.currentTarget.querySelectorAll<HTMLAnchorElement>('a'));
    const i = items.indexOf(document.activeElement as HTMLAnchorElement);
    if (i < 0) return;
    e.preventDefault();
    const next =
      e.key === 'Home' ? 0 : e.key === 'End' ? items.length - 1 : (i + (e.key === 'ArrowRight' ? 1 : -1) + items.length) % items.length;
    items[next]!.focus();
  }

  return (
    <div ref={root} data-facet={facet ?? 'white'}>
      <AnomalyOpening skip={labels.skip} label={labels.openingLabel} />
      <section className="hero" aria-labelledby="hero-hook">
        <div className="shell hero-grid">
          <div className="hero-text xray">
            <p className="mono hero-name">{identity.name}</p>
            <p className="hero-title">{identity.title}</p>
            <h1 className="hero-hook" id="hero-hook">
              <span className="sr-only">{identity.name} : </span>
              {identity.hook}
            </h1>
            <p className="hero-sub" aria-live="polite">
              <span className="hero-sub-lead mono">{lead}</span>
              <br />
              <span className="hero-sub-text" key={facet ?? 'white'}>
                {subtitle}
              </span>
            </p>
            <div className="hero-ctas">
              <a className="btn btn-primary" href={links.projects}>
                {labels.projectsCta}
              </a>
              <a className="btn" href={links.cv}>
                {labels.cvCta}
              </a>
              <a className="btn" href={links.contact}>
                {labels.contactCta}
              </a>
            </div>

            <nav className="selector" aria-label={labels.selector}>
              <p className="mono faint">
                {labels.selector} <span className="sr-only">. </span>
                <span aria-hidden="true">· {labels.selectorHint}</span>
              </p>
              <ul className="selector-list" onKeyDown={onSelectorKey}>
                <li>
                  <a href={white.path} data-facet-link="" aria-current={facet === null ? 'page' : undefined}>
                    <span className="swatch" aria-hidden="true" />
                    {white.label}
                    <kbd aria-hidden="true">0</kbd>
                  </a>
                </li>
                {facets.map((f) => (
                  <li key={f.id}>
                    <a
                      href={f.path}
                      data-facet-link={f.id}
                      aria-current={facet === f.id ? 'page' : undefined}
                      style={{ ['--sw' as string]: tintVar(f.id) }}
                    >
                      <span className="swatch" aria-hidden="true" />
                      {f.label}
                      <kbd aria-hidden="true">{f.face + 1}</kbd>
                    </a>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="xray-plan hero-plan" inert>
              <p className="mono hero-name">{identity.name}</p>
              <p className="hero-title">{identity.title}</p>
              <p className="hero-hook">{identity.hook}</p>
              <ul className="hero-notes">
                {notes.map((n, i) => (
                  <li key={n.label} style={{ ['--row' as string]: i }}>
                    <span className="note-label">{n.label}</span>
                    <span className="note-value">{n.value}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="hero-stage">
            <PrismStage facets={prismFacets} active={facet} onSelect={(id) => navigate(id)} caption={labels.stageCaption} />
          </div>
        </div>

        <div className="shell">
          <dl className="proof-strip" aria-label={labels.proofs}>
            {proofs.map((p) => (
              <div className="proof" key={`${facet}-${p.value}-${p.label}`}>
                <dt className="proof-value">{p.value}</dt>
                <dd className="proof-label">{p.label}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {children}
    </div>
  );
}

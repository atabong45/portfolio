'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import type { FacetId } from '@/content/schema';

type Props = { facets: { id: FacetId; label: string; tint: string }[]; label: string; all: string; targetId: string };

/**
 * Filtre par angle de l'index des projets. Progressif : sans JavaScript, la liste complète s'affiche et les
 * boutons restent cachés. Le filtre n'agit que sur data-filter ; le masquage est fait en CSS.
 */
export function ProjectsFilter({ facets, label, all, targetId }: Props) {
  // Faux côté serveur et à l'hydratation, vrai ensuite : les boutons n'apparaissent que s'ils fonctionnent.
  const ready = useSyncExternalStore(
    () => () => undefined,
    () => true,
    () => false,
  );
  const [active, setActive] = useState<FacetId | null>(null);

  useEffect(() => {
    const el = document.getElementById(targetId);
    if (!el) return;
    if (active) el.dataset.filter = active;
    else delete el.dataset.filter;
  }, [active, targetId]);

  return (
    <div className="proj-filter" role="group" aria-label={label} hidden={!ready}>
      <button type="button" aria-pressed={active === null} onClick={() => setActive(null)}>
        {all}
      </button>
      {facets.map((f) => (
        <button
          key={f.id}
          type="button"
          aria-pressed={active === f.id}
          style={{ ['--sw' as string]: f.tint }}
          onClick={() => setActive(active === f.id ? null : f.id)}
        >
          {f.label}
        </button>
      ))}
    </div>
  );
}

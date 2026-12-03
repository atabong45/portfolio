'use client';

import { useRef, useState, useSyncExternalStore } from 'react';
import type { FacetId } from '@/content/schema';

export type Reading = { id: FacetId; label: string; text: string; tint: string };

const noop = () => () => {};
/** Vrai une fois hydraté, sans setState dans un effet (pas de rendu en cascade). */
const useHydrated = () => useSyncExternalStore(noop, () => true, () => false);

/**
 * « Lu sous l'angle… » : un onglet par facette pertinente. Ouvre la dernière facette vue sur l'accueil
 * (sessionStorage), sinon la plus pertinente. Sans JavaScript, toutes les lectures restent affichées.
 */
export function ReadingTabs({ readings, title }: { readings: Reading[]; title: string }) {
  const hydrated = useHydrated();
  const [picked, setPicked] = useState<FacetId | null>(null);
  const list = useRef<HTMLDivElement>(null);

  const stored = hydrated ? readStored() : null;
  const activeId = picked ?? (stored && readings.some((r) => r.id === stored) ? stored : readings[0]?.id);

  function onKey(e: React.KeyboardEvent) {
    const i = readings.findIndex((r) => r.id === activeId);
    let n = -1;
    if (e.key === 'ArrowRight') n = (i + 1) % readings.length;
    else if (e.key === 'ArrowLeft') n = (i - 1 + readings.length) % readings.length;
    else if (e.key === 'Home') n = 0;
    else if (e.key === 'End') n = readings.length - 1;
    if (n < 0) return;
    e.preventDefault();
    setPicked(readings[n]!.id);
    list.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[n]?.focus();
  }

  if (readings.length === 0) return null;
  return (
    <div className="readings">
      <h2 className="mono faint">{title}</h2>
      {hydrated && (
        <div ref={list} role="tablist" aria-label={title} className="reading-tabs" onKeyDown={onKey}>
          {readings.map((r) => (
            <button
              key={r.id}
              id={`tab-${r.id}`}
              role="tab"
              type="button"
              aria-selected={r.id === activeId}
              aria-controls={`panel-${r.id}`}
              tabIndex={r.id === activeId ? 0 : -1}
              style={{ ['--sw' as string]: r.tint }}
              onClick={() => setPicked(r.id)}
            >
              <span className="swatch" aria-hidden="true" />
              {r.label}
            </button>
          ))}
        </div>
      )}
      {readings.map((r) => (
        <div
          key={r.id}
          id={`panel-${r.id}`}
          role={hydrated ? 'tabpanel' : undefined}
          aria-labelledby={hydrated ? `tab-${r.id}` : undefined}
          hidden={hydrated && r.id !== activeId}
          className="reading-panel"
          style={{ ['--sw' as string]: r.tint }}
        >
          {!hydrated && <h3 className="mono">{r.label}</h3>}
          <p>{r.text}</p>
        </div>
      ))}
    </div>
  );
}

function readStored(): FacetId | null {
  try {
    return (sessionStorage.getItem('lastFacet') as FacetId | null) ?? null;
  } catch {
    return null;
  }
}

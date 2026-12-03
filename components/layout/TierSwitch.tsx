'use client';

import { useEffect, useRef } from 'react';
import { useUi, type TierLevel } from '@/lib/store';

type Labels = { tier: string; tiers: Record<TierLevel, string>; auto: string; downgraded: string };

const ORDER: TierLevel[] = ['c', 'l', 't'];

/** Sélecteur du niveau d'expérience (pied de page) et message de rétrogradation automatique. */
export function TierSwitch({ labels }: { labels: Labels }) {
  const { tier, tierFromUser, downgraded, hydrateTier, setTier } = useUi();
  const group = useRef<HTMLDivElement>(null);

  useEffect(() => hydrateTier(), [hydrateTier]);

  function onKey(e: React.KeyboardEvent) {
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return;
    e.preventDefault();
    const dir = e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 1;
    const next = ORDER[(ORDER.indexOf(tier) + dir + ORDER.length) % ORDER.length]!;
    setTier(next, true);
    group.current?.querySelector<HTMLButtonElement>(`[data-value="${next}"]`)?.focus();
  }

  return (
    <div className="tier-switch">
      <span id="tier-label">
        {labels.tier}
        {!tierFromUser && <span className="faint"> ({labels.auto})</span>}
      </span>
      <div role="radiogroup" aria-labelledby="tier-label" ref={group} onKeyDown={onKey}>
        {ORDER.map((t) => (
          <button
            key={t}
            type="button"
            role="radio"
            data-value={t}
            aria-checked={tier === t}
            tabIndex={tier === t ? 0 : -1}
            onClick={() => setTier(t, true)}
          >
            {labels.tiers[t]}
          </button>
        ))}
      </div>
      {downgraded && (
        <p className="toast" role="status">
          {labels.downgraded}
        </p>
      )}
    </div>
  );
}

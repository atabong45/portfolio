'use client';

import { create } from 'zustand';

export type TierLevel = 'c' | 'l' | 't';

type UiState = {
  /** Niveau d'expérience effectif (attribut data-tier de <html>). */
  tier: TierLevel;
  /** Le visiteur a choisi lui-même son niveau. */
  tierFromUser: boolean;
  /** Message affiché après une rétrogradation automatique. */
  downgraded: boolean;
  hydrateTier: () => void;
  setTier: (tier: TierLevel, fromUser: boolean) => void;
  downgrade: () => void;
  /** Mode radiographie (lentille à rayons X). */
  xray: boolean;
  setXray: (on: boolean) => void;
};

const TIER_KEY = 'tier';

function applyTier(tier: TierLevel, source: 'user' | 'auto') {
  const root = document.documentElement;
  root.dataset.tier = tier;
  root.dataset.tierSource = source;
}

export const useUi = create<UiState>((set, get) => ({
  tier: 'c',
  tierFromUser: false,
  downgraded: false,
  hydrateTier: () => {
    const root = document.documentElement;
    const t = root.dataset.tier;
    set({ tier: t === 'l' || t === 't' ? t : 'c', tierFromUser: root.dataset.tierSource === 'user' });
  },
  setTier: (tier, fromUser) => {
    try {
      if (fromUser) localStorage.setItem(TIER_KEY, tier);
    } catch {
      /* stockage indisponible : le choix vaut pour cette page seulement */
    }
    applyTier(tier, fromUser ? 'user' : 'auto');
    set({ tier, tierFromUser: fromUser, downgraded: false });
  },
  xray: false,
  setXray: (on) => {
    document.documentElement.classList.toggle('xray-on', on);
    set({ xray: on });
  },
  downgrade: () => {
    if (get().tierFromUser || get().tier !== 'c') return;
    applyTier('l', 'auto');
    set({ tier: 'l', downgraded: true });
  },
}));

/** Réinitialise le choix du visiteur et revient à la détection automatique. */
export function resetTierChoice() {
  try {
    localStorage.removeItem(TIER_KEY);
  } catch {
    /* rien */
  }
  window.location.reload();
}

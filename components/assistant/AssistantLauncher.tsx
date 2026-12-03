'use client';

import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';
import type { AssistantData } from './types';

/** Le panneau (saisie, appels réseau, rendu des réponses) n'est téléchargé qu'à la première ouverture. */
const Panel = dynamic(() => import('./AssistantPanel').then((m) => m.AssistantPanel), { ssr: false });

const TIP_DELAY = 40_000;

/**
 * Lanceur : un bouton de 44 px, fermé par défaut. Pas de bulle insistante : au plus une info-bulle après 40 s
 * sur la page, une seule fois par session (conception 7.2).
 */
export function AssistantLauncher({ data }: { data: AssistantData }) {
  const [open, setOpen] = useState(false);
  const [tip, setTip] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(false);

  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem('assistantTip') === '1';
    } catch {
      /* stockage indisponible : l'info-bulle peut réapparaître, sans gravité */
    }
    if (seen) return;
    const id = window.setTimeout(() => setTip(true), TIP_DELAY);
    return () => window.clearTimeout(id);
  }, []);

  useEffect(() => {
    if (!tip) return;
    try {
      sessionStorage.setItem('assistantTip', '1');
    } catch {
      /* rien */
    }
    const id = window.setTimeout(() => setTip(false), 6000);
    return () => window.clearTimeout(id);
  }, [tip]);

  // Retour du focus au lanceur à la fermeture.
  useEffect(() => {
    if (wasOpen.current && !open) button.current?.focus();
    wasOpen.current = open;
  }, [open]);

  return (
    <div className="assistant" data-open={open || undefined}>
      {open && <Panel data={data} onClose={() => setOpen(false)} />}
      {tip && !open && (
        <p className="assistant-tip" role="status">
          {data.labels.tip}
        </p>
      )}
      <button
        ref={button}
        type="button"
        className="assistant-launcher"
        aria-label={data.labels.launch}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => {
          setTip(false);
          setOpen((v) => !v);
        }}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <path d="M12 3.2 19.4 7.6v8.8L12 20.8l-7.4-4.4V7.6Z" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M12 3.2v17.6M4.6 7.6l14.8 8.8M19.4 7.6 4.6 16.4" fill="none" stroke="currentColor" strokeWidth="1" opacity=".55" />
        </svg>
      </button>
    </div>
  );
}

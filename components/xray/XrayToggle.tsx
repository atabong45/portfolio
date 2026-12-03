'use client';

import { useUi } from '@/lib/store';

/** Bouton de l'en-tête : active ou coupe la radiographie (touche R). */
export function XrayToggle({ label, hint }: { label: string; hint: string }) {
  const xray = useUi((s) => s.xray);
  const setXray = useUi((s) => s.setXray);
  return (
    <button
      type="button"
      className="xray-toggle"
      aria-pressed={xray}
      title={hint}
      onClick={() => setXray(!xray)}
    >
      <svg viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.2">
        <circle cx="7" cy="7" r="5" />
        <path d="M10.6 10.6L15 15M7 4v6M4 7h6" opacity="0.7" />
      </svg>
      <span>{label}</span>
      <kbd aria-hidden="true">R</kbd>
    </button>
  );
}

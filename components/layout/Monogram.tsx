/** Petit prisme hexagonal au trait (logo). */
export function Monogram({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true" className={className}>
      <path d="M7 4.5h10l3 3v9l-3 3H7l-3-3v-9z" />
      <path d="M9.5 4.5v15M14.5 4.5v15" opacity="0.55" />
      <path d="M1 12h3" opacity="0.8" />
      <path d="M20 11l3-1.6M20 12h3M20 13l3 1.6" opacity="0.8" />
    </svg>
  );
}

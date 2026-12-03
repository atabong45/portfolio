'use client';

import { usePathname } from 'next/navigation';
import { otherLocalePath } from '@/lib/paths';

/**
 * Lien vers la même page dans l'autre langue. Dérivé du chemin courant : il suit aussi les changements
 * de facette faits sans rechargement (history.pushState est relayé par le routeur de Next).
 */
export function LocaleSwitch({ label, title, fallback, hrefLang }: { label: string; title: string; fallback: string; hrefLang: string }) {
  const pathname = usePathname();
  const href = pathname ? otherLocalePath(pathname).path : fallback;
  return (
    <a href={href} hrefLang={hrefLang} lang={hrefLang} title={title} className="link">
      {label}
    </a>
  );
}

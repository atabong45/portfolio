import { defineRouting } from 'next-intl/routing';
import { LOCALES } from '@/content/schema';
import { PATHNAMES } from '@/lib/paths';

export const routing = defineRouting({
  locales: LOCALES,
  defaultLocale: 'fr',
  localePrefix: 'as-needed',
  // Pas de redirection automatique selon la langue du navigateur : des URL stables et partageables.
  localeDetection: false,
  pathnames: PATHNAMES,
});

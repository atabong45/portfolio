import { getTranslations } from 'next-intl/server';
import { ContactSection } from '@/components/sections/ContactSection';
import { MethodSection } from '@/components/sections/MethodSection';
import { PathSection } from '@/components/sections/PathSection';
import { JsonLd } from '@/components/ui/JsonLd';
import type { FacetId, Locale } from '@/content/schema';
import { cvPath, routePath } from '@/lib/paths';
import { personJsonLd } from '@/lib/seo';
import { facetViews, profile, whiteLightView } from '@/lib/view';
import { Experience, type HeroFacet } from './Experience';
import { ProjectsSection, projectOrders } from './ProjectsSection';
import { SpectrumSection } from './SpectrumSection';

/**
 * Accueil et vues par facette. L'en-tête (sélecteur, prisme, preuves) est le seul îlot client ; le spectre, les projets,
 * la méthode, le parcours et le contact sont rendus côté serveur et ne sont pas réhydratés (conception 6.3, ADR-009).
 */
export async function ExperiencePage({ locale, facet }: { locale: Locale; facet: FacetId | null }) {
  const t = await getTranslations({ locale, namespace: 'experience' });
  const tm = await getTranslations({ locale, namespace: 'meta' });
  const to = await getTranslations({ locale, namespace: 'opening' });
  const facets = facetViews(locale);
  const white = whiteLightView(locale);
  const notes = profile.notes.map((n) => ({ label: t(`notes.${n.key}`), value: n.value[locale] }));

  const hero: HeroFacet[] = facets.map((f) => ({
    id: f.id,
    path: f.path,
    face: f.face,
    spectrum: f.spectrum,
    label: f.label,
    subtitle: f.subtitle,
    proofs: f.proofs,
  }));

  const titles = Object.fromEntries([
    ['white', tm('homeTitle')],
    ...facets.map((f) => [f.id, tm('facetTitle', { facet: f.label })]),
  ]) as Record<FacetId | 'white', string>;

  return (
    <>
      <JsonLd data={personJsonLd(locale)} />
      <Experience
        initialFacet={facet}
        facets={hero}
        white={white}
        notes={notes}
        orders={projectOrders(locale)}
        identity={{ name: profile.name, title: profile.title[locale], hook: profile.hook[locale] }}
        links={{ projects: '#projets', cv: cvPath(locale), contact: '#contact', quickRead: routePath(locale, '/lecture') }}
        titles={titles}
        labels={{
          selector: t('selector'),
          selectorHint: t('selectorHint'),
          projectsCta: t('projectsCta'),
          cvCta: t('cvCta'),
          contactCta: t('contactCta'),
          proofs: t('proofs'),
          skip: to('skip'),
          openingLabel: to.raw('label') as string,
          stageCaption: locale === 'fr' ? 'Fig. 1 — prisme, 6 faces' : 'Fig. 1 — prism, 6 faces',
        }}
      >
        <SpectrumSection locale={locale} />
        <ProjectsSection locale={locale} facet={facet} />
      </Experience>
      <MethodSection locale={locale} />
      <PathSection locale={locale} />
      <ContactSection locale={locale} />
    </>
  );
}

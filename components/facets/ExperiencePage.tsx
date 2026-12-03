import { getTranslations } from 'next-intl/server';
import { ContactSection } from '@/components/sections/ContactSection';
import { PathSection } from '@/components/sections/PathSection';
import type { FacetId, Locale } from '@/content/schema';
import { cvPath, projectPath, routePath } from '@/lib/paths';
import { facetViews, profile, projectViews, whiteLightView } from '@/lib/view';
import { Experience } from './Experience';

/** Construit côté serveur les vues localisées passées au composant client (aucun schéma Zod dans le navigateur). */
export async function ExperiencePage({ locale, facet }: { locale: Locale; facet: FacetId | null }) {
  const t = await getTranslations({ locale, namespace: 'experience' });
  const tm = await getTranslations({ locale, namespace: 'meta' });
  const facets = facetViews(locale);
  const white = whiteLightView(locale);

  const to = await getTranslations({ locale, namespace: 'opening' });
  const projects = projectViews(locale);
  const notes = profile.notes.map((n) => ({ label: t(`notes.${n.key}`), value: n.value[locale] }));
  const projectPaths = Object.fromEntries(projects.map((p) => [p.slug, projectPath(locale, p.slug)]));

  const titles = Object.fromEntries([
    ['white', tm('homeTitle')],
    ...facets.map((f) => [f.id, tm('facetTitle', { facet: f.label })]),
  ]) as Record<FacetId | 'white', string>;

  return (
    <>
      <Experience
        initialFacet={facet}
        facets={facets}
        white={white}
        projects={projects}
        notes={notes}
        projectPaths={projectPaths}
        identity={{ name: profile.name, title: profile.title[locale], hook: profile.hook[locale] }}
        links={{
          projects: '#projets',
          allProjects: routePath(locale, '/projets'),
          cv: cvPath(locale),
          contact: '#contact',
          quickRead: routePath(locale, '/lecture'),
        }}
        titles={titles}
        labels={{
          selector: t('selector'),
          selectorHint: t('selectorHint'),
          projectsCta: t('projectsCta'),
          cvCta: t('cvCta'),
          contactCta: t('contactCta'),
          proofs: t('proofs'),
          spectrumTitle: t('spectrumTitle'),
          spectrumIntro: t('spectrumIntro'),
          levels: { coeur: t('levels.coeur'), signature: t('levels.signature'), levier: t('levels.levier'), reflexe: t('levels.reflexe') },
          tools: t('tools'),
          projectsTitle: t('projectsTitle'),
          projectsIntro: t('projectsIntro'),
          projectsAll: t('projectsAll'),
          readingAs: t.raw('readingAs') as string,
          status: {
            production: t('status.production'),
            recherche: t('status.recherche'),
            academique: t('status.academique'),
            personnel: t('status.personnel'),
            termine: t('status.termine'),
          },
          code: t('code'),
          demo: t('demo'),
          open: t('open'),
          skip: to('skip'),
          openingLabel: to.raw('label') as string,
          stageCaption: locale === 'fr' ? 'Fig. 1 — prisme, 6 faces' : 'Fig. 1 — prism, 6 faces',
        }}
      />
      <PathSection locale={locale} />
      <ContactSection locale={locale} />
    </>
  );
}

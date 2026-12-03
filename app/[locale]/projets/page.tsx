import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ProjectsFilter } from '@/components/projects/ProjectsFilter';
import { FACET_IDS, type Locale } from '@/content/schema';
import { orderProjects, tintVar } from '@/lib/facet';
import { projectPath, routePath } from '@/lib/paths';
import { facetViews, projectViews } from '@/lib/view';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = (await params) as { locale: Locale };
  const t = await getTranslations({ locale, namespace: 'meta' });
  return {
    title: t('projectsTitle'),
    description: t('projectsDescription'),
    alternates: { canonical: routePath(locale, '/projets'), languages: { fr: routePath('fr', '/projets'), en: routePath('en', '/projets') } },
  };
}

/** Index de tous les projets, filtrable par angle (conception 3.1). */
export default async function ProjectsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = (await params) as { locale: Locale };
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'projects' });
  const te = await getTranslations({ locale, namespace: 'experience' });
  const facets = facetViews(locale);
  const projects = orderProjects(projectViews(locale), null);

  return (
    <div className="page shell">
      <header className="section-head">
        <p className="mono coord">B · 01</p>
        <h1 className="section-title display">{t('title')}</h1>
        <p className="dim">{t('intro')}</p>
      </header>
      <ProjectsFilter
        facets={facets.map((f) => ({ id: f.id, label: f.label, tint: tintVar(f.id) }))}
        label={t('filter')}
        all={t('all')}
        targetId="projects-root"
      />
      <p className="mono proj-count" aria-live="polite">
        {t('count', { count: projects.length })}
      </p>
      <div id="projects-root">
      <ul className="project-grid projects-index">
        {projects.map((p) => (
          <li
            key={p.slug}
            className="card corners"
            id={p.slug}
            {...Object.fromEntries(FACET_IDS.map((f) => [`data-w-${f}`, p.weights[f]]))}
          >
            <div className="card-top mono">
              <span>
                {te(`status.${p.status}`)}
                {p.period ? ` · ${p.period}` : ''}
              </span>
            </div>
            <h2 className="card-title">
              <a href={projectPath(locale, p.slug)} className="card-link">
                {p.title}
              </a>
            </h2>
            <p className="card-one">{p.oneLiner}</p>
            <p className="dim" style={{ fontSize: '0.9375rem' }}>
              {p.role}
            </p>
            <ul className="band-tools">
              {facets
                .filter((f) => p.weights[f.id] > 0)
                .sort((a, b) => p.weights[b.id] - p.weights[a.id])
                .map((f) => (
                  <li key={f.id} className="tag" style={{ borderColor: tintVar(f.id), color: tintVar(f.id) }}>
                    {f.label} {'●'.repeat(p.weights[f.id])}
                  </li>
                ))}
            </ul>
            <p className="mono faint">{p.stack.join(' · ')}</p>
            {p.team && <p className="faint">{p.team}</p>}
            <p className="card-links">
              {p.links.code?.map((c) => (
                <a key={c} className="link" href={c} rel="noopener">
                  {c.replace('https://github.com/', '')} ↗
                </a>
              ))}
              {p.links.demo && (
                <a className="link" href={p.links.demo} rel="noopener">
                  {te('demo')} ↗
                </a>
              )}
            </p>
          </li>
        ))}
      </ul>
      </div>
    </div>
  );
}

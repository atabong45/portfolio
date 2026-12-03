import { getTranslations } from 'next-intl/server';
import { Blueprint } from '@/components/xray/Blueprint';
import { FACET_IDS, type FacetId, type Locale } from '@/content/schema';
import { orderProjects, tintVar } from '@/lib/facet';
import { projectPath, routePath } from '@/lib/paths';
import { facetViews, projectViews } from '@/lib/view';

/** Nombre de cartes visibles sur l'accueil ; les autres sont dans /projets (conception 3.2, bloc 3). */
export const HOME_PROJECT_LIMIT = 6;

/** Ordre des projets de chaque vue (slugs), transmis à Experience pour réordonner ce DOM sans le réhydrater. */
export function projectOrders(locale: Locale): Record<FacetId | 'white', string[]> {
  const projects = projectViews(locale);
  const orders = { white: orderProjects(projects, null).map((p) => p.slug) } as Record<FacetId | 'white', string[]>;
  for (const id of FACET_IDS) orders[id] = orderProjects(projects, id).map((p) => p.slug);
  return orders;
}

/**
 * Projets de l'accueil. Composant serveur : toutes les cartes sont dans le HTML, dans l'ordre de la vue courante.
 * Ce qui dépend de la facette (lecture « sous l'angle », pondérations, cartes hors sujet) est stylé en CSS à partir
 * de data-facet ; au changement de facette, Experience réordonne seulement les nœuds.
 */
export async function ProjectsSection({ locale, facet }: { locale: Locale; facet: FacetId | null }) {
  const t = await getTranslations({ locale, namespace: 'experience' });
  const facets = facetViews(locale);
  const projects = orderProjects(projectViews(locale), facet);
  const total = projects.length;

  return (
    <section id="projets" className="section shell" aria-labelledby="projets-title">
      <header className="section-head">
        <p className="mono coord">A · 02</p>
        <h2 id="projets-title" className="section-title display">
          {t('projectsTitle')}
        </h2>
        <p className="dim">
          {t('projectsIntro')}{' '}
          <a className="link" href={routePath(locale, '/projets')} style={{ color: 'var(--color-paper)' }}>
            {t('projectsAll', { count: total })} →
          </a>
        </p>
      </header>
      <ul className="project-grid" data-limit={HOME_PROJECT_LIMIT}>
        {projects.map((p, i) => (
          <li
            key={p.slug}
            className="card corners xray"
            data-flip-id={p.slug}
            data-rank={i}
            data-extra={i >= HOME_PROJECT_LIMIT}
            {...Object.fromEntries(FACET_IDS.map((f) => [`data-w-${f}`, p.weights[f]]))}
          >
            <div className="card-top mono">
              <span>
                {t(`status.${p.status}`)}
                {p.period ? ` · ${p.period}` : ''}
              </span>
              <span className="weights" aria-hidden="true">
                {facets.map((f) => (
                  <i key={f.id} data-f={f.id} style={{ height: `${Math.max(p.weights[f.id], 0.25) * 33}%`, ['--sw' as string]: tintVar(f.id) }} />
                ))}
              </span>
            </div>
            <h3 className="card-title">
              <a href={projectPath(locale, p.slug)} className="card-link">
                {p.title}
              </a>
            </h3>
            <p className="card-one">{p.oneLiner}</p>
            {facets
              .filter((f) => p.readings[f.id])
              .map((f) => (
                <p key={f.id} className="card-reading" data-f={f.id}>
                  <span className="mono">{t('readingAs', { facet: f.label })}</span>
                  {p.readings[f.id]}
                </p>
              ))}
            {p.keyFigures.length > 0 && (
              <dl className="card-figures">
                {p.keyFigures.map((k) => (
                  <div className="card-figure" key={k.value + k.label}>
                    <dt>
                      <b>{k.value}</b>
                    </dt>
                    <dd>
                      <span>{k.label}</span>
                    </dd>
                  </div>
                ))}
              </dl>
            )}
            <p className="mono faint">{p.stack.join(' · ')}</p>
            <p className="card-links">
              <a className="link" href={projectPath(locale, p.slug)}>
                {t('open')} →
              </a>
              {p.links.code?.[0] && (
                <a className="link" href={p.links.code[0]} rel="noopener">
                  {t('code')} ↗
                </a>
              )}
              {p.links.demo && (
                <a className="link" href={p.links.demo} rel="noopener">
                  {t('demo')} ↗
                </a>
              )}
            </p>
            <div className="xray-plan card-plan" inert>
              <Blueprint plan={p.plan} />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

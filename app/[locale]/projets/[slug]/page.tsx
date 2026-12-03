import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ExplodedView } from '@/components/exploded/ExplodedView';
import { ReadingTabs, type Reading } from '@/components/projects/ReadingTabs';
import { JsonLd } from '@/components/ui/JsonLd';
import { Blueprint } from '@/components/xray/Blueprint';
import { projects as allProjects } from '@/content';
import { LOCALES, type Locale } from '@/content/schema';
import { orderProjects, tintVar } from '@/lib/facet';
import { projectPath, routePath } from '@/lib/paths';
import { projectJsonLd, fitDescription } from '@/lib/seo';
import { facetViews, planFor, projectDetail, projectViews } from '@/lib/view';

export const dynamicParams = false;

export function generateStaticParams() {
  return LOCALES.flatMap((locale) => allProjects.map((p) => ({ locale, slug: p.slug })));
}

type Params = { params: Promise<{ locale: string; slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale, slug } = (await params) as { locale: Locale; slug: string };
  const p = projectViews(locale).find((x) => x.slug === slug);
  if (!p) return {};
  const t = await getTranslations({ locale, namespace: 'project' });
  return {
    title: t('metaTitle', { project: p.title }),
    description: fitDescription([p.oneLiner, p.role]),
    alternates: {
      canonical: projectPath(locale, slug),
      languages: { fr: projectPath('fr', slug), en: projectPath('en', slug) },
    },
  };
}

/** Fiche projet : en-tête, plan, vue éclatée, lectures par angle, puis problème, travail, décisions, résultats et limites. */
export default async function ProjectPage({ params }: Params) {
  const { locale, slug } = (await params) as { locale: Locale; slug: string };
  const ordered = orderProjects(projectViews(locale), null);
  const index = ordered.findIndex((p) => p.slug === slug);
  const p = ordered[index];
  if (!p) notFound();
  setRequestLocale(locale);

  const t = await getTranslations({ locale, namespace: 'project' });
  const te = await getTranslations({ locale, namespace: 'experience' });
  const facets = facetViews(locale);
  const next = ordered[(index + 1) % ordered.length]!;
  const plan = planFor(p.layers, false, p.title);
  const media = p.media[0];
  const detail = projectDetail(locale, slug)!;
  const ld = projectJsonLd(locale, slug);

  const readings: Reading[] = facets
    .filter((f) => p.readings[f.id])
    .sort((a, b) => p.weights[b.id] - p.weights[a.id])
    .map((f) => ({ id: f.id, label: f.label, text: p.readings[f.id]!, tint: tintVar(f.id) }));

  return (
    <article className="project">
      {ld && <JsonLd data={ld} />}
      <div className="page shell" style={{ paddingBottom: 0 }}>
        <nav className="mono faint breadcrumb" aria-label={t('breadcrumb')}>
          <Link href={routePath(locale, '/projets')} className="link">
            {t('breadcrumb')}
          </Link>{' '}
          / <span aria-current="page">{p.title}</span>
        </nav>

        <header className="project-head">
          <p className="mono coord">
            B · 01 · {te(`status.${p.status}`)}
            {p.period ? ` · ${p.period}` : ''}
          </p>
          <h1 className="project-title display">{p.title}</h1>
          <p className="project-lead">{p.oneLiner}</p>
          <p className="dim">
            {p.role}
            {p.team ? ` ${p.team}` : ''}
          </p>
          {p.keyFigures.length > 0 && (
            <dl className="card-figures project-figures" aria-label={t('keyFigures')}>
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
          <p className="mono faint">{p.stack.join(' · ')}</p>
        </header>

        <figure className="project-figure">
          <div className="xray corners figure-frame">
            <div className="surface">
              {media ? (
                <Image
                  src={media.src}
                  alt={media.alt}
                  fill
                  priority
                  sizes="(max-width: 900px) 100vw, 1392px"
                  className="surface-img"
                />
              ) : (
                <div className="cover" aria-hidden="true">
                  <span className="display">{p.title}</span>
                </div>
              )}
            </div>
            <div className="xray-plan" inert>
              <Blueprint plan={plan} title={p.title} />
            </div>
          </div>
          <figcaption className="mono faint">
            {t('figure')}
            {media ? ` ${t('credit', { credit: media.credit })}` : ''}
          </figcaption>
        </figure>
      </div>

      <ExplodedView
        id={`eclatee-${p.slug}`}
        layers={p.layers}
        labels={{ title: t('explodedTitle'), hint: t('explodedHint'), layer: t('layer') }}
      />

      <section className="shell section" style={{ paddingTop: 0 }}>
        <ReadingTabs readings={readings} title={t('readings')} />
        <details className="arch-text">
          <summary className="mono">{t('archText')}</summary>
          <ol>
            {p.layers.map((l, i) => (
              <li key={l.id}>
                <h3>
                  {String(i + 1).padStart(2, '0')} · {l.title}
                </h3>
                <ul>
                  {l.components.map((c) => (
                    <li key={c.name}>
                      {c.name}
                      {c.note ? ` : ${c.note}` : ''}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        </details>
      </section>

      <section className="shell section proj-body" aria-label={p.title} style={{ paddingTop: 0 }}>
        <div className="proj-block">
          <h2 className="mono">{t('problem')}</h2>
          <p>{detail.problem}</p>
        </div>
        <div className="proj-block">
          <h2 className="mono">{t('work')}</h2>
          <p>{detail.work}</p>
        </div>
        {detail.decisions.length > 0 && (
          <div className="proj-block">
            <h2 className="mono">{t('decisions')}</h2>
            <div className="decisions">
              {detail.decisions.map((d) => (
                <div className="decision" key={d.title}>
                  <h3>{d.title}</h3>
                  <dl>
                    <dt className="mono">{t('choice')}</dt>
                    <dd>{d.choice}</dd>
                    <dt className="mono">{t('why')}</dt>
                    <dd>{d.why}</dd>
                  </dl>
                </div>
              ))}
            </div>
          </div>
        )}
        {detail.results && (
          <div className="proj-block">
            <h2 className="mono">{t('results')}</h2>
            <p>{detail.results}</p>
          </div>
        )}
        {detail.limits && (
          <div className="proj-block">
            <h2 className="mono">{t('limits')}</h2>
            <p>{detail.limits}</p>
          </div>
        )}
      </section>

      <nav className="shell next-project" aria-label={t('next')}>
        <p className="mono faint">{t('next')}</p>
        <Link href={projectPath(locale, next.slug)} className="display link">
          {next.title} →
        </Link>
      </nav>
    </article>
  );
}

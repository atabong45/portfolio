import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { PrintButton } from '@/components/ui/PrintButton';
import { profile, timeline, whiteLight } from '@/content';
import type { Locale } from '@/content/schema';
import { orderProjects } from '@/lib/facet';
import { cvPath, facetPath, routePath } from '@/lib/paths';
import { facetViews, projectViews } from '@/lib/view';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = (await params) as { locale: Locale };
  const t = await getTranslations({ locale, namespace: 'meta' });
  return {
    title: t('quickReadTitle'),
    description: t('quickReadDescription'),
    alternates: { canonical: routePath(locale, '/lecture'), languages: { fr: routePath('fr', '/lecture'), en: routePath('en', '/lecture') } },
  };
}

/** Lecture rapide : une colonne, sans animation, imprimable (conception 3.5). */
export default async function QuickRead({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = (await params) as { locale: Locale };
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'quickRead' });
  const te = await getTranslations({ locale, namespace: 'experience' });
  const facets = facetViews(locale);
  const proofs = [
    ...whiteLight.proofs.map((p) => ({ value: p.value, label: p.label[locale] })),
    ...facets.flatMap((f) => f.proofs).filter((p) => ['2,18 %', '117', '99 %'].includes(p.value)),
  ];
  const projects = orderProjects(projectViews(locale), null).slice(0, 5);

  return (
    <article className="page shell">
      <div className="qr">
        <div>
          <p className="mono coord">C · 01 · {t('title')}</p>
          <h1 className="section-title display" style={{ marginTop: 12 }}>
            {profile.name}
          </h1>
          <p className="dim" style={{ marginTop: 8 }}>
            {profile.title[locale]}
          </p>
          <p className="display" style={{ fontStyle: 'italic', fontSize: '1.75rem', lineHeight: 1.2, marginTop: 20 }}>
            {profile.hook[locale]}
          </p>
          <p style={{ marginTop: 20 }}>
            <a className="link" href={`mailto:${profile.email}`}>
              {profile.email}
            </a>{' '}
            · <a className="link" href={profile.whatsapp.href}>WhatsApp {profile.whatsapp.display}</a> ·{' '}
            <a className="link" href={profile.github}>
              github.com/atabong45
            </a>{' '}
            · {profile.location[locale]}
          </p>
          <p className="dim">{profile.availability[locale]}</p>
          <p className="no-print" style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 20 }}>
            <a className="btn btn-primary" href={cvPath(locale)}>
              {te('cvCta')}
            </a>
            <PrintButton label={t('print')} />
            <a className="btn" href={facetPath(locale, null)}>
              {t('back')}
            </a>
          </p>

          <h2 className="mono">{t('summary')}</h2>
          <p>{profile.summary[locale]}</p>

          <h2 className="mono">{t('proofs')}</h2>
          <ul className="figs">
            {proofs.map((p) => (
              <li key={p.value + p.label}>
                <b style={{ fontFamily: 'var(--font-mono)', fontWeight: 400 }}>{p.value}</b> <span className="dim">{p.label}</span>
              </li>
            ))}
          </ul>

          <h2 className="mono">{t('projects')}</h2>
          <ul style={{ display: 'grid', gap: 8 }}>
            {projects.map((p) => (
              <li key={p.slug}>
                <b>{p.title}</b> <span className="dim">— {p.oneLiner}</span>
              </li>
            ))}
          </ul>

          <h2 className="mono">{te('experience')}</h2>
          <ul>
            {timeline.experience.map((e) => (
              <li className="entry" key={e.org + e.period}>
                <span className="entry-period">{e.period}</span>
                <div>
                  <p className="entry-title">
                    {e.role[locale]} · {e.org}
                  </p>
                  <ul>
                    {e.points.map((p) => (
                      <li key={p.fr}>{p[locale]}</li>
                    ))}
                  </ul>
                </div>
              </li>
            ))}
          </ul>

          <h2 className="mono">{te('education')}</h2>
          <ul>
            {timeline.education.map((e) => (
              <li className="entry" key={e.period}>
                <span className="entry-period">{e.period}</span>
                <div>
                  <p className="entry-title">{e.title[locale]}</p>
                  <p className="entry-org">
                    {e.place}
                    {e.note ? ` · ${e.note[locale]}` : ''}
                  </p>
                </div>
              </li>
            ))}
          </ul>

          <h2 className="mono">{te('certifications')}</h2>
          <ul>
            {timeline.certifications.map((c) => (
              <li key={c.title}>
                {c.title} · {c.issuer}, {c.year}
              </li>
            ))}
          </ul>
        </div>
        <figure className="qr-photo">
          <picture>
            <source type="image/avif" srcSet={`${profile.photo.base}-480.avif 480w, ${profile.photo.base}-960.avif 960w`} sizes="260px" />
            <img
              src={`${profile.photo.base}-480.webp`}
              srcSet={`${profile.photo.base}-480.webp 480w, ${profile.photo.base}-960.webp 960w`}
              sizes="260px"
              width={480}
              height={542}
              alt={profile.photo.alt[locale]}
              loading="lazy"
              decoding="async"
            />
          </picture>
        </figure>
      </div>
    </article>
  );
}

import { getTranslations } from 'next-intl/server';
import { timeline } from '@/content';
import type { Locale } from '@/content/schema';

export async function PathSection({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: 'experience' });
  return (
    <section id="parcours" className="section shell" aria-labelledby="parcours-title">
      <header className="section-head">
        <p className="mono coord">A · 04</p>
        <h2 id="parcours-title" className="section-title display">
          {t('pathTitle')}
        </h2>
      </header>
      <div className="path-grid">
        <div className="path-col">
          <h3 className="mono">{t('experience')}</h3>
          <ol>
            {timeline.experience.map((e) => (
              <li className="entry" key={e.org + e.period}>
                <span className="entry-period">{e.period}</span>
                <div>
                  <p className="entry-title">{e.role[locale]}</p>
                  <p className="entry-org">
                    {e.org}
                    {e.place ? ` · ${e.place[locale]}` : ''}
                  </p>
                  <ul>
                    {e.points.map((p) => (
                      <li key={p.fr}>{p[locale]}</li>
                    ))}
                  </ul>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <div className="path-col">
          <h3 className="mono">{t('education')}</h3>
          <ol>
            {timeline.education.map((e) => (
              <li className="entry" key={e.period}>
                <span className="entry-period">{e.period}</span>
                <div>
                  <p className="entry-title">{e.title[locale]}</p>
                  <p className="entry-org">{e.place}</p>
                  {e.note && (
                    <ul>
                      <li>{e.note[locale]}</li>
                    </ul>
                  )}
                </div>
              </li>
            ))}
          </ol>
          <h3 className="mono" style={{ marginTop: 40 }}>
            {t('certifications')}
          </h3>
          <ul>
            {timeline.certifications.map((c) => (
              <li className="entry" key={c.title}>
                <span className="entry-period">{c.year}</span>
                <div>
                  <p className="entry-title">{c.title}</p>
                  <p className="entry-org">
                    {c.issuer} ·{' '}
                    <a className="link" href={c.verify} rel="noopener" style={{ color: 'var(--color-paper)' }}>
                      {t('verify')} ↗
                    </a>
                  </p>
                </div>
              </li>
            ))}
          </ul>
          <h3 className="mono" style={{ marginTop: 40 }}>
            {t('publications')}
          </h3>
          <ul>
            {timeline.publications.map((p) => (
              <li className="entry" key={p.title.fr}>
                <span className="entry-period">—</span>
                <div>
                  <p className="entry-title">{p.title[locale]}</p>
                  <p className="entry-org">{p.status[locale]}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

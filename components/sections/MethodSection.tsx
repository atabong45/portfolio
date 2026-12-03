import { getTranslations } from 'next-intl/server';
import type { Locale } from '@/content/schema';
import { projectPath } from '@/lib/paths';
import { methodViews } from '@/lib/view';

/** « Comment je conçois » : six étapes, chacune prouvée par un projet (conception 3.2, bloc 4 ; 8.6). */
export async function MethodSection({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: 'method' });
  const steps = methodViews(locale);
  return (
    <section id="methode" className="section shell" aria-labelledby="methode-title">
      <header className="section-head">
        <p className="mono coord">A · 03</p>
        <h2 id="methode-title" className="section-title display">
          {t('title')}
        </h2>
        <p className="dim">{t('intro')}</p>
      </header>
      <ol className="method">
        {steps.map((s, i) => (
          <li key={s.id} className="method-step">
            <span className="method-n mono" aria-hidden="true">
              {String(i + 1).padStart(2, '0')}
            </span>
            <div>
              <h3 className="method-title">{s.title}</h3>
              <p className="dim">{s.text}</p>
            </div>
            <p className="method-proof">
              <span className="mono faint">{t('proof')}</span>
              {s.proof}{' '}
              <a className="link" href={projectPath(locale, s.project.slug)}>
                {s.project.title} →
              </a>
            </p>
          </li>
        ))}
      </ol>
    </section>
  );
}

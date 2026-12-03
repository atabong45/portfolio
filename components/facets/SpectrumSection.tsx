import { getTranslations } from 'next-intl/server';
import type { Locale } from '@/content/schema';
import { tintVar } from '@/lib/facet';
import { facetViews, type FacetView } from '@/lib/view';

const LEVEL_RANK: Record<FacetView['level'], number> = { coeur: 0, signature: 1, levier: 2, reflexe: 3 };

/**
 * Le spectre (conception 3.2, bloc 2). Composant serveur : jamais hydraté. La facette active est portée par
 * l'attribut data-facet de l'accueil et stylée en CSS ; les liens de facette sont interceptés par Experience.
 */
export async function SpectrumSection({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: 'experience' });
  const bands = [...facetViews(locale)].sort((a, b) => LEVEL_RANK[a.level] - LEVEL_RANK[b.level] || a.face - b.face);
  return (
    <section id="spectre" className="section shell" aria-labelledby="spectre-title">
      <header className="section-head">
        <p className="mono coord">A · 01</p>
        <h2 id="spectre-title" className="section-title display">
          {t('spectrumTitle')}
        </h2>
        <p className="dim">{t('spectrumIntro')}</p>
      </header>
      <ul className="bands">
        {bands.map((f) => (
          <li key={f.id} className="band" data-f={f.id} style={{ ['--sw' as string]: tintVar(f.id) }}>
            <span className="band-bar" aria-hidden="true" />
            <div className="band-name">
              <span className="mono faint">{t(`levels.${f.level}`)}</span>
              <a href={f.path} data-facet-link={f.id} className="link">
                {f.label}
              </a>
            </div>
            <div>
              <p className="band-principle">{f.principle}</p>
              <ul className="band-highlights">
                {f.highlights.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
            </div>
            <div>
              <p className="mono faint" style={{ marginBottom: 10 }}>
                {t('tools')}
              </p>
              <ul className="band-tools">
                {f.tools.map((tool) => (
                  <li key={tool} className="tag">
                    {tool}
                  </li>
                ))}
              </ul>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

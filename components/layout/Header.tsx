import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import type { Locale } from '@/content/schema';
import { tintVar } from '@/lib/facet';
import { facetPath, homeAnchor, routePath } from '@/lib/paths';
import { facetViews, profile, whiteLightView } from '@/lib/view';
import { LocaleSwitch } from './LocaleSwitch';
import { Monogram } from './Monogram';
import { XrayToggle } from '@/components/xray/XrayToggle';

export async function Header({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: 'nav' });
  const facets = facetViews(locale);
  const white = whiteLightView(locale);
  const other: Locale = locale === 'fr' ? 'en' : 'fr';
  const quick = routePath(locale, '/lecture');
  const switchProps = { title: t('switchLocaleLabel'), fallback: facetPath(other, null), hrefLang: other };

  return (
    <header className="site-header">
      <div className="shell">
        <Link href={routePath(locale, '/')} className="monogram" aria-label={`${profile.name}, ${t('home')}`}>
          <Monogram />
          <span>{profile.name}</span>
        </Link>

        <nav className="nav" aria-label={t('main')}>
          <details className="view-as">
            <summary>{t('viewAs')}</summary>
            <div className="view-as-menu">
              <a href={white.path} data-facet-link="">
                <span className="swatch" aria-hidden="true" />
                {white.label}
              </a>
              {facets.map((f) => (
                <a key={f.id} href={f.path} data-facet-link={f.id} style={{ ['--sw' as string]: tintVar(f.id) }}>
                  <span className="swatch" aria-hidden="true" />
                  {f.label}
                </a>
              ))}
            </div>
          </details>
          <Link href={routePath(locale, '/projets')}>{t('projects')}</Link>
          <a href={homeAnchor(locale, 'parcours')}>{t('path')}</a>
          <a href={homeAnchor(locale, 'contact')}>{t('contact')}</a>
          <XrayToggle label={t('xray')} hint={t('xrayHint')} />
          <Link href={quick} className="nav-pill">
            {t('quickRead')}
          </Link>
          <LocaleSwitch label={other.toUpperCase()} {...switchProps} />
        </nav>

        <div className="nav-mobile">
          <XrayToggle label={t('xray')} hint={t('xrayHint')} />
          <details>
            <summary>{t('menu')}</summary>
            <div className="mobile-sheet">
              <a href={white.path} data-facet-link="">
                {white.label}
              </a>
              {facets.map((f) => (
                <a key={f.id} href={f.path} data-facet-link={f.id}>
                  {t('viewAs')} {f.label}
                </a>
              ))}
              <Link href={routePath(locale, '/projets')}>{t('projects')}</Link>
              <a href={homeAnchor(locale, 'parcours')}>{t('path')}</a>
              <a href={homeAnchor(locale, 'contact')}>{t('contact')}</a>
              <Link href={quick}>{t('quickRead')}</Link>
              <LocaleSwitch label={t('switchLocale')} {...switchProps} />
            </div>
          </details>
        </div>
      </div>
    </header>
  );
}

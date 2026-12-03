import { getLocale, getTranslations } from 'next-intl/server';
import type { Locale } from '@/content/schema';
import { facetPath, routePath } from '@/lib/paths';

export default async function NotFound() {
  const locale = (await getLocale()) as Locale;
  const t = await getTranslations({ locale, namespace: 'notFound' });
  const tq = await getTranslations({ locale, namespace: 'nav' });
  return (
    <div className="page shell">
      <p className="mono coord">404</p>
      <h1 className="section-title display" style={{ marginTop: 12 }}>
        {t('title')}
      </h1>
      <p className="dim" style={{ marginTop: 16, maxWidth: '52ch' }}>
        {t('body')}
      </p>
      <p style={{ display: 'flex', gap: 12, marginTop: 28, flexWrap: 'wrap' }}>
        <a className="btn btn-primary" href={facetPath(locale, null)}>
          {t('home')}
        </a>
        <a className="btn" href={routePath(locale, '/lecture')}>
          {tq('quickRead')}
        </a>
      </p>
    </div>
  );
}

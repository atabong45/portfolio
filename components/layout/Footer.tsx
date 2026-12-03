import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import type { Locale } from '@/content/schema';
import { routePath } from '@/lib/paths';
import { profile } from '@/lib/view';
import { TierSwitch } from './TierSwitch';

export async function Footer({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: 'footer' });
  const te = await getTranslations({ locale, namespace: 'experience' });
  const labels = {
    tier: t('tier'),
    auto: t('auto'),
    tiers: { c: t('tiers.c'), l: t('tiers.l'), t: t('tiers.t') },
    downgraded: te('downgraded'),
  };

  return (
    <footer className="site-footer">
      <div className="shell">
        <div className="cartouche">
          <div>
            <span className="mono">{t('project')}</span>
            <span className="cartouche-value">{t('projectValue')}</span>
          </div>
          <div>
            <span className="mono">{t('scale')}</span>
            <span className="cartouche-value">1:1</span>
          </div>
          <div>
            <span className="mono">{t('revision')}</span>
            <span className="cartouche-value">2026-12</span>
          </div>
          <div>
            <span className="mono">{t('drawnBy')}</span>
            <span className="cartouche-value">{profile.initials}</span>
          </div>
          <div>
            <span className="mono">{t('source')}</span>
            <a className="cartouche-value link" href={profile.siteRepo} rel="noopener">
              github.com/atabong45/portfolio
            </a>
          </div>
          <div>
            <span className="mono">Contact</span>
            <a className="cartouche-value link" href={`mailto:${profile.email}`}>
              {profile.email}
            </a>
          </div>
        </div>
        <div className="footer-row">
          <TierSwitch labels={labels} />
          <Link href={routePath(locale, '/mentions')} className="link">
            {t('legal')}
          </Link>
        </div>
      </div>
    </footer>
  );
}

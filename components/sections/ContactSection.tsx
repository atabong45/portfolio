import { getTranslations } from 'next-intl/server';
import { profile } from '@/content';
import type { Locale } from '@/content/schema';
import { CopyButton } from '@/components/ui/CopyButton';

export async function ContactSection({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: 'experience' });
  return (
    <section id="contact" className="section shell" aria-labelledby="contact-title">
      <header className="section-head">
        <p className="mono coord">A · 05</p>
        <h2 id="contact-title" className="section-title display">
          {t('contactTitle')}
        </h2>
        <p className="dim">
          {t('contactIntro')} {profile.availability[locale]}
        </p>
      </header>
      <a className="contact-big link" href={`mailto:${profile.email}`}>
        {profile.email}
      </a>
      <div className="contact-row">
        <CopyButton value={profile.email} label={t('copy')} done={t('copied')} />
        <a className="btn" href={profile.whatsapp.href} rel="noopener">
          {t('whatsapp')} · {profile.whatsapp.display}
        </a>
        <a className="btn" href={profile.github} rel="noopener">
          GitHub ↗
        </a>
        {profile.linkedin && (
          <a className="btn" href={profile.linkedin} rel="noopener">
            LinkedIn ↗
          </a>
        )}
      </div>
      <p className="mono faint" style={{ marginTop: 24 }}>
        {profile.location[locale]}
      </p>
    </section>
  );
}

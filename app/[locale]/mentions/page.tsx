import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { profile } from '@/content';
import type { Locale } from '@/content/schema';
import { routePath } from '@/lib/paths';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = (await params) as { locale: Locale };
  const t = await getTranslations({ locale, namespace: 'meta' });
  return {
    title: t('legalTitle'),
    robots: { index: false },
    alternates: { canonical: routePath(locale, '/mentions') },
  };
}

const TEXT = {
  fr: {
    editor: 'Éditeur',
    editorBody: `Ce site est édité à titre personnel par ${profile.fullName}, ${profile.location.fr}. Contact : `,
    host: 'Hébergement',
    hostBody: 'Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis.',
    privacy: 'Confidentialité',
    privacyBody:
      'Ce site ne dépose aucun cookie de suivi. Un réglage d’affichage (niveau d’expérience) peut être conservé dans le stockage local de votre navigateur ; il ne quitte pas votre appareil.',
    assistant: 'Assistant du portfolio',
    assistantBody:
      'Les questions posées dans le champ libre de l’assistant sont envoyées, le temps d’une réponse, à un modèle de langage fourni par Google (API Gemini). Ce site ne conserve pas vos messages : seuls des compteurs techniques (nombre d’appels, durée, statut) sont journalisés. Pour les visiteurs de l’Union européenne, de l’Espace économique européen, de la Suisse et du Royaume-Uni, le champ libre est désactivé et l’assistant ne propose que des questions préécrites, sans aucun envoi à ce modèle.',
    code: 'Code source',
    codeBody: 'Le code de ce site est public : ',
  },
  en: {
    editor: 'Publisher',
    editorBody: `This site is published personally by ${profile.fullName}, ${profile.location.en}. Contact: `,
    host: 'Hosting',
    hostBody: 'Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, United States.',
    privacy: 'Privacy',
    privacyBody:
      'This site sets no tracking cookies. A display setting (experience level) may be kept in your browser’s local storage; it never leaves your device.',
    assistant: 'Portfolio assistant',
    assistantBody:
      'Questions typed in the assistant’s free-text field are sent, for the time of one answer, to a language model provided by Google (Gemini API). This site does not keep your messages: only technical counters (number of calls, duration, status) are logged. For visitors in the European Union, the European Economic Area, Switzerland and the United Kingdom, the free-text field is disabled and the assistant only offers pre-written questions, with nothing sent to that model.',
    code: 'Source code',
    codeBody: 'The code of this site is public: ',
  },
} as const;

export default async function Legal({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = (await params) as { locale: Locale };
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'legal' });
  const x = TEXT[locale];
  return (
    <article className="page shell">
      <header className="section-head">
        <p className="mono coord">D · 01</p>
        <h1 className="section-title display">{t('title')}</h1>
      </header>
      <div className="prose">
        <h2>{x.editor}</h2>
        <p>
          {x.editorBody}
          <a href={`mailto:${profile.email}`}>{profile.email}</a>.
        </p>
        <h2>{x.host}</h2>
        <p>{x.hostBody}</p>
        <h2>{x.privacy}</h2>
        <p>{x.privacyBody}</p>
        <h2>{x.assistant}</h2>
        <p>{x.assistantBody}</p>
        <h2>{x.code}</h2>
        <p>
          {x.codeBody}
          <a href={profile.siteRepo}>{profile.siteRepo.replace('https://', '')}</a>.
        </p>
      </div>
    </article>
  );
}

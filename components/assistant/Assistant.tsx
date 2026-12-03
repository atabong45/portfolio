import { getTranslations } from 'next-intl/server';
import { presets } from '@/content/assistant';
import { facets, profile, projects } from '@/content';
import type { Locale } from '@/content/schema';
import { facetPath, homeAnchor, projectPath, routePath } from '@/lib/paths';
import { ACTION_TYPES } from '@/lib/assistant/schema';
import { AssistantLauncher } from './AssistantLauncher';
import type { AssistantData } from './types';

/** Prépare, côté serveur, tout ce dont l'assistant a besoin : libellés, questions suggérées, cibles d'actions. */
export async function Assistant({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: 'assistant' });
  const data: AssistantData = {
    locale,
    email: profile.email,
    cv: profile.cv[locale],
    quickRead: routePath(locale, '/lecture'),
    contact: homeAnchor(locale, 'contact'),
    facets: Object.fromEntries(facets.map((f) => [f.id, { label: f.label[locale], href: facetPath(locale, f.id) }])),
    projects: Object.fromEntries(projects.map((p) => [p.slug, { label: p.title[locale], href: projectPath(locale, p.slug) }])),
    labels: {
      launch: t('launch'),
      tip: t('tip'),
      title: t('title'),
      close: t('close'),
      intro: t('intro'),
      suggested: t('suggested'),
      placeholder: t('placeholder'),
      send: t('send'),
      thinking: t('thinking'),
      presetOnly: t('presetOnly'),
      you: t('you'),
      assistant: t('assistant'),
      unknown: t('unknown'),
      wait: t('wait'),
      moreQuestions: t('moreQuestions'),
      counter: t('counter', { n: '{n}', max: '{max}' }),
      actions: Object.fromEntries(ACTION_TYPES.map((a) => [a, t(`actions.${a}`, { target: '{target}' })])) as AssistantData['labels']['actions'],
    },
    presets: presets.map((p) => ({ id: p.id, question: p.question[locale], answer: p.answer[locale], actions: p.actions })),
  };
  return <AssistantLauncher data={data} />;
}

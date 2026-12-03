import type { AssistantAction } from '@/lib/assistant/schema';

/** Cible résolue d'une action : libellé et lien déjà localisés (calculés côté serveur, aucune logique de chemin côté client). */
export type Target = { label: string; href: string };

export type AssistantData = {
  locale: 'fr' | 'en';
  email: string;
  cv: string;
  quickRead: string;
  contact: string;
  facets: Record<string, Target>;
  projects: Record<string, Target>;
  labels: {
    launch: string;
    tip: string;
    title: string;
    close: string;
    intro: string;
    suggested: string;
    placeholder: string;
    send: string;
    thinking: string;
    presetOnly: string;
    you: string;
    assistant: string;
    unknown: string;
    wait: string;
    moreQuestions: string;
    counter: string;
    /** Modèles « Voir sous l'angle {target} », « Ouvrir {target} », etc. */
    actions: Record<AssistantAction['type'], string>;
  };
  presets: { id: string; question: string; answer: string; actions: AssistantAction[] }[];
};

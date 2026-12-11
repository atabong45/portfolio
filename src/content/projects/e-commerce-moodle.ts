import type { Project } from '../schema';

export const ecommerceMoodle: Project = {
  slug: 'e-commerce-moodle',
  title: { fr: 'E-commerce et client Moodle', en: 'E-commerce and Moodle client' },
  oneLiner: { fr: 'Une boutique en ligne (Laravel, React, MySQL) et une application cliente pour Moodle (Laravel).', en: 'An online shop (Laravel, React, MySQL) and a client application for Moodle (Laravel).' },
  status: 'academique',
  role: { fr: 'Conception et développement.', en: 'Design and development.' },
  tier: 'archive',
  weights: { ia: 0, architecture: 0, 'back-end': 1, 'front-end': 1, devops: 0, securite: 0 },
  readings: {
    'back-end': {
      fr: 'Laravel et MySQL pour la boutique ; Laravel et Blade pour le client Moodle.',
      en: 'Laravel and MySQL for the shop; Laravel and Blade for the Moodle client.',
    },
  },
  keyFigures: [
  ],
  layers: [
    {
      id: 'interface',
      title: { fr: 'Interface', en: 'Interface' },
      components: [{ name: 'React' }, { name: 'Blade' }],
    },
    {
      id: 'api',
      title: { fr: 'Serveur', en: 'Server' },
      components: [{ name: 'Laravel' }],
    },
    {
      id: 'donnees',
      title: { fr: 'Données', en: 'Data' },
      components: [{ name: 'MySQL' }],
    },
  ],
  decisions: [
  ],
  body: {
    problem: { fr: 'Pratiquer le développement web complet sur deux cas : une boutique avec gestion de produits et un client pour la plateforme Moodle.', en: 'Practising full web development on two cases: a shop with product management and a client for the Moodle platform.' },
    work: { fr: 'Laravel, MySQL et React pour la boutique ; Laravel et Blade pour le client Moodle.', en: 'Laravel, MySQL and React for the shop; Laravel and Blade for the Moodle client.' },
  },
  stack: ['Laravel', 'React', 'MySQL'],
  links: { code: ['https://github.com/atabong45/moodle_laravel'] },
  media: [
    {
      src: 'https://images.unsplash.com/photo-1472851294608-062f824d29cc?w=1600&q=80',
      alt: { fr: 'Image d’illustration : achats en ligne.', en: 'Illustration: online shopping.' },
      credit: 'Unsplash',
    },
  ],
};

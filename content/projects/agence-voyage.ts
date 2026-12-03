import type { Project } from '../schema';

export const agenceVoyage: Project = {
  slug: 'agence-voyage',
  title: { fr: 'Plateforme multi-agences de voyage', en: 'Multi-agency travel platform' },
  oneLiner: { fr: 'Gestion d’agences et réservation de voyages avec paiement Orange Money et MTN MoMo.', en: 'Agency management and trip booking with Orange Money and MTN MoMo payment.' },
  status: 'academique',
  role: { fr: 'Participation à un projet d’équipe.', en: 'Contribution to a team project.' },
  tier: 'archive',
  weights: { ia: 0, architecture: 1, 'back-end': 2, 'front-end': 1, devops: 0, securite: 0 },
  readings: {
    'back-end': {
      fr: 'Spring Boot sur ScyllaDB, avec paiement mobile Orange Money et MTN MoMo et notifications.',
      en: 'Spring Boot on ScyllaDB, with Orange Money and MTN MoMo mobile payment and notifications.',
    },
  },
  keyFigures: [
  ],
  layers: [
    {
      id: 'interface',
      title: { fr: 'Interface', en: 'Interface' },
      components: [{ name: 'Next.js' }],
    },
    {
      id: 'api',
      title: { fr: 'Services', en: 'Services' },
      components: [{ name: 'Spring Boot' }, { name: 'Orange Money · MTN MoMo' }],
    },
    {
      id: 'donnees',
      title: { fr: 'Données', en: 'Data' },
      components: [{ name: 'ScyllaDB' }],
    },
  ],
  decisions: [
  ],
  body: {
    problem: { fr: 'Gérer plusieurs agences et succursales de voyage et permettre la réservation avec paiement mobile.', en: 'Managing several travel agencies and branches and allowing booking with mobile payment.' },
    work: { fr: 'Une application Spring Boot et Next.js sur ScyllaDB, avec paiement par Orange Money et MTN MoMo et notifications.', en: 'A Spring Boot and Next.js application on ScyllaDB, with Orange Money and MTN MoMo payment and notifications.' },
    limits: { fr: 'Projet d’équipe : le dépôt principal appartient à un coéquipier.', en: 'Team project: the main repository belongs to a teammate.' },
  },
  stack: ['Spring Boot', 'Next.js', 'ScyllaDB'],
  links: { code: ['https://github.com/ThierryNgoupaye/agence-voyage-reseau'] },
  media: [
    {
      src: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=1600&q=80',
      alt: { fr: 'Image d’illustration : code sur un ordinateur portable.', en: 'Illustration: code on a laptop.' },
      credit: 'Unsplash',
    },
  ],
  team: { fr: 'Projet d’équipe.', en: 'Team project.' },
};

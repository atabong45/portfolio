import type { Project } from '../schema';

export const busStation: Project = {
  slug: 'bus-station',
  title: { fr: 'Bus Station', en: 'Bus Station' },
  oneLiner: {
    fr: 'Plateforme de transport interurbain, menée comme chef de projet.',
    en: 'Intercity transport platform, led as project manager.',
  },
  status: 'academique',
  period: '2024 – 2025',
  role: { fr: 'Chef de projet : coordination de l’équipe, pilotage technique et livraison.', en: 'Project lead: team coordination, technical direction and delivery.' },
  tier: 'phare',
  weights: { ia: 0, architecture: 3, 'back-end': 3, 'front-end': 2, devops: 1, securite: 0 },
  readings: {
    architecture: {
      fr: 'Back-end en architecture hexagonale : domaine isolé, ports et adaptateurs, séparation stricte entre domaine et infrastructure.',
      en: 'Hexagonal back-end: isolated domain, ports and adapters, strict separation between domain and infrastructure.',
    },
    'back-end': { fr: 'Java et Spring Boot.', en: 'Java and Spring Boot.' },
    'front-end': { fr: 'Interface React.js.', en: 'React.js interface.' },
  },
  keyFigures: [{ value: 'Chef', label: { fr: 'de projet d’une équipe', en: 'project lead of a team' }, source: 'CV FR et EN 2026' }],
  layers: [
    { id: 'interface', title: { fr: 'Interface', en: 'Interface' }, components: [{ name: 'React.js' }] },
    { id: 'api', title: { fr: 'Adaptateurs', en: 'Adapters' }, components: [{ name: 'Contrôleurs REST' }, { name: 'Persistance' }] },
    { id: 'domaine', title: { fr: 'Domaine', en: 'Domain' }, components: [{ name: 'Ports' }, { name: 'Cas d’usage' }] },
  ],
  stack: ['Java', 'Spring Boot', 'React.js'],
  links: {
    demo: 'https://busstation-dev.yowyob.com',
    code: ['https://github.com/atabong45/bus_station_backend_fork_4gi', 'https://github.com/atabong45/bus_station_frontend_fork_4gi'],
  },
  media: [
    {
      src: 'https://images.unsplash.com/photo-1488590528505-98d2b5aba04b?w=1600&q=80',
      alt: { fr: 'Ordinateur portable ouvert sur un bureau.', en: 'Open laptop on a desk.' },
      credit: 'Unsplash',
    },
  ],
  team: { fr: 'Projet d’équipe (promotion 4GI, ENSPY).', en: 'Team project (4GI class, ENSPY).' },
};

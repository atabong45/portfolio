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
    { id: 'api', title: { fr: 'Adaptateurs', en: 'Adapters' }, components: [{ name: { fr: 'Contrôleurs REST', en: 'REST controllers' } }, { name: { fr: 'Persistance', en: 'Persistence' } }] },
    { id: 'domaine', title: { fr: 'Domaine', en: 'Domain' }, components: [{ name: 'Ports' }, { name: { fr: 'Cas d’usage', en: 'Use cases' } }] },
  ],
  decisions: [
    {
      title: { fr: 'Hexagonal dès le départ', en: 'Hexagonal from the start' },
      choice: { fr: 'Architecture hexagonale : un domaine isolé, des ports et des adaptateurs.', en: 'Hexagonal architecture: an isolated domain, ports and adapters.' },
      why: { fr: 'La séparation stricte entre domaine et infrastructure laisse plusieurs personnes avancer en parallèle sans se marcher dessus.', en: 'Strict separation between domain and infrastructure lets several people work in parallel without stepping on each other.' },
    },
  ],
  body: {
    problem: { fr: 'Une équipe devait livrer une plateforme de transport interurbain complète, avec un back-end maintenable et une interface utilisable.', en: 'A team had to deliver a complete intercity transport platform, with a maintainable back end and a usable interface.' },
    work: { fr: 'J’ai été chef de projet : coordination de l’équipe, pilotage technique et livraison. Le back-end en Java et Spring Boot suit l’architecture hexagonale (domaine isolé, ports et adaptateurs) ; l’interface est en React.', en: 'I was project lead: team coordination, technical direction and delivery. The Java and Spring Boot back end follows a hexagonal architecture (isolated domain, ports and adapters); the interface is in React.' },
    results: { fr: 'La plateforme est livrée, et une version de développement est accessible en ligne.', en: 'The platform is delivered, and a development version is available online.' },
    limits: { fr: 'Projet d’équipe : je revendique le pilotage et la direction technique, pas la totalité du code. Les dépôts liés sont des forks.', en: 'Team project: I claim the lead and the technical direction, not all of the code. The linked repositories are forks.' },
  },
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

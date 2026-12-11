import type { Project } from '../schema';

export const carteBassins: Project = {
  slug: 'carte-bassins',
  title: { fr: 'Carte des bassins de production', en: 'Production basins map' },
  oneLiner: { fr: 'Carte interactive des bassins de production du Cameroun.', en: 'Interactive map of Cameroon’s production basins.' },
  status: 'academique',
  role: { fr: 'Participation à un projet d’équipe.', en: 'Contribution to a team project.' },
  tier: 'archive',
  weights: { ia: 0, architecture: 1, 'back-end': 1, 'front-end': 1, devops: 0, securite: 0 },
  readings: {
    architecture: {
      fr: 'Un serveur cartographique (GeoServer), un back-end Spring Boot et une interface React.',
      en: 'A map server (GeoServer), a Spring Boot back end and a React interface.',
    },
  },
  keyFigures: [
  ],
  layers: [
    {
      id: 'interface',
      title: { fr: 'Interface', en: 'Interface' },
      components: [{ name: { fr: 'React · carte interactive', en: 'React · interactive map' } }],
    },
    {
      id: 'api',
      title: { fr: 'Services', en: 'Services' },
      components: [{ name: 'Spring Boot' }],
    },
    {
      id: 'donnees',
      title: { fr: 'Cartographie', en: 'Mapping' },
      components: [{ name: 'GeoServer' }],
    },
  ],
  decisions: [
  ],
  body: {
    problem: { fr: 'Rendre consultables sur une carte les bassins de production du pays.', en: 'Making the country’s production basins browsable on a map.' },
    work: { fr: 'Une interface React affiche des couches cartographiques servies par GeoServer, avec un back-end Spring Boot.', en: 'A React interface displays map layers served by GeoServer, with a Spring Boot back end.' },
  },
  stack: ['React', 'GeoServer', 'Spring Boot'],
  links: {  },
  media: [
  ],
  team: { fr: 'Projet d’équipe.', en: 'Team project.' },
};

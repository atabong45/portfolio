import type { Profile } from './schema';

export const profile: Profile = {
  name: 'Stéphane Atabong',
  fullName: 'Atabong Efon Stéphane Fritz',
  initials: 'S. A. E. F.',
  title: {
    fr: 'Ingénieur de conception · architecture logicielle et IA',
    en: 'Design engineer · software architecture and AI',
  },
  hook: {
    fr: 'Je conçois des systèmes intelligents, de l’idée à la production.',
    en: 'I design intelligent systems, from idea to production.',
  },
  summary: {
    fr: 'Ingénieur de conception en génie informatique (ENSPY, 2026, mention Très bien). Je conçois des systèmes de bout en bout, du modèle de domaine à la mise en production. Ma signature est l’IA appliquée : détection d’anomalies explicable (MAKORA, en assurance) et agents LLM en production (AGT-Assist). Côté serveur, je pratique l’architecture hexagonale et orientée plugins avec FastAPI, Spring Boot et Django ; côté interface, Next.js ; pour l’exploitation, Docker, Nginx et CI/CD. Certifié Oracle en IA et en IA générative.',
    en: 'Computer science design engineer (ENSPY, 2026, highest honours). I design systems end to end, from domain model to production. My signature is applied AI: explainable anomaly detection (MAKORA, insurance) and LLM agents in production (AGT-Assist). On the server I work with hexagonal and plugin architectures using FastAPI, Spring Boot and Django; on the interface, Next.js; in operations, Docker, Nginx and CI/CD. Oracle certified in AI and generative AI.',
  },
  location: { fr: 'Douala, Cameroun', en: 'Douala, Cameroon' },
  availability: {
    fr: 'Ouvert aux opportunités, sur site ou à distance.',
    en: 'Open to opportunities, on-site or remote.',
  },
  languages: [
    { fr: 'Français : courant', en: 'French: fluent' },
    { fr: 'Anglais : professionnel et technique', en: 'English: professional and technical' },
  ],
  email: 'stephaneatabong45@gmail.com',
  whatsapp: { display: '+237 671 94 95 27', href: 'https://wa.me/237671949527' },
  github: 'https://github.com/atabong45',
  linkedin: null,
  photo: {
    base: '/images/stephane',
    alt: {
      fr: 'Portrait de Stéphane Atabong en costume sombre et cravate rouge, en extérieur.',
      en: 'Portrait of Stéphane Atabong in a dark suit and red tie, outdoors.',
    },
  },
  cv: { fr: '/cv/CV-Stephane-Atabong-FR.pdf', en: '/cv/CV-Stephane-Atabong-EN.pdf' },
  siteRepo: 'https://github.com/atabong45/portfolio',
  notes: [
    { key: 'identity', value: { fr: 'Atabong Efon Stéphane Fritz', en: 'Atabong Efon Stéphane Fritz' } },
    { key: 'education', value: { fr: 'ENSPY 2023–2026 · mention Très bien', en: 'ENSPY 2023–2026 · highest honours' } },
    { key: 'stack', value: { fr: 'Python · TypeScript · Java · SQL', en: 'Python · TypeScript · Java · SQL' } },
    { key: 'signature', value: { fr: 'IA explicable · agents LLM', en: 'Explainable AI · LLM agents' } },
    { key: 'base', value: { fr: 'Douala, CM · UTC+1 · sur site ou à distance', en: 'Douala, CM · UTC+1 · on-site or remote' } },
  ],
};

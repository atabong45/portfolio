import type { Project } from '../schema';

export const agtAssist: Project = {
  slug: 'agt-assist',
  title: { fr: 'AGT-Assist', en: 'AGT-Assist' },
  oneLiner: {
    fr: 'Plateforme SaaS où chaque entreprise configure son propre agent de service client sur WhatsApp.',
    en: 'SaaS platform where each business configures its own customer-service agent on WhatsApp.',
  },
  status: 'production',
  period: '2026',
  role: {
    fr: 'Conception, développement et exploitation chez AGT Technologie.',
    en: 'Design, development and operations at AGT Technologie.',
  },
  tier: 'phare',
  weights: { ia: 3, architecture: 3, 'back-end': 2, 'front-end': 1, devops: 3, securite: 2 },
  readings: {
    ia: {
      fr: 'Agents LLM spécialisés (commandes, stocks, rendez-vous, CRM, relances, publicité programmée) qui se passent la main ; leur comportement est fixé par une politique de configuration pilotée par le code.',
      en: 'Specialised LLM agents (orders, stock, appointments, CRM, follow-ups, scheduled ads) that hand over to each other; their behaviour is set by a code-driven configuration policy.',
    },
    architecture: {
      fr: 'Neuf microservices Django derrière une interface Next.js, chacun avec une responsabilité claire.',
      en: 'Nine Django microservices behind a Next.js interface, each with a clear responsibility.',
    },
    devops: {
      fr: 'Docker, Nginx en proxy inverse, VPS Linux, CI/CD GitHub Actions avec retour arrière ; blocage d’adresses IP résolu par un pipeline IPv6 via Cloudflare.',
      en: 'Docker, Nginx reverse proxy, Linux VPS, GitHub Actions CI/CD with rollback; IP blocking solved with an IPv6 pipeline through Cloudflare.',
    },
    securite: {
      fr: 'Authentification à plusieurs facteurs, paiements Orange Money et MTN MoMo, sauvegardes avec restauration testée.',
      en: 'Multi-factor authentication, Orange Money and MTN MoMo payments, backups with tested restore.',
    },
    'back-end': {
      fr: 'Services Django, intégrations de paiement mobile et outil d’estimation des coûts d’API en francs CFA.',
      en: 'Django services, mobile-payment integrations and an API cost estimator in CFA francs.',
    },
  },
  keyFigures: [
    { value: '9', label: { fr: 'microservices', en: 'microservices' }, source: 'CV FR et EN 2026' },
    { value: '6', label: { fr: 'métiers automatisés', en: 'automated business tasks' }, source: 'CV EN 2026' },
  ],
  layers: [
    { id: 'interface', title: { fr: 'Interface', en: 'Interface' }, components: [{ name: 'Next.js' }, { name: 'WhatsApp' }] },
    { id: 'ia', title: { fr: 'IA', en: 'AI' }, components: [{ name: 'Agents LLM spécialisés' }, { name: 'Politique de configuration' }] },
    { id: 'api', title: { fr: 'Services', en: 'Services' }, components: [{ name: '9 microservices Django' }, { name: 'Orange Money · MTN MoMo' }] },
    { id: 'infra', title: { fr: 'Infrastructure', en: 'Infrastructure' }, components: [{ name: 'Docker' }, { name: 'Nginx' }, { name: 'Cloudflare' }, { name: 'GitHub Actions' }] },
    { id: 'securite', title: { fr: 'Sécurité', en: 'Security' }, components: [{ name: 'MFA' }, { name: 'Sauvegardes testées' }] },
  ],
  stack: ['Django', 'Next.js', 'LLM', 'Docker', 'Nginx', 'Cloudflare', 'GitHub Actions'],
  links: { demo: 'https://assist.ag-technologies.tech' },
  media: [
    {
      src: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=1600&q=80',
      alt: { fr: 'Baie de serveurs éclairée dans un centre de données.', en: 'Lit server rack in a data centre.' },
      credit: 'Unsplash',
    },
  ],
};

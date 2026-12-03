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
    { id: 'ia', title: { fr: 'IA', en: 'AI' }, components: [{ name: { fr: 'Agents LLM spécialisés', en: 'Specialised LLM agents' } }, { name: { fr: 'Politique de configuration', en: 'Configuration policy' } }] },
    { id: 'api', title: { fr: 'Services', en: 'Services' }, components: [{ name: { fr: '9 microservices Django', en: '9 Django microservices' } }, { name: 'Orange Money · MTN MoMo' }] },
    { id: 'infra', title: { fr: 'Infrastructure', en: 'Infrastructure' }, components: [{ name: 'Docker' }, { name: 'Nginx' }, { name: 'Cloudflare' }, { name: 'GitHub Actions' }] },
    { id: 'securite', title: { fr: 'Sécurité', en: 'Security' }, components: [{ name: 'MFA' }, { name: { fr: 'Sauvegardes testées', en: 'Tested backups' } }] },
  ],
  decisions: [
    {
      title: { fr: 'Un comportement piloté par la configuration', en: 'Behaviour driven by configuration' },
      choice: { fr: 'Le comportement des agents est fixé par une politique de configuration pilotée par le code, pas par des consignes réécrites pour chaque client.', en: 'Agent behaviour is set by a code-driven configuration policy, not by instructions rewritten for each customer.' },
      why: { fr: 'Un client se configure sans toucher au code des agents, et un changement se déploie, se teste et se rétablit comme du code.', en: 'A customer is configured without touching agent code, and a change is deployed, tested and rolled back like code.' },
    },
    {
      title: { fr: 'Une responsabilité par service', en: 'One responsibility per service' },
      choice: { fr: 'Neuf microservices Django derrière une interface Next.js.', en: 'Nine Django microservices behind a Next.js interface.' },
      why: { fr: 'Un service se redéploie sans arrêter les autres, et chacun reste assez petit pour être compris en entier.', en: 'A service can be redeployed without stopping the others, and each stays small enough to be understood whole.' },
    },
    {
      title: { fr: 'Passer par Cloudflare en IPv6', en: 'Going through Cloudflare over IPv6' },
      choice: { fr: 'Un pipeline IPv6 via Cloudflare a remplacé l’accès direct après un blocage d’adresses IP.', en: 'An IPv6 pipeline through Cloudflare replaced direct access after an IP-blocking incident.' },
      why: { fr: 'Le blocage a été diagnostiqué en production ; ce chemin l’a résolu.', en: 'The block was diagnosed in production; this path resolved it.' },
    },
  ],
  body: {
    problem: { fr: 'Une PME qui vend sur WhatsApp répond à la main : commandes, stocks, rendez-vous et relances se perdent. Il fallait une plateforme où chaque entreprise configure son propre agent, sans que l’équipe technique intervienne à chaque client.', en: 'A small business selling over WhatsApp answers by hand, and orders, stock, appointments and follow-ups slip through. The need: a platform where each company configures its own agent without engineering stepping in for every customer.' },
    work: { fr: 'J’ai conçu, développé et exploité la plateforme chez AGT Technologie : neuf microservices Django derrière une interface Next.js, des agents LLM spécialisés qui se passent la main (commandes, stocks, rendez-vous, CRM, relances, publicité programmée) et une politique de configuration qui fixe leur comportement. Le tout tourne sur un VPS Linux avec Docker, Nginx et Cloudflare, livré par CI/CD avec procédure de retour arrière.', en: 'I designed, built and operated the platform at AGT Technologie: nine Django microservices behind a Next.js interface, specialised LLM agents that hand over to each other (orders, stock, appointments, CRM, follow-ups, scheduled ads) and a configuration policy that sets their behaviour. It runs on a Linux VPS with Docker, Nginx and Cloudflare, shipped through CI/CD with a rollback procedure.' },
    results: { fr: 'La plateforme est en production, avec plusieurs dizaines de déploiements automatisés par jour. Un blocage d’adresses IP a été diagnostiqué puis résolu par un pipeline IPv6 via Cloudflare. Un outil d’estimation convertit les coûts d’API en francs CFA pour suivre la dépense en monnaie locale.', en: 'The platform is in production, with several dozen automated deployments a day. An IP-blocking incident was diagnosed and then solved with an IPv6 pipeline through Cloudflare. An estimator converts API costs into CFA francs to track spending in local currency.' },
    limits: { fr: 'Je ne publie pas de chiffres d’usage. Les agents reposent sur des LLM dont le comportement reste probabiliste : la politique de configuration l’encadre, elle ne le supprime pas.', en: 'I publish no usage figures. The agents rely on LLMs whose behaviour stays probabilistic: the configuration policy frames it, it does not remove it.' },
  },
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

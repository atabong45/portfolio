import type { Timeline } from './schema';

export const timeline: Timeline = {
  experience: [
    {
      period: '2026',
      role: { fr: 'Administrateur système et DevOps', en: 'Systems administrator and DevOps engineer' },
      org: 'AGT Technologie',
      place: { fr: 'Cameroun', en: 'Cameroon' },
      points: [
        {
          fr: 'Pilotage d’une plateforme de 9 services (AGT-Assist, agents LLM sur WhatsApp) : architecture, mises en production planifiées avec plan de retour arrière, continuité de service.',
          en: 'Ran a 9-service platform (AGT-Assist, LLM agents on WhatsApp): architecture, planned releases with a rollback plan, service continuity.',
        },
        {
          fr: 'Anticipation des risques : sauvegardes à restauration testée, accès sensibles protégés par double authentification, supervision continue.',
          en: 'Risk anticipation: backups with tested restore, sensitive access protected by two-factor authentication, continuous monitoring.',
        },
        {
          fr: 'Diagnostic et résolution d’un incident critique en production, documenté pour qu’il ne se reproduise pas. Outils : Docker, Nginx, Cloudflare, GitHub Actions, VPS Linux.',
          en: 'Diagnosed and fixed a critical production incident, documented so it does not happen again. Tools: Docker, Nginx, Cloudflare, GitHub Actions, Linux VPS.',
        },
      ],
    },
    {
      period: '2025 – 2026',
      role: { fr: 'Ingénieur stagiaire R&D, stage de fin d’études', en: 'R&D engineering intern, final-year internship' },
      org: 'IT Nearshore Tunis (ITNS)',
      place: { fr: 'Tunis, Tunisie', en: 'Tunis, Tunisia' },
      points: [
        {
          fr: 'Cadrage et conception de MAKORA, une solution d’audit des décisions pour quatre branches d’assurance : deux réalisées, deux spécifiées (FastAPI, Next.js).',
          en: 'Scoping and design of MAKORA, a decision-audit solution for four insurance branches: two built, two specified (FastAPI, Next.js).',
        },
        {
          fr: 'Jeu de données de 140 225 lignes × 124 colonnes aligné sur HL7 FHIR et le code CIMA, modèles explicables (SHAP) et plus de 500 tests automatisés.',
          en: 'Dataset of 140,225 rows × 124 columns aligned with HL7 FHIR and the CIMA code, explainable models (SHAP) and 500+ automated tests.',
        },
      ],
    },
    {
      period: 'Juin – sept. 2025',
      role: { fr: 'Stagiaire administrateur ERP et données', en: 'ERP and data administration intern' },
      org: 'ITGstore Consulting',
      place: { fr: 'Douala, Cameroun', en: 'Douala, Cameroon' },
      points: [
        {
          fr: 'Projet ERP Odoo : recueil des besoins, paramétrage (modules, droits d’accès, rapports), tests et mise en production ; CRM sur mesure.',
          en: 'Odoo ERP project: requirements gathering, configuration (modules, access rights, reports), testing and go-live; bespoke CRM.',
        },
        {
          fr: 'Accompagnement : gestion des comptes et des rôles, formation des utilisateurs, documentation et wiki interne.',
          en: 'User support: accounts and roles, user training, documentation and an internal wiki.',
        },
        {
          fr: 'Pipeline ETL de 2 000+ références pour la bibliothèque numérique Andjeun ; déploiement Linux, Nginx, HTTPS, Docker.',
          en: 'ETL pipeline of 2,000+ records for the Andjeun digital library; Linux, Nginx, HTTPS, Docker deployment.',
        },
      ],
    },
    {
      period: '2025',
      role: { fr: 'Stagiaire DevOps et administrateur système', en: 'DevOps and systems administration intern' },
      org: 'VTC',
      place: { fr: 'Yaoundé, Cameroun', en: 'Yaoundé, Cameroon' },
      points: [
        {
          fr: 'Nginx pour le routage de microservices, supervision PM2, incidents de production diagnostiqués, résolus et vérifiés (502, CORS, DNS).',
          en: 'Nginx routing for microservices, PM2 supervision, production incidents diagnosed, fixed and verified (502, CORS, DNS).',
        },
      ],
    },
  ],
  education: [
    {
      period: '2023 – 2026',
      title: {
        fr: 'Diplôme d’ingénieur de conception en génie informatique',
        en: 'Engineering degree in computer science',
      },
      place: 'ENSPY, École nationale supérieure polytechnique de Yaoundé',
      note: { fr: 'Mention Très bien, rang 13 sur 108.', en: 'Highest honours (“Très bien”), ranked 13 of 108.' },
    },
    {
      period: '2020 – 2023',
      title: { fr: 'Licence en sciences de l’ingénieur', en: 'Bachelor in engineering sciences' },
      place: 'Polytechnique Yaoundé',
    },
  ],
  certifications: [
    {
      year: '2025',
      title: 'OCI Certified Generative AI Professional',
      issuer: 'Oracle',
      verify:
        'https://catalog-education.oracle.com/ords/certview/sharebadge?id=6FD5FC9B209C0E194BA1B04069F3555A88D636816D07987FEB51592AAE3EC020',
    },
    {
      year: '2025',
      title: 'OCI Certified AI Foundations Associate',
      issuer: 'Oracle',
      verify:
        'https://catalog-education.oracle.com/ords/certview/sharebadge?id=06C12C2082FC84517E6D9E50A49F9A5BFD86408262902B900630CE26568868B5',
    },
  ],
  publications: [
    {
      title: {
        fr: 'Classification du trafic réseau par analyse de paquets (99 % d’accuracy)',
        en: 'Network traffic classification through packet analysis (99% accuracy)',
      },
      status: { fr: 'Article en cours de publication', en: 'Article in the publication process' },
    },
  ],
};

import type { Timeline } from './schema';

export const timeline: Timeline = {
  experience: [
    {
      period: '2026',
      role: { fr: 'Administrateur système et DevOps', en: 'Systems administrator and DevOps' },
      org: 'AGT Technologie',
      points: [
        {
          fr: 'AGT-Assist : plateforme d’agents LLM sur WhatsApp, 9 microservices sous Docker, CI/CD avec retour arrière.',
          en: 'AGT-Assist: LLM-agent platform on WhatsApp, 9 Docker microservices, CI/CD with rollback.',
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
          fr: 'MAKORA : plateforme de détection d’anomalies explicable couvrant 4 workflows d’assurance (FastAPI, Next.js).',
          en: 'MAKORA: explainable anomaly-detection platform covering 4 insurance workflows (FastAPI, Next.js).',
        },
        {
          fr: 'Jeu de données de 140 225 lignes × 124 colonnes aligné sur HL7 FHIR et le code CIMA ; plus de 500 tests.',
          en: 'Dataset of 140,225 rows × 124 columns aligned with HL7 FHIR and the CIMA code; 500+ tests.',
        },
      ],
    },
    {
      period: 'Juin – sept. 2025',
      role: { fr: 'Stagiaire data engineer et DevOps', en: 'Data engineer and DevOps intern' },
      org: 'ITGstore Consulting',
      place: { fr: 'Douala, Cameroun', en: 'Douala, Cameroon' },
      points: [
        {
          fr: 'Pipeline ETL de 2 000+ références pour la bibliothèque numérique Andjeun.',
          en: 'ETL pipeline of 2,000+ records for the Andjeun digital library.',
        },
        {
          fr: 'Personnalisation d’un ERP Odoo, CRM sur mesure, wiki d’entreprise ; déploiement Linux, Nginx, HTTPS, Docker.',
          en: 'Odoo ERP customisation, bespoke CRM, company wiki; Linux, Nginx, HTTPS, Docker deployment.',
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
          fr: 'Nginx pour le routage de microservices, supervision PM2, incidents de production résolus (502, CORS, DNS).',
          en: 'Nginx routing for microservices, PM2 supervision, production incidents fixed (502, CORS, DNS).',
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

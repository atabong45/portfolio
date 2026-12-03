import type { Project } from '../schema';

export const makora: Project = {
  slug: 'makora',
  title: { fr: 'MAKORA', en: 'MAKORA' },
  oneLiner: {
    fr: 'Framework de détection d’anomalies explicable pour l’assurance, extensible par plugins à chaque branche sans toucher au moteur.',
    en: 'Explainable anomaly detection framework for insurance, extended by plugins to each branch without touching the engine.',
  },
  status: 'recherche',
  period: '2025 – 2026',
  role: {
    fr: 'Conception et développement complets, des données à l’interface (stage de fin d’études, ITNS).',
    en: 'End-to-end design and development, from data to interface (final-year internship, ITNS).',
  },
  tier: 'phare',
  weights: { ia: 3, architecture: 3, 'back-end': 3, 'front-end': 2, devops: 1, securite: 2 },
  readings: {
    ia: {
      fr: 'Deep Isolation Forest expliqué par KernelSHAP, moteur de causes racines, graphe des communautés de fraude, surveillance de dérive et narration des diagnostics par un LLM local.',
      en: 'Deep Isolation Forest explained with KernelSHAP, a root-cause engine, fraud-community graph, drift monitoring and diagnostics narrated by a local LLM.',
    },
    architecture: {
      fr: 'Noyau en quatre niveaux qui ne connaît aucun module métier ; une branche d’assurance = un fichier YAML + une classe. Patrons Strategy, Registry et Chain of Responsibility, décisions en ADR.',
      en: 'Four-level core that knows no business module; one insurance branch = one YAML file + one class. Strategy, Registry and Chain of Responsibility patterns, decisions as ADRs.',
    },
    'back-end': {
      fr: 'API FastAPI de 117 endpoints en 17 routeurs, cinq rôles, limitation de débit, middleware d’audit, plus de 900 tests.',
      en: 'FastAPI API with 117 endpoints in 17 routers, five roles, rate limiting, audit middleware and 900+ tests.',
    },
    'front-end': {
      fr: 'Interface Next.js de 51 écrans : tableau de bord, audit SHAP d’un sinistre, graphe de fraude en D3, dérive et réentraînement, bilingue.',
      en: 'Next.js interface with 51 screens: dashboard, SHAP audit of a claim, D3 fraud graph, drift and retraining, bilingual.',
    },
    securite: {
      fr: 'Contrôle d’accès par rôles, journal d’audit immuable, sécurité au niveau des lignes et fonctionnement 100 % local pour les données d’assurés.',
      en: 'Role-based access, immutable audit log, row-level security and fully local processing of policyholder data.',
    },
  },
  keyFigures: [
    { value: '240 000+', label: { fr: 'sinistres synthétiques', en: 'synthetic claims' }, source: 'ARCHITECTURE.md : 140 225 santé + 100 000 auto' },
    { value: '4', label: { fr: 'workflows d’assurance', en: 'insurance workflows' }, source: 'Suivi ; CV FR 2026' },
    { value: '2,18 %', label: { fr: 'de faux positifs (santé)', en: 'false positives (health)' }, source: 'TABLEAU_EXHAUSTIF_FINAL.md' },
  ],
  layers: [
    {
      id: 'interface',
      title: { fr: 'Interface', en: 'Interface' },
      components: [{ name: 'Next.js · 51 écrans' }, { name: 'D3 · graphe de fraude' }, { name: 'next-intl · FR/EN' }],
    },
    {
      id: 'api',
      title: { fr: 'API', en: 'API' },
      components: [{ name: 'FastAPI · 117 endpoints' }, { name: 'RBAC · 5 rôles' }, { name: 'Limitation de débit' }],
    },
    {
      id: 'domaine',
      title: { fr: 'Domaine', en: 'Domain' },
      components: [{ name: 'Noyau à plugins' }, { name: 'Contrat YAML + BaseModule' }, { name: 'Pipeline en 9 étapes' }],
    },
    {
      id: 'ia',
      title: { fr: 'IA', en: 'AI' },
      components: [
        { name: 'Deep Isolation Forest' },
        { name: 'KernelSHAP' },
        { name: 'Causes racines · 26 règles' },
        { name: 'Qwen 2.5 via Ollama' },
        { name: 'Dérive · PSI' },
      ],
    },
    {
      id: 'donnees',
      title: { fr: 'Données', en: 'Data' },
      components: [{ name: '240 225 enregistrements' }, { name: 'Split 70/15/15 · SHA-256' }, { name: 'OCR EasyOCR + Tesseract' }],
    },
    {
      id: 'securite',
      title: { fr: 'Sécurité', en: 'Security' },
      components: [{ name: 'Audit immuable' }, { name: 'PostgreSQL RLS' }, { name: '100 % local' }],
    },
  ],
  stack: ['Python', 'FastAPI', 'PyOD', 'SHAP', 'NetworkX', 'PostgreSQL', 'Ollama', 'Next.js', 'D3'],
  links: { code: ['https://github.com/atabong45/MAKORA', 'https://github.com/atabong45/makora_front'] },
  media: [
    {
      src: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1600&q=80',
      alt: { fr: 'Tableau de bord analytique sur un écran d’ordinateur.', en: 'Analytics dashboard on a computer screen.' },
      credit: 'Unsplash',
    },
  ],
};

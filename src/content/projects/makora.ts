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
      fr: 'API FastAPI de 117 endpoints en 17 routeurs, cinq rôles, limitation de débit, middleware d’audit, plus de 500 tests.',
      en: 'FastAPI API with 117 endpoints in 17 routers, five roles, rate limiting, audit middleware and 500+ tests.',
    },
    'front-end': {
      fr: 'Interface Next.js de 51 écrans : tableau de bord, audit SHAP d’un sinistre, graphe de fraude en D3, dérive et réentraînement, bilingue.',
      en: 'Next.js interface with 51 screens: dashboard, SHAP audit of a claim, D3 fraud graph, drift and retraining, bilingual.',
    },
    securite: {
      fr: 'Contrôle d’accès par rôles, journal d’audit immuable, sécurité au niveau des lignes et fonctionnement 100 % local pour les données d’assurés.',
      en: 'Role-based access, immutable audit log, row-level security and fully local processing of policyholder data.',
    },
  },
  keyFigures: [
    { value: '240 000+', label: { fr: 'sinistres synthétiques', en: 'synthetic claims' }, source: 'ARCHITECTURE.md : 140 225 santé + 100 000 auto' },
    { value: '4', label: { fr: 'branches d’assurance (2 réalisées, 2 spécifiées)', en: 'insurance branches (2 built, 2 specified)' }, source: 'Suivi ; CV FR 2026' },
    { value: '2,18 %', label: { fr: 'de faux positifs (santé)', en: 'false positives (health)' }, source: 'TABLEAU_EXHAUSTIF_FINAL.md' },
  ],
  layers: [
    {
      id: 'interface',
      title: { fr: 'Interface', en: 'Interface' },
      components: [{ name: { fr: 'Next.js · 51 écrans', en: 'Next.js · 51 screens' } }, { name: { fr: 'D3 · graphe de fraude', en: 'D3 · fraud graph' } }, { name: 'next-intl · FR/EN' }],
    },
    {
      id: 'api',
      title: { fr: 'API', en: 'API' },
      components: [{ name: 'FastAPI · 117 endpoints' }, { name: { fr: 'RBAC · 5 rôles', en: 'RBAC · 5 roles' } }, { name: { fr: 'Limitation de débit', en: 'Rate limiting' } }],
    },
    {
      id: 'domaine',
      title: { fr: 'Domaine', en: 'Domain' },
      components: [{ name: { fr: 'Noyau à plugins', en: 'Plugin core' } }, { name: 'Contrat YAML + BaseModule' }, { name: { fr: 'Pipeline en 9 étapes', en: '9-stage pipeline' } }],
    },
    {
      id: 'ia',
      title: { fr: 'IA', en: 'AI' },
      components: [
        { name: 'Deep Isolation Forest' },
        { name: 'KernelSHAP' },
        { name: { fr: 'Causes racines · 26 règles', en: 'Root causes · 26 rules' } },
        { name: 'Qwen 2.5 via Ollama' },
        { name: { fr: 'Dérive · PSI', en: 'Drift · PSI' } },
      ],
    },
    {
      id: 'donnees',
      title: { fr: 'Données', en: 'Data' },
      components: [{ name: { fr: '240 225 enregistrements', en: '240,225 records' } }, { name: 'Split 70/15/15 · SHA-256' }, { name: 'OCR EasyOCR + Tesseract' }],
    },
    {
      id: 'securite',
      title: { fr: 'Sécurité', en: 'Security' },
      components: [{ name: { fr: 'Audit immuable', en: 'Immutable audit' } }, { name: 'PostgreSQL RLS' }, { name: { fr: '100 % local', en: '100% local' } }],
    },
  ],
  decisions: [
    {
      title: { fr: 'Une base non supervisée', en: 'An unsupervised baseline' },
      choice: { fr: 'Isolation Forest comme base, avec ses variantes (Extended, Deep) derrière une interface Strategy.', en: 'Isolation Forest as the baseline, with its variants (Extended, Deep) behind a Strategy interface.' },
      why: { fr: 'Les étiquettes de fraude sont rares ; l’algorithme est non supervisé et compatible avec SHAP, donc explicable.', en: 'Fraud labels are scarce; the algorithm is unsupervised and works with SHAP, so it stays explainable.' },
    },
    {
      title: { fr: 'Un plugin, c’est un fichier YAML et une classe', en: 'A plugin is a YAML file and a class' },
      choice: { fr: 'Chaque branche d’assurance se décrit dans un fichier YAML déclaratif et une classe qui hérite de BaseModule.', en: 'Each insurance branch is a declarative YAML file plus a class inheriting from BaseModule.' },
      why: { fr: 'Ajouter une branche ne touche jamais le noyau ; un test de contrat le vérifie en analysant l’arbre syntaxique.', en: 'Adding a branch never touches the core; a contract test checks it by analysing the syntax tree.' },
    },
    {
      title: { fr: 'Un LLM local plutôt qu’une API', en: 'A local LLM rather than an API' },
      choice: { fr: 'La narration des diagnostics passe par Qwen 2.5 7B via Ollama, avec repli sur un gabarit si le modèle est indisponible.', en: 'Diagnostics are narrated by Qwen 2.5 7B through Ollama, falling back to a template when the model is unavailable.' },
      why: { fr: 'Les données d’assurés ne quittent pas la machine : c’est une question de souveraineté.', en: 'Policyholder data never leaves the machine: it is a matter of data sovereignty.' },
    },
    {
      title: { fr: 'Un seuil robuste pour le graphe de fraude', en: 'A robust threshold for the fraud graph' },
      choice: { fr: 'Médiane et MAD plutôt que moyenne et écart-type pour décider quelles communautés sont suspectes.', en: 'Median and MAD rather than mean and standard deviation to decide which communities are suspicious.' },
      why: { fr: 'La moyenne et l’écart-type sont tirés par les valeurs extrêmes que l’on cherche justement à isoler.', en: 'Mean and standard deviation are pulled by the very extreme values we are trying to isolate.' },
    },
    {
      title: { fr: 'Un seul format de sortie', en: 'A single output format' },
      choice: { fr: 'Toute analyse produit un MAKORAOutput immuable, quelle que soit la branche.', en: 'Every analysis produces one immutable MAKORAOutput, whatever the branch.' },
      why: { fr: 'Le tableau de bord est universel : il lit ce format sans rien savoir de la branche.', en: 'The dashboard is universal: it reads this format without knowing anything about the branch.' },
    },
  ],
  body: {
    problem: { fr: 'Les assureurs détectent la fraude et les erreurs de facturation avec des outils propres à chaque branche. Comment couvrir santé, auto, vie et agricole avec un seul moteur, sans perdre en précision ni en lisibilité des diagnostics, alors que les étiquettes de fraude sont rares ?', en: 'Insurers detect fraud and billing errors with tools built for one branch at a time. How can a single engine cover health, motor, life and agricultural insurance without losing accuracy or readable diagnostics, when fraud labels are scarce?' },
    work: { fr: 'J’ai conçu un noyau en quatre niveaux qu’on étend par plugin : un fichier YAML et une classe. Le même pipeline en neuf étapes produit une sortie standardisée, que l’interface lit sans connaître la branche. Autour du noyau : un moteur de causes racines, un graphe de communautés de fraude, la surveillance de dérive et un jeu de données synthétique de plus de 240 000 sinistres, avec un découpage 70/15/15 figé et l’empreinte SHA-256 du jeu de test.', en: 'I designed a four-level core extended through plugins: a YAML file and a class. The same nine-stage pipeline produces a standard output that the interface reads without knowing the branch. Around the core: a root-cause engine, a fraud-community graph, drift monitoring and a synthetic dataset of more than 240,000 claims, with a frozen 70/15/15 split and the SHA-256 fingerprint of the test set.' },
    results: { fr: 'Un modèle générique rivalise avec les modèles spécialisés : écart de F1 de 1,7 point sur l’auto et de 4,5 points sur la santé, dans la plage fixée par le protocole. Le Deep Isolation Forest descend à 2,18 % de faux positifs sur la santé, soit moins d’un dossier légitime bloqué sur cinquante. Le protocole est statistique : intervalles de confiance par bootstrap et test de McNemar.', en: 'A generic model rivals the specialised ones: an F1 gap of 1.7 points on motor and 4.5 points on health, within the range set by the protocol. Deep Isolation Forest reaches 2.18% false positives on health, fewer than one legitimate claim blocked in fifty. The protocol is statistical: bootstrap confidence intervals and McNemar’s test.' },
    limits: { fr: 'Les données sont synthétiques. Deux branches (santé et auto) sont implémentées de bout en bout ; vie et agricole sont spécifiées mais pas construites. Les scores F1 bruts sont modestes, comme il est normal en non supervisé avec 8 % d’anomalies : ils ne se lisent qu’avec leur protocole.', en: 'The data is synthetic. Two branches (health and motor) are implemented end to end; life and agricultural are specified but not built. Raw F1 scores are modest, as expected for unsupervised detection with 8% anomalies: they only make sense with their protocol.' },
  },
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

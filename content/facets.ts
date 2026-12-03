import type { Facet, WhiteLight } from './schema';

export const whiteLight: WhiteLight = {
  label: { fr: 'Lumière blanche', en: 'White light' },
  subtitle: {
    fr: 'Ingénieur en génie informatique (ENSPY, 2026). Je modélise, je décide, je construis et je mets en production, avec une signature en IA : agents LLM, détection d’anomalies, explicabilité.',
    en: 'Computer science engineer (ENSPY, 2026). I model, decide, build and ship to production, with a signature in AI: LLM agents, anomaly detection, explainability.',
  },
  proofs: [
    {
      value: '240 000+',
      label: { fr: 'sinistres synthétiques générés et analysés (MAKORA)', en: 'synthetic claims generated and analysed (MAKORA)' },
      source: 'Suivi ; MAKORA docs/context/ARCHITECTURE.md (140 225 santé + 100 000 auto)',
    },
    {
      value: '9',
      label: { fr: 'microservices en production (AGT-Assist)', en: 'microservices in production (AGT-Assist)' },
      source: 'CV FR et EN 2026',
    },
    {
      value: '2',
      label: { fr: 'certifications Oracle en IA (2025)', en: 'Oracle AI certifications (2025)' },
      source: 'CV ; liens de vérification Oracle',
    },
  ],
};

export const facets: Facet[] = [
  {
    id: 'ia',
    slug: { fr: 'ia', en: 'ai' },
    spectrum: 5,
    face: 0,
    label: { fr: 'IA', en: 'AI' },
    level: 'signature',
    subtitle: {
      fr: 'Des modèles qu’on peut expliquer, des agents qu’on peut exploiter.',
      en: 'Models you can explain, agents you can run.',
    },
    principle: {
      fr: 'Un modèle n’est utile que si l’on comprend pourquoi il décide et s’il tourne en production.',
      en: 'A model is only useful if you understand why it decides and if it runs in production.',
    },
    proofs: [
      {
        value: '2,18 %',
        label: { fr: 'de faux positifs (Deep Isolation Forest, branche santé)', en: 'false positive rate (Deep Isolation Forest, health branch)' },
        source: 'MAKORA docs/context/TABLEAU_EXHAUSTIF_FINAL.md',
      },
      {
        value: '99 %',
        label: { fr: 'd’accuracy en classification de trafic réseau', en: 'accuracy in network traffic classification' },
        source: 'CV FR et EN 2026',
      },
      {
        value: '2',
        label: { fr: 'certifications Oracle : IA et IA générative', en: 'Oracle certifications: AI and generative AI' },
        source: 'CV ; liens de vérification Oracle',
      },
    ],
    highlights: [
      { fr: 'Détection d’anomalies non supervisée et explicable (SHAP, causes racines, narration par LLM local).', en: 'Unsupervised, explainable anomaly detection (SHAP, root causes, local LLM narration).' },
      { fr: 'Agents LLM spécialisés qui coopèrent, en production sur WhatsApp.', en: 'Specialised LLM agents that cooperate, in production on WhatsApp.' },
      { fr: 'Recherche augmentée (RAG) avec vérification des réponses par les sources.', en: 'Retrieval-augmented generation with answers checked against sources.' },
    ],
    tools: ['Python', 'scikit-learn', 'PyOD', 'SHAP', 'LIME', 'TensorFlow', 'NetworkX', 'Gemini', 'DeepSeek', 'Ollama', 'pgvector'],
  },
  {
    id: 'architecture',
    slug: { fr: 'architecture', en: 'architecture' },
    spectrum: 4,
    face: 1,
    label: { fr: 'Architecture', en: 'Architecture' },
    level: 'coeur',
    subtitle: {
      fr: 'Des frontières nettes, des décisions écrites, des systèmes qui acceptent le changement.',
      en: 'Clear boundaries, written decisions, systems that welcome change.',
    },
    principle: {
      fr: 'On isole ce qui change de ce qui dure, et chaque choix structurant est écrit avec ses raisons.',
      en: 'Separate what changes from what lasts, and write down every structural choice with its reasons.',
    },
    proofs: [
      {
        value: '0',
        label: { fr: 'import d’un module métier dans le noyau de MAKORA, vérifié par test', en: 'business-module imports in the MAKORA core, enforced by a test' },
        source: 'MAKORA tests de contrat (analyse AST)',
      },
      {
        value: '9',
        label: { fr: 'microservices conçus et exploités (AGT-Assist)', en: 'microservices designed and operated (AGT-Assist)' },
        source: 'CV FR et EN 2026',
      },
      {
        value: '4',
        label: { fr: 'workflows d’assurance couverts par un même moteur à plugins', en: 'insurance workflows covered by one plugin engine' },
        source: 'Suivi ; CV FR 2026',
      },
    ],
    highlights: [
      { fr: 'Noyau et plugins : un fichier YAML et une classe suffisent pour ajouter une branche d’assurance.', en: 'Core and plugins: one YAML file and one class add a new insurance branch.' },
      { fr: 'Architecture hexagonale en Spring Boot, ports et adaptateurs en Python.', en: 'Hexagonal architecture in Spring Boot, ports and adapters in Python.' },
      { fr: 'Décisions consignées en ADR, patrons Strategy, Registry et Chain of Responsibility.', en: 'Decisions recorded as ADRs; Strategy, Registry and Chain of Responsibility patterns.' },
    ],
    tools: ['Architecture hexagonale', 'Clean Architecture', 'DDD', 'CQRS', 'Microservices', 'ADR', 'UML', 'PlantUML'],
  },
  {
    id: 'back-end',
    slug: { fr: 'back-end', en: 'back-end' },
    spectrum: 3,
    face: 2,
    label: { fr: 'Back-end', en: 'Back-end' },
    level: 'levier',
    subtitle: {
      fr: 'Des API contractuelles, testées et protégées.',
      en: 'Contract-first APIs, tested and protected.',
    },
    principle: {
      fr: 'Une API est un contrat : on la spécifie, on la teste, on la protège avant de l’ouvrir.',
      en: 'An API is a contract: specify it, test it, protect it before opening it.',
    },
    proofs: [
      {
        value: '117',
        label: { fr: 'endpoints FastAPI, 17 routeurs, 5 rôles (MAKORA)', en: 'FastAPI endpoints, 17 routers, 5 roles (MAKORA)' },
        source: 'MAKORA README_API.md',
      },
      {
        value: '900+',
        label: { fr: 'tests automatisés sur MAKORA', en: 'automated tests on MAKORA' },
        source: 'Dépôt MAKORA : 954 fonctions test_',
      },
      {
        value: '2 000+',
        label: { fr: 'références structurées par un pipeline ETL (Andjeun)', en: 'records structured by an ETL pipeline (Andjeun)' },
        source: 'CV FR et EN 2026',
      },
    ],
    highlights: [
      { fr: 'FastAPI, Django REST et Spring Boot, avec authentification JWT et contrôle d’accès par rôles.', en: 'FastAPI, Django REST and Spring Boot, with JWT authentication and role-based access control.' },
      { fr: 'Pipelines de données : ingestion, normalisation, enrichissement, validation.', en: 'Data pipelines: ingestion, normalisation, enrichment, validation.' },
      { fr: 'Conception d’API REST, GraphQL et gRPC.', en: 'REST, GraphQL and gRPC API design.' },
    ],
    tools: ['FastAPI', 'Django', 'Spring Boot', 'Nest.js', 'PostgreSQL', 'MySQL', 'Redis', 'Celery', 'REST', 'GraphQL', 'gRPC'],
  },
  {
    id: 'front-end',
    slug: { fr: 'front-end', en: 'front-end' },
    spectrum: 2,
    face: 3,
    label: { fr: 'Front-end', en: 'Front-end' },
    level: 'levier',
    subtitle: {
      fr: 'Des interfaces qui rendent la complexité lisible.',
      en: 'Interfaces that make complexity readable.',
    },
    principle: {
      fr: 'L’interface est l’endroit où un système complexe doit devenir évident pour celui qui l’utilise.',
      en: 'The interface is where a complex system must become obvious to the person using it.',
    },
    proofs: [
      {
        value: '51',
        label: { fr: 'écrans Next.js pour l’interface de MAKORA', en: 'Next.js screens for the MAKORA interface' },
        source: 'Dépôt makora_front : 51 pages',
      },
      {
        value: '6',
        label: { fr: 'facettes sur un prisme en WebGL : ce site', en: 'facets on a WebGL prism: this site' },
        source: 'Ce dépôt',
      },
      {
        value: '2',
        label: { fr: 'langues gérées dans les interfaces (FR, EN)', en: 'languages handled in the interfaces (FR, EN)' },
        source: 'makora_front/messages ; ce dépôt',
      },
    ],
    highlights: [
      { fr: 'Tableaux de bord métier : graphe de fraude en D3, explications SHAP, suivi de dérive.', en: 'Business dashboards: D3 fraud graph, SHAP explanations, drift monitoring.' },
      { fr: '3D et shaders GLSL avec React Three Fiber, toujours avec une version légère.', en: '3D and GLSL shaders with React Three Fiber, always with a light version.' },
      { fr: 'Accessibilité et performance traitées comme des exigences, pas des options.', en: 'Accessibility and performance treated as requirements, not options.' },
    ],
    tools: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'D3', 'Recharts', 'GSAP', 'Three.js', 'GLSL'],
  },
  {
    id: 'devops',
    slug: { fr: 'devops', en: 'devops' },
    spectrum: 1,
    face: 4,
    label: { fr: 'DevOps', en: 'DevOps' },
    level: 'levier',
    subtitle: {
      fr: 'Livrer souvent, diagnostiquer vite, revenir en arrière sans drame.',
      en: 'Ship often, diagnose fast, roll back without drama.',
    },
    principle: {
      fr: 'Un système n’est fini que lorsqu’on sait le déployer, l’observer et le restaurer.',
      en: 'A system is only done when you can deploy it, observe it and restore it.',
    },
    proofs: [
      {
        value: '9',
        label: { fr: 'microservices sous Docker derrière Nginx, sur VPS Linux', en: 'Docker microservices behind Nginx on a Linux VPS' },
        source: 'CV FR et EN 2026',
      },
      {
        value: 'IPv6',
        label: { fr: 'blocage d’adresses IP contourné par un pipeline via Cloudflare', en: 'IP blocking worked around with a pipeline through Cloudflare' },
        source: 'CV ARCHITECTE__LOGICIEL',
      },
      {
        value: '502 · CORS · DNS',
        label: { fr: 'incidents de production diagnostiqués et résolus', en: 'production incidents diagnosed and fixed' },
        source: 'CV FR et EN 2026',
      },
    ],
    highlights: [
      { fr: 'CI/CD GitHub Actions avec retour arrière, sauvegardes avec restauration testée.', en: 'GitHub Actions CI/CD with rollback, backups with tested restore.' },
      { fr: 'Nginx en proxy inverse, supervision PM2, Cloudflare DNS et Tunnel.', en: 'Nginx reverse proxy, PM2 supervision, Cloudflare DNS and Tunnel.' },
    ],
    tools: ['Docker', 'Docker Compose', 'GitHub Actions', 'Linux', 'Nginx', 'Caddy', 'PM2', 'Cloudflare', 'Vercel'],
  },
  {
    id: 'securite',
    slug: { fr: 'securite', en: 'security' },
    spectrum: 0,
    face: 5,
    label: { fr: 'Sécurité', en: 'Security' },
    level: 'reflexe',
    subtitle: {
      fr: 'La sécurité comme réflexe de conception, pas comme rustine.',
      en: 'Security as a design reflex, not a patch.',
    },
    principle: {
      fr: 'Je ne me présente pas comme expert sécurité ; je conçois pour que l’erreur coûte peu et se voie vite.',
      en: 'I do not claim to be a security expert; I design so that mistakes cost little and show quickly.',
    },
    proofs: [
      {
        value: 'RBAC',
        label: { fr: 'et journal d’audit immuable dans MAKORA', en: 'and an immutable audit log in MAKORA' },
        source: 'MAKORA README_API.md, core/audit_logger.py',
      },
      {
        value: 'MFA',
        label: { fr: 'et paiements mobiles sécurisés dans AGT-Assist', en: 'and secure mobile payments in AGT-Assist' },
        source: 'CV FR 2026',
      },
      {
        value: 'SHA-256',
        label: { fr: 'pour pseudonymiser les assurés dès l’ingestion', en: 'to pseudonymise policyholders at ingestion' },
        source: 'pipeline_database_assurance_sante README',
      },
    ],
    highlights: [
      { fr: 'Détection d’injection de prompt et contrôle des réponses avant envoi (assistant RAG).', en: 'Prompt-injection detection and answer checks before sending (RAG assistant).' },
      { fr: 'Durcissement de serveurs Debian : SSH par clés, pare-feu, HTTPS.', en: 'Debian server hardening: key-based SSH, firewall, HTTPS.' },
    ],
    tools: ['JWT', 'RBAC', 'MFA', 'OWASP', 'CSP', 'Durcissement Linux', 'Gestion des secrets'],
  },
];

import type { Project } from '../schema';

export const odooAuditor: Project = {
  slug: 'odoo-migration-auditor',
  title: { fr: 'Odoo Migration Auditor', en: 'Odoo Migration Auditor' },
  oneLiner: { fr: 'Outil d’audit statique qui estime l’effort de migration d’un module Odoo d’une version à l’autre.', en: 'Static audit tool that estimates the effort of migrating an Odoo module from one version to another.' },
  status: 'personnel',
  role: { fr: 'Conception et développement (version 1, partielle).', en: 'Design and development (version 1, partial).' },
  tier: 'solide',
  weights: { ia: 0, architecture: 2, 'back-end': 3, 'front-end': 1, devops: 1, securite: 1 },
  readings: {
    'back-end': {
      fr: 'API Django REST avec JWT : comptes, projets, soumission et stockage des analyses.',
      en: 'Django REST API with JWT: accounts, projects, submission and storage of analyses.',
    },
    architecture: {
      fr: 'Trois composants (interface web, API, agent en ligne de commande) ; l’agent analyse le code en local et n’envoie que les résultats.',
      en: 'Three components (web interface, API, command-line agent); the agent analyses code locally and sends only the results.',
    },
    'front-end': {
      fr: 'Interface React, Vite, TypeScript et Tailwind : inscription, projets et résultats d’analyse.',
      en: 'React, Vite, TypeScript and Tailwind interface: sign-up, projects and analysis results.',
    },
    securite: {
      fr: 'Le code du client reste chez lui : l’analyse est locale, seuls les résultats partent vers l’API.',
      en: 'The customer’s code stays with them: analysis is local and only the results go to the API.',
    },
  },
  keyFigures: [
    { value: '3', label: { fr: 'composants : agent, API, interface', en: 'components: agent, API, interface' }, source: 'readme Odoo_migration_auditor_v1' },
  ],
  layers: [
    {
      id: 'interface',
      title: { fr: 'Interface', en: 'Interface' },
      components: [{ name: 'React · Vite · TypeScript' }],
    },
    {
      id: 'api',
      title: { fr: 'API', en: 'API' },
      components: [{ name: 'Django REST · JWT' }, { name: { fr: 'Projets et analyses', en: 'Projects and analyses' } }],
    },
    {
      id: 'domaine',
      title: { fr: 'Agent d’analyse', en: 'Analysis agent' },
      components: [{ name: { fr: 'Agent en ligne de commande', en: 'Command-line agent' } }, { name: { fr: 'Arbre syntaxique Python, XML, JS', en: 'Syntax tree: Python, XML, JS' } }, { name: { fr: 'Règles : code, sévérité, versions', en: 'Rules: code, severity, versions' } }, { name: { fr: 'Score d’effort par sévérité', en: 'Effort score by severity' } }],
    },
  ],
  decisions: [
    {
      title: { fr: 'Analyser en local', en: 'Analysing locally' },
      choice: { fr: 'Un agent en ligne de commande lit le code chez l’utilisateur et n’envoie que les résultats.', en: 'A command-line agent reads the code on the user’s side and sends only the results.' },
      why: { fr: 'Le code d’un client est sensible ; la plateforme n’a pas besoin de le voir.', en: 'A customer’s code is sensitive; the platform does not need to see it.' },
    },
    {
      title: { fr: 'Des règles codifiées', en: 'Codified rules' },
      choice: { fr: 'Chaque incompatibilité est une règle avec un code, une sévérité et les versions concernées (décorateur @api.one déprécié, SQL direct, etc.).', en: 'Each incompatibility is a rule with a code, a severity and the versions concerned (deprecated @api.one decorator, direct SQL, etc.).' },
      why: { fr: 'Le score d’effort se calcule par sévérité, avec des surcharges par règle : il s’explique et s’ajuste.', en: 'The effort score is computed by severity, with per-rule overrides: it can be explained and tuned.' },
    },
  ],
  body: {
    problem: { fr: 'La migration d’un ERP est coûteuse et souvent sous-estimée. L’outil remplace l’incertitude par une mesure, faite avant d’écrire la première ligne.', en: 'Migrating an ERP is costly and often underestimated. The tool replaces uncertainty with a measurement, made before the first line is written.' },
    work: { fr: 'Un agent en ligne de commande analyse le code d’un module (arbre syntaxique Python, XML, JS) avec des règles codifiées, calcule un score d’effort par sévérité et l’envoie à une API Django REST consultée par une interface React.', en: 'A command-line agent analyses a module’s code (Python syntax tree, XML, JS) with codified rules, computes an effort score by severity and sends it to a Django REST API read by a React interface.' },
    results: { fr: 'L’API et l’interface permettent d’ouvrir un compte, de créer des projets et de consulter des résultats d’analyse ; les règles et le score d’effort sont codifiés.', en: 'The API and interface let a user sign up, create projects and read analysis results; the rules and the effort score are codified.' },
    limits: { fr: 'Version 1 partielle : l’agent d’analyse est en cours de développement et la mise en conteneurs reste à faire.', en: 'Partial version 1: the analysis agent is still under development and containerisation remains to be done.' },
  },
  stack: ['Python', 'Django REST', 'JWT', 'React', 'Vite', 'TypeScript'],
  links: {  },
  media: [
  ],
};

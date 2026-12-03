import type { Project } from '../schema';

export const andjeun: Project = {
  slug: 'andjeun-etl',
  title: { fr: 'Andjeun, pipeline ETL', en: 'Andjeun ETL pipeline' },
  oneLiner: { fr: 'Pipeline de collecte, nettoyage et normalisation des métadonnées d’une bibliothèque numérique : plus de 2 000 références structurées.', en: 'Pipeline that collects, cleans and normalises the metadata of a digital library: more than 2,000 structured records.' },
  status: 'stage',
  period: 'Juin – sept. 2025',
  role: { fr: 'Stagiaire data engineer et DevOps, ITGstore Consulting.', en: 'Data engineer and DevOps intern, ITGstore Consulting.' },
  tier: 'solide',
  weights: { ia: 1, architecture: 1, 'back-end': 3, 'front-end': 0, devops: 1, securite: 0 },
  readings: {
    'back-end': {
      fr: 'Collecte, nettoyage, enrichissement et normalisation du titre, de l’auteur, de l’ISBN et du résumé, avec des règles de validation.',
      en: 'Collection, cleaning, enrichment and normalisation of title, author, ISBN and summary, with validation rules.',
    },
    architecture: {
      fr: 'Un pipeline en étapes enchaînées, chacune avec une seule responsabilité : collecter, nettoyer, enrichir, normaliser.',
      en: 'A pipeline of chained stages, each with one responsibility: collect, clean, enrich, normalise.',
    },
    devops: {
      fr: 'Déploiement sous Linux avec Nginx, HTTPS et Docker pendant le même stage.',
      en: 'Linux deployment with Nginx, HTTPS and Docker during the same internship.',
    },
  },
  keyFigures: [
    { value: '2 000+', label: { fr: 'références structurées', en: 'structured records' }, source: 'CV FR et EN 2026' },
  ],
  layers: [
    {
      id: 'domaine',
      title: { fr: 'Pipeline', en: 'Pipeline' },
      components: [{ name: { fr: 'Collecte', en: 'Collection' } }, { name: { fr: 'Nettoyage', en: 'Cleaning' } }, { name: { fr: 'Enrichissement', en: 'Enrichment' } }, { name: { fr: 'Normalisation', en: 'Normalisation' } }],
    },
    {
      id: 'donnees',
      title: { fr: 'Données', en: 'Data' },
      components: [{ name: { fr: 'Titre · auteur · ISBN · résumé', en: 'Title · author · ISBN · summary' } }, { name: { fr: 'Règles de validation', en: 'Validation rules' } }],
    },
    {
      id: 'infra',
      title: { fr: 'Déploiement', en: 'Deployment' },
      components: [{ name: 'Linux · Nginx · HTTPS' }, { name: 'Docker' }],
    },
  ],
  decisions: [
    {
      title: { fr: 'Valider avant de publier', en: 'Validate before publishing' },
      choice: { fr: 'Des règles de validation sur chaque champ : titre, auteur, ISBN, résumé.', en: 'Validation rules on every field: title, author, ISBN, summary.' },
      why: { fr: 'Une bibliothèque numérique ne vaut que par la fiabilité de ses références.', en: 'A digital library is only as good as the reliability of its records.' },
    },
  ],
  body: {
    problem: { fr: 'La bibliothèque numérique Andjeun avait besoin de références propres et homogènes pour être cherchée et affichée correctement.', en: 'The Andjeun digital library needed clean, consistent records to be searched and displayed properly.' },
    work: { fr: 'J’ai construit un pipeline en quatre étapes (collecte, nettoyage, enrichissement, normalisation) pour les métadonnées : titre, auteur, ISBN et résumé, avec des règles de validation.', en: 'I built a four-stage pipeline (collection, cleaning, enrichment, normalisation) for the metadata: title, author, ISBN and summary, with validation rules.' },
    results: { fr: 'Plus de 2 000 références structurées.', en: 'More than 2,000 structured records.' },
    limits: { fr: 'Travail de stage pour un client : le code n’est pas public.', en: 'Internship work for a client: the code is not public.' },
  },
  stack: ['Python', 'ETL', 'Linux', 'Nginx', 'Docker'],
  links: { demo: 'https://andjeun.com' },
  media: [
  ],
};

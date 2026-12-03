import type { Project } from '../schema';

export const ceSite: Project = {
  slug: 'ce-site',
  title: { fr: 'Ce site', en: 'This site' },
  oneLiner: {
    fr: 'Le portfolio lui-même : un prisme en WebGL, du contenu typé, trois niveaux d’expérience et un code public.',
    en: 'The portfolio itself: a WebGL prism, typed content, three experience levels and public code.',
  },
  status: 'personnel',
  period: '2026',
  role: { fr: 'Conception et développement.', en: 'Design and development.' },
  tier: 'solide',
  weights: { ia: 1, architecture: 2, 'back-end': 1, 'front-end': 3, devops: 2, securite: 2 },
  readings: {
    'front-end': {
      fr: 'Next.js en rendu statique, prisme en React Three Fiber avec shader GLSL sur mesure, version SVG légère et version texte seule.',
      en: 'Statically rendered Next.js, React Three Fiber prism with a custom GLSL shader, a light SVG version and a text-only version.',
    },
    architecture: {
      fr: 'Une seule source de contenu typée et validée au build alimente les pages, la lecture rapide et l’assistant.',
      en: 'A single typed content source, validated at build time, feeds the pages, the quick read and the assistant.',
    },
    devops: { fr: 'CI GitHub Actions, aperçu Vercel par branche.', en: 'GitHub Actions CI, Vercel preview per branch.' },
    securite: { fr: 'En-têtes de sécurité stricts, aucun secret côté navigateur.', en: 'Strict security headers, no secret in the browser.' },
  },
  keyFigures: [{ value: '3', label: { fr: 'niveaux d’expérience', en: 'experience levels' }, source: 'Ce dépôt' }],
  layers: [
    { id: 'interface', title: { fr: 'Interface', en: 'Interface' }, components: [{ name: 'React Three Fiber' }, { name: 'GLSL' }, { name: 'GSAP' }] },
    { id: 'domaine', title: { fr: 'Contenu', en: 'Content' }, components: [{ name: 'TypeScript + Zod' }] },
    { id: 'infra', title: { fr: 'Livraison', en: 'Delivery' }, components: [{ name: 'Vercel' }, { name: 'GitHub Actions' }] },
  ],
  stack: ['Next.js', 'TypeScript', 'React Three Fiber', 'GLSL', 'GSAP', 'Tailwind CSS'],
  links: { code: ['https://github.com/atabong45/portfolio'] },
  media: [],
};

import type { Project } from '../schema';

export const tableauDeBord: Project = {
  slug: 'tableau-de-bord',
  title: { fr: 'Tableau de bord analytique', en: 'Analytics dashboard' },
  oneLiner: { fr: 'Tableau de bord d’analyse de données avec graphiques interactifs.', en: 'Data-analysis dashboard with interactive charts.' },
  status: 'personnel',
  role: { fr: 'Conception et développement.', en: 'Design and development.' },
  tier: 'archive',
  weights: { ia: 0, architecture: 0, 'back-end': 0, 'front-end': 2, devops: 0, securite: 0 },
  readings: {
    'front-end': {
      fr: 'Graphiques Recharts interactifs et animations Framer Motion.',
      en: 'Interactive Recharts charts and Framer Motion animations.',
    },
  },
  keyFigures: [
  ],
  layers: [
    {
      id: 'interface',
      title: { fr: 'Interface', en: 'Interface' },
      components: [{ name: 'Next.js' }, { name: 'Recharts' }, { name: 'Framer Motion' }],
    },
  ],
  decisions: [
  ],
  body: {
    problem: { fr: 'Présenter des données de façon lisible et interactive.', en: 'Presenting data in a readable, interactive way.' },
    work: { fr: 'Un tableau de bord Next.js avec des graphiques Recharts, du style Tailwind CSS et des animations Framer Motion.', en: 'A Next.js dashboard with Recharts charts, Tailwind CSS styling and Framer Motion animations.' },
  },
  stack: ['Next.js', 'Recharts', 'Tailwind CSS', 'Framer Motion'],
  links: { demo: 'https://atabong-analytics-dashboard.vercel.app' },
  media: [
    {
      src: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1600&q=80',
      alt: { fr: 'Image d’illustration : tableau de bord sur un écran.', en: 'Illustration: dashboard on a screen.' },
      credit: 'Unsplash',
    },
  ],
};

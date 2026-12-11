import type { Project } from '../schema';

export const simulationMl: Project = {
  slug: 'simulation-ml',
  title: { fr: 'Simulation d’algorithmes ML', en: 'ML algorithm simulation' },
  oneLiner: { fr: 'Application éducative qui visualise le fonctionnement du perceptron et des K-means.', en: 'Educational app that visualises how the perceptron and K-means work.' },
  status: 'personnel',
  role: { fr: 'Conception et développement.', en: 'Design and development.' },
  tier: 'archive',
  weights: { ia: 1, architecture: 0, 'back-end': 0, 'front-end': 2, devops: 0, securite: 0 },
  readings: {
    'front-end': {
      fr: 'Visualisation animée du fonctionnement de deux algorithmes, itération après itération.',
      en: 'Animated visualisation of how two algorithms work, iteration after iteration.',
    },
  },
  keyFigures: [
  ],
  layers: [
    {
      id: 'interface',
      title: { fr: 'Interface', en: 'Interface' },
      components: [{ name: 'React · Next.js' }, { name: 'Framer Motion' }],
    },
    {
      id: 'domaine',
      title: { fr: 'Algorithmes', en: 'Algorithms' },
      components: [{ name: { fr: 'Perceptron', en: 'Perceptron' } }, { name: 'K-means' }],
    },
  ],
  decisions: [
  ],
  body: {
    problem: { fr: 'Rendre visible ce que fait un algorithme d’apprentissage à chaque itération.', en: 'Making visible what a learning algorithm does at each iteration.' },
    work: { fr: 'Une application React et Next.js, avec Framer Motion, qui anime le perceptron et le regroupement K-means.', en: 'A React and Next.js app, with Framer Motion, that animates the perceptron and K-means clustering.' },
  },
  stack: ['Next.js', 'React', 'TypeScript', 'Framer Motion'],
  links: { demo: 'https://atabong-simulated-ml-algorithms.vercel.app' },
  media: [
    {
      src: 'https://images.unsplash.com/photo-1507146153580-69a1fe6d8aa1?w=1600&q=80',
      alt: { fr: 'Image d’illustration : algorithmes et apprentissage automatique.', en: 'Illustration: algorithms and machine learning.' },
      credit: 'Unsplash',
    },
  ],
};

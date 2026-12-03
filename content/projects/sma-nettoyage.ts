import type { Project } from '../schema';

export const smaNettoyage: Project = {
  slug: 'sma-nettoyage',
  title: { fr: 'Système multi-agents de nettoyage', en: 'Cleaning multi-agent system' },
  oneLiner: { fr: 'Cinq architectures d’agents comparées dans un même environnement de nettoyage, avec JADE.', en: 'Five agent architectures compared in the same cleaning environment, with JADE.' },
  status: 'academique',
  role: { fr: 'Conception et développement.', en: 'Design and development.' },
  tier: 'archive',
  weights: { ia: 2, architecture: 1, 'back-end': 0, 'front-end': 0, devops: 0, securite: 0 },
  readings: {
    ia: {
      fr: 'Cinq agents, du réactif sans état au coopératif, évoluent dans un même environnement.',
      en: 'Five agents, from stateless reactive to cooperative, evolve in the same environment.',
    },
  },
  keyFigures: [
    { value: '5', label: { fr: 'architectures d’agents', en: 'agent architectures' }, source: 'CV FR et EN 2026' },
  ],
  layers: [
    {
      id: 'interface',
      title: { fr: 'Interface', en: 'Interface' },
      components: [{ name: { fr: 'Interface graphique Java', en: 'Java GUI' } }],
    },
    {
      id: 'ia',
      title: { fr: 'Agents', en: 'Agents' },
      components: [{ name: { fr: 'Réactif sans état', en: 'Stateless reactive' } }, { name: { fr: 'Réactif avec état', en: 'Stateful reactive' } }, { name: { fr: 'À but', en: 'Goal-based' } }, { name: { fr: 'À utilité', en: 'Utility-based' } }, { name: { fr: 'Coopératif', en: 'Cooperative' } }],
    },
    {
      id: 'domaine',
      title: { fr: 'Environnement', en: 'Environment' },
      components: [{ name: { fr: 'Environnement et positions', en: 'Environment and positions' } }],
    },
  ],
  decisions: [
  ],
  body: {
    problem: { fr: 'Comparer des architectures d’agents intelligents sur un même problème concret : nettoyer un environnement.', en: 'Comparing intelligent-agent architectures on the same concrete problem: cleaning an environment.' },
    work: { fr: 'Cinq agents Java sous JADE (réactif sans état, réactif avec état, à but, à utilité, coopératif) évoluent dans un environnement simulé, avec une interface graphique.', en: 'Five Java agents on JADE (stateless reactive, stateful reactive, goal-based, utility-based, cooperative) evolve in a simulated environment, with a graphical interface.' },
    limits: { fr: 'Projet académique de simulation.', en: 'Academic simulation project.' },
  },
  stack: ['Java', 'JADE'],
  links: { code: ['https://github.com/atabong45/SMA_CLEANINGSYSTEM'] },
  media: [
  ],
};

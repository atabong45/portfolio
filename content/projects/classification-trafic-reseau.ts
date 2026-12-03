import type { Project } from '../schema';

export const traficReseau: Project = {
  slug: 'classification-trafic-reseau',
  title: { fr: 'Classification de trafic réseau', en: 'Network traffic classification' },
  oneLiner: { fr: 'Classification de communications réseau par analyse de paquets, avec 99 % d’accuracy.', en: 'Classification of network communications through packet analysis, with 99% accuracy.' },
  status: 'academique',
  role: { fr: 'Conception et expérimentation ; article scientifique en cours de publication.', en: 'Design and experiments; scientific article in the publication process.' },
  tier: 'solide',
  weights: { ia: 3, architecture: 0, 'back-end': 0, 'front-end': 0, devops: 0, securite: 2 },
  readings: {
    ia: {
      fr: 'Un modèle d’apprentissage automatique classe les communications à partir de l’analyse de leurs paquets : 99 % d’accuracy.',
      en: 'A machine-learning model classifies communications from the analysis of their packets: 99% accuracy.',
    },
    securite: {
      fr: 'Savoir de quel type est une communication est la première brique d’une supervision réseau.',
      en: 'Knowing what type a communication is, is the first building block of network monitoring.',
    },
  },
  keyFigures: [
    { value: '99 %', label: { fr: 'd’accuracy', en: 'accuracy' }, source: 'CV FR et EN 2026' },
  ],
  layers: [
    {
      id: 'donnees',
      title: { fr: 'Données', en: 'Data' },
      components: [{ name: { fr: 'Analyse de paquets', en: 'Packet analysis' } }],
    },
    {
      id: 'ia',
      title: { fr: 'IA', en: 'AI' },
      components: [{ name: 'Python · TensorFlow · scikit-learn' }, { name: { fr: 'Classification supervisée', en: 'Supervised classification' } }],
    },
  ],
  decisions: [
  ],
  body: {
    problem: { fr: 'Identifier le type d’une communication réseau à partir de ses paquets.', en: 'Identifying the type of a network communication from its packets.' },
    work: { fr: 'Un modèle d’apprentissage automatique (Python, TensorFlow, scikit-learn) classe les communications d’après l’analyse de paquets.', en: 'A machine-learning model (Python, TensorFlow, scikit-learn) classifies communications from packet analysis.' },
    results: { fr: '99 % d’accuracy. Un article scientifique est en cours de publication.', en: '99% accuracy. A scientific article is in the publication process.' },
    limits: { fr: 'Résultat de recherche encore en cours de publication : je ne détaille pas ici le jeu de données ni le protocole avant l’acceptation.', en: 'Research result still in the publication process: I do not detail the dataset or the protocol here before acceptance.' },
  },
  stack: ['Python', 'TensorFlow', 'scikit-learn'],
  links: {  },
  media: [
  ],
};

import type { Project } from '../schema';

export const imagerieMedicale: Project = {
  slug: 'imagerie-medicale',
  title: { fr: 'Imagerie médicale et défauts', en: 'Medical imaging and defects' },
  oneLiner: { fr: 'Classification d’images de carcinome basocellulaire (89 % d’accuracy sur plus de 3 000 images), détection de défauts par CNN et de prunes abîmées.', en: 'Classification of basal cell carcinoma images (89% accuracy on 3,000+ images), CNN defect detection and spoiled-plum detection.' },
  status: 'academique',
  role: { fr: 'Conception et expérimentation.', en: 'Design and experiments.' },
  tier: 'archive',
  weights: { ia: 2, architecture: 0, 'back-end': 0, 'front-end': 0, devops: 0, securite: 0 },
  readings: {
    ia: {
      fr: 'Des réseaux convolutifs (CNN) pour trois cas : carcinome basocellulaire (89 %), défauts (92 % de précision), prunes abîmées.',
      en: 'Convolutional networks (CNNs) for three cases: basal cell carcinoma (89%), defects (92% precision), spoiled plums.',
    },
  },
  keyFigures: [
    { value: '89 %', label: { fr: 'd’accuracy sur 3 000+ images de carcinome', en: 'accuracy on 3,000+ carcinoma images' }, source: 'CV FR et EN 2026' },
    { value: '92 %', label: { fr: 'de précision (détection de défauts)', en: 'precision (defect detection)' }, source: 'CV FR et EN 2026' },
  ],
  layers: [
    {
      id: 'donnees',
      title: { fr: 'Données', en: 'Data' },
      components: [{ name: { fr: '3 000+ images', en: '3,000+ images' } }],
    },
    {
      id: 'ia',
      title: { fr: 'IA', en: 'AI' },
      components: [{ name: 'CNN · Keras' }, { name: { fr: 'Classification d’images', en: 'Image classification' } }],
    },
  ],
  decisions: [
  ],
  body: {
    problem: { fr: 'Repérer à partir d’une photographie un carcinome basocellulaire, un défaut de fabrication ou un fruit abîmé.', en: 'Spotting, from a photograph, a basal cell carcinoma, a manufacturing defect or a spoiled fruit.' },
    work: { fr: 'Des réseaux convolutifs entraînés sur des images pour chaque cas : 89 % d’accuracy sur plus de 3 000 images de carcinome, 92 % de précision pour les défauts.', en: 'Convolutional networks trained on images for each case: 89% accuracy on 3,000+ carcinoma images, 92% precision for defects.' },
    limits: { fr: 'Projets d’apprentissage : aucune validation clinique, aucun usage médical.', en: 'Learning projects: no clinical validation, no medical use.' },
  },
  stack: ['Python', 'CNN', 'Keras', 'OpenCV'],
  links: {  },
  media: [
    {
      src: 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=1600&q=80',
      alt: { fr: 'Image d’illustration : imagerie médicale.', en: 'Illustration: medical imaging.' },
      credit: 'Unsplash',
    },
  ],
};

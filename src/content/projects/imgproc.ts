import type { Project } from '../schema';

export const imgproc: Project = {
  slug: 'imgproc',
  title: { fr: 'imgproc', en: 'imgproc' },
  oneLiner: { fr: 'Boîte à outils de traitement d’image en C pur, écrite de zéro : des histogrammes à la transformée de Fourier et à la segmentation.', en: 'Image-processing toolbox in pure C, written from scratch: from histograms to the Fourier transform and segmentation.' },
  status: 'personnel',
  role: { fr: 'Conception et développement.', en: 'Design and development.' },
  tier: 'solide',
  weights: { ia: 2, architecture: 2, 'back-end': 1, 'front-end': 0, devops: 0, securite: 0 },
  readings: {
    ia: {
      fr: 'Les algorithmes fondamentaux de la vision par ordinateur, sans bibliothèque : contours, seuillage d’Otsu, croissance de régions, morphologie mathématique.',
      en: 'The fundamental computer-vision algorithms, without a library: edges, Otsu thresholding, region growing, mathematical morphology.',
    },
    architecture: {
      fr: 'Un module par famille d’algorithmes (analyse, filtres, géométrie, fréquentiel, entrées-sorties), commandés par une interface en ligne de commande.',
      en: 'One module per family of algorithms (analysis, filters, geometry, frequency, I/O), driven by a command-line interface.',
    },
  },
  keyFigures: [
    { value: '9', label: { fr: 'familles de traitements', en: 'processing families' }, source: 'readme imgproc' },
  ],
  layers: [
    {
      id: 'interface',
      title: { fr: 'Interface', en: 'Interface' },
      components: [{ name: { fr: 'Ligne de commande', en: 'Command line' } }],
    },
    {
      id: 'domaine',
      title: { fr: 'Algorithmes', en: 'Algorithms' },
      components: [{ name: { fr: 'Analyse · histogramme', en: 'Analysis · histogram' } }, { name: { fr: 'Filtrage · convolution', en: 'Filtering · convolution' } }, { name: { fr: 'Géométrie · interpolation', en: 'Geometry · interpolation' } }, { name: 'FFT 2D' }, { name: 'Sobel · Prewitt · Hough' }, { name: { fr: 'Seuillage · segmentation', en: 'Thresholding · segmentation' } }, { name: { fr: 'Morphologie mathématique', en: 'Mathematical morphology' } }],
    },
    {
      id: 'donnees',
      title: { fr: 'Entrées-sorties', en: 'I/O' },
      components: [{ name: 'PPM · PGM (Netpbm)' }],
    },
  ],
  decisions: [
    {
      title: { fr: 'Tout écrire de zéro', en: 'Writing everything from scratch' },
      choice: { fr: 'C pur, formats Netpbm, sans bibliothèque de traitement d’image.', en: 'Pure C, Netpbm formats, no image-processing library.' },
      why: { fr: 'Comprendre chaque algorithme, de la convolution à la transformée de Fourier, au lieu de simplement l’appeler.', en: 'Understand each algorithm, from convolution to the Fourier transform, instead of just calling it.' },
    },
  ],
  body: {
    problem: { fr: 'Comprendre réellement les algorithmes de vision par ordinateur plutôt que de les appeler depuis une bibliothèque.', en: 'Really understanding computer-vision algorithms rather than calling them from a library.' },
    work: { fr: 'Un programme en ligne de commande en C pur, compilé avec make, qui lit et écrit les formats PPM et PGM. Il implémente l’analyse d’histogramme, les transformations radiométriques, le redimensionnement et la rotation avec interpolation, les filtres moyenneur, gaussien et médian, la FFT 2D, les contours (Sobel, Prewitt, Roberts, Laplacien) avec la transformée de Hough, le seuillage d’Otsu, la croissance de régions et la morphologie mathématique.', en: 'A pure-C command-line program, built with make, that reads and writes PPM and PGM. It implements histogram analysis, radiometric transforms, resizing and rotation with interpolation, mean, Gaussian and median filters, the 2D FFT, edge detectors (Sobel, Prewitt, Roberts, Laplacian) with the Hough transform, Otsu thresholding, region growing and mathematical morphology.' },
    results: { fr: 'Neuf familles de traitements dans une seule boîte à outils modulaire, sous licence MIT.', en: 'Nine families of operations in a single modular toolbox, MIT-licensed.' },
    limits: { fr: 'Les formats pris en charge se limitent à PPM et PGM binaires.', en: 'Supported formats are limited to binary PPM and PGM.' },
  },
  stack: ['C', 'make', 'FFT'],
  links: { code: ['https://github.com/atabong45/imgproc'] },
  media: [
  ],
};

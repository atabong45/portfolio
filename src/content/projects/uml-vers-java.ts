import type { Project } from '../schema';

export const umlJava: Project = {
  slug: 'uml-vers-java',
  title: { fr: 'UML vers Java', en: 'UML to Java' },
  oneLiner: { fr: 'Lit un diagramme de classes draw.io et génère le code Java correspondant : classes, attributs, méthodes et relations.', en: 'Reads a draw.io class diagram and generates the matching Java code: classes, attributes, methods and relationships.' },
  status: 'personnel',
  role: { fr: 'Conception et développement.', en: 'Design and development.' },
  tier: 'solide',
  weights: { ia: 0, architecture: 2, 'back-end': 2, 'front-end': 0, devops: 0, securite: 0 },
  readings: {
    architecture: {
      fr: 'L’analyse du diagramme, le modèle de classes et la génération de code sont trois modules séparés.',
      en: 'Diagram parsing, the class model and code generation are three separate modules.',
    },
    'back-end': {
      fr: 'Un programme Python avec son back-end de conversion : du fichier draw.io au code source.',
      en: 'A Python program with its conversion back end: from the draw.io file to source code.',
    },
  },
  keyFigures: [
  ],
  layers: [
    {
      id: 'interface',
      title: { fr: 'Entrée', en: 'Input' },
      components: [{ name: { fr: 'Diagramme draw.io', en: 'draw.io diagram' } }],
    },
    {
      id: 'domaine',
      title: { fr: 'Conversion', en: 'Conversion' },
      components: [{ name: { fr: 'Analyseur draw.io', en: 'draw.io parser' } }, { name: { fr: 'Modèle de classes', en: 'Class model' } }, { name: { fr: 'Générateur de code Java', en: 'Java code generator' } }],
    },
    {
      id: 'donnees',
      title: { fr: 'Sortie', en: 'Output' },
      components: [{ name: { fr: 'Code Java', en: 'Java code' } }],
    },
  ],
  decisions: [
    {
      title: { fr: 'Un modèle intermédiaire', en: 'An intermediate model' },
      choice: { fr: 'Le diagramme devient d’abord un modèle de classes, puis le modèle produit le code.', en: 'The diagram first becomes a class model, then the model produces the code.' },
      why: { fr: 'L’analyseur et le générateur évoluent séparément : on change l’un sans toucher l’autre.', en: 'Parser and generator evolve separately: one can change without touching the other.' },
    },
  ],
  body: {
    problem: { fr: 'Recopier à la main un diagramme de classes en code Java est long, et la conception dérive vite du code.', en: 'Copying a class diagram into Java code by hand is slow, and the design soon drifts from the code.' },
    work: { fr: 'Un analyseur lit le fichier draw.io, construit un modèle de classes (attributs, méthodes, relations) et un générateur écrit le code Java correspondant.', en: 'A parser reads the draw.io file, builds a class model (attributes, methods, relationships) and a generator writes the matching Java code.' },
    results: { fr: 'Un diagramme draw.io devient un squelette Java cohérent avec lui.', en: 'A draw.io diagram becomes a Java skeleton consistent with it.' },
    limits: { fr: 'Génération de squelettes : la logique métier reste à écrire.', en: 'Skeleton generation: the business logic remains to be written.' },
  },
  stack: ['Python', 'draw.io', 'Java'],
  links: { code: ['https://github.com/atabong45/uml-to-java'] },
  media: [
  ],
};

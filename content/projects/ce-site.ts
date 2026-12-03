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
  decisions: [
    {
      title: { fr: 'Du HTML d’abord', en: 'HTML first' },
      choice: { fr: 'Tout le texte est rendu statiquement ; la 3D arrive après.', en: 'All text is statically rendered; the 3D comes after.' },
      why: { fr: 'Le contenu s’affiche vite et sans JavaScript ; l’effet ne porte jamais seul une information.', en: 'Content shows fast and without JavaScript; the effect never carries information alone.' },
    },
    {
      title: { fr: 'Trois niveaux d’expérience', en: 'Three experience levels' },
      choice: { fr: 'Complet, léger ou texte, choisis selon l’appareil et modifiables par le visiteur.', en: 'Full, light or text, chosen from the device and changeable by the visitor.' },
      why: { fr: 'Un téléphone modeste ne paie pas le prix de la 3D.', en: 'A modest phone does not pay for the 3D.' },
    },
    {
      title: { fr: 'Une CSP sans nonce', en: 'A CSP without nonce' },
      choice: { fr: 'Pages statiques et politique de sécurité de contenu sans nonce, qui autorise les scripts en ligne.', en: 'Static pages and a content security policy without nonce, which allows inline scripts.' },
      why: { fr: 'Un nonce imposerait un rendu dynamique de chaque page ; le reste de la politique reste verrouillé (ADR-002).', en: 'A nonce would force dynamic rendering of every page; the rest of the policy stays locked down (ADR-002).' },
    },
  ],
  body: {
    problem: { fr: 'Un portfolio d’ingénieur doit prouver plus qu’il ne décrit, rester rapide sur un téléphone modeste et se lire sans JavaScript.', en: 'An engineer’s portfolio must prove more than it describes, stay fast on a modest phone and read without JavaScript.' },
    work: { fr: 'Contenu typé et validé au build, pages statiques, trois niveaux d’expérience, prisme WebGL (shader GLSL sur mesure) chargé après le texte, lentille de radiographie dont les plans sont générés à partir des données, en-têtes de sécurité, CI avec tests de bout en bout sur Chrome et Safari mobile.', en: 'Typed content validated at build time, static pages, three experience levels, a WebGL prism (custom GLSL shader) loaded after the text, an x-ray lens whose plans are generated from the data, security headers, and CI with end-to-end tests on Chrome and mobile Safari.' },
    results: {
      fr: 'JavaScript initial de 148,8 Ko compressés (budget 160 Ko), dont 14,4 Ko de code du site. Lighthouse mobile simulé : accessibilité 100, performance 96 sur l’accueil. Six facettes partageables par URL, 18 projets en deux langues, lecture rapide imprimable sur deux pages A4.',
      en: 'Initial JavaScript of 148.8 KB gzipped (160 KB budget), of which 14.4 KB is site code. Simulated mobile Lighthouse: accessibility 100, performance 96 on the home page. Six facets shareable by URL, 18 projects in two languages, a quick read that prints on two A4 pages.',
    },
    limits: { fr: 'Le prisme 3D n’est pas lisible par un lecteur d’écran : tout le contenu existe donc en HTML et le canvas reste décoratif. Faute de captures d’écran, les images des projets viennent d’une banque d’images.', en: 'The 3D prism is not readable by a screen reader: all content therefore exists as HTML and the canvas stays decorative. Lacking screenshots, project images come from a stock library.' },
  },
  stack: ['Next.js', 'TypeScript', 'React Three Fiber', 'GLSL', 'GSAP', 'Tailwind CSS'],
  links: { code: ['https://github.com/atabong45/portfolio'] },
  media: [],
};

import type { Project } from '../schema';

export const ceSite: Project = {
  slug: 'ce-site',
  title: { fr: 'Ce site', en: 'This site' },
  oneLiner: {
    fr: 'Le portfolio lui-même : une descente en 3D dans un monde de glace, pilotée au défilement, avec un assistant IA intégré.',
    en: 'The portfolio itself: a 3D descent through a frozen world, driven by scrolling, with a built-in AI assistant.',
  },
  status: 'personnel',
  period: '2026',
  role: { fr: 'Conception, contenu, assistant IA et mise en production.', en: 'Design, content, AI assistant and deployment.' },
  tier: 'solide',
  weights: { ia: 2, architecture: 2, 'back-end': 1, 'front-end': 3, devops: 2, securite: 2 },
  readings: {
    'front-end': {
      fr: 'React Three Fiber : géode, couloir de cristaux, un artefact gelé par projet, anneau de méthode, aurore en shader ; caméra pilotée par GSAP ScrollTrigger et Lenis.',
      en: 'React Three Fiber: geode, crystal corridor, one frozen artefact per project, method ring, shader aurora; camera driven by GSAP ScrollTrigger and Lenis.',
    },
    architecture: {
      fr: 'Une seule source de contenu typée et validée au build alimente les sections, la scène 3D et l’assistant.',
      en: 'A single typed content source, validated at build time, feeds the sections, the 3D scene and the assistant.',
    },
    ia: {
      fr: 'Assistant Gemini en fonction Edge : réponses ancrées dans le dossier du site, garde-fous contre l’injection de prompt, actions qui déplacent la caméra.',
      en: 'Gemini assistant as an Edge function: answers grounded in the site’s dossier, prompt-injection guards, actions that move the camera.',
    },
    devops: { fr: 'Vite, CI GitHub Actions, déploiement Vercel à chaque push.', en: 'Vite, GitHub Actions CI, Vercel deployment on every push.' },
    securite: {
      fr: 'Clé d’API uniquement côté serveur, limitation de débit, en-têtes de sécurité.',
      en: 'API key on the server only, rate limiting, security headers.',
    },
  },
  keyFigures: [
    { value: '1', label: { fr: 'source de contenu pour le site et l’assistant', en: 'content source for the site and the assistant' }, source: 'Ce dépôt' },
  ],
  layers: [
    { id: 'interface', title: { fr: 'Interface', en: 'Interface' }, components: [{ name: 'React Three Fiber' }, { name: 'GSAP + Lenis' }, { name: 'GLSL' }] },
    { id: 'domaine', title: { fr: 'Contenu', en: 'Content' }, components: [{ name: 'TypeScript + Zod' }] },
    { id: 'ia', title: { fr: 'Assistant', en: 'Assistant' }, components: [{ name: 'Gemini' }, { name: 'Vercel Edge Functions' }] },
    { id: 'infra', title: { fr: 'Hébergement', en: 'Hosting' }, components: [{ name: 'Vercel' }, { name: 'GitHub Actions' }] },
  ],
  decisions: [
    {
      title: { fr: 'L’assistant ne casse pas le décor', en: 'The assistant stays in the scene' },
      choice: {
        fr: 'Un orbe lumineux et un panneau de verre givré, et des réponses qui pilotent la caméra.',
        en: 'A glowing orb and a frosted glass panel, with answers that steer the camera.',
      },
      why: {
        fr: 'Une fenêtre de chat classique aurait rompu l’exploration ; ici, demander un projet y emmène.',
        en: 'A standard chat window would break the exploration; here, asking about a project takes you there.',
      },
    },
  ],
  body: {
    problem: {
      fr: 'Présenter un profil large (IA, architecture, DevOps, gestion de projet) sans perdre le visiteur, et lui permettre de poser ses propres questions.',
      en: 'Present a broad profile (AI, architecture, DevOps, project management) without losing the visitor, and let them ask their own questions.',
    },
    work: {
      fr: 'Scène 3D continue, sections synchronisées à la caméra, contenu typé et validé, assistant IA en fonction Edge avec mode questions suggérées hors connexion.',
      en: 'Continuous 3D scene, sections synced to the camera, typed and validated content, Edge AI assistant with an offline suggested-questions mode.',
    },
    results: {
      fr: 'Site déployé sur Vercel, contenu vérifié à chaque build.',
      en: 'Site deployed on Vercel, content checked at every build.',
    },
    limits: {
      fr: 'La 3D demande un appareil récent ; une version allégée prend le relais sur petits écrans et si l’utilisateur réduit les animations.',
      en: '3D needs a recent device; a lighter version takes over on small screens and when the user reduces motion.',
    },
  },
  stack: ['React', 'Vite', 'Three.js', 'React Three Fiber', 'GSAP', 'Lenis', 'TypeScript', 'Zod', 'Gemini', 'Vercel'],
  links: { code: ['https://github.com/atabong45/portfolio'] },
  media: [],
};

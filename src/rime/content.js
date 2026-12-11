// Everything the page says. Facts come from the typed content in src/content (the same source the
// AI assistant reads); this file only picks the language and adds the interface text.
import { projects as allProjects, profile, facets, whiteLight, method, timeline, presets } from '../content';

export { profile, facets, whiteLight, method, timeline, presets };

/** Pick one language from a { fr, en } value. Plain strings pass through. */
export const L = (v, lang) => (v == null ? '' : typeof v === 'string' ? v : v[lang] ?? v.fr);

// The projects that get a frozen artefact in the corridor: flagship first, then solid work.
export const projects = [
  ...allProjects.filter(p => p.tier === 'phare'),
  ...allProjects.filter(p => p.tier === 'solide'),
];
export const archive = allProjects.filter(p => p.tier === 'archive');
export const bySlug = Object.fromEntries(allProjects.map(p => [p.slug, p]));

// A picture for each card: the project's own media, or a local illustration when it has none.
const localShots = {
  'classification-trafic-reseau': '/project-images/network-classifier.jpg',
  'odoo-migration-auditor': '/project-images/odoo-erp.jpg',
};
export const shotOf = p => p.media?.[0]?.src ?? localShots[p.slug] ?? null;

export const statusLabel = {
  production: { fr: 'En production', en: 'In production' },
  recherche: { fr: 'Recherche', en: 'Research' },
  academique: { fr: 'Académique', en: 'Academic' },
  personnel: { fr: 'Projet personnel', en: 'Personal project' },
  termine: { fr: 'Terminé', en: 'Completed' },
  stage: { fr: 'Stage', en: 'Internship' },
};

export const levelLabel = {
  signature: { fr: 'Signature', en: 'Signature' },
  coeur: { fr: 'Cœur de métier', en: 'Core' },
  levier: { fr: 'Levier', en: 'Lever' },
  reflexe: { fr: 'Réflexe', en: 'Reflex' },
};
export const levelWidth = { signature: 96, coeur: 88, levier: 76, reflexe: 64 };

// Management side of the profile, from the 2026 CV.
export const management = [
  {
    title: { fr: 'Management et pilotage', en: 'Management and leadership' },
    items: [
      { fr: 'Gestion de projet', en: 'Project management' },
      { fr: 'Pilotage d’équipe', en: 'Team leadership' },
      { fr: 'Anticipation des risques', en: 'Risk anticipation' },
      { fr: 'Gestion des incidents', en: 'Incident management' },
      { fr: 'Documentation', en: 'Documentation' },
      { fr: 'Support utilisateurs', en: 'User support' },
    ],
  },
  {
    title: { fr: 'ERP et exploitation', en: 'ERP and operations' },
    items: [
      { fr: 'Odoo (ERP)', en: 'Odoo (ERP)' },
      { fr: 'Continuité de service', en: 'Service continuity' },
      { fr: 'Sauvegarde et reprise', en: 'Backup and recovery' },
    ],
  },
  {
    title: { fr: 'Méthodologie', en: 'Methodology' },
    items: [
      { fr: 'Gestion de projet agile', en: 'Agile project management' },
      { fr: 'Suivi et reporting', en: 'Tracking and reporting' },
      { fr: 'Documentation des procédures', en: 'Procedure documentation' },
    ],
  },
];

export const contact = {
  email: profile.email,
  phone: profile.whatsapp.display,
  phoneHref: 'tel:+237671949527',
  whatsapp: profile.whatsapp.href,
  github: { label: 'github.com/atabong45', href: profile.github },
  // Public by design: web3forms access keys only allow sending to the owner's inbox.
  web3formsKey: 'a534e7d1-88b5-467d-b07d-93a04c336d71',
};

// Each project is a frozen object in the 3D scene: a shape and a glow colour.
const MINT = '#8FD9BE', VIOLET = '#9C8CFF', GLACIER = '#7FD4FF', PLUM = '#C58CFF';
export const looks = [
  { shape: 'lattice', color: VIOLET }, // MAKORA
  { shape: 'cluster', color: MINT }, // AGT-Assist
  { shape: 'cell', color: GLACIER }, // assistant RAG
  { shape: 'planet', color: GLACIER }, // Bus Station
  { shape: 'bars', color: VIOLET }, // Unity
  { shape: 'gear', color: MINT }, // Odoo auditor
  { shape: 'book', color: GLACIER }, // Andjeun
  { shape: 'knot', color: PLUM }, // traffic classification
  { shape: 'plum', color: PLUM }, // imgproc
  { shape: 'cube', color: MINT }, // UML to Java
  { shape: 'gem', color: GLACIER }, // this site
  { shape: 'drop', color: VIOLET },
];

export const ui = {
  en: {
    pageTitle: 'Stéphane Atabong | Computer science engineer, architecture, DevOps & AI',
    nav: { hero: 'Home', void: 'About', journey: 'Path', work: 'Projects', stack: 'Skills', method: 'Method', contact: 'Contact' },
    cv: 'CV',
    top: 'Back to top',
    games: 'Games',
    ai: 'Ask AI',
    loaderCap: 'Lowering the temperature',
    heroCap: 'Computer science design engineer · ENSPY 2026',
    heroTitle: ['Stéphane', 'Atabong.'],
    explore: 'Explore my work',
    descend: 'Descend',
    voidLines: [
      ['Engineer from ', 'ENSPY,', ' highest honours.'],
      ['I plan, I anticipate, ', 'I lead the team', ' to delivery.'],
      ['Signature: ', 'applied AI,', ' from model to production.'],
    ],
    pathCap: 'Path',
    experience: 'Experience',
    education: 'Education',
    publications: 'Research',
    projectsCap: 'Project',
    readMore: 'Read the case',
    close: 'Close',
    code: 'Code',
    demo: 'Live',
    problem: 'Problem',
    work: 'What I did',
    results: 'Results',
    limits: 'Limits',
    decisions: 'Key decisions',
    layers: 'Architecture',
    role: 'Role',
    team: 'Team',
    archiveCap: 'Archive',
    archiveTitle: 'Other work',
    skillsCap: 'Stack & disciplines',
    skills: 'Skills',
    mgmtCap: 'Beyond code',
    mgmt: 'Management',
    languages: 'Languages',
    certsCap: 'Certifications',
    certs: 'Certifications',
    viewCert: 'Verify',
    methodCap: 'How I design',
    methodTitle: 'Six steps, each one proven.',
    proof: 'Proof',
    coreA: 'Break it down.',
    coreB: 'Build it back, smarter.',
    coreCap: 'How I work: take the problem apart, keep what is true, rebuild it.',
    contactCap: 'Contact',
    contactTitle: ['Let’s build something ', 'intelligent.'],
    name: 'Name',
    email: 'Email',
    message: 'Message',
    send: 'Send a signal',
    sending: 'Sending',
    ok: 'Message sent. I will get back to you as soon as possible.',
    fail: 'The message could not be sent. Please try again or write to me by email.',
    phone: 'Phone',
    whatsapp: 'WhatsApp',
    rights: 'All rights reserved',
    // assistant
    aiTitle: 'Transmission',
    aiSub: 'Ask anything about my profile. Answers come only from this site’s content.',
    aiPlaceholder: 'Your question…',
    aiSend: 'Send',
    aiThinking: 'Thinking',
    aiPresetNote: 'Live answers are paused here; choose a suggested question.',
    aiError: 'The transmission was lost. Try again in a moment.',
    aiSuggested: 'Suggested questions',
    aiGo: { setFacet: 'See skills', openProject: 'Open the project', offerCV: 'Download the CV', contact: 'Get in touch', showPath: 'See the path', showMethod: 'See the method' },
    aiDisclaimer: 'AI can be wrong. The facts on this page come first.',
  },
  fr: {
    pageTitle: 'Stéphane Atabong | Ingénieur génie informatique, architecture, DevOps et IA',
    nav: { hero: 'Accueil', void: 'À propos', journey: 'Parcours', work: 'Projets', stack: 'Compétences', method: 'Méthode', contact: 'Contact' },
    cv: 'CV',
    top: 'Retour en haut',
    games: 'Jeux',
    ai: 'Demander à l’IA',
    loaderCap: 'La température baisse',
    heroCap: 'Ingénieur de conception en génie informatique · ENSPY 2026',
    heroTitle: ['Stéphane', 'Atabong.'],
    explore: 'Découvrir mes travaux',
    descend: 'Descendre',
    voidLines: [
      ['Ingénieur de l’', 'ENSPY,', ' mention Très bien.'],
      ['Je planifie, j’anticipe, ', 'je mène l’équipe', ' jusqu’à la livraison.'],
      ['Ma signature : ', 'l’IA appliquée,', ' du modèle à la production.'],
    ],
    pathCap: 'Parcours',
    experience: 'Expérience',
    education: 'Formation',
    publications: 'Recherche',
    projectsCap: 'Projet',
    readMore: 'Lire la fiche',
    close: 'Fermer',
    code: 'Code',
    demo: 'En ligne',
    problem: 'Problème',
    work: 'Ce que j’ai fait',
    results: 'Résultats',
    limits: 'Limites',
    decisions: 'Décisions clés',
    layers: 'Architecture',
    role: 'Rôle',
    team: 'Équipe',
    archiveCap: 'Archives',
    archiveTitle: 'Autres travaux',
    skillsCap: 'Stack et disciplines',
    skills: 'Compétences',
    mgmtCap: 'Au-delà du code',
    mgmt: 'Management',
    languages: 'Langues',
    certsCap: 'Certifications',
    certs: 'Certifications',
    viewCert: 'Vérifier',
    methodCap: 'Comment je conçois',
    methodTitle: 'Six étapes, chacune prouvée.',
    proof: 'Preuve',
    coreA: 'Tout décomposer.',
    coreB: 'Reconstruire, en mieux.',
    coreCap: 'Ma méthode : défaire le problème, garder ce qui est vrai, le reconstruire.',
    contactCap: 'Contact',
    contactTitle: ['Construisons quelque chose d’', 'intelligent.'],
    name: 'Nom',
    email: 'Email',
    message: 'Message',
    send: 'Envoyer un signal',
    sending: 'Envoi',
    ok: 'Message envoyé. Je vous réponds dès que possible.',
    fail: 'Le message n’a pas pu partir. Réessayez ou écrivez-moi par email.',
    phone: 'Téléphone',
    whatsapp: 'WhatsApp',
    rights: 'Tous droits réservés',
    aiTitle: 'Transmission',
    aiSub: 'Posez vos questions sur mon profil. Les réponses viennent uniquement du contenu de ce site.',
    aiPlaceholder: 'Votre question…',
    aiSend: 'Envoyer',
    aiThinking: 'Réflexion',
    aiPresetNote: 'Les réponses en direct sont en pause ici ; choisissez une question suggérée.',
    aiError: 'La transmission a été perdue. Réessayez dans un instant.',
    aiSuggested: 'Questions suggérées',
    aiGo: { setFacet: 'Voir les compétences', openProject: 'Ouvrir le projet', offerCV: 'Télécharger le CV', contact: 'Me contacter', showPath: 'Voir le parcours', showMethod: 'Voir la méthode' },
    aiDisclaimer: 'L’IA peut se tromper. Les faits de cette page priment.',
  },
};

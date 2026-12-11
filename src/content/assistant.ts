import type { AssistantAction } from '../lib/assistant/limits';
import type { Localized } from './schema';

/**
 * Questions suggérées à réponses préécrites (conception 7.3) : aucun appel d'API. Elles servent aussi de seul mode
 * aux visiteurs des pays où le champ libre est désactivé (7.4). Chaque fait ci-dessous est repris des fiches du site.
 */
export type PresetQuestion = { id: string; question: Localized; answer: Localized; actions: AssistantAction[] };

export const presets: PresetQuestion[] = [
  {
    id: 'thirty-seconds',
    question: { fr: 'Stéphane en 30 secondes ?', en: 'Stéphane in 30 seconds?' },
    answer: {
      fr: 'Ingénieur de conception en génie informatique (ENSPY, 2026). Il conçoit des systèmes de bout en bout, du modèle de domaine à la mise en production, avec une signature en IA appliquée : détection d’anomalies explicable (MAKORA) et agents LLM en production (AGT-Assist). Basé à Yaoundé, ouvert aux opportunités, sur site ou à distance.',
      en: 'Design engineer in computer science (ENSPY, 2026). He designs systems end to end, from domain model to production, with a signature in applied AI: explainable anomaly detection (MAKORA) and LLM agents in production (AGT-Assist). Based in Yaoundé, open to opportunities, on-site or remote.',
    },
    actions: [{ type: 'showPath' }, { type: 'offerCV' }],
  },
  {
    id: 'best-project',
    question: { fr: 'Quel est son projet le plus abouti ?', en: 'What is his most complete project?' },
    answer: {
      fr: 'MAKORA, son projet de fin d’études : un framework de détection d’anomalies explicable pour l’assurance, extensible par plugins à chaque branche sans toucher au moteur. Côté chiffres : 117 endpoints, 51 écrans, plus de 500 tests, et 2,18 % de faux positifs avec le Deep Isolation Forest sur la santé. Sa fiche détaille le problème, les décisions et les limites.',
      en: 'MAKORA, his final-year project: an explainable anomaly-detection framework for insurance, extended by plugins to each branch without touching the engine. In figures: 117 endpoints, 51 screens, 500+ tests, and a 2.18% false-positive rate with the Deep Isolation Forest on health claims. Its case study details the problem, the decisions and the limits.',
    },
    actions: [{ type: 'openProject', target: 'makora' }],
  },
  {
    id: 'ai',
    question: { fr: 'Que sait-il faire en IA ?', en: 'What can he do in AI?' },
    answer: {
      fr: 'Des modèles qu’on peut expliquer et des agents qu’on peut exploiter : détection d’anomalies non supervisée avec SHAP et analyse des causes racines (MAKORA), agents LLM qui coopèrent sur WhatsApp (AGT-Assist), un assistant de support RAG, et une classification de trafic réseau à 99 % d’accuracy. Il est aussi certifié Oracle en IA et en IA générative (2025).',
      en: 'Models you can explain and agents you can operate: unsupervised anomaly detection with SHAP and root-cause analysis (MAKORA), cooperating LLM agents on WhatsApp (AGT-Assist), a RAG support assistant, and network-traffic classification at 99% accuracy. He is also Oracle-certified in AI and generative AI (2025).',
    },
    actions: [{ type: 'setFacet', target: 'ia' }],
  },
  {
    id: 'architecture',
    question: { fr: 'Comment conçoit-il une architecture ?', en: 'How does he design an architecture?' },
    answer: {
      fr: 'Il isole ce qui change de ce qui dure et écrit chaque choix structurant avec ses raisons. Exemples : le noyau de MAKORA ne connaît aucun module métier (vérifié par un test automatique), Bus Station suit une architecture hexagonale, l’assistant RAG sépare domaine et adaptateurs. La section « Méthode » détaille les six étapes.',
      en: 'He isolates what changes from what lasts and writes down each structuring choice with its reasons. Examples: MAKORA’s core knows no business module (checked by an automated test), Bus Station follows a hexagonal architecture, the RAG assistant separates domain from adapters. The “Method” section details the six steps.',
    },
    actions: [{ type: 'showMethod' }, { type: 'setFacet', target: 'architecture' }],
  },
  {
    id: 'production',
    question: { fr: 'A-t-il déjà mis des systèmes en production ?', en: 'Has he put systems into production?' },
    answer: {
      fr: 'Oui : AGT-Assist, une plateforme d’agents LLM sur WhatsApp, tourne en production avec 9 microservices sous Docker, Nginx, Cloudflare et un CI/CD avec retour arrière. Il a aussi diagnostiqué un blocage d’adresses IP résolu par un pipeline IPv6 via Cloudflare.',
      en: 'Yes: AGT-Assist, an LLM-agent platform on WhatsApp, runs in production with 9 microservices on Docker, Nginx, Cloudflare and a CI/CD pipeline with rollback. He also diagnosed an IP-blocking incident, solved with an IPv6 pipeline through Cloudflare.',
    },
    actions: [{ type: 'setFacet', target: 'devops' }, { type: 'openProject', target: 'agt-assist' }],
  },
  {
    id: 'lead',
    question: { fr: 'A-t-il déjà piloté une équipe ?', en: 'Has he led a team?' },
    answer: {
      fr: 'Oui : il a été chef de projet de Bus Station, une plateforme de transport livrée en équipe (répartition des tâches, suivi de l’avancement, livraison). Chez AGT Technologie, il pilote une plateforme de 9 services avec des mises en production planifiées, un plan de retour arrière et des sauvegardes à restauration testée.',
      en: 'Yes: he was project lead of Bus Station, a transport platform delivered as a team (task allocation, progress tracking, delivery). At AGT Technologie he runs a 9-service platform with planned releases, a rollback plan and backups with tested restore.',
    },
    actions: [{ type: 'openProject', target: 'bus-station' }, { type: 'showPath' }],
  },
  {
    id: 'contact',
    question: { fr: 'Comment le contacter ?', en: 'How can I contact him?' },
    answer: {
      fr: 'Par e-mail : stephaneatabong45@gmail.com, ou par WhatsApp au +237 671 94 95 27. Son GitHub est github.com/atabong45.',
      en: 'By e-mail: stephaneatabong45@gmail.com, or on WhatsApp at +237 671 94 95 27. His GitHub is github.com/atabong45.',
    },
    actions: [{ type: 'contact' }],
  },
  {
    id: 'remote',
    question: { fr: 'Travaille-t-il à distance ?', en: 'Does he work remotely?' },
    answer: {
      fr: 'Il est basé à Yaoundé (Cameroun) et ouvert aux opportunités, sur site ou à distance. Il parle français couramment et anglais à un niveau professionnel et technique.',
      en: 'He is based in Yaoundé (Cameroon) and open to opportunities, on-site or remote. He speaks French fluently and English at a professional, technical level.',
    },
    actions: [{ type: 'contact' }],
  },
  {
    id: 'resume',
    question: { fr: 'Télécharger le CV', en: 'Download the résumé' },
    answer: {
      fr: 'Le CV est disponible en PDF, en français et en anglais. Le parcours complet est aussi détaillé plus haut sur cette page.',
      en: 'The résumé is available as a PDF, in French and in English. The full path is also laid out on this page.',
    },
    actions: [{ type: 'offerCV' }, { type: 'showPath' }],
  },
];

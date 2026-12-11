import type { Method } from './schema';

/** « Comment je conçois » : six étapes, chacune prouvée par un projet précis (conception 8.6). */
export const method: Method = [
  {
    id: 'comprendre',
    title: { fr: 'Comprendre le métier', en: 'Understand the business' },
    text: {
      fr: 'Avant la première ligne de code, je lis le domaine : ses règles, son vocabulaire, ses cas tordus.',
      en: 'Before the first line of code, I read the domain: its rules, its vocabulary, its awkward cases.',
    },
    proof: {
      project: 'makora',
      text: {
        fr: 'MAKORA : cadre CIMA, HL7 FHIR, mercuriales de prix et typologie des fraudes étudiés avant de modéliser.',
        en: 'MAKORA: CIMA framework, HL7 FHIR, price lists and fraud typology studied before modelling.',
      },
    },
  },
  {
    id: 'modeliser',
    title: { fr: 'Modéliser', en: 'Model' },
    text: {
      fr: 'Je sépare ce qui change de ce qui dure : un noyau stable, des modules qui s’y branchent.',
      en: 'I separate what changes from what lasts: a stable core, with modules that plug into it.',
    },
    proof: {
      project: 'makora',
      text: {
        fr: 'MAKORA : un noyau qui ne connaît aucun module métier ; une branche d’assurance est un fichier YAML et une classe.',
        en: 'MAKORA: a core that knows no business module; an insurance branch is a YAML file and a class.',
      },
    },
  },
  {
    id: 'decider',
    title: { fr: 'Décider et l’écrire', en: 'Decide and write it down' },
    text: {
      fr: 'Chaque choix structurant est consigné avec ses raisons, pour qu’on puisse le contester ou le défaire.',
      en: 'Every structural choice is recorded with its reasons, so it can be challenged or undone.',
    },
    proof: {
      project: 'makora',
      text: {
        fr: 'MAKORA : cinq décisions écrites, dont un LLM local plutôt qu’une API pour garder les données d’assurés chez soi.',
        en: 'MAKORA: five written decisions, including a local LLM rather than an API to keep policyholder data in-house.',
      },
    },
  },
  {
    id: 'construire',
    title: { fr: 'Construire', en: 'Build' },
    text: {
      fr: 'Des contrats d’API explicites et du code isolé par frontières, avec l’outil adapté à chaque couche.',
      en: 'Explicit API contracts and code isolated by boundaries, with the right tool for each layer.',
    },
    proof: {
      project: 'assistant-support-rag',
      text: {
        fr: 'Assistant RAG : un domaine en Python pur et un adaptateur par branchement externe, derrière un contrat OpenAPI.',
        en: 'RAG assistant: a pure-Python domain and one adapter per external dependency, behind an OpenAPI contract.',
      },
    },
  },
  {
    id: 'prouver',
    title: { fr: 'Prouver', en: 'Prove' },
    text: {
      fr: 'Un résultat sans protocole n’est qu’une opinion : tests, mesures et jeu d’évaluation figé.',
      en: 'A result without a protocol is only an opinion: tests, measurements and a frozen evaluation set.',
    },
    proof: {
      project: 'makora',
      text: {
        fr: 'MAKORA : plus de 500 tests automatisés, découpage 70/15/15 figé avec empreinte SHA-256, intervalles de confiance par bootstrap.',
        en: 'MAKORA: 500+ automated tests, a frozen 70/15/15 split with SHA-256 fingerprint, bootstrap confidence intervals.',
      },
    },
  },
  {
    id: 'exploiter',
    title: { fr: 'Exploiter', en: 'Operate' },
    text: {
      fr: 'Livrer, surveiller, revenir en arrière : un système n’est fini que lorsqu’on sait le faire tourner.',
      en: 'Ship, monitor, roll back: a system is only finished once you know how to run it.',
    },
    proof: {
      project: 'agt-assist',
      text: {
        fr: 'AGT-Assist : CI/CD avec retour arrière, et un blocage d’adresses IP résolu en production par un pipeline IPv6 via Cloudflare.',
        en: 'AGT-Assist: CI/CD with rollback, and an IP-blocking incident solved in production with an IPv6 pipeline through Cloudflare.',
      },
    },
  },
];

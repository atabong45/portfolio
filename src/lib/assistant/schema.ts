import { z } from 'zod';
import { FACET_IDS } from '../../content/schema';

/** Limites partagées entre le client et le serveur (conception 7.2 et 7.5). */
import { ACTION_TYPES, MAX_ANSWER, MAX_HISTORY, MAX_MESSAGE } from './limits';
export { ACTION_TYPES, MAX_ANSWER, MAX_BODY_BYTES, MAX_HISTORY, MAX_MESSAGE } from './limits';
export type { ActionType, AssistantAction, AssistantReply } from './limits';


export const requestSchema = z.object({
  locale: z.enum(['fr', 'en']),
  facet: z.enum(FACET_IDS).nullish(),
  path: z.string().max(200).nullish(),
  history: z
    .array(z.object({ role: z.enum(['user', 'assistant']), text: z.string().max(1200) }))
    .max(MAX_HISTORY)
    .default([]),
  message: z.string().min(1).max(MAX_MESSAGE),
});
export type AssistantRequest = z.infer<typeof requestSchema>;

export const actionSchema = z.object({ type: z.enum(ACTION_TYPES), target: z.string().max(80).optional() });

/** Sortie imposée au modèle (conception 7.5). */
export const modelOutputSchema = z.object({
  answer: z.string().min(1).max(MAX_ANSWER),
  known: z.boolean(),
  actions: z.array(actionSchema).max(2).default([]),
  followUps: z.array(z.string().min(1).max(120)).max(3).default([]),
});
export type ModelOutput = z.infer<typeof modelOutputSchema>;

/** Même schéma, au format JSON Schema attendu par l'API du modèle. */
export const MODEL_JSON_SCHEMA = {
  type: 'object',
  properties: {
    answer: { type: 'string', description: `Réponse, ${MAX_ANSWER} caractères au plus.` },
    known: { type: 'boolean', description: 'false si l’information n’est pas dans le dossier.' },
    actions: {
      type: 'array',
      maxItems: 2,
      items: {
        type: 'object',
        properties: { type: { type: 'string', enum: [...ACTION_TYPES] }, target: { type: 'string' } },
        required: ['type'],
      },
    },
    followUps: { type: 'array', maxItems: 3, items: { type: 'string' } },
  },
  required: ['answer', 'known'],
} as const;

export type AssistantMode = 'live' | 'preset';


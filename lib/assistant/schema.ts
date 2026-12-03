import { z } from 'zod';
import { FACET_IDS } from '@/content/schema';

/** Limites partagées entre le client et le serveur (conception 7.2 et 7.5). */
export const MAX_MESSAGE = 500;
export const MAX_HISTORY = 6;
export const MAX_BODY_BYTES = 8 * 1024;
export const MAX_ANSWER = 900;

export const ACTION_TYPES = ['setFacet', 'openProject', 'toggleXray', 'offerCV', 'openQuickRead', 'contact'] as const;
export type ActionType = (typeof ACTION_TYPES)[number];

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
export type AssistantAction = z.infer<typeof actionSchema>;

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

export type AssistantReply =
  | { kind: 'preset' }
  | { kind: 'live'; text: string; known: boolean; actions: AssistantAction[]; followUps: string[] }
  | { kind: 'fallback'; text: string; reason: 'error' | 'quota' | 'rate' | 'invalid' };

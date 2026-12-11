/** Limites partagées entre l'interface et la fonction serveur (sans dépendance, pour rester légères côté client). */
export const MAX_MESSAGE = 500;
export const MAX_HISTORY = 6;
export const MAX_BODY_BYTES = 8 * 1024;
export const MAX_ANSWER = 900;
export const ACTION_TYPES = ['setFacet', 'openProject', 'offerCV', 'contact', 'showPath', 'showMethod'] as const;
export type ActionType = (typeof ACTION_TYPES)[number];
export type AssistantAction = { type: ActionType; target?: string };
export type AssistantReply =
  | { kind: 'preset' }
  | { kind: 'live'; text: string; known: boolean; actions: AssistantAction[]; followUps: string[] }
  | { kind: 'fallback'; text: string; reason: 'error' | 'quota' | 'rate' | 'invalid' };

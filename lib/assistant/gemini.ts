import 'server-only';
import { GoogleGenAI } from '@google/genai';
import { MODEL_JSON_SCHEMA } from './schema';

/** Appel du modèle, isolé derrière une fonction pour que les tests n'appellent jamais l'API (conception 7.10). */
export type ModelCall = (args: { system: string; contents: string; signal: AbortSignal }) => Promise<string>;

export class QuotaError extends Error {
  constructor() {
    super('quota');
  }
}

function isQuota(e: unknown): boolean {
  const o = e as { status?: number; code?: number; message?: string } | null;
  return o?.status === 429 || o?.code === 429 || /RESOURCE_EXHAUSTED|quota/i.test(o?.message ?? '');
}

/** Renvoie `null` si la clé ou le nom du modèle manque : le site reste alors utilisable, l'assistant répond par le repli. */
export function createModelCall(env: Record<string, string | undefined> = process.env): ModelCall | null {
  const key = env.GEMINI_API_KEY;
  const model = env.GEMINI_MODEL;
  if (!key || !model) return null;
  const ai = new GoogleGenAI({ apiKey: key });
  return async ({ system, contents, signal }) => {
    try {
      const res = await ai.models.generateContent({
        model,
        contents,
        config: {
          systemInstruction: system,
          responseMimeType: 'application/json',
          responseJsonSchema: MODEL_JSON_SCHEMA,
          temperature: 0.3,
          maxOutputTokens: 400,
          abortSignal: signal,
        },
      });
      return res.text ?? '';
    } catch (e) {
      if (isQuota(e)) throw new QuotaError();
      throw e;
    }
  };
}

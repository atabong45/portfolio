import { MODEL_JSON_SCHEMA } from './schema';

/** Appel du modèle, isolé derrière une fonction pour que les tests n'appellent jamais l'API. */
export type ModelCall = (args: { system: string; contents: string; signal: AbortSignal }) => Promise<string>;

export class QuotaError extends Error {
  constructor() {
    super('quota');
  }
}

const API = 'https://generativelanguage.googleapis.com/v1beta/models';

/**
 * Appel REST direct de l'API Gemini (aucun SDK : la fonction reste petite et tourne sur l'Edge).
 * Renvoie `null` si la clé manque : l'assistant répond alors par le repli et le site reste utilisable.
 * Sans GEMINI_MODEL, le modèle par défaut est gemini-2.5-flash.
 */
export function createModelCall(env: Record<string, string | undefined> = process.env): ModelCall | null {
  const key = env.GEMINI_API_KEY;
  const model = env.GEMINI_MODEL || 'gemini-2.5-flash';
  if (!key) return null;
  return async ({ system, contents, signal }) => {
    const res = await fetch(`${API}/${encodeURIComponent(model)}:generateContent`, {
      method: 'POST',
      signal,
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents: [{ role: 'user', parts: [{ text: contents }] }],
        generationConfig: {
          responseMimeType: 'application/json',
          responseJsonSchema: MODEL_JSON_SCHEMA,
          temperature: 0.3,
          maxOutputTokens: 2048,
          // Les modèles 2.5 Flash réfléchissent par défaut : inutile pour une réponse courte, et cela coûte du budget.
          ...(/2\.5-flash/.test(model) ? { thinkingConfig: { thinkingBudget: 0 } } : {}),
        },
      }),
    });
    if (res.status === 429) throw new QuotaError();
    const body = (await res.json().catch(() => null)) as {
      error?: { status?: string; message?: string };
      candidates?: { content?: { parts?: { text?: string; thought?: boolean }[] } }[];
    } | null;
    if (!res.ok) {
      if (/RESOURCE_EXHAUSTED|quota/i.test(`${body?.error?.status} ${body?.error?.message}`)) throw new QuotaError();
      throw new Error(`gemini ${res.status}`);
    }
    const parts = body?.candidates?.[0]?.content?.parts ?? [];
    return parts.filter((p) => !p.thought).map((p) => p.text ?? '').join('');
  };
}

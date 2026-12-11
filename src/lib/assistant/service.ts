import type { Locale } from '../../content/schema';
import { checkOutput, cleanText, detectInjection, type Allowed } from './guards';
import { QuotaError, type ModelCall } from './gemini';
import { resolveMode, countryOf } from './mode';
import { systemInstruction, userContents } from './prompt';
import { clientIp, type RateLimiter } from './ratelimit';
import { modelOutputSchema, requestSchema, type AssistantReply } from './schema';

export const TIMEOUT_MS = 10_000;

export type LogEvent = { status: 'live' | 'preset' | 'fallback' | 'invalid-request'; reason?: string; ms: number; injection: boolean; retried: boolean };

export type Deps = {
  model: ModelCall | null;
  limiter: RateLimiter;
  dossier: (locale: Locale) => string;
  allowed: Allowed;
  /** Journalisation : jamais le contenu des messages. */
  log: (e: LogEvent) => void;
  env?: Record<string, string | undefined>;
  timeoutMs?: number;
};

export const FALLBACK = {
  fr: (email: string) => `Je ne peux pas répondre pour l’instant. Le site fonctionne normalement ; pour une question précise, écrivez à Stéphane : ${email}.`,
  en: (email: string) => `I can’t answer right now. The site works normally; for a specific question, write to Stéphane: ${email}.`,
} as const;

type Outcome = { status: number; reply: AssistantReply };

/** Orchestration de `POST /api/assistant` (conception 7.5). La route HTTP n'est qu'une enveloppe autour de cette fonction. */
export async function handleAssistant(input: { body: unknown; headers: Headers }, deps: Deps): Promise<Outcome> {
  const started = Date.now();
  const env = deps.env ?? process.env;
  let injection = false;
  let retried = false;
  const done = (status: number, reply: AssistantReply, ev: Pick<LogEvent, 'status' | 'reason'>): Outcome => {
    deps.log({ ...ev, ms: Date.now() - started, injection, retried });
    return { status, reply };
  };

  const parsed = requestSchema.safeParse(input.body);
  if (!parsed.success) return done(400, { kind: 'fallback', text: FALLBACK.fr(deps.allowed.email), reason: 'invalid' }, { status: 'invalid-request', reason: 'schema' });
  const req = parsed.data;
  const email = deps.allowed.email;
  const fallback = (reason: 'error' | 'quota' | 'rate' | 'invalid', status = 200): Outcome =>
    done(status, { kind: 'fallback', text: FALLBACK[req.locale](email), reason }, { status: 'fallback', reason });

  // 1. Mode : jamais de confiance dans le client, la règle est appliquée ici aussi.
  if (resolveMode(countryOf(input.headers), env) === 'preset') return done(200, { kind: 'preset' }, { status: 'preset' });

  // 2. Limite de requêtes.
  if (!deps.limiter.take(clientIp(input.headers))) return fallback('rate', 429);
  if (!deps.model) return fallback('error');

  // 3. Contrôles d'entrée : un motif de détournement ne bloque pas, il ajoute une consigne de prudence.
  const message = cleanText(req.message);
  if (!message) return fallback('invalid', 400);
  injection = detectInjection(message) || req.history.some((h) => h.role === 'user' && detectInjection(h.text));

  // 4 à 6. Appel, validation, une seule nouvelle tentative avec la raison.
  const system = systemInstruction(req.locale, deps.dossier(req.locale), email);
  let retryReason: string | undefined;
  for (let attempt = 0; attempt < 2; attempt++) {
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), deps.timeoutMs ?? TIMEOUT_MS);
    let raw: string;
    try {
      raw = await deps.model({ system, contents: userContents({ ...req, message }, injection, retryReason), signal: ctl.signal });
    } catch (e) {
      return fallback(e instanceof QuotaError ? 'quota' : 'error');
    } finally {
      clearTimeout(timer);
    }

    let json: unknown;
    try {
      json = JSON.parse(raw);
    } catch {
      retryReason = 'JSON invalide';
      retried = true;
      continue;
    }
    const out = modelOutputSchema.safeParse(json);
    if (!out.success) {
      retryReason = 'schéma non respecté';
      retried = true;
      continue;
    }
    const verdict = checkOutput(out.data, req.locale, deps.allowed, system.slice(0, system.lastIndexOf('\n\n<dossier>')));
    if (verdict.ok) {
      const v = verdict.value;
      return done(200, { kind: 'live', text: v.answer, known: v.known, actions: v.actions, followUps: v.followUps }, { status: 'live' });
    }
    retryReason = verdict.reason;
    retried = true;
  }
  return fallback('invalid');
}

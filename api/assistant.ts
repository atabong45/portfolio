// POST /api/assistant — the portfolio's AI assistant, as a Vercel Edge Function.
// The Gemini key stays on the server (GEMINI_API_KEY); the browser never sees it.
import { buildAllowed, buildDossier } from '../src/lib/assistant/context';
import { createModelCall } from '../src/lib/assistant/gemini';
import { RateLimiter } from '../src/lib/assistant/ratelimit';
import { MAX_BODY_BYTES } from '../src/lib/assistant/schema';
import { handleAssistant } from '../src/lib/assistant/service';

export const config = { runtime: 'edge' };

const limiter = new RateLimiter();
const allowed = buildAllowed();
const dossiers = new Map<string, string>();
const dossier = (locale: 'fr' | 'en') => {
  let d = dossiers.get(locale);
  if (!d) dossiers.set(locale, (d = buildDossier(locale)));
  return d;
};

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  });

export default async function handler(request: Request): Promise<Response> {
  if (request.method !== 'POST') return json({ error: 'method_not_allowed' }, 405);

  const declared = Number(request.headers.get('content-length') ?? '0');
  if (declared > MAX_BODY_BYTES) return json({ error: 'too_large' }, 413);
  const raw = await request.text();
  if (new TextEncoder().encode(raw).length > MAX_BODY_BYTES) return json({ error: 'too_large' }, 413);

  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return json({ error: 'invalid_json' }, 400);
  }

  const { status, reply } = await handleAssistant(
    { body, headers: request.headers },
    {
      model: createModelCall(process.env),
      limiter,
      dossier,
      allowed,
      // Counters only: never the content of the messages.
      log: (e) => console.info('[assistant]', JSON.stringify(e)),
    },
  );
  return json(reply, status);
}

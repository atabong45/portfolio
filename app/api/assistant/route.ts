import { NextResponse } from 'next/server';
import { buildAllowed, buildDossier } from '@/lib/assistant/context';
import { createModelCall } from '@/lib/assistant/gemini';
import { RateLimiter } from '@/lib/assistant/ratelimit';
import { MAX_BODY_BYTES } from '@/lib/assistant/schema';
import { handleAssistant } from '@/lib/assistant/service';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const limiter = new RateLimiter();
const allowed = buildAllowed();
const dossiers = new Map<string, string>();
const dossier = (locale: 'fr' | 'en') => {
  let d = dossiers.get(locale);
  if (!d) dossiers.set(locale, (d = buildDossier(locale)));
  return d;
};

const NO_STORE = { 'Cache-Control': 'no-store' };

export async function POST(request: Request) {
  const declared = Number(request.headers.get('content-length') ?? '0');
  if (declared > MAX_BODY_BYTES) return NextResponse.json({ error: 'too_large' }, { status: 413, headers: NO_STORE });

  const raw = await request.text();
  if (new TextEncoder().encode(raw).length > MAX_BODY_BYTES) return NextResponse.json({ error: 'too_large' }, { status: 413, headers: NO_STORE });
  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: 'invalid_json' }, { status: 400, headers: NO_STORE });
  }

  const { status, reply } = await handleAssistant(
    { body, headers: request.headers },
    {
      model: createModelCall(),
      limiter,
      dossier,
      allowed,
      // Compteurs seulement : jamais le contenu des messages (conception 7.8).
      log: (e) => console.info('[assistant]', JSON.stringify(e)),
    },
  );
  return NextResponse.json(reply, { status, headers: NO_STORE });
}

import { NextResponse } from 'next/server';
import { countryOf, resolveMode } from '@/lib/assistant/mode';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** Mode de l'assistant pour ce visiteur, d'après le pays fourni par l'hébergeur (conception 7.4). */
export function GET(request: Request) {
  return NextResponse.json({ mode: resolveMode(countryOf(request.headers)) }, { headers: { 'Cache-Control': 'private, no-store' } });
}

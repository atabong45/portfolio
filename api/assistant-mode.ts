// GET /api/assistant-mode — whether this visitor gets free questions ("live") or only the
// suggested ones ("preset"), from the country the host reports.
import { countryOf, resolveMode } from '../src/lib/assistant/mode';

export const config = { runtime: 'edge' };

export default function handler(request: Request): Response {
  // Without a Gemini key, only the suggested questions are offered.
  const mode = process.env.GEMINI_API_KEY ? resolveMode(countryOf(request.headers), process.env) : 'preset';
  return new Response(JSON.stringify({ mode }), {
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'private, no-store' },
  });
}

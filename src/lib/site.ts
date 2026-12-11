/** Adresse publique du site, utilisée par l'assistant pour citer un lien autorisé. */
const env = typeof process !== 'undefined' ? process.env : ({} as Record<string, string | undefined>);
export const SITE_URL =
  env.SITE_URL ?? (env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${env.VERCEL_PROJECT_PRODUCTION_URL}` : 'https://portfolio-omega-ecru-87.vercel.app');

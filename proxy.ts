import createMiddleware from 'next-intl/middleware';
import { routing } from './i18n/routing';

export default createMiddleware(routing);

export const config = {
  // Tout sauf les routes API, les fichiers internes de Next et les fichiers avec extension (images, PDF, polices).
  matcher: '/((?!api|_next|_vercel|cv|.*\\..*).*)',
};

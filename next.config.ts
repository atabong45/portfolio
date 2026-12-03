import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

const isProd = process.env.NODE_ENV === 'production';

/**
 * CSP : le site est généré statiquement, donc pas de nonce par requête (il imposerait un rendu dynamique).
 * Les scripts en ligne de Next (charge utile RSC) et le script de niveau exigent 'unsafe-inline' pour script-src ;
 * tout le reste est verrouillé. Décision consignée dans docs/adr-002-csp.md.
 */
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isProd ? '' : " 'unsafe-eval'"}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://images.unsplash.com",
  "font-src 'self'",
  "connect-src 'self'",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  'upgrade-insecure-requests',
].join('; ');

const securityHeaders = [
  { key: 'Content-Security-Policy', value: csp },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()',
  },
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [{ protocol: 'https', hostname: 'images.unsplash.com' }],
  },
  async headers() {
    return [{ source: '/:path*', headers: isProd ? securityHeaders : securityHeaders.slice(1) }];
  },
  async redirects() {
    return [
      { source: '/cv', destination: '/cv/CV-Stephane-Atabong-FR.pdf', permanent: false },
      { source: '/en/resume', destination: '/cv/CV-Stephane-Atabong-EN.pdf', permanent: false },
    ];
  },
};

export default createNextIntlPlugin('./i18n/request.ts')(nextConfig);

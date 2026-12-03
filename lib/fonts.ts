import localFont from 'next/font/local';

/* Polices auto-hébergées, en sous-ensemble latin (voir docs/adr-003-polices.md). */
export const geist = localFont({
  src: '../app/fonts/Geist-Variable.woff2',
  variable: '--font-geist',
  weight: '100 900',
  display: 'swap',
  preload: false,
});

export const geistMono = localFont({
  src: '../app/fonts/GeistMono-Variable.woff2',
  variable: '--font-geist-mono',
  weight: '100 900',
  display: 'swap',
  preload: false,
});

/** Seule police préchargée : celle de l'accroche, élément LCP. */
export const instrument = localFont({
  src: [
    { path: '../app/fonts/instrument-serif-latin-400-italic.woff2', style: 'italic', weight: '400' },
    { path: '../app/fonts/instrument-serif-latin-400-normal.woff2', style: 'normal', weight: '400' },
  ],
  variable: '--font-instrument',
  display: 'swap',
  preload: true,
});

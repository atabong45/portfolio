import localFont from 'next/font/local';

/* Polices auto-hébergées, en sous-ensemble latin (voir docs/adr-003-polices.md). */
export const geist = localFont({
  src: '../app/fonts/Geist-Variable.woff2',
  variable: '--font-geist',
  weight: '100 900',
  /* « optional » : si la police n'est pas là dès le premier affichage, la police de secours reste jusqu'à la page suivante.
     Aucun remplacement tardif, donc aucun décalage de mise en page (CLS). */
  display: 'optional',
  /* Préchargée : sans cela, « optional » laisserait souvent la police de secours à la première visite. */
  preload: true,
});

export const geistMono = localFont({
  src: '../app/fonts/GeistMono-Variable.woff2',
  variable: '--font-geist-mono',
  weight: '100 900',
  display: 'optional',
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
  /* Serif : la police de secours est ajustée sur Times New Roman (et non Arial) pour que le remplacement ne décale rien. */
  adjustFontFallback: 'Times New Roman',
});

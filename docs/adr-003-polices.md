# ADR-003 · Polices auto-hébergées en sous-ensemble

Statut : accepté (passe 1).

- Geist et Geist Mono (variables) réduites au latin étendu avec `pyftsubset` : 26 Ko et 21 Ko au lieu de 70 Ko chacune. Instrument Serif (fontsource, latin) : 2 × 21 Ko.
- Seule Instrument Serif est préchargée : elle porte l'accroche, élément LCP. Les autres sont en `font-display: swap`.
- Aucun appel à Google Fonts : rien ne sort du domaine (CSP `font-src 'self'`).

Pour régénérer un sous-ensemble : `pyftsubset <police>.woff2 --unicodes="U+0000-00FF,U+0131,U+0152-0153,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2190-2199,U+2212" --layout-features='kern,liga,calt,tnum' --flavor=woff2`.

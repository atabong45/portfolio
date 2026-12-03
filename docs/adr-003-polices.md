# ADR-003 · Polices auto-hébergées en sous-ensemble

Statut : accepté (passe 1).

- Geist et Geist Mono (variables) réduites au latin étendu avec `pyftsubset` : 26 Ko et 21 Ko au lieu de 70 Ko chacune. Instrument Serif (fontsource, latin) : 2 × 21 Ko.
- Seule Instrument Serif est préchargée : elle porte l'accroche, élément LCP. Les autres sont en `font-display: swap`.
- Aucun appel à Google Fonts : rien ne sort du domaine (CSP `font-src 'self'`).

Pour régénérer un sous-ensemble : `pyftsubset <police>.woff2 --unicodes="U+0000-00FF,U+0131,U+0152-0153,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2190-2199,U+2212" --layout-features='kern,liga,calt,tnum' --flavor=woff2`.

## Addendum (passe 4) : polices et décalage de mise en page

Mesuré avec les polices retardées de 700 ms (profil mobile, page `/lecture` et `/en/quick-read`) : le remplacement tardif de Geist en `swap` donnait un CLS de 0,05 à 0,12 ; en CI, Lighthouse relevait 0,075 sur `/lecture`.

- Geist et Geist Mono passent en `display: 'optional'` : pas de remplacement tardif, donc pas de décalage ; la police reste celle de secours jusqu'à la page suivante si elle n'est pas prête. CLS mesuré : 0,0005 à 0,015.
- Geist est préchargée (26 Ko) pour que `optional` s'applique dès la première visite dans la grande majorité des cas. Deux fichiers sont donc préchargés : Instrument Serif (accroche, élément LCP) et Geist (texte courant).
- La police de secours d'Instrument Serif est ajustée sur Times New Roman (et non Arial).

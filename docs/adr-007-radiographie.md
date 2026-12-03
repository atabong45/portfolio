# ADR-007 · Radiographie : masque CSS sur du HTML, anneau WebGL en option

Statut : accepté (passe 2).

## Décision
- Chaque élément radiographiable (`.xray`) superpose deux couches HTML : la surface et le plan (`.xray-plan`, inerte, cachée aux lecteurs d'écran). La lentille est un `mask-image: radial-gradient(circle var(--xr-r) at var(--x) var(--y))` : elle marche sans WebGL, dès le niveau léger.
- Les plans sont **générés** à partir des couches de chaque projet (`lib/blueprint.ts`, fonction pure) puis dessinés en SVG (`components/xray/Blueprint.tsx`). Aucun dessin manuel.
- Un contrôleur global (`XrayController`) écrit les positions en variables CSS dans une boucle `requestAnimationFrame`, sans état React par mouvement, et seulement sur les éléments que la lentille touche (les autres reçoivent une position hors champ une fois). Mesuré : 60 i/s, aucune image longue au niveau léger.
- Niveau complet : un canevas WebGL2 de la taille de la lentille (sans three.js) ajoute un anneau à aberration chromatique en teintes froides, un grain et une ligne de balayage. Le rouge reste réservé à l'anomalie.
- Commandes : bouton de l'en-tête (`aria-pressed`), touche R, Échap pour éteindre, Alt + molette pour le rayon (60 à 260 px). Tactile : vue plan complète avec balayage ; appui long pour une lentille locale.
- Équivalent accessible : « Architecture en texte » sur chaque fiche projet.

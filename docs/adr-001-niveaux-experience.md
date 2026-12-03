# ADR-001 · Trois niveaux d'expérience

Statut : accepté (passe 1, décembre 2026).

## Contexte
Le site porte des effets lourds (WebGL, shaders) mais doit rester rapide sur mobile, sur connexion lente et accessible sans animation. Le contenu ne doit jamais dépendre d'un effet.

## Décision
- Trois niveaux : **C** (complète : prisme WebGL), **L** (légère : prisme SVG, aucun WebGL), **T** (texte : aucun prisme).
- Un script en ligne de moins de 1 Ko (`lib/tier-script.ts`), exécuté dans `<head>` avant le premier affichage, pose `data-tier` sur `<html>`. Règles : `saveData` ou 2G → T ; pas de WebGL2, mémoire ≤ 2 Go, ≤ 2 cœurs, 3G, mouvement réduit, ou petit écran sans mémoire ≥ 4 Go → L ; sinon C.
- Le choix du visiteur (pied de page) est mémorisé dans `localStorage` et prime.
- Au niveau C, un moniteur mesure la fluidité pendant les animations : sous 40 i/s pendant 3 s cumulées, ou perte du contexte WebGL, ou erreur de la scène, le site passe en L et l'annonce.
- Le lot 3D n'est demandé qu'au niveau C, à l'inactivité du navigateur ; le prisme SVG s'affiche en attendant puis s'efface.

## Conséquences
Le texte est l'élément LCP à tous les niveaux. Les navigateurs sans `deviceMemory` (Safari) sur petit écran démarrent en L ; le visiteur peut passer en C.

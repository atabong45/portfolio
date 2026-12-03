# ADR-008 · Ouverture « anomalie isolée »

Statut : accepté (passe 2).

- Décidée **avant le premier affichage** par le script de `<head>` (`data-opening = full | short`) : accueil ou page de facette, première visite de la session, sans ancre dans l'URL, ni niveau texte, ni mouvement réduit, ni navigateur automatisé. L'écran noir est donc présent dès la première image : pas d'éclair du contenu avant l'animation.
- Canvas 2D, indépendant du lot 3D (que l'ouverture laisse le temps de charger). Un vrai arbre d'isolation (`lib/isolation.ts`, graine fixe) découpe 600 points jusqu'à isoler l'anomalie (profondeur 3 à 5).
- Durée : 3,2 s (complète) ou 1,3 s (légère). Si la page s'hydrate tard, la version courte est jouée, ou l'animation est sautée, pour rester sous le filet de sécurité CSS qui libère l'écran à 4,2 s (2,4 s en version courte) même si le script échoue.
- Passable à tout instant : bouton « Passer », touche, molette, toucher, clic. Aucun clignotement : le rouge monte une seule fois en intensité. C'est le seul usage de `--color-anomaly`.
- L'élément LCP reste l'accroche (mesuré : ~0,4 s en local) : l'écran noir n'est pas un candidat LCP.

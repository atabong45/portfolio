# ADR-005 · La facette vit dans l'URL

Statut : accepté (passe 1).

- Chaque angle a une page statique (`/voir/ia`, `/en/view/ai`…), lisible sans JavaScript, partageable, indexable, avec ses métadonnées.
- Avec JavaScript, les liens de facette (sélecteur, en-tête, spectre, prisme, touches 0 à 6) sont interceptés : `history.pushState` change l'URL, Next relaie le changement à `usePathname`, et le composant `Experience` dérive la facette de l'URL. La page n'est pas rechargée, le prisme reste monté, les animations (rotation, Flip, SplitText) peuvent se jouer.
- Retour et avance du navigateur fonctionnent sans code supplémentaire, l'URL étant la seule source de vérité.

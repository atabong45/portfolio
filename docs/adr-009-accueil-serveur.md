# ADR-009 : accueil en composants serveur, un seul îlot client

**Statut** : acceptée (passe 3).

**Contexte.** En passe 2, tout l'accueil (en-tête, spectre, cartes de projets) était un seul composant client : Lighthouse mobile simulé donnait 78 en performance (TBT 590 ms) parce que React hydratait tout, y compris du texte statique.

**Décision.** Seul l'en-tête (sélecteur, prisme, preuves, ouverture) reste client. Le spectre, les projets, la méthode, le parcours et le contact sont des composants serveur, transmis en `children`. Ce qui dépend de la facette passe par `data-facet` sur la racine et du CSS (bande active, lecture « sous l'angle », cartes hors sujet). Au changement de facette, `Experience` réordonne seulement les nœuds des cartes (ordre précalculé côté serveur pour les 7 vues), puis anime avec Flip.

**Conséquences.** TBT 215 ms, performance 96 sur l'accueil. L'ordre du DOM suit toujours l'ordre visuel (navigation au clavier). Les lectures des autres facettes sont dans le HTML mais masquées. Les budgets Lighthouse deviennent bloquants (`npm run lighthouse`, CI).

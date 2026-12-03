# ADR-004 · Budget JavaScript révisé

Statut : accepté (passe 1). Remplace la cible « JS initial < 120 Ko » de la conception (9.1).

## Constat
Le socle de Next 16 et React 19 pèse déjà environ 135 Ko compressés (React DOM ~70 Ko, routeur et RSC ~45 Ko, runtime). Un budget de 120 Ko est inatteignable sans quitter Next.

## Décision
- JS initial de l'accueil ≤ **160 Ko** compressés, dont **code propre au site ≤ 30 Ko** (mesuré : 11 Ko en passe 1).
- Lot 3D (three, React Three Fiber, shaders) ≤ 300 Ko, jamais dans le JS initial (mesuré : 240 Ko).
- GSAP (27 Ko) jamais dans le JS initial : importé au premier changement de facette ou à l'inactivité.
- Vérifié en CI par `npm run size` (échec si dépassement).

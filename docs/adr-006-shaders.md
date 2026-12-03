# ADR-006 · Shaders en chaînes TypeScript, sans drei

Statut : accepté (passe 1).

- Les shaders GLSL vivent dans `shaders/prism.ts` sous forme de chaînes : aucun chargeur de fichiers `.glsl` à configurer pour Turbopack.
- Le prisme n'utilise pas `@react-three/drei` : le matériau de verre, les faisceaux, les étiquettes (textures canvas) et le moniteur de performance sont écrits à la main. Résultat : un lot 3D plus léger et un rendu maîtrisé.
- Réfraction simulée par trois indices (dispersion R, G, B) sur un environnement procédural, Fresnel, arêtes repérées par les UV, trace du faisceau dans le verre calculée en espace monde. Rendu à la demande (`frameloop="demand"`) : aucune image n'est calculée quand rien ne bouge.

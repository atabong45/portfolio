# ADR-002 · Politique de sécurité du contenu (CSP) sur un site statique

Statut : accepté (passe 1).

## Contexte
Une CSP à nonce exige un nonce par requête, donc un rendu dynamique de chaque page : on perdrait la génération statique (performance, coût, robustesse). Next injecte des scripts en ligne (charge utile RSC) et le site a un script de niveau en ligne.

## Décision
- `script-src 'self' 'unsafe-inline'` (sans `'unsafe-eval'` en production), tout le reste verrouillé : `default-src 'self'`, `connect-src 'self'`, `img-src 'self' data: blob: https://images.unsplash.com`, `object-src 'none'`, `base-uri 'self'`, `form-action 'self'`, `frame-ancestors 'none'`.
- Pas de `upgrade-insecure-requests` : Vercel ne sert que du HTTPS (avec HSTS), et Safari applique cette directive à `localhost`, ce qui casse les tests et l'aperçu local.
- En-têtes complémentaires : `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, `Cross-Origin-Opener-Policy`, `Permissions-Policy`. HSTS est fourni par Vercel.
- Aucun contenu tiers exécutable, aucun formulaire, aucun secret côté navigateur ; la seule surface dynamique (assistant, passe 4) valide ses entrées côté serveur.

## Conséquences
Le risque résiduel de `'unsafe-inline'` est faible tant qu'aucun contenu non maîtrisé n'est injecté dans les pages. À réévaluer si Next propose des hachages SRI stables pour ses scripts en ligne en rendu statique.

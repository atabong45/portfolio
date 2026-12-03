# Portfolio · Stéphane Atabong

Ingénieur de conception · architecture logicielle et IA. « Je conçois des systèmes intelligents, de l'idée à la production. »

Le site est un **prisme** : six facettes (IA, architecture, back-end, front-end, DevOps, sécurité), une URL par angle, un prisme de verre en WebGL qui tourne vers la facette choisie. Conception complète : `claude/01-conception.md` dans le projet claude.ai « PORTFOLIO ».

## Pile
Next.js 16 (rendu statique, App Router) · TypeScript strict · React Three Fiber + shaders GLSL · GSAP (Flip, SplitText) · Tailwind CSS 4 · next-intl (FR par défaut, EN sous `/en`) · Zod · Vitest · Playwright + axe.

## Démarrer
```bash
npm ci
npm run dev        # http://localhost:3000
npm run ci         # lint, types, tests unitaires, build, budgets JS
npm run test:e2e   # après un build ; PW_CHROME_PATH=/usr/bin/google-chrome pour utiliser un Chrome système
```

## Organisation
- `content/` : contenu typé et validé au build (profil, facettes, projets, parcours). Une seule source pour toutes les pages.
- `lib/` : chemins localisés, ordre des projets par facette, niveaux d'expérience, chargement différé de GSAP.
- `components/prism/` : prisme WebGL (`PrismScene`), prisme SVG léger (`PrismSvg`), choix du rendu (`PrismStage`).
- `components/facets/Experience.tsx` : accueil orienté par une facette.
- `shaders/` : verre du prisme et faisceaux.
- `components/xray/`, `lib/blueprint.ts`, `lib/xray-ring.ts` : radiographie et plans générés.
- `components/exploded/`, `components/opening/`, `lib/isolation.ts` : vue éclatée et ouverture.
- `docs/` : décisions d'architecture (ADR).

## Niveaux d'expérience
Complète (WebGL), légère (SVG) ou texte : choisis automatiquement avant le premier affichage, modifiables dans le pied de page. Voir `docs/adr-001-niveaux-experience.md`.

## Radiographie, vue éclatée, ouverture
- **Radiographie** (bouton de l'en-tête ou touche R ; Alt + molette pour la taille) : une lentille révèle le plan technique sous la surface, généré à partir des couches de chaque projet. Voir `docs/adr-007-radiographie.md`.
- **Vue éclatée** sur chaque fiche projet (`/projets/[slug]`) : les couches se séparent au défilement (CSS 3D + ScrollTrigger).
- **Ouverture « anomalie isolée »** : un arbre d'isolation isole un point rouge qui devient le faisceau du prisme, une fois par session. Voir `docs/adr-008-ouverture.md`.

## Raccourcis
`1`–`6` facettes · `0` lumière blanche · `R` radiographie · `Échap` l'éteindre · `L` lecture rapide.

## Déploiement
Vercel, une branche par passe avec aperçu automatique, fusion dans `main` après relecture. L'assistant (passe 4) demandera `GEMINI_API_KEY` et `GEMINI_MODEL` dans les variables d'environnement Vercel.

## Qualité (passe 3)

- `npm run lighthouse` : budgets Lighthouse mobile simulés (accessibilité, bonnes pratiques et SEO bloquants en CI ; temps en avertissement car les runners sont trop variables) (performance ≥ 85, accessibilité, bonnes pratiques et SEO à 100, LCP ≤ 2,5 s, TBT ≤ 450 ms, CLS ≤ 0,05). Lancer d'abord `npm run build && npm start`.
- `npm run check:links` : vérifie les liens externes du contenu (CI hebdomadaire, `links.yml`).
- `npm run check:content` : schémas, mentions interdites, couverture par facette, textes FR/EN.

## Assistant (passe 4)

Assistant de questions-réponses sans RAG : `lib/assistant/` (serveur), `components/assistant/` (interface), `content/assistant.ts` (questions préécrites). Voir `docs/adr-010-assistant.md`.

- Variables d'environnement (voir `.env.example`) : `GEMINI_API_KEY` et `GEMINI_MODEL` (à définir sur Vercel, jamais de préfixe `NEXT_PUBLIC_`). Sans elles, l'assistant répond par un repli et le site fonctionne normalement.
- `ASSISTANT_FORCE_MODE=live|preset` force le mode en développement (ignoré en production).
- `npm run check:secrets` : aucune clé ni appel au modèle dans le code public (après `npm run build`).
- `npm run eval:assistant` : 20 questions sur le vrai modèle (nécessite la clé ; jamais en CI).

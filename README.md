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
- `docs/` : décisions d'architecture (ADR).

## Niveaux d'expérience
Complète (WebGL), légère (SVG) ou texte : choisis automatiquement avant le premier affichage, modifiables dans le pied de page. Voir `docs/adr-001-niveaux-experience.md`.

## Raccourcis
`1`–`6` facettes · `0` lumière blanche · `L` lecture rapide.

## Déploiement
Vercel, une branche par passe avec aperçu automatique, fusion dans `main` après relecture. L'assistant (passe 4) demandera `GEMINI_API_KEY` et `GEMINI_MODEL` dans les variables d'environnement Vercel.

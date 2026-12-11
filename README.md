# Portfolio de Stéphane Atabong

Une descente en 3D dans un monde de glace, pilotée au défilement : chaque projet est un artefact gelé dans un couloir de cristaux, la méthode de travail est un anneau de six cristaux qui s’allument, et un assistant IA répond aux questions des visiteurs à partir du contenu du site.

## Stack

- **Vite + React 19**, React Three Fiber, drei, postprocessing (scène 3D)
- **GSAP ScrollTrigger + Lenis** (caméra synchronisée au défilement)
- **TypeScript + Zod** : contenu typé et validé à chaque build (`src/content`)
- **Assistant Gemini** en fonctions Edge Vercel (`api/`), clé uniquement côté serveur
- **Vercel** pour l’hébergement, GitHub Actions pour la CI

## Structure

```
src/content/        profil, parcours, projets, facettes, méthode, questions suggérées (source unique)
src/rime/           l’application : scène 3D (scene/), sections et panneaux (ui/), route de caméra (store.js)
src/lib/assistant/  garde-fous, prompt, dossier, limite de débit, appel Gemini
src/games/          la salle d’arcade
api/                POST /api/assistant et GET /api/assistant-mode (Edge)
scripts/            vérification du contenu
```

Pour mettre à jour le profil, il suffit de modifier `src/content` : les sections, la scène et l’assistant suivent.

## Développement

```sh
npm install
npm run dev          # http://localhost:8080 (sans /api : l’assistant reste en questions suggérées)
npm run build        # vérifie le contenu puis construit dans dist/
npm run typecheck
npm run lint
```

Pour tester l’assistant en local avec ses fonctions, utiliser `vercel dev` avec un fichier `.env.local` (voir `.env.example`).

## Assistant IA

Variables d’environnement à définir sur Vercel (Settings > Environment Variables) :

| Variable | Rôle |
| --- | --- |
| `GEMINI_API_KEY` | Clé de l’API Gemini (Google AI Studio). Sans elle, seules les questions suggérées sont proposées. |
| `GEMINI_MODEL` | Optionnel, `gemini-2.5-flash` par défaut. |

Les visiteurs de l’UE, de l’EEE, de Suisse et du Royaume-Uni n’ont que les questions suggérées (réponses préécrites, aucun appel au modèle).

## Déploiement

Le dépôt est relié à Vercel : chaque push sur `main` déploie la production.

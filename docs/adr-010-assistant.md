# ADR-010 : assistant sans RAG, sans base de données, avec repli

**Statut** : acceptée (passe 4).

**Contexte.** Le site a besoin d'un assistant qui aide à trouver l'information, sans coût ni surface d'attaque disproportionnés. Trafic attendu : rarement plus d'un visiteur à la fois. Les conditions de l'API du modèle imposent des services payants pour l'EEE, la Suisse et le Royaume-Uni.

**Décision.**
- **Pas de RAG** : tout le contenu est compilé en un dossier texte (`lib/assistant/context.ts`, environ 8 300 jetons en français) passé en instructions système. Le dossier est construit à partir de `content/`, dans la seule langue du visiteur.
- **Pas de base de données** : limites de requêtes en mémoire (`ratelimit.ts`), adresse IP hachée avec un sel de processus, jamais journalisée. Journal : compteurs seulement (statut, durée, motif de repli), jamais le contenu des messages.
- **Deux modes** décidés côté serveur (`mode.ts`) d'après `x-vercel-ip-country` : champ libre (« live ») ou questions préécrites (« preset »). UE, EEE, Suisse, Royaume-Uni et pays inconnu : préécrit. Le POST applique la même règle.
- **Sortie structurée** (JSON imposé au modèle, validé par Zod), puis contrôles (`guards.ts`) : actions limitées à six types et à des cibles existantes, liens limités au site, au GitHub et aux liens du contenu, aucune coordonnée autre que l'e-mail et le WhatsApp officiels, langue cohérente. Une seule nouvelle tentative avec la raison, puis réponse de repli.
- **Actions cliquées par le visiteur** : l'assistant ne navigue jamais seul.
- **Un motif de détournement ne bloque pas** : il ajoute une consigne de prudence et est compté. Les saisies sont échappées dans des blocs de données.
- **Clé et modèle en variables d'environnement** (`GEMINI_API_KEY`, `GEMINI_MODEL`), lues seulement dans des modules `server-only`. Clé absente : repli lisible, le site reste entièrement utilisable. `npm run check:secrets` vérifie, après le build, qu'aucun nom de variable, SDK ou point d'accès du modèle n'est livré au navigateur.
- **Interface** : le lanceur (44 px) est dans le JS initial (≈ 0,2 Ko compressé) ; le panneau est téléchargé à la première ouverture.

**Conséquences.** Le coût et la surface d'attaque restent minimes ; la limite par instance serverless n'est qu'un garde-fou (le quota de l'API est le filet final). Le jeu d'évaluation de 20 questions (`npm run eval:assistant`) se rejoue à la main sur le vrai modèle. Le fournisseur du modèle est nommé dans la page des mentions, pas dans le chat.

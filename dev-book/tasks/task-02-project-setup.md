# Tâche 02 — Configuration locale du projet

Mettre en place un socle SSR fonctionnel avec Vue 3 et TypeScript, sans méta-framework.

## Fichiers concernés

- Inclure cette fiche (`task-02-project-setup.md`) avec son implémentation.
- Fixer la version de Bun à 1.3.5 et exiger Node.js ≥ 22.19.0. Inclure `package.json`, `bun.lock`, `Makefile`, `tsconfig.json`, `eslint.config.js`, `.prettierignore` et `.gitignore`. Exclure de Git les fichiers compilés, les dépendances installées, les outils locaux et les rapports.
- Configurer Vue, Tailwind, Vitest, les imports automatiques et la détection des composants dans `vite.config.ts`. Versionner `src/auto-imports.d.ts` et `src/components.d.ts` dans leur état à cette étape, puis les régénérer à chaque fonctionnalité.
- Relier `index.html`, `src/assets/css/style.css`, `src/App.vue`, `src/app.ts`, `src/entry-client.ts` et `src/entry-server.ts` pour afficher une page minimale à la route `/`. Ne pas importer le futur catalogue ni le panier.
- Inclure `server/index.ts`, `server/production-template.ts`, `playwright.config.ts` et `scripts/lighthouse.mjs`. Réserver les tests fonctionnels propres à la galerie et au panier aux tâches 03 et 04.

## Architecture et critères d’acceptation

- Créer une application Vue, un routeur, une instance Pinia et un QueryClient par requête SSR. Sérialiser le cache des requêtes de manière sûre avec devalue et le restaurer avant l’hydratation. Attendre la résolution de la route côté serveur et côté client.
- Utiliser Express avec le middleware Vite en développement. Compiler séparément le client et le serveur SSR en production. Compresser les réponses et appliquer un cache immuable aux ressources dont le nom contient une empreinte. Ajouter les routes du favicon et du Service Worker avec leurs fichiers à la tâche 03.
- Préparer une seule fois le modèle HTML de production. Intégrer le CSS par défaut et permettre sa désactivation avec `INLINE_CSS=0`. Appliquer la CSP au HTML de production, autoriser les origines nécessaires à l’API et aux images DummyJSON et renvoyer une erreur 500 générique sans exposer la pile d’appels.
- Générer deux rapports distincts : `reports/bundle-analysis/client.html` et `server.html`. Examiner les chunks, le tree shaking et les dépendances SSR externalisées sans se fier uniquement à la taille des bundles.
- Configurer Playwright pour démarrer le serveur choisi sur le port 3100, séparer les rapports HTML de développement et de production et conserver les traces et captures d’écran en cas d’échec.
- Automatiser avec Lighthouse la recompilation, le démarrage et l’arrêt de son propre serveur de production. Simuler un mobile, utiliser un port de débogage Chromium dynamique, enregistrer les rapports HTML et JSON dans `reports/lighthouse/` et faire échouer le contrôle si le FCP atteint ou dépasse 1 000 ms. Il s’agit d’une mesure en laboratoire, pas d’un suivi des utilisateurs réels.

## Vérification

Exécuter `make install`, `make lint`, `make format`, `make types`, `make security-audit` et `make build`. Vérifier le HTML initial et l’hydratation dans le navigateur avec `make dev` puis `make start`, séparément. Examiner les en-têtes HTTP de production et les rapports des bundles. Installer Chromium avec `bun x playwright install chromium`. Conserver l’échec de Vitest en l’absence de tests et lancer tous les contrôles qualité dès l’ajout des tests à la tâche 03.

## Bonus du kata

### Préparation à la production

- [x] Core Web Vitals
- [x] Analyse des bundles et tree shaking
- [x] En-têtes de sécurité (CSP)

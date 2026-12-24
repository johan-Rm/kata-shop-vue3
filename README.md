# KataShop

**Sommaire**

- [1. Présentation du projet](#1-présentation-du-projet)
- [2. Technologies utilisées](#2-technologies-utilisées)
- [3. Prérequis](#3-prérequis)
- [4. Installation](#4-installation)
- [5. Démarrage](#5-démarrage)
- [6. Commandes disponibles](#6-commandes-disponibles)
- [7. Carte mentale du projet](#7-carte-mentale-du-projet)
- [8. Fonctionnalités et architecture](#8-fonctionnalités-et-architecture)
- [9. Agentic Development Setup](#9-agentic-development-setup)
- [10. Qualité du code et tests](#10-qualité-du-code-et-tests)
- [11. Performances](#11-performances)
- [12. Considérations liées à la production](#12-considérations-liées-à-la-production)
- [13. Documentation](#13-documentation)
- [14. Auteur](#14-auteur)

## 1. Présentation du projet

KataShop est une galerie e-commerce réalisée pour le kata Frontend 4.4. Elle permet de parcourir le catalogue DummyJSON et de gérer un panier, avec deux objectifs : afficher un premier contenu en moins d’une seconde et garder l’interface réactive pendant les requêtes réseau.

## 2. Technologies utilisées

| Domaine                      | Technologies                                    |
| ---------------------------- | ----------------------------------------------- |
| Interface                    | Vue 3, TypeScript, Vue Router 4, Tailwind CSS 4 |
| Rendu serveur et compilation | Node.js, Express 5, Vite                        |
| État et données              | Pinia, TanStack Vue Query, DummyJSON            |
| Virtualisation               | TanStack Vue Virtual                            |
| Qualité et tests             | ESLint, Prettier, vue-tsc, Vitest, Playwright   |
| Mesure des performances      | Lighthouse, Rollup Plugin Visualizer            |

## 3. Prérequis

- Git.
- Node.js ≥ 22.19.0 et Bun 1.3.5 (version déclarée). Validation locale : Node.js 24.20.0 et Bun 1.4.0.
- Make pour les raccourcis ci-dessous, ou les commandes Bun équivalentes.
- Accès Internet depuis le serveur et le navigateur pour joindre DummyJSON.

Les exemples utilisent un terminal compatible Bash. Aucune clé API ni base de données n’est nécessaire.

## 4. Installation

```bash
git clone https://github.com/johan-Rm/kata-shop-vue3.git
cd kata-shop-vue3
bun install --frozen-lockfile
```

Pour les tests de bout en bout et Lighthouse uniquement, installer également Chromium :

```bash
bun x playwright install chromium
```

## 5. Démarrage

### Développement

```bash
make dev
```

### Production locale

Pour la démonstration, arrêter le serveur de développement avec Ctrl+C, puis lancer :

```bash
make build
make start
```

Dans les deux modes, ouvrir [KataShop](http://127.0.0.1:3000). Si le port est occupé, choisir un autre port avec `PORT=3001 make start` ou `PORT=3001 make dev`. En production, refaire le build après chaque modification.

## 6. Commandes disponibles

| Make                     | Bun                             | Action                                                            |
| ------------------------ | ------------------------------- | ----------------------------------------------------------------- |
| `make install`           | `bun install --frozen-lockfile` | Installer les versions verrouillées                               |
| `make dev`               | `bun run dev`                   | Démarrer en développement                                         |
| `make build`             | `bun run build`                 | Compiler le client et le serveur, générer les rapports de bundles |
| `make start`             | `bun run start`                 | Servir le dernier build                                           |
| `make lint`              | `bun run lint`                  | Analyser le code                                                  |
| `make format`            | `bun run format`                | Vérifier le formatage sans modifier les fichiers                  |
| `make types`             | `bun run types`                 | Vérifier les types                                                |
| `make test`              | `bun run test`                  | Exécuter les tests unitaires                                      |
| `make code-quality`      | `bun run check`                 | Enchaîner les quatre contrôles précédents                         |
| `make security-audit`    | `bun audit --production`        | Contrôler les dépendances de production                           |
| `make test-playwright`   | `bun run test-e2e`              | Exécuter les tests de bout en bout                                |
| `make lighthouse-mobile` | `bun run lighthouse`            | Mesurer les performances mobiles                                  |

## 7. Carte mentale du projet

```text
.
├── dev-book/          # Journal de développement
├── public/            # Ressources statiques et Service Worker
├── scripts/           # Automatisation des audits Lighthouse
├── server/            # Serveur HTTP Express et rendu SSR
├── src/               # Sources Vue et points d’entrée client et serveur
│   ├── assets/css/    # Styles globaux et styles scoped des composants Vue
│   ├── components/    # Composants Vue
│   │   ├── cart/
│   │   ├── layout/
│   │   └── product/
│   ├── composables/   # Orchestration et logique réactive
│   ├── layouts/       # Structures de mise en page
│   ├── pages/         # Composants de route
│   ├── services/      # Logique métier, accès API et persistance locale
│   ├── stores/        # Gestion de l’état global avec Pinia
│   └── types/         # Types et interfaces TypeScript
├── tests/             # Tests end-to-end Playwright
├── AGENTS.md          # Instructions pour les agents IA
├── DEMO_GUIDE.md      # Guide de démonstration
├── TESTS.md           # Résultats des contrôles et mesures de performance
├── Instruction.md     # Spécifications du kata
├── Makefile           # Cibles de développement, de build et de validation
└── README.md          # Documentation principale
```

## 8. Fonctionnalités et architecture

### Galerie de produits

- Affichage de l’image, du nom, du prix et de la note de chaque produit.
- Recherche de produits (Product Search) avec surlignage des correspondances (Highlighting).
- Filtrage avancé (Advanced Filtering) : la recherche et la catégorie se combinent et restent dans l’URL.
- Défilement virtualisé (Virtual Scrolling), chargement progressif par lots de 28 produits et bouton de chargement manuel.
- Réessai en cas d’erreur et affichage de remplacement si une image est indisponible.

[La pagination](./src/composables/useProducts.ts) demande 28 produits à la fois. [Le service](./src/services/product.api.ts) limite les champs et valide chaque produit. Le chargement automatique anticipe la fin de liste ; le bouton reste utilisable sans IntersectionObserver. Après une erreur, le réessai est manuel.

[Les filtres](./src/composables/useCatalogFilters.ts) attendent 300 ms après la dernière frappe (Debounce). La recherche remplace l’entrée d’historique ; une catégorie crée une entrée. Charger à la demande le catalogue complet permet de combiner les critères sur tous les produits, pas seulement sur les pages visibles. À grande échelle, il faudrait filtrer et paginer côté API, avec une clé de cache par combinaison.

[La grille](./src/components/product/ProductGrid.vue) conserve le rendu initial pendant l’hydratation, puis virtualise les lignes selon la largeur disponible. Elle garde des lignes autour du focus pour faciliter la navigation au clavier. Changer les filtres remonte la grille pour réinitialiser les mesures et rejouer les animations. La virtualisation réduit le DOM, pas les pages conservées en mémoire : limiter ces pages exigerait de gérer leur rechargement au retour arrière.

[Les images](./src/components/product/ProductImage.vue) réservent leur espace. Les quatre premières miniatures de la galerie chargent immédiatement, seule la première reçoit une priorité élevée. Les suivantes utilisent le chargement différé natif.

### Panier

- Ajout et suppression de produits, modification des quantités et calcul du total.
- Mise à jour immédiate de l’interface. En cas d’échec, seule la modification concernée est annulée.
- Conservation du panier entre les sessions du même navigateur et synchronisation entre onglets.

DummyJSON simule les écritures. Le panier est enregistré localement, pas sur un compte distant. Pour le retrouver, utiliser le même profil, le même hôte et le même port.

[Le composable](./src/composables/useCart.ts) ajoute chaque action à la file du [store](./src/stores/cart.ts). Le compteur change immédiatement. TanStack Query sérialise les écritures dans un onglet. Quand vient son tour, chaque action construit son candidat depuis les lignes confirmées, sans les opérations suivantes.

Exemple : une unité confirmée et deux ajouts affichent trois unités. Si le premier échoue, seule son opération disparaît. Le panier affiche deux unités et le second ajout peut encore réussir. Restaurer un instantané antérieur aurait effacé les deux ajouts.

[DummyJSON](./src/services/cart.api.ts) simule les écritures. Après sa réponse, la sauvegarde locale doit aussi réussir avant confirmation. Une erreur réseau ou un refus de stockage entraîne donc le même rollback. [Les calculs](./src/services/cart.ts) utilisent des centimes pour limiter les erreurs d’arrondi.

[Le stockage](./src/services/cart.storage.ts) rejette les lignes invalides et les identifiants dupliqués. Les événements de stockage actualisent la base confirmée sans vider la file locale. Deux onglets peuvent néanmoins écrire des versions concurrentes : la dernière écriture peut écraser l’autre. Un vrai panier partagé nécessiterait une version contrôlée côté serveur.

[La barrière d’erreur](./src/components/cart/CartErrorBoundary.vue) (Error Boundaries) isole une erreur de rendu du panier et affiche un message sans retirer la galerie. Elle ne remplace pas le traitement des erreurs de mutation.

### Accessibilité et mode hors ligne

**Accessibilité (A11y Excellence).** L’interface s’adapte aux écrans mobiles, tablettes et ordinateurs. Elle propose une navigation au clavier, des annonces pour les lecteurs d’écran et des animations réduites selon les préférences du système.

**Mode hors ligne (Offline Support).** En cas de déconnexion, les produits déjà affichés restent consultables et le panier passe en lecture seule. Le rechargement complet de la page hors ligne n’est pas garanti.

### Rendu serveur et hydratation

Avec un rendu exclusivement client, le navigateur devrait télécharger et exécuter JavaScript avant de demander les produits. Ici, [Express](./server/index.ts) transmet l’URL au [rendu serveur](./src/entry-server.ts). La page précharge les produits correspondant aux filtres puis Vue produit le HTML. Le coût se déplace vers le serveur : la latence de DummyJSON retarde la réponse initiale. En cas d’échec, la galerie propose un réessai plutôt que de bloquer toute la page.

[La fabrique Vue](./src/app.ts) crée un routeur, un store Pinia et un client de requêtes par rendu. Deux visiteurs ne partagent donc pas leurs données en mémoire. Le serveur extrait le cache TanStack Query, le sérialise avec devalue pour empêcher une valeur externe de fermer la balise script, puis le vide dans un bloc `finally`.

[Le client](./src/entry-client.ts) restaure ce cache avant l’hydratation. Vue rattache les interactions au HTML existant. Les données restent fraîches [60 secondes](./src/catalog.config.ts) : une requête fraîche n’est pas répétée au montage. Ce délai autorise ensuite une actualisation, sans imposer de requête périodique.

### Triptyque Components / Composables / Services

Le [layout](./src/layouts/default.vue) compose les éléments communs et fournit l’action panier. La [page produit](./src/pages/ProductListPage.vue) relie les données aux composants. Une carte signale une intention d’ajout sans connaître le réseau ni le stockage.

Cette séparation permet de modifier l’interface sans réécrire les règles métier et de tester ces règles indépendamment de Vue.

| Dossier                            | Responsabilité                                                                                       |
| ---------------------------------- | ---------------------------------------------------------------------------------------------------- |
| [components/](./src/components/)   | **Présentation** — Affichage et interactions utilisateur.                                            |
| [composables/](./src/composables/) | **Logique réactive** — Coordination des comportements et des états.                                  |
| [services/](./src/services/)       | **Logique métier et accès aux données** — Transformations, validation et communication avec les API. |

### Gestion des états et des données

| Donnée                     | Source de vérité | Conséquence                                                                                       |
| -------------------------- | ---------------- | ------------------------------------------------------------------------------------------------- |
| Recherche et catégorie     | URL              | Un lien partagé reproduit les filtres. Seule la saisie en cours reste locale.                     |
| Produits                   | TanStack Query   | Les pages et le catalogue filtrable ont des caches distincts, sans copie dans Pinia.              |
| Panier visible             | Pinia            | Le store rejoue les opérations en attente sur le dernier état confirmé.                           |
| Panier entre deux sessions | localStorage     | Le navigateur restaure les lignes validées après montage, pour la même origine et le même profil. |

## 9. Agentic Development Setup

KataShop utilise une configuration agentique minimale pour travailler en binôme avec un [agent de développement](./.github/agents/development.agent.md). Les [règles communes](./AGENTS.md) réservent les décisions de périmètre et d’architecture au développeur. Aucun agent n’est nécessaire pour lancer KataShop.

1. **Cadrage** — Les [cinq fiches de tâches](./dev-book/tasks/) décrivent les changements attendus et leurs critères de validation, dans l’ordre des dépendances.
2. **Implémentation** — L’agent traite une tâche à la fois, écrit les tests et exécute les contrôles pertinents, notamment sur le rendu serveur et l’hydratation.
3. **Revue humaine** — L’agent présente les modifications, les résultats et les risques dans le fil de discussion. Le développeur valide le passage à la tâche suivante et autorise explicitement chaque commit.

## 10. Qualité du code et tests

[Résultats détaillés](./TESTS.md) : 39 tests unitaires réussis et 12 scénarios Playwright validés en développement comme en production.

Pour reproduire la validation complète, exécuter les commandes dans cet ordre :

```bash
make code-quality
make security-audit
make test-playwright
make build
PRODUCTION=1 make test-playwright
```

Vitest couvre notamment le rendu serveur, la validation des réponses API, les calculs du panier, la persistance et les annulations ciblées.

Playwright démarre son propre serveur sur le port 3100. Laisser ce port libre. Les [scénarios](./tests/) vérifient la galerie, le panier, la navigation clavier et le mode hors ligne. Le terminal affiche les 12 parcours numérotés du [guide de démonstration](./DEMO_GUIDE.md).

Les requêtes du rendu serveur dépendent de DummyJSON, même lorsque Playwright simule les réponses côté navigateur. En cas d’échec, consulter les traces et captures dans `reports/playwright/`. Les rapports HTML se trouvent sous `development/html/index.html` et `production/html/index.html` dans ce dossier.

## 11. Performances

```bash
make lighthouse-mobile
```

La commande reconstruit l’application, démarre un serveur de production temporaire puis l’arrête après l’audit. Elle échoue si le premier affichage de contenu (First Contentful Paint ou FCP) atteint ou dépasse **1 000 ms**.

Lors de la validation locale sur mobile simulé, le FCP mesuré était de **609,39 ms**. Cette mesure dépend de la machine, du réseau et de la latence de DummyJSON. Elle ne représente pas le temps de chargement complet de la galerie.

### Comparaison du CSS intégré et du CSS externe

Sur une copie propre du projet, deux audits mobiles successifs ont donné les résultats suivants :

| Configuration                                       | FCP       | Attente du serveur (TTFB observé) |
| --------------------------------------------------- | --------- | --------------------------------- |
| CSS intégré (par défaut)                            | 611,92 ms | 220 ms                            |
| CSS externe (`INLINE_CSS=0 make lighthouse-mobile`) | 764,50 ms | 190 ms                            |

Les deux essais respectent le seuil. Le premier affichage a eu lieu environ 153 ms plus tôt avec le CSS intégré. Un seul essai par configuration ne suffit pas à garantir ce gain. Pour reproduire la comparaison, sauvegarder le premier rapport avant de lancer le second audit.

- Audit Lighthouse : `reports/lighthouse/lighthouse-report.html` et `reports/lighthouse/lighthouse-report.json`.
- Analyse des bundles (Bundle Analysis) : `reports/bundle-analysis/client.html` et `reports/bundle-analysis/server.html`.

### Compilation et livraison des ressources

[Le gabarit de production](./server/production-template.ts) intègre le CSS principal au HTML pour éviter une requête bloquante. En contrepartie, ces styles sont retransmis avec chaque document. La variante `INLINE_CSS=0` permet de comparer avec une feuille externe réutilisable. Express compresse les réponses éligibles lorsque le navigateur le permet.

[Le tiroir](./src/components/cart/CartDrawer.vue) importe le panier de manière asynchrone. Son préchargement pendant une période d’inactivité anticipe une déconnexion, mais peut télécharger du code jamais utilisé. Il s’agit d’un découpage par composant (Code Splitting), pas par route : la galerie est la seule page.

[Vite](./vite.config.ts) produit deux rapports. Côté client, le nom du chunk `currency` ne décrit pas à lui seul son contenu : les dépendances partagées comptent aussi. Le tree shaking élimine les exports inutilisés lorsque Rollup peut exclure leurs effets de bord. Le nombre de chunks ne prouve pas cette élimination. Côté SSR, les imports de Vue, Vue Router, Pinia, TanStack et devalue restent externes : copier uniquement le bundle serveur ne suffit pas.

## 12. Considérations liées à la production

### Déploiement et sécurité

**En-têtes de sécurité (Security Headers).** Déployer ensemble le serveur Node, ses dépendances et les deux builds. Le serveur écoute sur l’interface locale ; en hébergement public, placer un proxy HTTPS devant lui. La CSP de production limite les scripts à la même origine, autorise l’API et le CDN DummyJSON pour leurs usages respectifs et interdit l’intégration dans une frame. Les styles en ligne restent autorisés pour le CSS intégré et les positions dynamiques de la grille.

### Cache et invalidation

**Stratégie de cache (Caching Strategy).** Les ressources dont le nom contient une empreinte sont immuables pendant un an. Une modification change leur URL. Conserver les anciens fichiers pendant la transition évite de casser un import différé dans un onglet déjà ouvert.

[Le Service Worker](./public/service-worker.js) est revalidé et privilégie le cache (Cache-First Strategy) pour les scripts et styles locaux versionnés. Il ne conserve ni HTML SSR ni réponses API. La première visite peut ne pas être contrôlée. Changer la version du cache déclenche le nettoyage des anciennes versions de l’application à l’activation ; sans ce changement, les fichiers peuvent s’accumuler.

### Résilience et gestion des erreurs

**Cas limites (Edge Cases).** [La connectivité](./src/composables/useConnectivity.ts) reflète le signal du navigateur, pas la disponibilité de l’API. Même en ligne, une requête peut échouer. Les services limitent l’attente à cinq secondes et laissent l’utilisateur relancer l’opération.

### Scalabilité et limites du MVP

La virtualisation limite le nombre de cartes affichées, mais pas la mémoire occupée par les pages conservées. Pour un catalogue plus volumineux, il faudrait filtrer côté API et limiter les pages en mémoire. Pour synchroniser le panier entre appareils, un serveur devrait conserver le panier et arbitrer les écritures concurrentes.

### Suivi des performances

[Les tests et mesures](./TESTS.md) distinguent rendu serveur, interactions et performance. Lighthouse simule une visite mobile ; il ne collecte pas les Core Web Vitals des visiteurs réels. Les parcours clavier automatisés ne certifient pas la conformité WCAG ou RGAA. [La démonstration](./DEMO_GUIDE.md) complète ces contrôles par des manipulations observables.

En production, un suivi des performances (Performance Monitoring) fondé sur la collecte des Core Web Vitals en conditions réelles et des erreurs de requêtes compléterait les audits locaux.

## 13. Documentation

- [Consignes du kata](./Instruction.md) — exigences et critères d’évaluation.
- [Résultats des tests](./TESTS.md) — contrôles qualité, audit de sécurité, scénarios Playwright et mesures Lighthouse.
- [Guide de démonstration](./DEMO_GUIDE.md) — parcours à reproduire et résultats attendus.
- [Développement assisté par agent](./AGENTS.md) — règles de collaboration, [agent de développement](./.github/agents/development.agent.md) et [fiches de tâches](./dev-book/tasks/).

## 14. Auteur

Johan REMY

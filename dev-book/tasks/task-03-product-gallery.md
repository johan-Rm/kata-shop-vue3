# Tâche 03 — Galerie de produits

Proposer à la route `/` un catalogue DummyJSON responsive et autonome. La galerie doit fonctionner avant l’ajout du panier.

## Fichiers concernés

- Inclure cette fiche (`task-03-product-gallery.md`) avec son implémentation.
- Remplacer la route provisoire dans `src/app.ts`. Intégrer `src/App.vue`, `src/layouts/default.vue`, `src/pages/ProductListPage.vue`, `src/components/layout/`, `src/components/product/`, `index.html`, `public/favicon.svg` et les styles globaux et locaux des produits dans `src/assets/css/`. Réserver les imports, contrôles, événements et injections du panier à la tâche 04.
- Inclure `src/catalog.config.ts`, `src/currency.ts`, `src/types/product.ts`, `product.api.ts`, `useProducts.ts`, `useCatalogFilters.ts` et `useConnectivity.ts`. Enregistrer le Service Worker en production dans `src/entry-client.ts` et inclure `public/service-worker.js`.
- Ajouter `src/entry-server.test.ts`, `src/services/product.api.test.ts` et les scénarios 01 à 03 et 09 à 12 dans `tests/demo.spec.ts`. Tester la galerie à partir des titres de produits et des éléments de liste, sans dépendre des contrôles du panier. Réserver la navigation clavier entre les boutons d’ajout à la tâche 04. Actualiser les déclarations générées.

## Architecture et critères d’acceptation

### Rendu et données

- Afficher par défaut les 28 premiers produits côté serveur avec image, titre, prix en dollars américains et note. Demander explicitement les champs, identifiant compris. Valider la structure de la réponse, chaque produit et les catégories de filtrage. Limiter l’attente à cinq secondes et inclure le statut HTTP dans les erreurs.
- Hydrater les requêtes paginées et filtrées sans relancer immédiatement le chargement. Appliquer une durée de fraîcheur commune de 60 secondes, désactiver les nouvelles tentatives automatiques et permettre une relance manuelle, même après un échec SSR. Conserver les pages chargées compte tenu de la taille du catalogue.
- Charger le catalogue complet de filtrage uniquement à la demande ou si des filtres sont actifs. Combiner catégorie et recherche par titre sans distinction de casse. Temporiser la saisie de 300 ms et surligner les correspondances littérales en toute sécurité. Remplacer l’entrée d’historique pour la recherche et en ajouter une pour chaque changement de catégorie. Préserver les autres paramètres de l’URL, la navigation précédente et suivante et le rendu SSR filtré.
- Afficher les états de chargement, d’absence de résultats, de déconnexion et d’erreur. Conserver la catégorie sélectionnée pendant le chargement des options, proposer une nouvelle tentative et rendre le focus au champ de recherche après réinitialisation.

### Mise en page, interactions et performances

- Utiliser le logo en forme de sac, le favicon et la palette KataShop (#c54a31 et #211d33). Le logo et le nom rechargent `/` sans paramètres. Conserver dans le layout l’en-tête fixe au défilement, le lien d’évitement, la zone principale unique et la région persistante d’annonce de connectivité.
- Structurer dans la page le catalogue nommé, son titre, les filtres, les résultats, la pagination et les crédits avec `data-section`. Associer le titre à `product-list-title`. Garder un compteur en gras, aux couleurs de la marque, avec des angles modérément arrondis et un contraste minimal de 4,5:1 sur son fond. Annoncer la valeur réelle et non les étapes de l’animation.
- Réserver les dimensions des images, charger immédiatement les quatre premières miniatures, donner la priorité haute uniquement à la première et réinitialiser l’état de secours au changement de source. Mutualiser le formatage et la palette des cartes.
- Partir du HTML rendu côté serveur, puis virtualiser les lignes adaptatives avec deux lignes de marge. Préserver le focus pendant l’hydratation et la navigation clavier dans les deux sens. Afficher une colonne sur mobile, exposer les positions dans la liste et respecter la réduction des animations. Remonter les résultats au changement de filtre pour réinitialiser la virtualisation et les animations.
- Charger les produits par lots de 28 à 400 px de la fin. Conserver un bouton manuel en l’absence d’IntersectionObserver. Éviter les chargements simultanés et arrêter le chargement automatique en cas d’erreur, de déconnexion ou de fin du catalogue.
- Annoncer la déconnexion et la reconnexion sans annoncer l’état connecté initial. Privilégier le cache uniquement pour les requêtes GET de même origine portant sur des fichiers JS et CSS avec empreinte, sans redirection et en succès. Supprimer uniquement les caches obsolètes de l’application. Ne pas mettre en cache le HTML ni les données de l’API et ne pas garantir le rechargement hors ligne.

## Vérification

Exécuter `make code-quality`, `make test-playwright`, puis `make build && PRODUCTION=1 make test-playwright`. Tester l’isolation et la sérialisation du cache, les réponses mal formées, la pagination, la temporisation et les résultats vides. Vérifier manuellement les images indisponibles, la relance du chargement des catégories, les ressources hors ligne, la navigation clavier, le lien d’accueil, les différentes largeurs d’écran et le contraste du compteur. Exécuter `make lighthouse-mobile` pour vérifier que le FCP reste inférieur à une seconde.

## Bonus du kata

### Performances et architecture

- [x] Stratégie de cache
- [x] Service Worker
- [x] Défilement virtualisé

### Fonctionnalités avancées

- [x] Recherche temporisée et surlignage des résultats
- [x] Filtres multicritères synchronisés avec l’URL
- [x] Mode hors ligne
- [x] Navigation clavier, gestion du focus et annonces dynamiques

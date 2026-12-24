# Tâche 04 — Panier d’achat

Permettre l’ajout, la modification des quantités et la suppression immédiate des produits, en ne conservant que les changements confirmés.

## Fichiers concernés

- Inclure cette fiche (`task-04-shopping-cart.md`) avec son implémentation.
- Ajouter `src/composables/useCart.ts`, `src/stores/cart.ts`, `src/types/cart.ts`, `src/services/cart.ts`, `src/services/cart.api.ts`, `src/services/cart.storage.ts`, `src/stores/cart.test.ts`, `src/services/cart.test.ts` et `src/services/cart.storage.test.ts`.
- Intégrer le bouton d’ouverture, le panneau latéral et les notifications dans `src/layouts/default.vue`. Fournir la fonction de mise à jour typée à `ProductListPage.vue` et relier les événements de la grille et des cartes. Réutiliser le formateur monétaire partagé, les miniatures compactes et l’état de connectivité.
- Inclure `src/components/cart/`, les styles locaux du panier dans `src/assets/css/` et la feuille commune `cart-notice.css` importée par `style.css`. Exclure ShoppingCart des imports automatiques dans `vite.config.ts` et actualiser les déclarations. Compléter `tests/demo.spec.ts` avec les scénarios 04 à 08 et les assertions du panier dans les scénarios 02, 03 et 09 à 12, notamment le maintien du focus pendant le défilement virtualisé.

## Architecture et critères d’acceptation

### Mises à jour optimistes et persistance

- Confier à Pinia les lignes confirmées et les actions en attente, chacune avec un identifiant de mutation unique. Déduire les articles visibles et le compteur en rejouant les actions en attente. Modifier l’état via les actions du store, sans affectation directe depuis le composable.
- Sérialiser les mutations par onglet avec TanStack Query. Construire chaque panier candidat à partir du dernier état confirmé. Simuler une requête POST vers DummyJSON avec les identifiants et quantités, ou DELETE si le panier est vide. Limiter l’attente à cinq secondes, inclure le statut HTTP dans les erreurs et désactiver les nouvelles tentatives automatiques.
- Enregistrer le candidat dans localStorage sous une clé versionnée avant confirmation. En cas d’échec réseau ou de stockage, annuler uniquement cette mutation et afficher une erreur. Pour une quantité initiale de 1, deux ajouts affichent 3. Le rejet du premier ramène la quantité à 2 et la confirmation du second enregistre 2.
- Restaurer le panier après hydratation. Refuser les données mal formées, les quantités invalides et les identifiants en double. S’abonner aux événements de stockage même si la restauration échoue. Gérer les erreurs de lecture, la reprise, les remplacements et les effacements sans perdre les opérations en attente. Au démontage, se désabonner et empêcher la création tardive de temporisateurs de notification.
- Documenter la limite : DummyJSON ne conserve pas les écritures. Les onglets échangent des instantanés, sans file commune de mutations. Des écritures simultanées peuvent donc s’écraser.

### Présentation et accessibilité

- Garder le bouton et le compteur dans l’en-tête visible au défilement. Charger ShoppingCart dans un chunk séparé à l’ouverture ou pendant une période d’inactivité. Prévoir une solution de repli pour la planification et son nettoyage au démontage. Isoler les erreurs de rendu du panier pour préserver la galerie.
- Utiliser une boîte de dialogue modale native. Gérer Échap, rendre le focus au bouton à la fermeture et le repositionner après une suppression. Annoncer les quantités, les ajouts et les erreurs dans le contexte approprié, sans doublons. Respecter la préférence de réduction des animations.
- Afficher les miniatures, les noms, les prix unitaires, les quantités, les sous-totaux, le total et l’état vide. Calculer les montants en centimes dans le service. Imposer une quantité minimale de un et conserver le panier en lecture seule hors ligne.

## Vérification

Exécuter `make code-quality`, `make build` et `PRODUCTION=1 make test-playwright`. Vérifier l’immutabilité des transformations, les montants, les mutations retardées ou rejetées, les erreurs de stockage, la reprise entre onglets, le focus clavier et l’isolation des erreurs. Examiner le chunk séparé du panier. Après confirmation, fermer puis rouvrir manuellement le navigateur avec le même profil et la même origine : un simple rechargement ne démontre pas la persistance entre sessions.

## Bonus du kata

### Performances et architecture

- [x] Découpage du code

### Préparation à la production

- [x] Isolation des erreurs (Error Boundaries)
- [x] Cas limites : pannes réseau, stockage corrompu et rollback sélectif

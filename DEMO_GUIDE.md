# KataShop — Guide de démonstration

Ce guide propose des parcours reproductibles pour découvrir les fonctionnalités de KataShop et vérifier les choix techniques à travers leur comportement observable.

## Prérequis

- Installer l'application en suivant le [README.md](./README.md).
- Disposer d'une connexion Internet pour accéder à DummyJSON.
- Disposer des outils de développement du navigateur pour les scénarios techniques.

### Build & Production

Privilégier l'environnement de production pour les parcours de démonstration :

```bash
make build
make start
```

Ouvrir l'application à l'adresse indiquée dans le terminal (par défaut `http://127.0.0.1:3000`).

Les intitulés des commandes des outils de développement peuvent varier selon le navigateur.

## 1. Galerie de produits

1. Ouvrir la page d'accueil.
2. Vérifier les images, noms, prix et notes des produits.
3. Faire défiler la galerie jusqu'à la zone de chargement suivante.

**Résultat attendu :** les produits supplémentaires apparaissent sans effacer les précédents ni interrompre la navigation.

## 2. Responsive Design

1. Redimensionner la fenêtre ou activer le mode responsive des outils de développement.
2. Tester les formats mobile, tablette et desktop.
3. Ouvrir le panier sur chaque format.

**Résultat attendu :** la grille et le panier s'adaptent à la largeur disponible, sans débordement horizontal.

## 3. Recherche et filtres

1. Saisir une partie du nom d'un produit.
2. Sélectionner une catégorie compatible avec la recherche.
3. Observer l'URL, puis recharger la page.
4. Effectuer une recherche sans résultat, puis réinitialiser les filtres.

**Résultat attendu :** recherche temporisée (debounce), mise en évidence du texte correspondant (highlight), combinaison des critères, restauration des filtres depuis l'URL et affichage d'un état vide explicite.

## 4. Panier

1. Ajouter deux produits différents depuis la galerie.
2. Ouvrir le panier.
3. Augmenter puis diminuer une quantité.
4. Retirer un produit, puis le dernier article.

**Résultat attendu :** compteur, quantités et total réactifs ; notification après confirmation d'un ajout ; état vide lorsque le dernier article est retiré.

## 5. Optimistic Updates

1. Ouvrir l'onglet Réseau des outils de développement.
2. Activer un ralentissement modéré du réseau.
3. Ajouter rapidement plusieurs produits sans attendre la fin de chaque requête.
4. Observer le compteur et les requêtes vers DummyJSON.

**Résultat attendu :** le panier réagit immédiatement, les interactions restent disponibles et les mutations sont traitées successivement dans l'onglet courant.

Rétablir ensuite la vitesse normale du réseau. Un ralentissement excessif peut déclencher le timeout de cinq secondes.

## 6. Error Rollback

1. Avec le panier vide, bloquer les requêtes vers `https://dummyjson.com/carts/add` à l'aide des outils de développement, si cette fonction est disponible.
2. Ajouter un produit.
3. Observer le panier et le message d'erreur.
4. Débloquer les requêtes et recommencer.

**Résultat attendu :** l'ajout optimiste est annulé en cas d'échec ; une nouvelle tentative réussie reste possible.

Le scénario automatisé de rollback avec plusieurs actions en attente est également couvert par les tests Playwright.

## 7. Persistance du panier

1. Ajouter des produits et attendre leur confirmation.
2. Recharger la page.
3. Fermer puis rouvrir le navigateur avec le même profil et la même URL.

**Résultat attendu :** le contenu du panier est restauré depuis le stockage local, tant que les données du site sont conservées.

## 8. Cross-tab Synchronization

1. Ouvrir KataShop dans deux onglets du même profil navigateur, avec exactement la même URL.
2. Afficher les deux onglets côte à côte, par exemple dans deux fenêtres.
3. Ajouter un produit dans le premier onglet.
4. Modifier sa quantité depuis le second, puis le retirer depuis le premier.
5. Attendre la confirmation de chaque action avant la suivante.

**Résultat attendu :** les deux interfaces se synchronisent automatiquement après confirmation des mutations, sans rechargement, grâce au LocalStorage, à l'événement `storage` et à Pinia.

La synchronisation concerne les onglets partageant la même origine et le même stockage. Elle ne constitue pas une synchronisation entre appareils ni une garantie contre les écritures simultanées.

## 9. Offline Mode

1. Charger la galerie et ouvrir le panier au moins une fois.
2. Passer le navigateur hors ligne.
3. Consulter les produits déjà chargés et tenter une action sur le panier.
4. Rétablir la connexion.

**Résultat attendu :** indication du mode hors ligne, consultation des données déjà disponibles, mutations désactivées et retour aux interactions normales après reconnexion.

Ce scénario ne garantit pas un démarrage complet hors ligne ni la disponibilité de toutes les images.

## 10. Accessibilité

1. Naviguer avec `Tab` et `Maj + Tab`, sans souris.
2. Utiliser le lien d'évitement et les commandes de la galerie.
3. Ouvrir le panier au clavier, parcourir ses commandes, puis le fermer avec `Échap`.
4. Vérifier le retour du focus au bouton d'ouverture.

**Résultat attendu :** focus visible, commandes accessibles au clavier, navigation cohérente et gestion du focus dans le panier.

## 11. SSR & Hydration

1. Afficher le code source HTML de la page, et non uniquement le DOM dans l'inspecteur.
2. Rechercher les noms des produits dans le HTML initial.
3. Dans les outils de développement, ouvrir l'onglet Réseau et recharger la page.
4. Vérifier les requêtes Fetch/XHR et la console.

**Résultat attendu :** catalogue initial présent dans le HTML serveur, réutilisation des données du catalogue paginé lors de l'hydratation et absence d'erreur d'hydratation.

## 12. Virtual Scrolling

1. Charger plusieurs pages de produits en faisant défiler la galerie.
2. Inspecter les éléments de la grille dans le DOM.
3. Continuer à défiler et observer les lignes rendues.

**Résultat attendu :** seules les lignes proches de la zone visible sont rendues après hydratation, avec une marge de pré-rendu et une prise en compte du focus clavier.

## 13. Mobile Performance — Lighthouse

La commande reconstruit le projet, démarre le serveur de production sur le port 3101 puis l’arrête après la mesure. Elle échoue si le FCP est absent ou atteint 1 000 ms. Pour comparer sans CSS intégré, utiliser `INLINE_CSS=0 make lighthouse-mobile`. Chaque mesure remplace la précédente.

```bash
make lighthouse-mobile
```

Consulter le rapport généré dans `reports/lighthouse/`.

**Résultat attendu :** rapport mobile comprenant notamment FCP, LCP, TBT et CLS. L'objectif du Kata est un FCP inférieur à une seconde.

Les mesures dépendent de la machine, du réseau et de la disponibilité de l'API externe. Elles ne constituent pas une garantie de performance en production réelle.

## 14. Bundle Analysis

À la suite du build de production, ouvrir `reports/bundle-analysis/client.html` et `reports/bundle-analysis/server.html` dans le navigateur et consulter également les fichiers générés dans `dist/client/assets/`.

**Résultat attendu :** visualisation des modules et de leur poids, présence d'un chunk distinct pour le panier.

Le rapport permet d'examiner le contenu des bundles ; le découpage ne signifie pas nécessairement que le téléchargement attend l'ouverture du panier.

## 15. Codebase Integrity

Les contrôles suivants sont exécutés indépendamment depuis la racine du projet.

### Code Quality

```bash
make code-quality
```

**Résultat attendu :** validation des contrôles suivants :

- ESLint — qualité du code.
- Prettier — conformité du formatage.
- Vue TSC — vérification des types TypeScript.
- Vitest — tests unitaires.

### Security Audit

```bash
make security-audit
```

**Résultat attendu :** audit des dépendances de production et identification des éventuelles vulnérabilités connues.

### End-to-End Testing — Playwright

Les requêtes SSR initiales sont envoyées par Node.js à DummyJSON et ne sont pas interceptées par Playwright. Ces tests dépendent donc du réseau et des données disponibles sur DummyJSON.

Les rapports HTML sont disponibles dans `reports/playwright/development/html/` et `reports/playwright/production/html/`. Les traces et captures sont conservées en cas d’échec.

Exécution des tests en environnement de développement :

```bash
make test-playwright
```

Exécution des tests en environnement de production, après compilation préalable :

```bash
make build
PRODUCTION=1 make test-playwright
```

**Résultat attendu :** les 12 premiers scénarios apparaissent dans le terminal, dans l’ordre du guide, avec leur numéro, leur intitulé et leur résultat.

## Pour aller plus loin

[Résultats des contrôles](./TESTS.md)

Le chapitre 8 du [README](./README.md) présente les décisions techniques et les compromis associés à ces parcours.

DummyJSON simule les écritures du panier sans les conserver côté serveur. La persistance effective repose sur le stockage local du navigateur.

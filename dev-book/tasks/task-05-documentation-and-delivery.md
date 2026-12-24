# Tâche 05 — Documentation et livraison

Permettre de reproduire l’installation complète depuis un clone propre et expliquer les compromis de production.

## Fichiers concernés

- Inclure cette fiche (`task-05-documentation-and-delivery.md`) avec son implémentation.
- [README.md](../../README.md) — présenter le projet, les fonctionnalités, les technologies, l’arborescence commentée, les prérequis, l’installation, le démarrage, les commandes Make/Bun, les contrôles qualité, les performances, les liens documentaires et l’auteur. Expliquer l’architecture avec les fonctionnalités, notamment la séparation entre composants, composables et services, les compromis et les références au code. Traiter séparément les contraintes de production.
- [DEMO_GUIDE.md](../../DEMO_GUIDE.md) — décrire des scénarios reproductibles en production avec prérequis, actions et résultats attendus. Couvrir la navigation sur différentes tailles d’écran, les filtres, la persistance du panier, les requêtes retardées, le rollback, les changements entre onglets, la reconnexion, le clavier, l’hydratation, la virtualisation et les rapports d’audit.
- [TESTS.md](../../TESTS.md) — résumer les résultats mesurés, les conditions de test et les commandes de reproduction.

## Critères d’acceptation

- Comparer le SSR au rendu client. Expliquer l’isolation des requêtes, l’hydratation, la fraîcheur du cache, la priorité des images, l’intégration du CSS au HTML, la compression, le découpage des bundles, le tree shaking et l’externalisation des dépendances SSR.
- Délimiter les responsabilités des composants, composables, stores et services. Distinguer les données des requêtes, les filtres de l’URL, l’état optimiste de Pinia et les instantanés locaux persistants. Décrire la reprise après erreur, l’isolation des erreurs du panier et les limites des écritures concurrentes entre onglets.
- Présenter les exigences de déploiement, la CSP, l’invalidation du cache, le mode hors ligne partiel, la latence de l’API et les effets de la conservation des pages et du filtrage intégral à grande échelle. Distinguer le découpage par composant du découpage par route, les audits en laboratoire du suivi en conditions réelles et les tests clavier d’une certification d’accessibilité.
- Garder le README comme référence d’installation. Vérifier les liens relatifs et les commandes. Ne pas annoncer de contrôles non réalisés ni livrer de rapports générés, d’outils locaux ou d’identifiants.

## Vérification finale

1. Depuis un clone propre, suivre le README sans modifier le fichier de verrouillage. Installer Chromium. Démarrer le serveur de développement, vérifier la page puis arrêter le serveur.
2. Exécuter `make code-quality`, `make security-audit`, `make test-playwright`, `make build` et `PRODUCTION=1 make test-playwright`. Vérifier manuellement le cache du Service Worker en production et examiner les deux rapports des bundles.
3. Exécuter `make lighthouse-mobile`. Sauvegarder le premier résultat avant écrasement des rapports puis comparer avec `INLINE_CSS=0 make lighthouse-mobile` dans des conditions équivalentes. Consigner le FCP et les conditions de mesure. Analyser tout FCP supérieur ou égal à 1 000 ms.
4. Exécuter `make start` et suivre la démonstration. Vérifier les écrans étroits et larges, la navigation clavier, le lecteur d’écran, la persistance entre sessions et les limites hors ligne. Signaler les contrôles manuels restant à effectuer.
5. Avant de recomposer l’historique, sauvegarder l’arborescence validée, y compris les corrections approuvées non commitées. Après recomposition, vérifier la présence de cinq commits après la base fournie, examiner chaque diff et comparer les fichiers suivis à la version sauvegardée. Confirmer que le répertoire de travail est propre. Ne pas pousser ni soumettre sans autorisation distincte.

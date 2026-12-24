# Tâche 01 — Mise en place du développement agentique

Définir la collaboration entre le développeur et l’agent ainsi que les étapes de revue.

## Fichiers concernés

- [AGENTS.md](../../AGENTS.md) définit les contraintes du projet, les responsabilités du développeur et de l’agent et les règles de vérification.
- [development.agent.md](../../.github/agents/development.agent.md) décrit la collaboration entre l’agent et le développeur, du cadrage à la livraison.
- [task-01-agentic-dev-setup.md](./task-01-agentic-dev-setup.md) précise le périmètre et les critères d’acceptation de cette configuration.

## Processus de développement

1. **Clarifier.** Identifier le comportement attendu, les critères d’acceptation et les exclusions. Ne poser de questions que sur les exigences encore ambiguës qui influencent le résultat.
2. **Analyser.** Examiner le code et les conventions en place. Expliquer les compromis pour que le développeur décide de l’architecture et du périmètre.
3. **Implémenter et relire.** L’agent traite une tâche, met à jour les tests et exécute les contrôles pertinents. Le développeur examine les modifications, les résultats et les risques résiduels. L’agent traite les retours et attend un accord explicite avant de poursuivre.
4. **Livrer.** Vérifier les critères d’acceptation, l’installation locale et les instructions de démonstration. Signaler les écarts restants.

## Acceptation et vérification

- Conserver l’[énoncé du kata](../../Instruction.md) intact.
- Permettre l’exécution de l’application sans compétences spécifiques au projet, identifiants ni environnement d’exécution d’agent.
- Obtenir un accord explicite pour chaque commit. La réécriture de l’historique, le push et la soumission nécessitent des autorisations distinctes.
- Consigner l’objectif et les critères d’acceptation de chaque tâche dans un fichier `task-NN-short-title.md` distinct. Garder le suivi, les validations et les résultats d’exécution dans la discussion.
- Vérifier que l’agent de développement renvoie aux règles communes et au dossier des tâches.

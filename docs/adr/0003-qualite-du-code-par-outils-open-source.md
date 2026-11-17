# 0003 - Qualité du code par des outils open source dans la CI

- Statut : proposé
- Date : 2026-11-17
- Ticket : SCRUM-364

## Contexte

SCRUM-364 demande une analyse de qualité sur chaque PR (bugs, failles, duplication, couverture) avec un quality gate, et prévoyait SonarQube Cloud. Le dépôt est privé et l'organisation GitHub est sur le plan gratuit : SonarQube Cloud n'est gratuit que pour les dépôts publics, SonarQube Community n'analyse pas les PR, et Codacy, DeepSource ou Qlty sont payants ou limités en privé. Le back a fait le même choix (ADR 0010 du back).

## Décision

Le quality gate est assemblé à partir d'outils open source lancés dans le job `quality` de la CI, avec le même script d'agrégation que le back :

| Besoin               | Outil                                                    |
| -------------------- | -------------------------------------------------------- |
| Bugs, style          | Biome (job `lint`)                                       |
| Failles (SAST)       | Semgrep CE, règles `p/typescript`, `p/react`, `p/secrets` |
| Dépendances, secrets | `bun audit` et Trivy (jobs `audit` et `trivy`)           |
| Duplication          | jscpd                                                    |
| Couverture           | Vitest, `@vitest/coverage-v8` (lcov)                     |
| Code mort            | knip (informatif, ne bloque pas)                         |

`scripts/quality-report.ts` agrège les rapports, applique les seuils et produit un commentaire de PR, le résumé du job, des badges SVG et un `quality.json`, publiés sur la branche orpheline `quality-badges` à chaque push sur `dev`.

Le seuil de couverture est plus bas que celui du back (40 % contre 80 %) : Vitest compte tous les fichiers de `src/`, y compris les routes et composants sans test, et la couverture actuelle est de 46,5 %. La marge de 6,5 points évite qu'un écran ajouté sans test fasse échouer le gate d'une PR sans rapport. Le seuil se remonte au fil des tickets qui ajoutent des tests.

## Conséquences

- Aucun coût ni service à héberger, seuils versionnés dans le dépôt.
- Pas d'historique des métriques : `quality-badges` ne garde que la dernière valeur (suivi dans Grafana : SCRUM-418).
- `scripts/quality-report.ts` existe dans les deux dépôts, avec un seuil de couverture et un nom de branche de référence propres à chacun : une évolution du rendu ou des autres seuils se fait des deux côtés.
- Sans plan GitHub payant, un dépôt privé n'a pas de protection de branche : une PR dont `quality` échoue ne se merge pas, par convention d'équipe.

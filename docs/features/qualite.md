# Qualité du code

Analyse de qualité lancée par le job `quality` de la CI sur chaque PR, sur `dev` et lors d'une release. Choix des outils : [ADR 0003](../adr/0003-qualite-du-code-par-outils-open-source.md).

## Analyses

| Script                        | Outil                       | Rapport (dans `reports/`)               | Configuration              |
| ----------------------------- | --------------------------- | --------------------------------------- | -------------------------- |
| `bun run quality:coverage`    | Vitest + coverage v8        | `coverage/lcov.info`                    | `vitest.config.ts`         |
| `bun run quality:duplication` | jscpd                       | `jscpd/jscpd-report.{json,html}`        | `.jscpd.json`              |
| `bun run quality:dead-code`   | knip                        | `knip.json`                             | `knip.json`                |
| `bun run quality:security`    | Semgrep CE (image Docker)   | `semgrep.json`                          | règles dans `package.json` |
| `bun run quality:report`      | `scripts/quality-report.ts` | `quality.json`, `quality.md`, `badges/` | seuils dans `QUALITY_GATE` (`scripts/quality-report/gate.ts`) |

`bun run quality` enchaîne le tout en local (Docker requis pour Semgrep), puis affiche le résultat du gate. `reports/` est ignoré par git.

Périmètre : `src/` (et `scripts/` pour la duplication). `src/components/ui/` (shadcn) et `src/routeTree.gen.ts` sont exclus partout, les fichiers de test sont exclus de la couverture et de la duplication.

La couverture compte tous les fichiers de `src/`, même ceux qu'aucun test n'importe.

## Quality gate

| Métrique                          | Seuil  | Bloquant |
| --------------------------------- | ------ | -------- |
| Couverture des lignes             | ≥ 40 % | oui      |
| Duplication                       | ≤ 3 %  | oui      |
| Failles Semgrep `ERROR`/`WARNING` | 0      | oui      |
| Couverture des fonctions          | -      | non      |
| Code mort (knip)                  | -      | non      |

Un rapport manquant (analyse plantée) fait échouer la métrique concernée. `quality:report` sort en code 1 si une métrique bloquante échoue : le job `quality` est alors rouge et `publish` ne tourne pas.

Les seuils ne se modifient que dans `QUALITY_GATE` (`scripts/quality-report/gate.ts`, le point d'entrée `scripts/quality-report.ts` orchestre les modules de `scripts/quality-report/`). Le seuil de couverture est à remonter quand la couverture progresse.

## Rendu

- **Commentaire de PR** : un seul commentaire, retrouvé par son marqueur `<!-- quality-report -->` et mis à jour à chaque push, avec la valeur de `dev`, celle de la branche, le seuil et le statut. Sans référence (première exécution, branche `quality-badges` inaccessible), le commentaire le signale. Pas de commentaire sur les PR Dependabot ni sur celles d'un fork (jeton en lecture seule), et un échec de cette étape ne fait pas échouer le job.
- **Résumé du job** : le même tableau dans l'onglet Actions.
- **Artefact `quality`** : tous les rapports, dont la couverture et le rapport HTML de jscpd.
- **Branche `quality-badges`** : sur `dev`, le job `quality-badges` y publie `quality.json` et les badges `quality-gate.svg`, `coverage.svg` et `duplication.svg` (un seul commit, réécrit à chaque fois). Les PR y lisent la colonne « dev » du commentaire.

## Merge bloqué par convention

L'organisation GitHub est sur le plan gratuit : un dépôt privé n'y a ni protection de branche ni ruleset.

Règle d'équipe : **une PR dont le job `quality` est rouge ne se merge pas**. Si un seuil semble inadapté, il se modifie dans `QUALITY_GATE` par une PR dédiée, jamais en mergeant malgré l'échec.

Si l'organisation passe sur GitHub Team ou si le dépôt devient public, rendre `quality` obligatoire : Settings, Branches, règle sur `dev`, « Require status checks to pass », cocher `quality`.

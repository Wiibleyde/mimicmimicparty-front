# Release

Workflow : `.github/workflows/release.yml`, lancé à la main. Il suit le modèle du back.

## Branches

`dev` est la branche d'intégration : les PR la ciblent et la CI y tourne à chaque push. `main` ne contient que les versions publiées : on n'y merge jamais à la main.

## Publier une version

Onglet Actions, workflow `Release`, `Run workflow` sur `dev`, puis choisir `patch`, `minor` ou `major`. Le workflow :

1. monte la version de `package.json` et commite `chore(release): vX.Y.Z` sur `dev` ;
2. merge `dev` dans `main` avec `--no-ff` et pose le tag `vX.Y.Z` ;
3. pousse `dev`, `main` et le tag (push atomique : tout ou rien) ;
4. relance la CI complète sur le tag.

Le workflow refuse de démarrer ailleurs que sur `dev`.

La CI est appelée par le workflow (`workflow_call`, entrée `version`) parce qu'un push fait avec le `GITHUB_TOKEN` ne déclenche pas d'autre workflow. Chaque job de `ci.yml` récupère alors le tag `vX.Y.Z` au lieu de la branche. Si la CI échoue, le tag existe : corriger sur `dev` et publier une nouvelle version.

## Protection de branches

Le workflow pousse directement sur `dev` et `main` avec le `GITHUB_TOKEN`. Si ces branches exigent une PR, `github-actions[bot]` doit être autorisé à contourner la règle, sinon le push échoue.

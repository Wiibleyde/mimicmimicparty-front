# Release

Workflow : `.github/workflows/release.yml`, lancé à la main. Il suit le modèle du back.

## Branches

`dev` est la branche d'intégration : les PR la ciblent et la CI y tourne à chaque push. `main` ne contient que les versions publiées : on n'y merge jamais à la main.

Aucune protection de branche n'est active : le dépôt est privé et l'organisation est sur le plan GitHub free, qui ne les propose pas. Si elles sont activées un jour, le workflow `Release` pousse directement sur `dev`, `main` et le tag avec le `GITHUB_TOKEN` : la règle devra l'autoriser, ce que GitHub ne permet pas forcément pour `github-actions[bot]` (un jeton dédié, GitHub App ou PAT, peut être nécessaire).

## Publier une version

Onglet Actions, workflow `Release`, `Run workflow` sur `dev`, puis choisir `patch`, `minor` ou `major`. Le workflow :

1. monte la version de `package.json` et commite `chore(release): vX.Y.Z` sur `dev` ;
2. merge `dev` dans `main` avec `--no-ff` et pose le tag `vX.Y.Z` ;
3. pousse `dev`, `main` et le tag (push atomique : tout ou rien) ;
4. relance la CI complète sur le tag, puis publie l'image sur GHCR.

Le workflow refuse de démarrer ailleurs que sur `dev`.

La CI est appelée par le workflow (`workflow_call`, entrée `version`) parce qu'un push fait avec le `GITHUB_TOKEN` ne déclenche pas d'autre workflow. Chaque job de `ci.yml` récupère alors le tag `vX.Y.Z` au lieu de la branche. Si la CI échoue, le tag existe sans image : corriger sur `dev` et publier une nouvelle version.

## Image publiée

Le job `publish` de `ci.yml` n'existe que sur un appel avec `version`, et attend que tous les autres jobs réussissent. Il construit `Dockerfile` et pousse sur `ghcr.io/<organisation>/<dépôt>` avec les tags `X.Y.Z`, `X.Y` et `latest`. Choix détaillés dans l'[ADR 0005](../adr/0005-image-de-production-et-registry.md).

Variables de l'environment GitHub `production` (Settings, Environments), toutes obligatoires :

| Variable       | Rôle                                      |
| -------------- | ----------------------------------------- |
| `VITE_WS_URL`  | URL du WebSocket du back (`wss://.../ws`) |
| `VITE_API_URL` | URL de l'API HTTP du back (`https://...`) |

`VITE_WS_URL` et `VITE_API_URL` sont figées dans le bundle au build : changer l'une d'elles demande une nouvelle release. L'image contient aussi `/version.json` (`{"version":"X.Y.Z"}`), qui indique la version en ligne.

Le job `publish` déclare `environment: production` : si cet environment exige des relecteurs, la publication attend leur approbation. Selon la documentation GitHub, les relecteurs obligatoires demandent un plan payant ou un dépôt public ; ce n'est pas vérifié ici (dépôt privé, organisation en plan free, aucune règle sur l'environment pour l'instant). Sans eux, la release part dès que quelqu'un lance le workflow.

### Configurer l'environment `production`

Réglage GitHub, à faire une fois par un administrateur du dépôt (Settings, Environments, New environment, `production`) :

1. **Required reviewers** : ajouter au moins un relecteur. Chaque release attend son approbation avant le build et le push, et un workflow lancé par un relecteur ne s'auto-approuve pas si `Prevent self-review` est coché.
2. **Deployment branches and tags** : limiter à la branche `dev`. Le workflow `Release` est lancé depuis `dev` et la CI qu'il appelle s'exécute dans ce même contexte : le tag n'est que la référence récupérée par `checkout`, pas celle du run.
3. **Environment variables** : créer `VITE_WS_URL` et `VITE_API_URL` (variables, pas des secrets : elles sont visibles dans le bundle publié).

Sans ces variables, le job `publish` échoue avant le build avec un message qui nomme la variable manquante. Sans relecteur requis, la publication part sans validation.

## Mise en ligne

Le workflow s'arrête à la publication de l'image : il ne vérifie pas le serveur et ne revient pas en arrière. La production tourne sur rivendell, où le front est mis à jour à la main, avec le back (voir [`deploiement.md` du dépôt parent](https://github.com/Wiibleyde/mimicmimicparty/blob/main/docs/features/deploiement.md)) :

- mise en ligne : passer `MIMIC_FRONT_TAG` à la nouvelle version, puis lancer `deploy.sh`, et vérifier `/version.json` ;
- retour arrière : remettre la version précédente dans `MIMIC_FRONT_TAG` et relancer `deploy.sh`. Les migrations ne concernent pas le front : un retour arrière ne se heurte à aucun état persistant, sauf si le back a changé de protocole entre-temps (voir `src/lib/ws/protocol.ts`).

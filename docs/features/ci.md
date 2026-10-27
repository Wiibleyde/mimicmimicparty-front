# CI

Workflow : `.github/workflows/ci.yml`, déclenché sur chaque pull request et sur `main`.

## Jobs

| Job           | Vérifie                                                                                       |
| ------------- | --------------------------------------------------------------------------------------------- |
| `bun-version` | `Dockerfile` et `Dockerfile.dev` utilisent la même version de Bun que `.bun-version`          |
| `ci`          | `biome ci` puis `bun run build` (typecheck et build de production)                            |

## Version de Bun

`.bun-version` est la source unique : `setup-bun` installe cette version en CI. `Dockerfile` et `Dockerfile.dev` fixent la version de l'image (`oven/bun:X.Y.Z-alpine`) et le job `bun-version` échoue si l'une diffère de `.bun-version`.

Pour monter de version, modifier `.bun-version`, `Dockerfile` et `Dockerfile.dev` dans le même commit. `scripts/check-bun-version.sh` fait la même vérification en local.

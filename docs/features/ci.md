# CI

Workflow : `.github/workflows/ci.yml`, déclenché sur chaque pull request et sur `main`. Un nouveau push annule le run en cours de la même branche. Les jobs tournent en parallèle, avec les permissions `contents: read` par défaut.

## Jobs

| Job           | Vérifie                                                                                       |
| ------------- | --------------------------------------------------------------------------------------------- |
| `bun-version` | `Dockerfile` et `Dockerfile.dev` utilisent la même version de Bun que `.bun-version`          |
| `lint`        | `biome ci`                                                                                    |
| `build`       | `bun run build` (typecheck et build de production)                                            |
| `docker`      | L'image de production se construit, nginx la sert, le fallback SPA répond et un asset inconnu renvoie 404 |

## Version de Bun

`.bun-version` est la source unique : l'action `.github/actions/setup` installe cette version en CI. `Dockerfile` et `Dockerfile.dev` fixent la version de l'image (`oven/bun:X.Y.Z-alpine`) et le job `bun-version` échoue si l'une diffère de `.bun-version`.

Pour monter de version, modifier `.bun-version`, `Dockerfile` et `Dockerfile.dev` dans le même commit. `scripts/check-bun-version.sh` fait la même vérification en local.

## Cache

L'action `.github/actions/setup` (Bun, cache des paquets, `bun install --frozen-lockfile`) est partagée par les jobs. Le cache `~/.bun/install/cache` est clé sur le hash de `bun.lock`.

## Image de production

Le job `docker` construit `Dockerfile` sans le publier (cache GitHub Actions `type=gha`), puis lance `scripts/check-image.sh` : nginx répond sur `/`, une route du routeur (`/join`) renvoie `index.html`, un asset inexistant renvoie 404.

En local :

```bash
docker build -t mimic-front:ci .
./scripts/check-image.sh mimic-front:ci
```

`CHECK_PORT` change le port local utilisé par le script (8080 par défaut).

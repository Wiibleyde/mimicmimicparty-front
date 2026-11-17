# CI

Workflow : `.github/workflows/ci.yml`, déclenché sur chaque pull request et sur `dev`, et appelé par le workflow `Release` (voir [release.md](release.md)). Un nouveau push annule le run en cours de la même branche. Les jobs tournent en parallèle, avec les permissions `contents: read` par défaut. Un workflow appelé ne peut pas demander plus de permissions que l'appelant, même pour un job ignoré : `Release` accorde donc aussi `contents: write` et `pull-requests: write` (jobs `quality-badges` et `quality`).

## Jobs

| Job           | Vérifie                                                                                       |
| ------------- | --------------------------------------------------------------------------------------------- |
| `bun-version` | `Dockerfile` et `Dockerfile.dev` utilisent la même version de Bun que `.bun-version`          |
| `lint`        | `biome ci`                                                                                    |
| `build`       | `bun run build` (typecheck et build de production)                                            |
| `test`        | Tests unitaires Vitest (`bun run test`)                                                       |
| `e2e`         | Tests de bout en bout Playwright (`bun run test:e2e`), rapport en artefact en cas d'échec     |
| `audit`       | `bun audit` : aucune vulnérabilité `high` ou `critical` dans les dépendances                  |
| `trivy`       | Scan Trivy du dépôt : dépendances (`bun.lock`), secrets et mauvaises configurations          |
| `docker`      | L'image de production se construit, nginx la sert, le fallback SPA répond, un asset inconnu renvoie 404, `/version.json` et `VITE_API_URL` sont dans l'image, puis scan Trivy de l'image |
| `quality`     | Couverture, duplication, code mort et Semgrep, quality gate et commentaire de PR ([qualite.md](qualite.md)) |
| `quality-badges` | Sur `dev` : publie badges et métriques sur la branche `quality-badges` |
| `publish`     | Release uniquement : publie l'image sur GHCR, après approbation si l'environment `production` en exige une (voir [release.md](release.md)) |

## Version de Bun

`.bun-version` est la source unique : l'action `.github/actions/setup` installe cette version en CI. `Dockerfile` et `Dockerfile.dev` fixent la version de l'image (`oven/bun:X.Y.Z-alpine`) et le job `bun-version` échoue si l'une diffère de `.bun-version`.

Pour monter de version, modifier `.bun-version`, `Dockerfile` et `Dockerfile.dev` dans le même commit. `scripts/check-bun-version.sh` fait la même vérification en local.

## Cache

L'action `.github/actions/setup` (Bun, cache des paquets, `bun install --frozen-lockfile`) est partagée par les jobs. Le cache `~/.bun/install/cache` est clé sur le hash de `bun.lock`.

## Image de production

Le job `docker` construit `Dockerfile` sans le publier (cache GitHub Actions `type=gha`), puis lance `scripts/check-image.sh` : nginx répond sur `/`, une route du routeur (`/join`) renvoie `index.html`, un asset inexistant renvoie 404, `/version.json` renvoie la version passée en `APP_VERSION` et l'URL de l'API passée en `VITE_API_URL` est présente dans le bundle.

En local :

```bash
docker build --build-arg VITE_API_URL=https://api.example.test --build-arg APP_VERSION=ci -t mimic-front:ci .
./scripts/check-image.sh mimic-front:ci https://api.example.test ci
```

`CHECK_PORT` change le port local utilisé par le script (8080 par défaut).

## Trivy

Les scans (dépôt et image) échouent sur les vulnérabilités `HIGH` et `CRITICAL` qui ont un correctif. `Dockerfile.dev` est exclu du scan du dépôt (il tourne en root, uniquement en local). Chaque scan écrit son rapport JSON (`trivy-fs.json`, `trivy-image.json`) en artefact du run, y compris quand le scan échoue.

Les exceptions se déclarent dans `.trivyignore.yaml`, avec une justification et une date d'expiration :

```yaml
vulnerabilities:
  - id: CVE-AAAA-NNNN
    statement: paquet utilisé uniquement au build, absent de l'image
    expired_at: 2027-01-31
```

L'étape finale du `Dockerfile` lance `apk upgrade` : l'image de base `nginx-unprivileged:alpine` peut embarquer des paquets Alpine déjà corrigés en amont, ce qui ferait échouer le scan de l'image.

En local :

```bash
docker run --rm -v "$PWD":/src:ro aquasec/trivy fs --scanners vuln,secret,misconfig --severity HIGH,CRITICAL --ignore-unfixed --skip-dirs node_modules,dist --skip-files Dockerfile.dev --ignorefile /src/.trivyignore.yaml /src
docker run --rm -v /var/run/docker.sock:/var/run/docker.sock aquasec/trivy image --severity HIGH,CRITICAL --ignore-unfixed mimic-front:ci
```

## Audit des dépendances

`bun run audit` lance `bun audit --audit-level=high`. Il échoue sur toute vulnérabilité `high` ou `critical` d'une dépendance, directe ou transitive.

`GHSA-mrhx-c7xc-m3w5` (zod, dépassement mémoire) est ignoré : le CLI `shadcn` impose `zod@^3.24.1`, une version sans correctif sur la branche 3, et il n'est utilisé qu'au développement. Retirer l'option `--ignore` du script `audit` dès qu'une version de `shadcn` autorise zod 4.

`bun audit fix` applique les correctifs compatibles avec les plages déclarées.

## Dependabot

`.github/dependabot.yml` ouvre chaque semaine des PR de mise à jour pour les dépendances Bun, les GitHub Actions (workflows et action `setup`) et les images Docker. L'image `oven/bun` est exclue : la version de Bun se monte à la main, dans `.bun-version`, `Dockerfile` et `Dockerfile.dev` en même temps.

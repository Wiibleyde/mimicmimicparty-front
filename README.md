# MimicMimicParty - Front

![Quality gate](https://github.com/MimicMimicParty/mimicmimicparty-front/raw/quality-badges/quality-gate.svg)
![Couverture](https://github.com/MimicMimicParty/mimicmimicparty-front/raw/quality-badges/coverage.svg)
![Duplication](https://github.com/MimicMimicParty/mimicmimicparty-front/raw/quality-badges/duplication.svg)

Client web de MimicMimicParty (React + Vite + TypeScript).

## Prérequis

- [Bun](https://bun.sh), version de `.bun-version`

## Démarrage

```bash
bun install
cp .env.example .env
bun dev
```

L'application est servie sur http://localhost:5173.

## WebSocket

Le client se connecte au serveur WebSocket du back via `VITE_WS_URL`
(par défaut `ws://localhost:3000/ws`). Le hook `useWebSocket` (`src/hooks/realtime/use-web-socket.ts`, mécanique dans `src/lib/ws/socket-connection.ts`) gère :

- l'envoi/réception de messages typés (`src/lib/ws/protocol.ts`, à garder synchro avec le back, liste des messages dans [`docs/protocole/websocket.md`](https://github.com/Wiibleyde/mimicmimicparty/blob/main/docs/protocole/websocket.md) du dépôt parent) ;
- un heartbeat applicatif (`ping` toutes les 10 s, connexion considérée morte sans `pong` sous 5 s) ;
- la reconnexion automatique avec backoff exponentiel (0,5 s → 30 s max, avec jitter).

Synchronisation d'horloge avec le serveur : [`synchro-horloge.md`](https://github.com/Wiibleyde/mimicmimicparty/blob/main/docs/features/synchro-horloge.md) du dépôt parent.

## Erreurs (Sentry)

Les erreurs du front remontent dans Sentry quand `VITE_SENTRY_DSN` est défini (vide par défaut :
désactivé en local). Écran de repli, source maps et secrets CI : [`docs/features/sentry.md`](docs/features/sentry.md).

## Scripts

| Commande             | Description                                   |
| -------------------- | --------------------------------------------- |
| `bun dev`            | Serveur de développement Vite                 |
| `bun run build`      | Vérification des types + build de production  |
| `bun run preview`    | Prévisualise le build de production           |
| `bun run test`       | Lance les tests unitaires (Vitest)            |
| `bun run test:watch` | Tests en mode watch                           |
| `bun run test:e2e`   | Tests de bout en bout (Playwright)            |
| `bun run quality`    | Analyses de qualité et quality gate (Docker requis) |
| `bun run lint`       | Lint avec Biome                               |
| `bun run format`     | Formate le code avec Biome                    |
| `bun run check`      | Lint + format + tri des imports (sans écrire) |
| `bun run check:fix`  | Idem, en appliquant les corrections           |
| `bun run audit`      | Audit des dépendances (high et critical)      |

## Ajouter un composant Neobrutalism

Les composants de [neobrutalism.dev](https://www.neobrutalism.dev/docs) sont installés via la CLI shadcn (`components.json`). Le code est copié dans le projet, il n'y a pas de dépendance à ajouter.

1. Repérer le composant dans la [liste des composants](https://www.neobrutalism.dev/docs) (ex. `card`).
2. L'installer :

   ```bash
   bunx --bun shadcn@latest add https://neobrutalism.dev/r/card.json
   ```

3. Le fichier est créé dans `src/components/ui/` (alias `@/components/ui`). Si la CLI propose d'écraser un fichier existant (ex. `button.tsx`), vérifier le diff avant d'accepter.
4. L'importer :

   ```tsx
   import { Card } from "@/components/ui/card";
   ```

Les fichiers de `src/components/ui/` ne se modifient pas à la main : les ajustements globaux passent par `src/index.css`.

- Curseur `pointer` sur les `button` actifs et les éléments `role="button"` (Tailwind v4 laisse le curseur par défaut).
- Zone de survol élargie de 6px autour des `Button` survolés : leurs variantes se décalent de l'ombre au survol, sans cette zone le survol clignote quand le pointeur est près d'un bord.
- Fond des toasts.

Pour un lien qui a l'apparence d'un bouton, utiliser `Button` avec `nativeButton={false}` et `render={<Link to="..." />}` plutôt que `buttonVariants` sur un `Link` : le lien reçoit `data-slot="button"` et donc la zone de survol.

## Docker

Deux Dockerfile : `Dockerfile.dev` (développement) et `Dockerfile` (production).

### Développement

`Dockerfile.dev` lance le serveur Vite avec Bun. Le code est monté en volume pour le hot reload ; le volume anonyme sur `node_modules` conserve les dépendances installées dans l'image.

```bash
docker compose up --build
```

`compose.yaml` construit `Dockerfile.dev`, expose http://localhost:5173 et lit `VITE_WS_URL` depuis `.env` (par défaut `ws://localhost:3000/ws`).

Sans Compose :

```bash
docker build -f Dockerfile.dev -t mimicmimicparty-front:dev .
docker run --rm -p 5173:5173 -v "$PWD":/app -v /app/node_modules --env-file .env mimicmimicparty-front:dev
```

### Production

L'image construit l'application avec Bun puis la sert avec nginx (port 8080, utilisateur non root, fallback SPA sur `index.html`).

`VITE_WS_URL` et `VITE_API_URL` sont injectées à la compilation par Vite : elles doivent être passées en `--build-arg` et ne peuvent pas être changées au lancement du conteneur. `APP_VERSION` (facultatif, `dev` par défaut) alimente `/version.json` et sert de release Sentry. `VITE_SENTRY_DSN` (facultatif) active Sentry, voir [`docs/features/sentry.md`](docs/features/sentry.md).

```bash
docker build --build-arg VITE_WS_URL=wss://example.com/ws --build-arg VITE_API_URL=https://example.com -t mimicmimicparty-front .
docker run --rm -p 8080:8080 mimicmimicparty-front
```

### Déploiement

Le déploiement en production (GHCR, Watchtower) est décrit dans `docs/features/deploiement.md`.

## Lint & format

Le lint et le formatage sont gérés par [Biome](https://biomejs.dev) (`biome.json`).

## CI

GitHub Actions (`.github/workflows/ci.yml`) exécute `biome ci`, `bun run build` et la vérification de la version de Bun sur chaque pull request et sur `dev`. La publication d'une version passe par le workflow `Release` (`docs/features/release.md`). Détail des jobs dans `docs/features/ci.md`.

## Qualité du code

Couverture, duplication, code mort et failles (Semgrep) sont analysés sur chaque PR, avec un quality gate et un commentaire récapitulatif. Détails et seuils : [`docs/features/qualite.md`](docs/features/qualite.md).

## Documentation

Le code n'est pas commenté. Ce qui doit être documenté l'est en Markdown :

- `docs/features/` : une page par fonctionnalité ;
- `docs/adr/` : Architecture Decision Records (`NNNN-titre-court.md`) ;
- `docs/` du [dépôt parent](https://github.com/Wiibleyde/mimicmimicparty) : ce qui concerne le front et le back à la fois (protocole WebSocket, fichiers recopiés du back, synchro d'horloge, chargement des manches, lecture synchronisée, stack de dev).

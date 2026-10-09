# MimicMimicParty - Front

Client web de MimicMimicParty (React + Vite + TypeScript).

## Prérequis

- [Bun](https://bun.sh) ≥ 1.4

## Démarrage

```bash
bun install
cp .env.example .env
bun dev
```

L'application est servie sur http://localhost:5173.

## WebSocket

Le client se connecte au serveur WebSocket du back via `VITE_WS_URL`
(par défaut `ws://localhost:3000/ws`). Le hook `useWebSocket` (`src/hooks/useWebSocket.ts`) gère :

- l'envoi/réception de messages typés (`src/lib/ws/protocol.ts`, à garder synchro avec le back) ;
- un heartbeat applicatif (`ping` toutes les 10 s, connexion considérée morte sans `pong` sous 5 s) ;
- la reconnexion automatique avec backoff exponentiel (0,5 s → 30 s max, avec jitter).

## Scripts

| Commande            | Description                                   |
| ------------------- | --------------------------------------------- |
| `bun dev`           | Serveur de développement Vite                 |
| `bun run build`     | Vérification des types + build de production  |
| `bun run preview`   | Prévisualise le build de production           |
| `bun run lint`      | Lint avec Biome                               |
| `bun run format`    | Formate le code avec Biome                    |
| `bun run check`     | Lint + format + tri des imports (sans écrire) |
| `bun run check:fix` | Idem, en appliquant les corrections           |

## Lint & format

Le lint et le formatage sont gérés par [Biome](https://biomejs.dev) (`biome.json`).

## CI

GitHub Actions (`.github/workflows/ci.yml`) exécute `biome ci` et `bun run build` sur chaque pull request et sur `main`.

## Documentation

Le code n'est pas commenté. Ce qui doit être documenté l'est en Markdown :

- `docs/features/` : une page par fonctionnalité ;
- `docs/adr/` : Architecture Decision Records (`NNNN-titre-court.md`).

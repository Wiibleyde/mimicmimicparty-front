# MimicMimicParty — Front

Client web de MimicMimicParty (React + Vite + TypeScript).

## Prérequis

- [Bun](https://bun.sh) ≥ 1.4

## Démarrage

```bash
bun install
bun dev
```

L'application est servie sur http://localhost:5173.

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

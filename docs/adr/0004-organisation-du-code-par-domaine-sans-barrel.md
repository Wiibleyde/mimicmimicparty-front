# 0004 - Organisation du code par domaine, sans barrel files

- Statut : accepté
- Date : 2026-11-19

## Contexte

Le code a été écrit par beaucoup de personnes. Les écrans de `src/routes/` mélangeaient état, appels HTTP, logique métier et rendu (jusqu'à 757 lignes pour le lobby), `src/components/custom/` et `src/lib/` étaient des dossiers plats d'une cinquantaine de fichiers, les noms de fichiers n'avaient pas de convention unique (`useWebSocket.ts` à côté de `use-audio-player.ts`) et des helpers existaient en double (`cn`).

## Décision

- Les fichiers de `src/routes/` restent minces : déclaration de route, `validateSearch`, rendu d'un composant de page.
- `src/components/custom/`, `src/hooks/` et `src/lib/` sont découpés par domaine (lobby, round, lab, room-entry, audio, mic, take, ws...). Les composants partagés par plusieurs écrans restent à la racine de `components/custom/`.
- Les fichiers sont en kebab-case, les composants en `export default`, les hooks et fonctions en exports nommés.
- Pas de barrel files (`index.ts` de ré-export, `export * from`, `export { x } from`) : chaque import pointe vers le fichier qui définit le symbole.
- `lib/` ne dépend pas de `components/` ni de `hooks/`.
- Les copies synchronisées avec le back (`src/lib/ws/protocol.ts`, `src/lib/sound-features.ts`, `src/lib/scoring/`) gardent leur emplacement. La palette des joueurs (`PlayerColorId`) vit dans `src/lib/player-colors.ts`, que `protocol.ts` importe : `lib/` n'a pas d'exception à la règle précédente.

## Conséquences

- Un symbole se retrouve à son emplacement réel, sans passer par un fichier de ré-export.
- Déplacer un fichier oblige à migrer ses importeurs ; l'alias `@/` évite les chemins relatifs fragiles.
- Les règles détaillées sont dans la section « Organisation du code » de `CLAUDE.md`.

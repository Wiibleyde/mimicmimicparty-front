# Tests

## Tests unitaires (Vitest)

- `bun run test` : exécution unique (utilisée par la CI).
- `bun run test:watch` : mode watch pendant le développement.

Configuration : `vitest.config.ts` (environnement jsdom, alias `@/`). `src/test/setup.ts` charge les matchers de `@testing-library/jest-dom` et nettoie le DOM après chaque test.

## Conventions

- Un fichier de test à côté du code testé : `format-time.ts` -> `format-time.test.ts`.
- Pas de variables globales Vitest : `describe`, `it`, `expect` et `vi` s'importent depuis `vitest`.
- Les composants se testent par leur rendu avec Testing Library, en passant par le rôle ou le texte accessible, pas par la structure DOM.
- Les interactions utilisateur passent par `@testing-library/user-event`.
- Le `WebSocket` du navigateur est remplacé par une classe factice (voir `src/hooks/useWebSocket.test.ts`) et les timers par `vi.useFakeTimers()`.
- `src/components/ui/` est du code généré par shadcn : on teste les composants de `src/components/custom/` qui l'utilisent, pas `ui/`.

## Couverture actuelle

Fonctions utilitaires (`format-time`, `parseServerMessage`), hook `useWebSocket` (connexion, heartbeat, reconnexion, nettoyage) et `RoomCodeInput`.

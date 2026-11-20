# 0001 - TanStack Query pour les appels HTTP vers le back

- Statut : accepté
- Date : 2026-10-27
- Ticket : SCRUM-71

## Contexte

Le join de salle (D-3) est le premier écran à appeler l'API HTTP du back
(`POST /rooms/{code}/join`, voir [ADR 0006](https://github.com/MimicMimicParty/mimicmimicparty-back/blob/main/docs/adr/0006-salles-en-http.md)
côté back et `rooms.md`). Il fallait un pattern pour gérer l'état de la requête (chargement,
erreur) et distinguer les erreurs métier (`ROOM_NOT_FOUND`, `ROOM_FULL`...) sans réinventer la
gestion à chaque écran avec `useState` + `fetch` brut.

## Décision

- `@tanstack/react-query` est la bibliothèque de gestion des requêtes HTTP. `QueryClientProvider`
  est monté une fois dans `src/main.tsx`, autour de `RouterProvider` ; l'instance vit dans
  `src/lib/query-client.ts`.
- Convention pour un client d'API : un fichier par ressource dans `src/lib/api/<ressource>.ts`,
  qui exporte une fonction `async` typée et lève une erreur typée (sous-classe d'`Error` avec une
  propriété `code`) pour **tout** cas non-succès — réponse HTTP non-2xx ou échec réseau (back
  injoignable, CORS...). Jamais de retour `{ ok, ... }` à tester manuellement : c'est le rôle du
  canal d'erreur de React Query. `src/lib/api/rooms.ts` (`JoinRoomError`) sert de référence.
- Les composants consomment ces fonctions via `useMutation`/`useQuery`, et branchent `onError` sur
  la propriété `code` de l'erreur typée pour choisir l'affichage (bannière inline, écran de
  remplacement, erreur sur un champ précis) — voir `src/hooks/room-entry/use-join-room-form.ts` et `src/lib/room-entry/join-errors.ts`.

## Conséquences

- Tout nouvel appel HTTP suit ce pattern (fonction qui lève, hook React Query dans le composant) :
  pas de `fetch` direct dans un composant.
- `error.code` n'est pas contraint par le système de types (il vient du corps de réponse du back) :
  chaque appelant doit prévoir un cas `default` pour un code non prévu.
- Écart connu avec l'intention documentée côté back (ADR 0006 back : « le front type la création
  et l'entrée dans une salle avec le client généré depuis OpenAPI ») : les types sont écrits à la
  main ici (`rooms.ts`), pas générés depuis `/openapi.json`. Mettre en place ce codegen
  (`openapi-typescript` ou équivalent) est un chantier séparé, non traité ici faute de script ou
  de dépendance existants côté front.
- Le WebSocket (`src/lib/ws/protocol.ts`, `useWebSocket`) reste en dehors de ce pattern : ce n'est
  pas un échange requête/réponse, React Query ne s'y applique pas.

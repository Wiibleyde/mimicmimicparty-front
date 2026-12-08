# Créer une salle

## Flux (D-2)

Écran `/create` : le joueur saisit son pseudo, choisit une couleur parmi les 8 de la palette
(`ColorPicker`, même composant sur `/join`, palette dans `src/lib/player-colors.ts`) et teste son
micro — le test est obligatoire, le bouton "Créer la salle" reste
désactivé tant que `MicTest` n'est pas passé en statut `granted` (`onStatusChange` remonte le
statut de `useMicLevel` au formulaire). La couleur est envoyée au back depuis SCRUM-383
(`{ nickname, color }`, voir `rooms.md`) : elle est renvoyée dans `players` par le back (réponse
`201` et `players_updated` en WebSocket), donc visible par tous les joueurs du lobby. L'hôte est
seul dans la salle, sa couleur est donc toujours libre.

À la soumission, `src/lib/api/rooms.ts` appelle `createRoom(nickname, color)` via `useMutation` (voir
[ADR 0001](../adr/0001-tanstack-query-pour-les-appels-http.md)). Sur succès, le joueur est
redirigé vers `/lobby/$roomCode` avec le pseudo, le `token`, le `playerId` et le `hostId` en
paramètres de recherche, comme pour le join (`rejoindre-salle.md`). Les seules erreurs possibles
sont `INVALID_REQUEST` (pseudo invalide) et une erreur réseau, affichées dans un encart générique
(`FormErrorBanner`) : pas d'erreur spécifique au code de salle puisqu'on en crée un nouveau.

## Code copiable

`/lobby/$roomCode` (vue hôte, D-5) affiche le code de la salle et un lien d'invitation copiables
dans son panneau "Inviter des amis". Voir `lobby-hote.md` pour le détail de cette page.

## Composants réutilisables

- `src/components/custom/lobby/copy-button.tsx` : bouton copier générique, réutilisable pour le code et,
  plus tard, le lien d'invitation complet.
- `src/lib/api/rooms.ts` : `joinRoom`/`createRoom` partagent `postRoomAdmission` et la classe
  d'erreur `RoomError`.

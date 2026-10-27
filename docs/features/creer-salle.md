# Créer une salle

## Flux (D-2)

Écran `/create` : le joueur saisit son pseudo et choisit une couleur (`ColorPicker`, même
composant sur `/join`), puis teste son micro. La couleur est un choix purement front pour
l'instant : l'API `POST /rooms/create` du back n'accepte que `{ nickname }` (voir `rooms.md`),
elle n'est donc pas envoyée au serveur, en attendant un ticket côté back pour la prendre en
charge.

À la soumission, `src/lib/api/rooms.ts` appelle `createRoom(nickname)` via `useMutation` (voir
[ADR 0001](../adr/0001-tanstack-query-pour-les-appels-http.md)). Sur succès, le joueur est
redirigé vers `/lobby/$roomCode` avec le pseudo, le `token`, le `playerId` et le `hostId` en
paramètres de recherche, comme pour le join (`rejoindre-salle.md`). Les seules erreurs possibles
sont `INVALID_REQUEST` (pseudo invalide) et une erreur réseau, affichées dans un encart générique
(`FormErrorBanner`) : pas d'erreur spécifique au code de salle puisqu'on en crée un nouveau.

## Code copiable

`/lobby/$roomCode` affiche le code de la salle en grand avec un bouton copier
(`src/components/custom/copy-button.tsx`, `navigator.clipboard`, retour visuel "Copié !" pendant
1,5 s). Le reste du panneau d'invitation (lien, joueurs, mode de jeu...) vu dans la maquette Figma
du lobby complet (nodes "Hôte parti" / "Connexion perdue") appartient au ticket D-6, pas encore
construit.

## Composants réutilisables

- `src/components/custom/copy-button.tsx` : bouton copier générique, réutilisable pour le code et,
  plus tard, le lien d'invitation complet.
- `src/lib/api/rooms.ts` : `joinRoom`/`createRoom` partagent `postRoomAdmission` et la classe
  d'erreur `RoomError`.

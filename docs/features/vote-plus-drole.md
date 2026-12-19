# Vote « Le plus drôle » (SCRUM-250)

Après les résultats du dernier round, le back ouvre la phase `funny_vote` (avec une `deadline`) s'il reste au moins 2 joueurs. Règles côté serveur dans [game-phases.md](https://github.com/Wiibleyde/mimicmimicparty-back/blob/develop/docs/features/game-phases.md) du repo back.

## Écran

- `LobbyRoundView` affiche `FunnyVoteScreen` (`src/components/custom/round/funny-vote-screen.tsx`) quand la phase est `funny_vote`.
- La liste contient les joueurs de la salle, y compris ceux momentanément déconnectés, sans soi-même : le back refuse de voter pour soi.
- Chaque joueur est un bouton `aria-pressed` ; un clic envoie `favorite { roundId, playerId }` avec l'id du dernier round. Revoter remplace le vote. Une zone `role="status"` annonce « Ton vote : <pseudo> ».
- Le temps restant vient de la `deadline` de la phase (compte à rebours de `useLobbyRound`, recalé sur l'heure serveur).
- L'hôte voit le bouton « Terminer le vote » (message `next`) pour passer le vote. Le compte à rebours est un badge de l'en-tête (« Fin de la partie dans N s »).

## Envoi et refus

La logique est celle du coup de cœur du reveal (`useLobbyFavorite`, voir [coup-de-coeur.md](./coup-de-coeur.md)) : pas d'accusé du back en cas de succès, `INVALID_FAVORITE` en cas de refus. Après un refus, aucun choix n'est affiché et le joueur peut revoter. Les deux votes partagent l'id de la dernière manche : `use-lobby.ts` efface donc le choix à chaque `phase_changed` de `funny_vote` (ouverture ou reconnexion), sinon le dernier coup de cœur passerait pour un vote déjà fait.

## Limites

- Après une reconnexion, le back ne renvoie pas le vote : aucun choix n'est affiché et le joueur peut revoter.
- Les résultats du vote ne sont pas affichés par cet écran.

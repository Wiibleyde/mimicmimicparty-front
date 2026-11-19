# Hôte parti (E-5, SCRUM-352)

## Flux

Le back réassigne automatiquement l'hôte au joueur le plus ancien de la salle quand l'hôte quitte
(`leave` dans `room-manager.ts` du repo back), et diffuse un `players_updated` avec le nouveau
`hostId` à tous les joueurs restants.

`lobby.$roomCode.tsx` compare le `hostId` du `players_updated` reçu à celui du précédent (via une
ref) : s'il a changé, retrouve le pseudo de l'ancien hôte dans l'ancienne liste de joueurs et celui
du nouvel hôte dans la nouvelle, puis affiche `HostChangedDialog`
(`src/components/custom/lobby/host-changed-dialog.tsx`) — modale par-dessus le lobby assombri (maquette
Figma E-5) : badge "Changement d'hôte", "{ancien hôte} a quitté la salle", avatar + pseudo + badge
"Nouvel hôte" du remplaçant, bouton "Compris" qui referme la modale (comme un clic en dehors ou
`Échap`).

Affichée à tous les joueurs restants, y compris le nouvel hôte lui-même.

## Limite connue

Comme toute détection basée sur `players_updated`, un changement d'hôte manqué (page rechargée
pile à ce moment-là) ne redéclenche pas la modale a posteriori : seul le nouveau `hostId` reste
visible sur le badge "Hôte" du joueur concerné dans `src/components/custom/lobby/lobby-players-panel.tsx`.

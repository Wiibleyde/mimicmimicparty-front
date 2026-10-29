# Lobby (invité)

## Flux (D-6, SCRUM-347)

`/lobby/$roomCode` affiche la vue invité (maquette Figma D-6) quand `hostId !== playerId`. Comme
D-5 (`lobby-hote.md`), la liste des joueurs est branchée en temps réel sur le WebSocket (`token`,
`players_updated`) : hôte et invités voient la même liste, mise à jour pour tout le monde dès
qu'un joueur rejoint ou quitte la salle.

## Différences avec la vue hôte

- **Mode de jeu** / **Pack de sons** : lecture seule (`lobby-game-mode-summary.tsx`,
  `lobby-sound-pack-summary.tsx`). Un seul mode affiché ("Classique", contenu statique de la
  maquette) avec le badge "Choisi par l'hôte" au lieu de "Sélectionné", et un seul pack
  ("Animaux") au lieu des 4 boutons cliquables de la vue hôte. Il n'existe pas encore de message WS
  qui diffuse le mode/pack réellement choisi par l'hôte.
- **Bas de page** : indicateur animé "En attente que l'hôte lance la partie…" et bouton "Je suis
  prête" à la place de "Lancer la partie". Chaque clic envoie `lobby_ready { ready }` sur le
  WebSocket (renvoyé aussi à l'ouverture de la connexion). Le back diffuse le statut de chaque
  joueur dans `players_updated` (champ `lobbyReady`), donc tous les joueurs voient qui est "Prêt·e"
  ou "Pas encore prêt·e". Ce statut est distinct du `ready` de chargement d'un round, voir
  `rooms.md` et `round-loading.md` du repo back (SCRUM-406).

## Limite connue

Le pseudo et la couleur de l'hôte sont réels dès que `players_updated` arrive (ils viennent de la
liste WS, couleur transmise par le back depuis SCRUM-383), mais restent "L'hôte"/`chart-1`
génériques le temps que la connexion s'établisse.

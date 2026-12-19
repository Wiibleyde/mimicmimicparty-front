# Lobby (invité)

## Flux (D-6, SCRUM-347)

`/lobby/$roomCode` affiche la vue invité (maquette Figma D-6) quand `hostId !== playerId`. Comme
D-5 (`lobby-hote.md`), la liste des joueurs est branchée en temps réel sur le WebSocket (`token`,
`players_updated`) : hôte et invités voient la même liste, mise à jour pour tout le monde dès
qu'un joueur rejoint ou quitte la salle.

## Différences avec la vue hôte

- **Mode de jeu** / **Pack de sons** : lecture seule (`lobby-game-mode-summary.tsx`,
  `lobby-sound-pack-summary.tsx`), avec les réglages choisis par l'hôte et diffusés par le back
  (`settings_updated`) : le mode (libellé et description de `src/lib/lobby/game-modes.ts`, badge
  "Choisi par l'hôte") et les packs choisis, ou "Tout le catalogue" sans sélection. Un pack personnel
  auquel l'invité n'a pas accès apparaît comme "1 pack de l'hôte".
- **Nombre de manches** : non diffusé avant le lancement, les invités le voient à l'écran de
  chargement ("Manche 1 / N", `round.total`).
- **Bas de page** : indicateur animé "En attente que l'hôte lance la partie…" et bouton "Je suis
  prêt·e" à la place de "Lancer la partie". L'état prêt/pas prêt est stocké localement
  (`useState` + `sessionStorage` via `src/lib/lobby/ready-storage.ts`, survit à un rechargement d'onglet) et
  envoyé au back via le message WS `lobby_ready` (SCRUM-406) dès que la connexion est ouverte :
  chaque joueur (sauf l'hôte) voit son propre statut reflété par `player.lobbyReady` dans
  `players_updated`, identique pour tout le monde dans la salle.

## Limite connue

Le pseudo et la couleur de l'hôte sont réels dès que `players_updated` arrive (ils viennent de la
liste WS, couleur transmise par le back depuis SCRUM-383), mais restent "L'hôte"/`chart-1`
génériques le temps que la connexion s'établisse.

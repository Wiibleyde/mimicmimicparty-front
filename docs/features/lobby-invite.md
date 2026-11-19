# Lobby (invité)

## Flux (D-6, SCRUM-347)

`/lobby/$roomCode` affiche la vue invité (maquette Figma D-6) quand `hostId !== playerId`. Comme
D-5 (`lobby-hote.md`), la liste des joueurs est branchée en temps réel sur le WebSocket (`token`,
`players_updated`) : hôte et invités voient la même liste, mise à jour pour tout le monde dès
qu'un joueur rejoint ou quitte la salle.

## Différences avec la vue hôte

Le nombre de manches choisi par l'hôte n'est pas diffusé avant le lancement : les invités le voient à l'écran de chargement ("Manche 1 / N", `round.total`).

- **Mode de jeu** / **Pack de sons** : lecture seule (`lobby-game-mode-summary.tsx`,
  `lobby-sound-pack-summary.tsx`). Un seul mode affiché ("Classique", contenu statique de la
  maquette) avec le badge "Choisi par l'hôte" au lieu de "Sélectionné", et un seul pack
  ("Aléatoire") au lieu des 4 boutons cliquables de la vue hôte : seuls ces deux-là sont
  réellement prévus côté back (cf. `lobby-hote.md`), pas la peine de synchroniser un choix qui
  n'existe pas encore.
- **Bas de page** : indicateur animé "En attente que l'hôte lance la partie…" et bouton "Je suis
  prêt·e" à la place de "Lancer la partie". L'état prêt/pas prêt est stocké localement
  (`useState` + `sessionStorage` via `lib/lobby-ready.ts`, survit à un rechargement d'onglet) et
  envoyé au back via le message WS `lobby_ready` (SCRUM-406) dès que la connexion est ouverte :
  chaque joueur (sauf l'hôte) voit son propre statut reflété par `player.lobbyReady` dans
  `players_updated`, identique pour tout le monde dans la salle.

## Limite connue

Le pseudo et la couleur de l'hôte sont réels dès que `players_updated` arrive (ils viennent de la
liste WS, couleur transmise par le back depuis SCRUM-383), mais restent "L'hôte"/`chart-1`
génériques le temps que la connexion s'établisse.

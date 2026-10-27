# Lobby (invité)

## Flux (D-6, SCRUM-347)

`/lobby/$roomCode` affiche la vue invité (maquette Figma D-6) quand `hostId !== playerId`
(paramètres de recherche transmis par `/join`). Comme D-5 (`lobby-hote.md`), c'est une intégration
visuelle pure : pas de WebSocket branché.

## Différences avec la vue hôte

- **Mode de jeu** / **Pack de sons** : lecture seule (`lobby-game-mode-summary.tsx`,
  `lobby-sound-pack-summary.tsx`). Un seul mode affiché ("Classique", contenu statique de la
  maquette) avec le badge "Choisi par l'hôte" au lieu de "Sélectionné", et un seul pack
  ("Animaux") au lieu des 4 boutons cliquables de la vue hôte.
- **Joueurs** : `lobby-players-panel.tsx` reçoit deux entrées — l'hôte (générique, pas de vrai
  pseudo : la réponse `201` de `/join` ne contient que le pseudo du joueur courant, pas celui des
  autres) et toi (réel, badge "Toi" neutre au lieu de "Hôte").
- **Bas de page** : indicateur "En attente que l'hôte lance la partie…" (petites barres
  décoratives statiques) et bouton "Je suis prête" à la place de "Lancer la partie". Bascule en
  état local (`useState`), non envoyée au serveur — pas de message WS de statut "prêt".

## Limite connue

Le pseudo de l'hôte n'est affiché nulle part ("L'hôte" générique) faute de donnée disponible sans
WebSocket branché : la réponse HTTP de `/join` ne renvoie que `hostId` (un identifiant opaque), pas
son pseudo.

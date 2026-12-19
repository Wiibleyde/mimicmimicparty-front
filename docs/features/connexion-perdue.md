# Connexion perdue (E-6, SCRUM-353)

## Flux

`useWebSocket` (`src/hooks/realtime/use-web-socket.ts`) tente une reconnexion automatique dès que le socket
se ferme, avec un délai qui double à chaque tentative (jitter inclus, cf. `rooms.md`). Il expose
désormais, en plus de `status` :

- `retryInMs` : temps restant avant la prochaine tentative programmée, mis à jour toutes les
  250 ms ; `null` hors statut `reconnecting`.
- `retryNow()` : annule le délai programmé et tente une reconnexion immédiate.

`ConnectionLostToast` (`src/components/custom/lobby/connection-lost-toast.tsx`) affiche un bandeau
jaune (maquette Figma E-6) au-dessus du contenu de la page tant que `status === "reconnecting"` :
indicateur animé (composant `SoundWaveBars`, comme le panneau prêt du lobby), "On se reconnecte… nouvel essai dans N s." et
bouton "Réessayer" branché sur `retryNow`. Le bandeau disparaît dès que le statut repasse à
`open`.

Utilisé pour l'instant dans `src/components/custom/lobby/lobby-realtime-sync.tsx`, seul endroit du front qui ouvre une
connexion WebSocket. La mécanique (heartbeat, reconnexion, synchro d'horloge) est dans `src/lib/ws/socket-connection.ts` et `socket-heartbeat.ts`, le hook ne garde que l'état React.

## Reconnexion avec le token de session (SCRUM-88)

Le `token` WebSocket est à usage unique : il ne sert qu'à la première connexion. Les réponses de `/rooms/create` et `/rooms/{code}/join` contiennent aussi un `sessionToken`, stocké avec le reste de la session dans `sessionStorage` (`lib/lobby-session.ts`).

`useWebSocket` accepte l'option `reconnect: { url, handshake }`. Toute connexion après la première ouvre `url` (`/ws?rejoin`) et envoie `handshake` (`rejoin { code, sessionToken }`) avant le premier ping. Le back restaure alors le joueur et renvoie l'état courant (voir le `rooms.md` du back), puis `players_updated` et l'état de phase sont appliqués comme à la première connexion.

Dès que `welcome` arrive, la session stockée est marquée `tokenConsumed`. Après un rechargement de la page, `useWebSocket` démarre alors directement sur `/ws?rejoin` (option `startWithReconnect`) au lieu de réutiliser le `token` consommé : pas de bandeau « Connexion perdue » ni d'échec compté. Une session stockée sans `sessionToken` (ouverte avant ce déploiement) est ignorée par `getLobbySession`.

Le dernier décalage d'horloge mesuré est gardé dans `sessionStorage` (`src/lib/ws/stored-clock-offset.ts`) : après un rechargement, `phase_changed` arrive avant le premier `pong`, et les chronos seraient faux sur un appareil dont l'horloge est décalée.

Si la salle est revenue au lobby pendant la coupure (« Rejouer »), le back renvoie `phase_changed` en `lobby` : le lobby vide alors la partie terminée (classement, titres, état prêt, coup de cœur, replay), comme pour tout passage d'une autre phase à `lobby`. `welcome` seul ne vide rien pendant une manche, pour ne pas démonter l'écran d'une prise en cours.

Si le back ferme la connexion avec le code `1000` (le joueur s'est reconnecté depuis un autre onglet), `useWebSocket` passe en statut `replaced` et ne reconnecte pas, pour que deux onglets ne se remplacent pas en boucle. Le lobby affiche alors un bandeau « Cette partie est ouverte dans un autre onglet » (`ConnectionBanner`, partagé avec `ConnectionLostToast`) : « Reprendre ici » appelle `retryNow`, ce qui reprend la partie dans cet onglet et remplace l'autre.

Si le back répond `INVALID_SESSION` (délai de grâce de 30 s dépassé, salle fermée), la session locale et l'état prêt de la salle sont effacés, un toast « La partie n'est plus disponible » s'affiche et le joueur est renvoyé sur l'accueil.

## Joueurs déconnectés ou revenus (SCRUM-89)

Le back diffuse `player_disconnected` et `player_reconnected` (`{ playerId }`) aux autres joueurs, et `players_updated` porte `connected` pour chaque joueur. Dans le lobby :

- un joueur déconnecté reste dans la liste avec le badge "Déconnecté·e" ;
- un toast (`useToastManager`, 4 s) annonce "X a perdu la connexion" puis "X est de retour" ; le joueur local ne reçoit pas de toast pour lui-même.
- quand le délai de grâce de 30 s expire, le joueur disparaît de la liste (`players_updated` sans lui) sans toast "a quitté" : le back n'envoie `player_disconnected` qu'au moment de la coupure, alors que le joueur est encore dans la liste ;
- un hôte déconnecté affiche "Déconnecté·e" à la place du badge "Hôte", son sous-titre "Hôte" reste ;
- un joueur déconnecté compte comme non prêt pour l'hôte : le bouton "Lancer la partie" reste désactivé tant qu'il n'est pas revenu ou retiré. Le back, lui, ne vérifie que `lobbyReady` : la règle n'est appliquée que par le front.

La logique du badge et des toasts est dans `src/lib/lobby/player-status.ts` (`getPlayerBadge`, `countBlockingPlayers`, `playerConnectionToastTitle`), testée dans `player-status.test.ts`.

## Tests

`e2e/reconnexion.spec.ts` (faux serveur WebSocket) : rechargement de la page reconnecté par `rejoin`, session expirée (`INVALID_SESSION`) renvoyée sur l'accueil, et bandeau E-6 : affiché à la coupure avec le délai avant le prochain essai, la page reste visible dessous, « Réessayer » relance la connexion et le bandeau disparaît quand elle revient. Onglet remplacé (code `1000`) : le bandeau s'affiche, aucune reconnexion automatique, « Reprendre ici » se reconnecte par `rejoin`.

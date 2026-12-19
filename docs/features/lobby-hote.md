# Lobby (hôte)

## Flux (D-5, SCRUM-346)

`/lobby/$roomCode` affiche la vue hôte du lobby (maquette Figma D-5, desktop) : liste des joueurs,
mode de jeu, pack de sons, panneau d'invitation et bouton "Lancer la partie". En dessous du
breakpoint `lg`, les 3 colonnes s'empilent (inspiré de la maquette mobile M-5, pas reproduit au
pixel près) : largeurs fixes (`w-90`/`w-85`) uniquement à partir de `lg:`, le reste en `w-full`.

`/lobby/$roomCode` distingue hôte (D-5) et invité (D-6, voir `lobby-invite.md`) :
`isHost = hostId === playerId`, où `hostId` vient en priorité du dernier `players_updated` reçu en
WebSocket (il peut changer si l'hôte quitte), sinon de la session stockée par `storeLobbySession`
(voir `lobby-invite.md`). Sans session (lien copié depuis la barre d'adresse, retour après un départ), la route `/lobby/$roomCode` redirige vers `/join?code=<code>` (`beforeLoad`, couvert par `src/routes/lobby-route.test.tsx`) : le joueur passe par l'entrée en salle.

## Données affichées

- **Joueurs** : branché en temps réel (`LobbyRealtimeSync` dans `lobby.$roomCode.tsx`) sur le
  WebSocket du back via le `token` transmis par `/create`/`/join` (`ws://.../ws?token=...`, voir
  `rooms.md` du repo back). Chaque `players_updated` remplace la liste affichée ; identique pour
  toi et pour les autres onglets ouverts sur la même salle. Avant la première mise à jour reçue
  (connexion en cours), un état de repli local (toi seul·e) s'affiche. Une seule place vide "Place
  libre" est affichée à la fois (pas une par place restante jusqu'à
  `ROOM_CAPACITY = 8`, cf. `rooms.md`), tant que la salle n'est pas pleine. Si l'hôte quitte, le
  back réassigne automatiquement l'hôte et une modale prévient les joueurs restants (voir
  `hote-parti.md`).
- **Mode de jeu** (SCRUM-151, `lobby-game-mode-panel.tsx`, `use-lobby-mode.ts`) : les modes du
  protocole (`GameModeId`), décrits dans `src/lib/lobby/game-modes.ts` (libellé, description,
  nombre de joueurs). "Classique", "Téléphone sans fil" (voir [telephone-arabe.md](telephone-arabe.md)),
  "Vote du public" (voir [vote-du-public.md](vote-du-public.md))
  et "Son mystère" (voir [son-mystere.md](https://github.com/Wiibleyde/mimicmimicparty/blob/main/docs/features/son-mystere.md)
  du dépôt parent) sont jouables. Un mode `playable: false` (aligné sur `gameModes` du
  back) est désactivé. Le choix part au back par
  `update_settings { mode }`, qui le diffuse à toute la salle (`settings_updated`, voir `rooms.md`
  du back) : un invité le voit aussitôt dans `lobby-game-mode-summary.tsx`, et le mode survit à un
  rechargement de la page. Choisir un mode remet le nombre de manches à celui du mode
  (`modeDefaultRounds`). Le contenu d'une carte (icône de `game-mode-icons.ts`, libellé, description, nombre de joueurs) est partagé par le panneau et le résumé via `game-mode-content.tsx`. Le panneau est bloqué pendant le lancement. Si le back refuse le choix
  (`MODE_UNAVAILABLE`, front et back pas à la même version), le panneau revient au mode de la
  salle et un toast affiche le message du back.
- **Packs de sons** (`lobby-sound-pack-panel.tsx`, `lobby-sound-pack-card.tsx`, `use-lobby-packs.ts`) :
  liste des packs publiés (`GET /packs`) avec visuel (`coverUrl`), nombre de sons et bouton
  d'aperçu audio (`previewUrl`, lu par `useAudioPlayer`). Multi-sélection plafonnée à
  `MAX_GAME_PACKS = 20` (`src/lib/lobby/pack-selection.ts`), packs payants ou vides grisés. Chaque
  clic envoie `update_settings` avec toute la sélection ; la source de vérité est le
  `settings_updated` diffusé à toute la salle (aussi à la connexion et à la reconnexion). Les
  invités voient les packs choisis dans `lobby-sound-pack-summary.tsx`. La tuile « Tous les sons »
  est sélectionnée quand aucun pack n'est coché (le back tire alors dans tout le catalogue, "Lancer la partie" reste actif) et un clic dessus vide la sélection. Une pack sans image reçoit une couleur stable d'après son nom (`packCoverColor`, `src/lib/packs/cover-color.ts`). Un compte connecté y trouve aussi ses packs
  et ceux partagés avec lui, voir [packs-personnels.md](packs-personnels.md). Les listes ne sont
  chargées qu'en salle d'attente : rien n'est redemandé pendant une partie, elles sont relues au retour au lobby.
- **Inviter des amis** : code de la salle (réel, depuis l'URL, centré dans le panneau) et lien d'invitation construit en
  `${origin}/join?code={roomCode}` - compatible avec le pré-remplissage déjà géré par `/join`.
  Copie via `copy-button.tsx`.
- **Réglages** (`lobby-settings-panel.tsx`, réservé à l'hôte, désactivé dès que "Lancer la partie" est cliqué), une ligne par réglage (`setting-row.tsx`) :
  - **Manches** : sélecteur `-` / `+` (`rounds-selector.tsx`), de 1 à 10, 3 par défaut (`src/lib/lobby/rounds.ts`), non persisté, dans `src/hooks/lobby/use-lobby-actions.ts`. Dans un mode à manches fixes (Son mystère) la ligne indique « 1 par joueur ».
  - **Roue des sabotages** : interrupteur (`toggle-setting-row.tsx`, `toggle-switch.tsx`, `Switch` de Base UI, `role="switch"`), désactivé par défaut. Il envoie `update_settings { wheel }` (`useLobbyWheel`, voir [roue.md](roue.md#réglage-du-lobby)). Les invités le voient dans le résumé du mode.
  - **Enchaînement automatique** : interrupteur, actif par défaut. Désactivé, seuls `next` et `reveal_player` de l'hôte font avancer `reveal` et `results` (voir [resultat-prise.md](resultat-prise.md)). Même état local non persisté que `rounds`.
- **Enregistrements** (`lobby-recording-notice.tsx`) : « Garder mes meilleures imitations » est un interrupteur, avec un détail repliable sur la suppression des enregistrements.
- **Quitter** : le bouton « Quitter » (`leave-button.tsx`) appelle `leaveRoom` de `LeaveRoomContext` (`src/hooks/lobby/leave-room-context.ts`), qui envoie le message `leave` puis efface la session de salle ; sans cela la place resterait prise le temps d'une reconnexion.
- **"Lancer la partie"** : envoie `start_game` avec `payload.rounds` et `payload.advance` (les
  valeurs choisies) sur le
  WebSocket, puis tous les joueurs passent sur l'écran de chargement de la manche. Un refus du
  serveur s'affiche dans un bandeau au-dessus du bouton, voir
  [`chargement-manche.md`](https://github.com/Wiibleyde/mimicmimicparty/blob/main/docs/features/chargement-manche.md#refus-du-lancement) du dépôt parent. Désactivé tant qu'il n'y a aucun autre joueur dans la salle (minimum 2 joueurs pour lancer), ou tant qu'un
  invité n'est pas prêt (`lobbyReady` de `players_updated`, SCRUM-406), le back refusant alors
  `start_game` avec `PLAYERS_NOT_READY`. Le texte sous le bouton explique pourquoi il est grisé
  (« Il faut au moins 2 joueurs. Envoie le lien à tes amis ! », ou « On attend Bob et Carol. » pour les invités pas encore prêts ou déconnectés, `hostStartHint`
  dans `src/lib/lobby/waiting-room.ts`), sinon « Tout le monde est prêt ! ». En Téléphone sans fil, il reste
  aussi grisé sous 3 joueurs, avec l'explication à la place (`modeStartBlocker` : « Il faut au moins 3 joueurs pour le mode Téléphone sans fil. »).

## Limite connue

Le token WebSocket est à usage unique (consommé à la première connexion, cf. `rooms.md`). Un
rechargement de la page retente une connexion avec le même token, qui échoue côté back
(`INVALID_TOKEN`) : pas de reconnexion possible sans revenir par `/create` ou `/join`. Tant que la
connexion est en `reconnecting`, un bandeau "Connexion perdue" s'affiche (voir
`connexion-perdue.md`) avec un bouton "Réessayer" ; il reste affiché indéfiniment dans ce cas,
faute de token renouvelable côté back.

Le pseudo et la couleur ne sont pas modifiables une fois dans la salle (pas d'endpoint back pour
ça) : `nickname`/`color` dans `players` viennent directement de `players_updated`, la source de
vérité unique. Chaque couleur n'est portée que par un joueur de la salle (8 couleurs pour 8
places), voir `rejoindre-salle.md`.

## Composants réutilisables

- `src/components/custom/lobby/lobby-players-panel.tsx` : liste des joueurs (props `LobbyPlayer[]`,
  réutilisée par D-5 et D-6) + places vides. Le type `LobbyPlayer` et la construction de la liste (`waitingRoomPlayers`) sont dans `src/lib/lobby/waiting-room.ts`.
- `src/components/custom/lobby/lobby-game-mode-panel.tsx`, `lobby-settings-panel.tsx`, `lobby-sound-pack-panel.tsx` : sélecteurs
  interactifs (vue hôte).
- `src/components/custom/lobby/lobby-invite-panel.tsx` : code + lien copiables, réutilise `CopyButton`
  (qui accepte maintenant un `className` pour s'adapter en `flex-1`).
- `src/lib/ws/protocol.ts` : type `players_updated` ajouté au protocole partagé avec le repo back.

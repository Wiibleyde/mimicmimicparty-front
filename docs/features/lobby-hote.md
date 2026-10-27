# Lobby (hôte)

## Flux (D-5, SCRUM-346)

`/lobby/$roomCode` affiche la vue hôte du lobby (maquette Figma D-5) : liste des joueurs, mode de
jeu, pack de sons, panneau d'invitation et bouton "Lancer la partie".

`/lobby/$roomCode` distingue hôte (D-5) et invité (D-6, voir `lobby-invite.md`) :
`isHost = hostId === playerId`, où `hostId` vient en priorité du dernier `players_updated` reçu en
WebSocket (il peut changer si l'hôte quitte), sinon du paramètre de recherche initial transmis par
`/create`/`/join`. Sans ces paramètres (visite directe de l'URL), la page retombe sur la vue hôte
par défaut.

## Données affichées

- **Joueurs** : branché en temps réel (`LobbyRealtimeSync` dans `lobby.$roomCode.tsx`) sur le
  WebSocket du back via le `token` transmis par `/create`/`/join` (`ws://.../ws?token=...`, voir
  `rooms.md` du repo back). Chaque `players_updated` remplace la liste affichée ; identique pour
  toi et pour les autres onglets ouverts sur la même salle. Avant la première mise à jour reçue
  (connexion en cours), un état de repli local (toi seul·e) s'affiche. Les places vides jusqu'à
  `ROOM_CAPACITY = 8` (cf. `rooms.md` — la maquette Figma montre 5, pas à jour avec le back)
  restent "En attente d'un joueur…".
- **Mode de jeu** / **Pack de sons** : seuls "Classique" (mode) et "Aléatoire" (pack) sont
  réellement prévus côté back pour l'instant ; les autres (Chaos, Entraînement, Animaux, Machines,
  Voix) sont affichés désactivés avec un badge "Bientôt", non sélectionnables. Sélection en état
  local (`useState`), non persistée : il n'existe pas encore d'endpoint pour choisir/lire le mode
  ou le pack d'une salle.
- **Inviter des amis** : code de la salle (réel, depuis l'URL) et lien d'invitation construit en
  `${origin}/join?code={roomCode}` — compatible avec le pré-remplissage déjà géré par `/join`.
  Copie via `copy-button.tsx`.
- **"Lancer la partie"** : bouton présent, sans `onClick` pour l'instant : pas encore de message WS
  `start_game` envoyé depuis le front (documenté côté back, SCRUM-36, non branché ici).

## Limite connue

Le token WebSocket est à usage unique (consommé à la première connexion, cf. `rooms.md`). Un
rechargement de la page retente une connexion avec le même token, qui échoue côté back
(`INVALID_TOKEN`) : pas de reconnexion possible sans revenir par `/create` ou `/join`.

## Modifier son profil

Cliquer sur son propre avatar dans la liste des joueurs ouvre `edit-profile-dialog.tsx` (pseudo +
`ColorPicker`). L'enregistrement ne met à jour que l'affichage local (état React de
`lobby.$roomCode.tsx`) : il n'existe pas d'endpoint back pour changer son pseudo/sa couleur une
fois dans la salle, donc les autres joueurs ne voient pas le changement.

## Composants réutilisables

- `src/components/custom/lobby-players-panel.tsx` : liste des joueurs (props `LobbyPlayer[]`,
  réutilisée par D-5 et D-6) + places vides, exporte `ROOM_CAPACITY`.
- `src/components/custom/lobby-game-mode-panel.tsx`, `lobby-sound-pack-panel.tsx` : sélecteurs
  interactifs (vue hôte), état local.
- `src/components/custom/lobby-invite-panel.tsx` : code + lien copiables, réutilise `CopyButton`
  (qui accepte maintenant un `className` pour s'adapter en `flex-1`).
- `src/lib/ws/protocol.ts` : type `players_updated` ajouté au protocole partagé avec le repo back.

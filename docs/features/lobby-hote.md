# Lobby (hôte)

## Flux (D-5, SCRUM-346)

`/lobby/$roomCode` affiche la vue hôte du lobby (maquette Figma D-5) : liste des joueurs, mode de
jeu, pack de sons, panneau d'invitation et bouton "Lancer la partie". C'est une intégration visuelle
pure, sans branchement temps réel : pas de connexion WebSocket, pas de synchronisation entre
joueurs. Le ticket de branchement (WS `players_updated`, `start_game`, etc.) reste à faire
séparément, sur le même modèle que D-2/D-3 (SCRUM-68/71).

Seule la vue hôte (D-5) est implémentée. La vue invité (D-6, avec "Choisi par {hôte}" sur le mode
de jeu et "Je suis prête" à la place de "Lancer la partie") n'existe pas encore : le composant ne
distingue pas hôte/invité, faute de session WebSocket pour savoir qui regarde l'écran.

## Données affichées

- **Joueurs** : seul le joueur courant (toi, hôte) est réel, construit depuis `pseudo`/`color` en
  paramètres de recherche (transmis par `/join` et `/create` depuis le `ColorPicker`). Le reste de
  la capacité (`ROOM_CAPACITY = 8`, cf. `rooms.md` du repo back — la maquette Figma montre 5, pas
  à jour avec le back) s'affiche en places vides "En attente d'un joueur…". Aucun autre joueur
  n'est connu sans WebSocket branché.
- **Mode de jeu** / **Pack de sons** : seuls "Classique" (mode) et "Aléatoire" (pack) sont
  réellement prévus côté back pour l'instant ; les autres (Chaos, Entraînement, Animaux, Machines,
  Voix) sont affichés désactivés avec un badge "Bientôt", non sélectionnables. Sélection en état
  local (`useState`), non persistée : il n'existe pas encore d'endpoint pour choisir/lire le mode
  ou le pack d'une salle.
- **Inviter des amis** : code de la salle (réel, depuis l'URL) et lien d'invitation construit en
  `${origin}/join?code={roomCode}` — compatible avec le pré-remplissage déjà géré par `/join`.
  Copie via `copy-button.tsx`.
- **"Lancer la partie"** : bouton présent, sans `onClick` pour l'instant (comme `handleSubmit` de
  `/create`/`/join` avant leur branchement respectif) : il n'y a pas encore de message WS
  `start_game` câblé depuis le front.

## Composants réutilisables

- `src/components/custom/lobby-players-panel.tsx` : liste des joueurs + places vides, exporte
  `ROOM_CAPACITY`.
- `src/components/custom/lobby-game-mode-panel.tsx`, `lobby-sound-pack-panel.tsx` : sélecteurs
  statiques, état local.
- `src/components/custom/lobby-invite-panel.tsx` : code + lien copiables, réutilise `CopyButton`
  (qui accepte maintenant un `className` pour s'adapter en `flex-1`).

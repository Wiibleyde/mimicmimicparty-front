# Notification d'invitation

Un joueur connecté reçoit en direct les invitations de ses amis, quel que soit l'écran affiché.

## Flux

- `InvitationListener` (monté dans `src/routes/__root.tsx`) ouvre le WebSocket de compte `/ws/account` (`ACCOUNT_WS_URL`) tant qu'un compte est connecté. L'authentification passe par le cookie de session : pas de handshake, pas de heartbeat. Après une coupure, la reconnexion suit le backoff de `reconnectDelayMs`.
- `invitation_received` affiche un toast « <pseudo> t'invite à jouer » avec le bouton « Rejoindre ». Le back renvoie les invitations en attente à chaque reconnexion : une invitation déjà affichée ou déjà expirée est ignorée. Le toast disparaît à `expiresAt`, ou dès `invitation_expired` (partie lancée, salle fermée).
- « Rejoindre » lit la salle (`GET /rooms/{code}`), choisit la première couleur libre, rejoint avec le pseudo du compte (`POST /rooms/{code}/join`) puis ouvre le lobby, comme `useJoinRoomForm`. Le test du micro n'est pas rejoué. Si la couleur est prise entre-temps (`COLOR_TAKEN`), une seconde tentative relit la salle. Une erreur du back (salle pleine, partie lancée...) s'affiche dans un toast.

## Écrans de partie

Sur `/lobby`, `/game`, `/take`, `/result` et `/spectate` (`isGameScreen`), les invitations ne s'affichent pas et celles déjà affichées sont fermées : « Rejoindre » ferait quitter la partie en cours sans prévenir. L'invitation reste valable côté back et le joueur peut rejoindre par le code.

## Écarts avec la maquette

La maquette ne contient pas de toast d'invitation : il reprend le style des toasts existants (titre, description, bouton d'action).

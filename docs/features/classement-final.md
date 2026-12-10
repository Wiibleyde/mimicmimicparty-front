# Classement final (G-6)

## Écran (SCRUM-360)

`final-ranking-screen.tsx` affiche la fin de partie (maquette Figma G-6, desktop et mobile) :

- **Titre** : `<pseudo> gagne la partie !`, `Tu gagnes la partie !` si le gagnant est le joueur courant. En cas d'égalité au premier rang, tous les gagnants sont cités (`Égalité ! Léa et Tom gagnent la partie !`). Sans classement, le titre est `Partie terminée !`.
- **Podium** : les 3 premiers du classement, dans l'ordre reçu, affichés 2 - 1 - 3. Le numéro, la hauteur et la couleur de chaque marche suivent le `rank` du joueur : deux ex aequo ont la même marche. La mascotte (`/blob/win.svg`) est posée au-dessus du premier.
- **Suite du classement** : les joueurs à partir du 4e, en liste sous le podium (absente de la maquette, qui ne montre que 3 joueurs).
- **Points** : formatés en français (`2 860 pts`).
- **Coup de cœur du public** : sous le titre, le joueur qui a reçu le plus de coups de cœur sur la partie (voir [coup-de-coeur.md](coup-de-coeur.md)).
- **Actions** : "Rejouer" et "Retour au lobby" déclenchent toutes les deux `onPlayAgain` : côté back, `play_again` ramène toute la salle au lobby, l'hôte relance ensuite avec `start_game` (voir `game-phases.md` du repo back). Elles sont désactivées pour les invités, avec le message "Seul l'hôte peut relancer une partie.", et pendant le retour au lobby (`replaying`). Une erreur passée en `error` s'affiche au-dessus des boutons. "Quitter" (en-tête) ramène à l'accueil.

Écarts avec la maquette :

- Bloc "Les trophées" masqué au MVP : les titres de fin de partie ne sont pas encore calculés (SCRUM-223).
- Bouton "Partager le résultat" non intégré : hors du périmètre du ticket.
- En dessous du breakpoint `lg`, la carte disparaît et les deux boutons passent côte à côte en bas d'écran, comme sur la maquette mobile.

## Branchement (SCRUM-127)

`/lobby/$roomCode` affiche G-6 quand `phase_changed` passe en `finished` (avant ce ticket, la phase tombait sur l'écran d'intermission).

- **Classement** : le message `leaderboard` (envoyé par le back en `results` et en `finished`, après `phase_changed`) est gardé dans l'état de la route. `toFinalRanking` (`src/lib/lobby/final-ranking.ts`) le croise avec le dernier `players_updated` pour le pseudo et la couleur, en gardant l'ordre et le `rank` du back. Un joueur parti entre-temps est ignoré. En arrivant en `finished`, le classement du dernier `results` reste affiché jusqu'au `leaderboard` final ; après un rechargement en `finished`, l'écran affiche "Partie terminée !" sans podium jusqu'à son arrivée.
- **Rejouer** : l'hôte envoie `play_again`. Les boutons passent en "Retour au lobby…" jusqu'au `phase_changed` en `lobby`. Socket fermé : message d'erreur, rien n'est envoyé. En `finished`, seules les erreurs du back liées à `play_again` (`NOT_HOST`, `INVALID_PHASE`, `INTERNAL_ERROR`) s'affichent sous le titre "Impossible de rejouer". Les autres sont ignorées : à chaque connexion, le front renvoie `lobby_ready`, que le back refuse hors du lobby (`GAME_ALREADY_STARTED`).
- **Retour au lobby** (`finished` -> `lobby`) : le classement, les erreurs de lancement et de relance sont vidés et l'état "prêt" local repasse à `false` (aussi en `sessionStorage`). Le back remet `lobbyReady` à `false` pour tous les joueurs au `play_again` : sans cette remise à zéro, un invité resterait affiché "prêt" côté front alors que l'hôte ne pourrait pas lancer.
- **Reconnexion après un `play_again`** : à la reconnexion, le back n'envoie pas `phase_changed` si la salle est en `lobby`. Un joueur coupé pendant `finished` ne verrait donc jamais le retour au lobby. À chaque `welcome` reçu en `finished`, le front repasse en lobby avec la même remise à zéro. Si la salle est toujours en `finished`, le `phase_changed` et le `leaderboard` qui suivent `welcome` réaffichent G-6.

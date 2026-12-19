# Vote du public (SCRUM-131)

Écrans du mode Public vote. Flux de bout en bout : [vote-du-public.md](https://github.com/Wiibleyde/mimicmimicparty/blob/main/docs/features/vote-du-public.md) du dépôt parent. Règles : [vote-du-public.md](https://github.com/Wiibleyde/mimicmimicparty-back/blob/develop/docs/features/vote-du-public.md) du back.

Composants dans `src/components/custom/public-vote/`, état dans `src/hooks/public-vote/`, logique dans `src/lib/public-vote/`.

## Spectateur (SCRUM-137)

- `/watch` demande le code de la salle (lien depuis `/join`), `/watch/$roomCode` est le lien à partager. `WatchPage` affiche `WatchJoinForm` (pseudo facultatif), puis `WatchScreen`.
- Aucun micro : ces routes n'importent ni `src/lib/mic/` ni `src/lib/take/`, et aucune permission n'est demandée.
- `useAudience` ouvre `/ws/watch` avec `useWebSocket` (reconnexion et synchro d'horloge comprises) et garde joueurs, phase, classement et nombre de spectateurs.
- La session est dans `localStorage` (`watch-session:<code>`) : rouvrir le lien, même dans un autre onglet, garde la même place et le même vote. Elle est effacée quand le back répond `INVALID_SESSION`.
- Dans le lobby, `StreamPanel` montre à tous les joueurs le nombre de spectateurs et le lien spectateur.

## Contrôle du streamer (SCRUM-138)

Après le dernier reveal, `LobbyVoteView` remplace l'écran d'intermission en `voting` et en `results` : imitations à réécouter, barres de votes (`VoteBars`), nombre de spectateurs et temps restant (calculé depuis la `deadline` du serveur). L'hôte y a en plus `VoteControls` :

- vote fermé : durée (15 s à 5 min), « Ouvrir le vote » (`open_vote`), « Passer sans vote » (`next`) ;
- vote ouvert : « Clôturer le vote » (`close_vote`) ;
- vote clôturé : « Manche suivante » (`next`), sans attendre la fin des résultats.

Les raccourcis clavier, facultatifs dans le ticket, ne sont pas faits.

## Voter et suivre les résultats (SCRUM-139)

- `WatchVote` affiche les imitations avec lecteur audio, barre de résultats et, tant que le vote est ouvert, un bouton de vote par imitation.
- Le vote n'est montré comme enregistré qu'à la réception de `vote_recorded`, renvoyé aussi à la reconnexion. Il se change jusqu'à la clôture.
- `vote_update` ne remplace que les décomptes du vote ouvert (`withVoteCounts`) : un message en retard ne touche pas le résultat final, reçu avec `phase_changed`. Les joueurs et l'hôte le reçoivent aussi.
- Un refus du back (`INVALID_PHASE`, `INVALID_VOTE`) s'affiche dans un toast.

## Overlay OBS (SCRUM-140)

- `/overlay/$roomCode?token=...` affiche la manche, le nom du joueur dont l'imitation passe et les votes en direct, puis le gagnant. Aucun en-tête, aucun contrôle, aucun son (le son vient de la page du streamer).
- L'hôte copie le lien depuis `StreamPanel` (`OverlayLink`, `GET /rooms/{code}/overlay`). Le jeton ne donne qu'un accès en lecture, refusé par le back pour tout autre message.
- Fond transparent : règles `html:has([data-overlay])` de `src/index.css`. Les tailles sont en `em`, calculées depuis la largeur et la hauteur de la source : 8 joueurs tiennent en 1920 x 1080.
- Coupure réseau : l'overlay garde la dernière image et se reconnecte seul, comme le reste du jeu. Si le jeton est refusé ou la salle fermée, il affiche « Overlay indisponible ».

`e2e/public-vote.spec.ts` couvre le vote sur mobile, la transparence (thèmes clair et sombre) et la reconnexion dans Chromium, avec un WebSocket simulé. Le rendu dans OBS reste à vérifier à la main.

# Vote du public (SCRUM-131)

Écrans du mode Public vote. Flux de bout en bout : [vote-du-public.md](https://github.com/Wiibleyde/mimicmimicparty/blob/main/docs/features/vote-du-public.md) du dépôt parent. Règles : [vote-du-public.md](https://github.com/Wiibleyde/mimicmimicparty-back/blob/develop/docs/features/vote-du-public.md) du back.

Composants dans `src/components/custom/public-vote/`, état dans `src/hooks/public-vote/`, logique dans `src/lib/public-vote/`.

## Spectateur (SCRUM-137)

- `/watch` demande le code de la salle (lien depuis `/join`), `/watch/$roomCode` est le lien à partager. `WatchPage` affiche `WatchJoinForm` (pseudo facultatif), puis `WatchScreen`.
- Aucun micro : ces routes n'importent ni `src/lib/mic/` ni `src/lib/take/`, et aucune permission n'est demandée.
- `useAudience` ouvre `/ws/watch` avec `useWebSocket` (reconnexion et synchro d'horloge comprises) et garde joueurs, phase, classement et nombre de spectateurs.
- La session est dans `localStorage` (`watch-session:<code>`) : rouvrir le lien, même dans un autre onglet, garde la même place et le même vote. Elle est effacée quand le back répond `INVALID_SESSION`.
- Dans le lobby, `StreamPanel` montre à tous les joueurs le nombre de spectateurs et le lien spectateur.

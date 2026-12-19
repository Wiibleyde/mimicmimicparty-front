# Coup de cœur (SCRUM-227)

Pendant les reveals d'une manche, chaque joueur désigne sa prise préférée. Le vote compte à part du score calculé : il ne change pas le classement. Règles côté serveur dans `game-phases.md` du repo back, messages dans `docs/protocole/websocket.md` du dépôt parent.

## Vote au reveal

- `RoundRevealScreen` affiche le bouton « Coup de cœur » (`src/components/custom/round/favorite-button.tsx`) sous les boutons d'écoute, sauf sur la prise du joueur lui-même. Un joueur exclu de la manche le voit aussi : il écoute les prises comme les autres.
- Un clic envoie `favorite { roundId, playerId }` pour la prise révélée. Le bouton passe en couleur avec un cœur plein, `aria-pressed="true"` et devient désactivé : le back ne sait que remplacer un vote par un autre (voir [game-phases.md](https://github.com/Wiibleyde/mimicmimicparty-back/blob/develop/docs/features/game-phases.md) du repo back), pas l'annuler, donc re-cliquer sur la même prise ne ferait rien. Son nom accessible reste « Coup de cœur » : le glyphe (♡ ou ♥) est masqué aux lecteurs d'écran. Sur une autre prise, « Ton coup de cœur actuel : <pseudo> » rappelle le choix en cours ; un clic le remplace.
- `useLobbyFavorite` (`src/hooks/lobby/use-lobby-favorite.ts`) garde le choix avec l'id de la manche : il n'est plus affiché à la manche suivante. Socket fermé : rien n'est envoyé, le choix ne change pas.
- Le back renvoie `INVALID_FAVORITE` pour tout refus d'un vote (vote arrivé après la fin du reveal, round inconnu, cible invalide), et ce code ne sert qu'à ce message : il ne peut pas être confondu avec un refus d'imitation, même reçu après le passage en `results`. Les autres erreurs suivent leur chemin habituel.
- Le back ne confirme pas un vote accepté : après un refus, le front ne sait plus quel choix le serveur garde. Il n'en affiche alors aucun plutôt qu'un choix peut-être refusé ; le joueur peut revoter.

## Résultats

- En `results`, l'écran d'intermission affiche « Coup de cœur de la manche : <pseudo> (N votes) ». Les ex aequo sont tous cités.
- En `finished`, l'écran final affiche sous le titre « Coup de cœur du public : <pseudo> (N votes) », calculé sur `totals`, le cumul de la partie.
- Sans aucun vote, la ligne n'est pas affichée. Un joueur parti n'apparaît plus dans les résultats (règle du back dans `game-phases.md`).
- Les textes sont construits par `src/lib/lobby/favorites.ts`. Un message `favorites` d'une autre manche est ignoré.
- Le retour au lobby (`finished` -> `lobby`) oublie le choix et les résultats.

## Limites

- Le front ne montre que la prise en cours : pour revenir à une prise déjà passée, il faut la navigation dans le reveal (`reveal_player`, PR back #69), pas encore branchée côté front.
- Après un rechargement de page pendant le reveal, le choix n'est plus affiché (le back ne le renvoie pas) ; le joueur peut revoter.

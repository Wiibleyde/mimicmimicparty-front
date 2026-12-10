# Coup de cœur (SCRUM-227)

Pendant les reveals d'une manche, chaque joueur désigne sa prise préférée. Le vote compte à part du score calculé : il ne change pas le classement. Règles côté serveur dans `game-phases.md` du repo back, messages dans `docs/protocole/websocket.md` du dépôt parent.

## Vote au reveal

- `RoundRevealScreen` affiche le bouton « ♡ Coup de cœur » (`src/components/custom/round/favorite-button.tsx`) sous les boutons d'écoute, sauf sur la prise du joueur lui-même.
- Un clic envoie `favorite { roundId, playerId }` pour la prise révélée. Le bouton passe à « ♥ Ton coup de cœur » (`aria-pressed`). Sur une autre prise, « Ton coup de cœur actuel : <pseudo> » rappelle le choix en cours ; un clic le remplace.
- `useLobbyFavorite` (`src/hooks/lobby/use-lobby-favorite.ts`) garde le choix avec l'id de la manche : il n'est plus affiché à la manche suivante. Socket fermé : rien n'est envoyé, le choix ne change pas.
- Le back ne confirme pas un vote accepté. Un refus (`INVALID_FAVORITE`, `INVALID_PHASE` si le vote arrive après la fin du reveal, `ROUND_NOT_FOUND`) reçu avant la phase suivante rend le choix précédent. Les autres erreurs suivent leur chemin habituel.

## Résultats

- En `results`, l'écran d'intermission affiche « Coup de cœur de la manche : <pseudo> (N votes) », ou « aucun vote ». Les ex aequo sont tous cités.
- En `finished`, l'écran final affiche sous le titre « Coup de cœur du public : <pseudo> (N votes) », calculé sur `totals`, le cumul de la partie.
- Les textes sont construits par `src/lib/lobby/favorites.ts`. Un message `favorites` d'une autre manche est ignoré.
- Le retour au lobby (`finished` -> `lobby`) oublie le choix et les résultats.

## Limites

- Le front ne montre que la prise en cours : pour revenir à une prise déjà passée, il faut la navigation dans le reveal (`reveal_player`, PR back #69), pas encore branchée côté front.
- Après un rechargement de page pendant le reveal, le choix n'est plus affiché (le back ne le renvoie pas) ; le joueur peut revoter.

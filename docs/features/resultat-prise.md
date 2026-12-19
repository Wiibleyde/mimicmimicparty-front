# Résultat d'une prise (G-4, SCRUM-124)

## Écran

En phase `reveal`, `/lobby/$roomCode` affiche `RoundRevealScreen` (`src/components/custom/round/round-reveal-screen.tsx`), maquette Figma G-4. Le back révèle les prises une par une dans un ordre tiré au hasard (`round.revealOrder`, voir `game-phases.md` du repo back). Chaque `reveal` dure le temps de la prise plus 3 s, et tous les joueurs voient la même prise :

- **Score** : `round.revealedScore.total`, arrondi, sur 100, avec un verdict et une mascotte selon la note (`verdictOf`, `src/lib/scoreboard/verdict.ts` : 85 et plus « Imitation bluffante ! », 70 « Belle imitation », 50 « Pas mal du tout », 30 « On reconnaît à peine », en dessous « Ça ne ressemble à rien »). Avec la règle ×2 ou +50, la note et le verdict portent sur le score de l'imitation, et le bonus s'affiche dans un badge (voir [roue.md](roue.md#bonus-de-score)).
- **Titre** : « Ta prise » pour le joueur révélé, « Prise de <pseudo> » pour les autres.
- **Lecteur audio** : `AudioPlayer` n'est plus un `<audio>` natif mais un bouton « Écouter : <libellé> » / « Mettre en pause : <libellé> » avec une barre de progression, branché sur `useAudioPlayer`.
- **Détail de la note** : barres « Mélodie » (`pitch`) et « Rythme » (`rhythm`). Un sous-score `null` (son de référence trop plat pour noter la mélodie, par exemple) masque sa barre. Le back ne note pas les attaques : la barre « Attaques » de la maquette n'est pas affichée.
- **Comparaison** : formes d'onde et lecture de l'original (`round.soundUrl`) et de la prise (`round.takeUrl`), via `useAudioPlayer` et `useAudioPeaks` (voir [lecture-audio.md](lecture-audio.md)). Sans `takeUrl` (le joueur n'a pas envoyé d'audio), la ligne et le bouton « Réécouter » de la prise sont masqués : seul le score s'affiche.
- **Lecture automatique** : à l'entrée dans le reveal, la prise du joueur révélé démarre seule (joueur révélé compris) ; le son original ne démarre jamais seul. Si le navigateur bloque l'autoplay (Safari notamment), le bouton « Réécouter » reste utilisable et aucune erreur n'est envoyée à Sentry.
- **En-tête** : manche en cours et compte à rebours jusqu'à la fin du reveal (`phase_changed.deadline`) : « <prochain joueur> dans N s », ou « Résultats dans N s » pour la dernière prise. L'hôte a aussi un bouton « Prise suivante » (« Voir le classement » sur la dernière prise) dans les deux modes (`RevealControls`, envoie `next`, voir `websocket.md` du dépôt parent) ; en mode `manual` (voir [lobby-hote.md](lobby-hote.md)), pas de `deadline` : les autres joueurs voient le badge « L'hôte passe à la suite » à la place du compte à rebours. Le numéro de manche (« Manche 2 / 3 ») est un badge de l'en-tête (`RoundLayout` reçoit `roundNumber` et `roundTotal`, plus de code de salle ni de bandeau de chat vocal).
- Sur mobile, la carte passe au-dessus du panneau des scores, comme sur la maquette.
- L'écran est remonté à chaque nouvelle prise révélée (clé manche + joueur) : la lecture en cours s'arrête et les formes d'onde de la prise précédente ne s'affichent pas sous le nom du joueur suivant.
- **Revenir sur une prise révélée** : l'hôte seul a un bouton « Précédent » (masqué pour la première prise révélée de la manche) et peut cliquer un joueur déjà révélé dans le panneau des scores ; les deux envoient `reveal_player` pour rejouer sa prise, voir `websocket.md` du dépôt parent.

`results` garde l'écran d'intermission (`RoundIntermissionScreen`), avec le panneau des scores à jour. Le classement de la manche est affiché au centre (`RoundStandings`) : les ex aequo partagent le même rang et le suivant est sauté (1, 1, 3). La colonne des scores est alors masquée (`hideScores`). Un bouton « Manche suivante » (« Fin de la partie » après la dernière) apparaît pour l'hôte, dans les deux modes (en mode `auto`, il laisse l'hôte écourter le compte à rebours) ; en mode `manual`, les autres joueurs voient « L'hôte passe à la suite » à la place du compte à rebours. La fin de partie (phase `finished`) n'affiche jamais cet écran : elle passe directement par `FinalRankingScreen`.

Après un clic, le bouton reste désactivé jusqu'au prochain `phase_changed` (`advancing` de `useLobbyRound`), y compris celui renvoyé à la reconnexion pour la même étape : un `next` perdu avec la connexion peut donc être renvoyé. En Téléphone sans fil, `ChainRevealScreen` utilise les mêmes `RevealControls` et le même badge d'attente.

Le bouton « Coup de cœur » sous les boutons d'écoute est décrit dans [coup-de-coeur.md](coup-de-coeur.md).

## Panneau des scores (SCRUM-124)

`scoreBoard` (`src/lib/lobby/score-board.ts`) calcule, pour chaque joueur de `players_updated` :

- **Total** : le total du dernier `leaderboard` reçu, plus le score de la manche en cours visible dans `round.scores`. Un `leaderboard` reçu en `results` ou `finished` inclut déjà la manche : la route garde avec lui l'id de cette manche (`Standings.roundId`), et son score n'est pas ajouté une seconde fois. Reçu dans une autre phase, il ne compte que les manches précédentes (`roundId` à `null`).
- **Badge** (en `reveal` et `results` seulement) : `+<score>` une fois la prise du joueur révélée, « À venir » s'il est dans `revealOrder` sans être encore révélé, « Pas de prise » s'il n'est pas dans `revealOrder` (pas de soumission, ou exclu au chargement), sauf en Son mystère où ce badge n'existe pas. En `results`, le back met un 0 dans `round.scores` pour ces joueurs : c'est `revealOrder` qui les distingue d'une prise notée 0. Dans les autres phases, le badge par défaut de `Player` reste affiché.

Le back ne met dans `round.scores` que les prises déjà révélées (aucune avant `reveal`) : le panneau ne dévoile donc rien avant le reveal.

## Limites

- L'envoi de la prise n'est pas encore branché côté front (SCRUM-431) : tant qu'il manque, aucune manche n'a de `reveal` en partie réelle. L'écran est couvert par `e2e/round-reveal.spec.ts`, qui simule le back.
- Le back n'envoie `leaderboard` qu'à l'entrée en `results` et en `finished`, y compris à la reconnexion (`game-phases.md` du repo back). Un joueur qui recharge la page pendant une manche à partir de la deuxième voit les totaux sans les manches précédentes jusqu'aux résultats de cette manche. À corriger côté back en envoyant aussi `leaderboard` à la connexion dans les autres phases : le front le prend déjà en compte.

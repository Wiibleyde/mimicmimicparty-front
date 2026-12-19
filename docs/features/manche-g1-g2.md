# Écrans de manche G-1 et G-2 (SCRUM-121)

`/lobby/$roomCode` affiche l'écran de manche correspondant à `phase_changed.phase` (voir
`game-phases.md` du repo back), sans changer d'URL : voir
[chargement-manche.md](https://github.com/Wiibleyde/mimicmimicparty/blob/main/docs/features/chargement-manche.md)
du dépôt parent pour le choix de garder une seule route (token WebSocket à usage unique).

Depuis le 19/11, l'imitation est **simultanée** pour tous les joueurs (plus de tour par tour) :
G-2 s'affiche donc à tout le monde en même temps, et l'écran spectateur (G-3) n'est plus utile.

## G-1 : écoute (`phase === "listening"`)

`RoundListeningScreen` (`src/components/custom/round/round-listening-screen.tsx`) est bâti sur le gabarit commun des écrans de manche : `RoundLayout` (en-tête avec le badge « Manche N / M » et « Quitter », colonne `Score`), `RoundStage` (carte centrale) et `StageTitle` (annonce de l'étape, un `h1` en `role="status"`). Il affiche la mascotte, « Écoute bien ! » et la forme d'onde alimentée par `useRoundPlayback` (voir
[lecture-synchronisee.md](https://github.com/Wiibleyde/mimicmimicparty/blob/main/docs/features/lecture-synchronisee.md)
du dépôt parent). Si la règle de la manche est un sabotage, c'est le son saboté qui est joué
(voir [roue.md](roue.md#sabotages-à-lécoute)). `waveform` est remis à l'échelle des pics
0-1 du hook vers la hauteur en pixels attendue par `Waveform` (`peak * MAX_BAR_HEIGHT`, plancher
`MIN_BAR_HEIGHT` pour rester visible).

`RoundLayout` ne reçoit plus le code de salle ni de description de chat : il n'y a plus de bandeau de chat vocal. Si la lecture échoue, le titre devient « Le son n'a pas pu être joué ».

## G-2 : imitation (`phase === "imitating"`)

`RoundTakeScreen` (`src/components/custom/round/round-take-screen.tsx`) affiche `TakeScreen` (visuel de
`/take`, voir `prise-joueur.md`) à tous les joueurs. Le titre (`takeTitle`) et le texte d'aide (`takeHint`) viennent de `src/lib/take/take-copy.ts`, le gros bouton rond est `take-button.tsx` et le type `TakeStatus` est dans `src/lib/take/take-status.ts`. Tant que la prise n'est pas lancée, l'aide indique le temps restant pour appuyer sur le micro : la `deadline` moins les 3 s du compte à rebours (`secondsToStart`). L'orchestration micro/chrono/waveform
(`useTakeRecording`, extraite de la page `/take`) est partagée entre les deux.

`maxSeconds` est la durée du son de la manche, arrondie à la seconde supérieure : celle du buffer
décodé pour G-1 (`useRoundPlayback().duration`), dont l'état est conservé après la fin de la phase
`listening`. Elle n'est retenue que si elle concerne la manche en cours (`playback.roundId`), et
elle est plafonnée au temps restant avant la `deadline`, moins les 3 s du compte à rebours : un son de 15,2 s (tolérance
`limits.soundMaxDurationMs` du back) ne doit pas afficher 16 s quand la prise est coupée à 15 s.

Sans son chargé (manche sans son, erreur de chargement), `maxSeconds` vient de
`phase_changed.deadline` au moment de l'entrée en phase (`deadline - serverNow()`) moins le
compte à rebours (voir [prise-joueur.md](prise-joueur.md)). La valeur est figée à la réception
de la `deadline` (`useDeadlineDuration`, voir `src/hooks/realtime/use-deadline-duration.ts`) : elle ne
bouge plus d'un rendu à l'autre. Un joueur qui arrive en cours de phase voit donc le temps
restant, pas la durée de la phase. Sans `deadline`, la durée retombe sur `FALLBACK_IMITATING_SECONDS`
(15 s).

La prise s'arrête aussi à la `deadline` du serveur (`serverNow() >= deadline`), même si elle a été
lancée tard et n'a pas atteint `maxSeconds`. Le back garde la phase `imitating` ouverte
`submitGraceMs` (2 s) après la `deadline` pour recevoir les features des prises qui viennent de
finir (voir [analyse-imitation.md](analyse-imitation.md#envoi)) : pendant ce délai, une prise ne
peut plus commencer. `useTakeTimer` passe en `done` à la `deadline` si la prise n'a pas été lancée,
et ignore `start` après.

Le back ajoute la durée du compte à rebours à la phase (`countdownMs`, voir `game-phases.md` du repo
back) : une prise de toute la durée du son reste possible en cliquant dès le début de la phase.

## Joueur exclu de la manche

Un joueur dont l'id est dans `round.skippedIds` (son pas chargé à la fin du délai de chargement,
voir [chargement-manche.md](https://github.com/Wiibleyde/mimicmimicparty/blob/main/docs/features/chargement-manche.md#joueurs-exclus-scrum-87) du dépôt parent) ne joue pas la manche : en `listening` et en
`imitating`, il voit `RoundIntermissionScreen` avec le compte à rebours de la phase et le message
« Le son n'a pas chargé à temps : tu ne joues pas cette manche. », à la place de G-1/G-2. Il
n'enregistre donc pas de prise, que le back refuserait (`PLAYER_SKIPPED`).

## Scores affichés

Le panneau `Score` de tous les écrans de manche affiche le total cumulé de chaque joueur, calculé
par `scoreBoard` (`src/lib/lobby/score-board.ts`), et les scores de la manche en cours une fois révélés.
Détail dans [resultat-prise.md](resultat-prise.md#panneau-des-scores-scrum-124).

## Entre les manches (`reveal`, `results`)

`reveal` affiche l'écran G-4 (voir [resultat-prise.md](resultat-prise.md)) et `finished` l'écran
G-6 (voir [classement-final.md](classement-final.md)). `results`, et un `reveal` sans score
(cas qui ne devrait pas arriver), retombent sur `RoundIntermissionScreen`
(`src/components/custom/round/round-intermission-screen.tsx`) : même gabarit que G-1/G-2 (`RoundLayout` + `RoundStage`), avec le classement de la manche (`RoundStandings`) et le compte à rebours jusqu'à `phase_changed.deadline` (`useCountdown`,
voir `src/hooks/realtime/use-countdown.ts`).

## Limites (hors scope de ce ticket)

- L'envoi de l'audio de la prise en HTTP n'est pas branché (SCRUM-44) : seules les features
  partent dans `imitation_submitted`, voir [analyse-imitation.md](analyse-imitation.md#envoi).

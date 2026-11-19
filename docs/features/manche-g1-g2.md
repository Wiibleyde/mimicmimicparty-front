# Écrans de manche G-1 et G-2 (SCRUM-121)

`/lobby/$roomCode` affiche l'écran de manche correspondant à `phase_changed.phase` (voir
`game-phases.md` du repo back), sans changer d'URL : voir [chargement-manche.md](chargement-manche.md)
pour le choix de garder une seule route (token WebSocket à usage unique).

Depuis le 19/11, l'imitation est **simultanée** pour tous les joueurs (plus de tour par tour) :
G-2 s'affiche donc à tout le monde en même temps, et l'écran spectateur (G-3) n'est plus utile.

## G-1 : écoute (`phase === "listening"`)

`RoundListeningScreen` (`src/components/custom/round-listening-screen.tsx`) réutilise les
composants du visuel de référence (`Game`, `Score`, `VoiceChat`, voir la page mock `/game`) avec
les vraies données : `label` = manche courante, `audio` alimenté par `useRoundPlayback` (voir
[lecture-synchronisee.md](lecture-synchronisee.md)). `waveform` est remis à l'échelle des pics
0-1 du hook vers la hauteur en pixels attendue par `Waveform` (`peak * MAX_BAR_HEIGHT`, plancher
`MIN_BAR_HEIGHT` pour rester visible).

`Game` (`src/components/custom/game.tsx`) a été rendu plus générique pour ce branchement :
`label` remplace le texte de pack de sons codé en dur, `replays` et `players` (ordre de passage)
sont optionnels et masqués quand l'information n'existe pas encore côté back.

## G-2 : imitation (`phase === "imitating"`)

`RoundTakeScreen` (`src/components/custom/round-take-screen.tsx`) affiche `TakeScreen` (visuel de
`/take`, voir `prise-joueur.md`) à tous les joueurs. L'orchestration micro/chrono/waveform
(`useTakeRecording`, extraite de la page `/take`) est partagée entre les deux.

`maxSeconds` est la durée du son de la manche, arrondie à la seconde supérieure : celle du buffer
décodé pour G-1 (`useRoundPlayback().duration`), dont l'état est conservé après la fin de la phase
`listening`. Elle n'est retenue que si elle concerne la manche en cours (`playback.roundId`), et
elle est plafonnée au temps restant avant la `deadline` : un son de 15,2 s (tolérance
`limits.soundMaxDurationMs` du back) ne doit pas afficher 16 s quand la prise est coupée à 15 s.

Sans son chargé (manche sans son, erreur de chargement), `maxSeconds` vient de
`phase_changed.deadline` au moment de l'entrée en phase (`deadline - serverNow()`), qui correspond
à `imitatingMs` du mode (voir `game-phases.md` du repo back). La valeur est figée à la réception
de la `deadline` (`useDeadlineDuration`, voir `src/hooks/use-deadline-duration.ts`) : elle ne
bouge plus d'un rendu à l'autre. Un joueur qui arrive en cours de phase voit donc le temps
restant, pas `imitatingMs`. Sans `deadline`, la durée retombe sur `FALLBACK_IMITATING_SECONDS`
(15 s).

La prise s'arrête aussi à la `deadline` du serveur (`serverNow() >= deadline`), même si elle a été
lancée tard et n'a pas atteint `maxSeconds`. Le back garde la phase `imitating` ouverte
`submitGraceMs` (2 s) après la `deadline` pour recevoir les features des prises qui viennent de
finir (voir [analyse-imitation.md](analyse-imitation.md#envoi)) : pendant ce délai, une prise ne
peut plus commencer. `useTakeTimer` passe en `done` à la `deadline` si la prise n'a pas été lancée,
et ignore `start` après.

## Joueur exclu de la manche

Un joueur dont l'id est dans `round.skippedIds` (son pas chargé à la fin du délai de chargement,
voir [chargement-manche.md](chargement-manche.md)) ne joue pas la manche : en `listening` et en
`imitating`, il voit `RoundIntermissionScreen` avec le compte à rebours de la phase et le message
« Le son n'a pas chargé à temps : tu ne joues pas cette manche. », à la place de G-1/G-2. Il
n'enregistre donc pas de prise, que le back refuserait (`PLAYER_SKIPPED`).

## Scores affichés

Aucun score n'est visible avant `reveal`/`results` (voir `game-phases.md#scores-et-classement` du
repo back) : la liste de joueurs passée à `Score` sur ces deux écrans affiche donc `0 pts` pour
tout le monde, dérivée de `players_updated`.

## Entre les manches (`reveal`, `results`, `finished`)

Ces trois phases n'ont pas encore d'écran dédié (voir Limites ci-dessous) : en attendant,
`RoundIntermissionScreen` (`src/components/custom/round-intermission-screen.tsx`) reprend le même
gabarit que G-1/G-2 (`Score` + carte + `VoiceChat`) et affiche juste le compte à rebours jusqu'à
`phase_changed.deadline` (`useCountdown`, voir `src/hooks/use-countdown.ts`), plutôt qu'un texte
générique. `secondsLeft` vaut `null` en `finished` (pas de `deadline`) : affiche "Partie
terminée" à la place.

## Limites (hors scope de ce ticket)

- L'envoi de l'audio de la prise en HTTP n'est pas branché (SCRUM-44) : seules les features
  partent dans `imitation_submitted`, voir [analyse-imitation.md](analyse-imitation.md#envoi).
- Les phases `reveal`, `results` et `finished` n'ont pas de contenu dédié (scores, prise révélée,
  classement, bouton rejouer) : seul le compte à rebours s'affiche, voir ci-dessus. Voir SCRUM-52
  (reveal/résultats) et SCRUM-53 (classement final).

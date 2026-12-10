# Roue des règles (G-5, SCRUM-374)

Avant chaque manche, la première comprise, le back tire une règle et passe en phase `wheel`
(voir `game-phases.md` du repo back). `/lobby/$roomCode` affiche alors `RoundWheelScreen`
(`src/components/custom/round/round-wheel-screen.tsx`) : la roue tourne, s'arrête sur la règle
tirée, puis sa carte s'affiche (Sabotage ou Bonus, icône, nom, description).

## Règles

Le catalogue est dans `src/lib/wheel/wheel-rules.ts`, seule source des libellés, couleurs et
icônes : la roue, le bandeau « Les sabotages » de « Comment jouer ? » et la carte « Son à
imiter » de la home le lisent. L'ordre des secteurs (`WHEEL_ORDER`) est choisi pour que deux
secteurs voisins n'aient jamais la même couleur (vérifié par `wheel-rules.test.ts`).

| `rule`       | Libellé | Type     | Effet                                                         |
| ------------ | ------- | -------- | ------------------------------------------------------------- |
| `saturated`  | Saturé  | sabotage | son saturé (`tanh`)                                           |
| `double`     | ×2      | bonus    | score de la prise doublé                                      |
| `echo`       | Écho    | sabotage | trois répétitions décalées                                    |
| `bonus`      | +50     | bonus    | 50 points ajoutés à chaque prise notée                        |
| `transposed` | Pitch   | sabotage | son transposé d'une quinte (×1,5), même durée                 |
| `chopped`    | Découpé | sabotage | son coupé par intermittence                                   |
| `fart`       | Pet     | sabotage | bourdonnement grave mêlé au son                               |

## Animation synchronisée

Le back envoie `round.startAt` (début de la roue) et `deadline` (fin de la phase).
`LobbyWheelView` (`src/components/custom/lobby/lobby-wheel-view.tsx`), remonté à chaque
manche, appelle `useWheelSpin` (`src/hooks/wheel/use-wheel-spin.ts`), qui calcule l'angle à l'heure serveur
(`serverNow`) à chaque frame : tous les joueurs voient la même position, et un joueur qui
arrive en cours de phase reprend l'animation là où elle en est. La roue fait
`WHEEL_SPIN_TURNS` tours avec un ralentissement (`easeOutCubic`) et s'arrête au milieu du
secteur tiré (`targetAngle`). La durée de rotation (`spinDuration`, `src/lib/wheel/wheel-spin.ts`)
laisse `LANDED_HOLD_MS` (1,5 s) avant la `deadline` pour lire la carte, sans dépasser
`MAX_SPIN_MS` (4 s). La carte ne s'affiche qu'une fois la roue arrêtée, pour ne pas dévoiler la
règle pendant la rotation.

## Préchargement du son

La manche existe dès la phase `wheel` : `RoundView.preloadRound` (`src/lib/lobby/round-view.ts`)
fait télécharger et décoder le son pendant la roue. `ready` n'est envoyé qu'en phase `loading`,
le back l'ignorant pendant la roue.

## Sabotages à l'écoute

En G-1, `useRoundPlayback` joue le son transformé par `sabotageBuffer`
(`src/lib/audio/sabotage.ts`), une copie du buffer décodé : le cache de `sound-loader` garde
l'original, d'où `useReferencePitch` tire en G-2 le contour de pitch de référence. Ce contour
est donc celui du son original, même avec `transposed` : c'est aussi contre lui que la prise est
notée. Les traitements sont purs (`sabotageSamples`) et testés sur
des signaux synthétiques. Le back note toujours la prise contre le son original.

## Bonus de score

Le back applique `double` et `bonus` au `total` de la prise à sa soumission : `total` peut donc
dépasser 100. Au reveal, `ruleBoost` (`src/lib/wheel/rule-score.ts`) retrouve la note de
l'imitation (`total / 2`, ou `total - 50` si la prise est notée) pour le verdict et l'affichage
sur 100, et `ResultCard` montre le bonus dans un badge (« ×2 : 164 pts »). Une prise non
notée (`pitch` et `rhythm` à `null`) n'a pas de badge. Les facteurs 2 et 50
reprennent ceux de `src/game/core/wheel-rules.ts` du back et changent avec eux.

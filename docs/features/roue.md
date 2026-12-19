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
| `transposed` | Aigu    | sabotage | son transposé d'une quinte (×1,5), même durée                 |
| `chopped`    | Découpé | sabotage | son coupé par intermittence                                   |
| `fart`       | Pet     | sabotage | bourdonnement grave mêlé au son                               |

## Réglage du lobby

La roue est un réglage de la salle, `wheel: boolean` dans `RoomSettings` (`update_settings` et `settings_updated`). Elle est désactivée par défaut à la création. L'hôte la bascule avec l'interrupteur « Roue des sabotages » du panneau Réglages (`lobby-settings-panel.tsx`), les invités voient le choix dans le résumé du mode. `useLobbyWheel` (`src/hooks/lobby/use-lobby-wheel.ts`) envoie `{ wheel }` seul et suit le `settings_updated` ; un back plus ancien qui n'envoie pas `wheel` est traité comme roue active, car la sienne tourne toujours.

Roue désactivée, `round.rule` vaut `null` : la manche saute l'écran de la roue, le son est joué sans sabotage et aucun bonus ne s'affiche (`ruleBoost` renvoie `null`, `src/lib/wheel/rule-boost.ts`). Tous les écrans qui lisent la règle (manche classique, Téléphone sans fil, Son mystère) acceptent donc `null`.

## Animation synchronisée

Le back envoie `round.startAt` (début de la roue) et `deadline` (fin de la phase).
`LobbyWheelView` (`src/components/custom/lobby/lobby-wheel-view.tsx`), remonté à chaque
manche, appelle `useWheelSpin` (`src/hooks/wheel/use-wheel-spin.ts`), qui calcule l'angle à
l'heure serveur (`serverNow`) à chaque frame : tous les joueurs voient la même position, et un
joueur qui arrive en cours de phase reprend l'animation là où elle en est. L'angle est écrit
directement sur le `style.transform` du groupe SVG de la roue (`rotorRef`), sans rendu React :
seul l'arrêt de la roue, qui affiche la carte, provoque un rendu. La roue fait
`WHEEL_SPIN_TURNS` tours avec un ralentissement (`easeOutCubic`) et s'arrête au milieu du
secteur tiré (`targetAngle`). La durée de rotation (`spinDuration`, `src/lib/wheel/wheel-spin.ts`)
laisse `LANDED_HOLD_MS` (1,5 s) avant la `deadline` pour lire la carte, sans dépasser
`MAX_SPIN_MS` (4 s). La carte ne s'affiche qu'une fois la roue arrêtée, pour ne pas dévoiler la
règle pendant la rotation.

## Préchargement du son

La manche existe dès la phase `wheel` : `RoundView.preloadRound` (`src/lib/lobby/round-view.ts`)
fait télécharger et décoder le son pendant la roue. Si la règle est un sabotage,
`useSoundPreload` prépare aussi la copie sabotée à ce moment-là, avant d'annoncer le son chargé. `ready` n'est envoyé qu'en phase `loading`,
le back l'ignorant pendant la roue.

## Sabotages à l'écoute

En G-1, `useRoundPlayback` joue le son transformé par `sabotageBuffer`
(`src/lib/audio/sabotage.ts`), une copie du buffer décodé, calculée une seule fois par son et
par règle (celle du préchargement est réutilisée, la lecture ne fait pas le calcul juste avant
de démarrer) : le cache de `sound-loader` garde
l'original, d'où `useReferencePitch` tire en G-2 le contour de pitch de référence. Ce contour
est donc celui du son original, même avec `transposed` : c'est aussi contre lui que la prise est
notée. Les traitements sont purs (`sabotageSamples`) et testés sur
des signaux synthétiques. Le back note toujours la prise contre le son original.

## Bonus de score

Le back applique `double` et `bonus` aux totaux : `scores`, `round_results` et le classement
peuvent donc dépasser 100. Au reveal, `revealedScore` reste la note de la prise, sur 100, pour
le verdict, et `revealedTotal` porte le total avec la règle. Quand les deux diffèrent,
`ResultCard` montre le bonus dans un badge (« ×2 : 164 pts », libellé de la règle et
`revealedTotal`). Le front n'a pas à connaître les facteurs des règles.

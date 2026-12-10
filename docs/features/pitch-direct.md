# Pitch du micro en direct (SCRUM-43)

Pendant la prise (écran G-2), le joueur voit la hauteur de sa voix tracée en direct, avec la courbe du son à imiter en comparaison, pour se corriger pendant l'imitation.

| Fichier                                  | Rôle                                                                      |
| ---------------------------------------- | ------------------------------------------------------------------------- |
| `src/lib/take/live-pitch.ts`                  | `createLivePitchTrack` : un point de pitch par bloc de capture, lissé     |
| `src/hooks/audio/use-reference-pitch.ts`       | contour de pitch du son de la manche, calculé depuis le son préchargé     |
| `src/lib/take/pitch-curve.ts`                 | `pitchCurveGeometry` : placement des deux courbes (pur, testé)            |
| `src/components/custom/round/pitch-curve.tsx`  | canvas redessiné à chaque frame pendant la prise, légende                 |

## Pitch de la voix

- La capture du micro (worklet `mic-capture`, voir [capture-micro.md](capture-micro.md)) transmet déjà ses blocs de 2048 échantillons à la page. `startMicCapture` accepte un `onChunk` qui reçoit une copie de chaque bloc : le pitch est calculé sur exactement le signal qui sera envoyé à l'analyse, sans second accès au micro ni second nœud audio.
- `useTakeRecording` crée une piste neuve à chaque prise (`startedAt`) et l'expose en `pitchTrack`.
- Pour chaque bloc (environ 43 ms à 48 kHz), `createLivePitchTrack` analyse le bloc précédé de 25 ms du bloc d'avant (le recul dont une trame YIN a besoin) avec `extractFeatures`, la même extraction que le scoring (YIN, seuil de clarté 0,1, 60 à 2000 Hz), et garde la médiane des trames voisées du nouveau bloc. Le point est daté depuis le premier échantillon de la prise.
- Silence : un bloc dont le volume (RMS) est sous 3 % du bloc le plus fort de la prise est vide, comme le silence de l'analyse finale, relatif à toute la prise. Sans ce seuil, le silence ne serait jugé que dans la fenêtre analysée et une voix lointaine captée pendant une pause serait tracée alors que le score l'ignore.
- Lissage : médiane glissante des 5 derniers points voisés, qui efface un saut d'octave isolé. Un bloc sans trame voisée (silence, souffle) coupe la courbe et remet le lissage à zéro.
- Coût mesuré : environ 0,5 ms par bloc sur PC portable, soit environ 1 % d'un cœur pendant la prise ; compter 3 à 5 fois plus sur un téléphone d'entrée de gamme.

Écarts avec le ticket :

- Il proposait `pitchy` dans l'AudioWorklet. L'extraction du scoring est réutilisée sur le thread principal à la place : la courbe affichée suit le même algorithme que le score, sans nouvelle dépendance, et le worklet reste un simple copieur d'échantillons (une détection YIN à 48 kHz y coûterait trop sur le thread audio). La page fait déjà ce travail à la fin de la prise, l'analyse en direct en est une version courte.
- Il proposait un pas d'environ 512 échantillons (environ 94 points par seconde). La courbe a un point par bloc de capture (2048 échantillons, environ 23 points par seconde) : assez pour un affichage, et quatre fois moins de calcul.

Le rééchantillonnage passe ici par la moyenne simple d'`extractFeatures`, et non par le décodage WAV de `extractImitationFeatures` (voir [analyse-imitation.md](analyse-imitation.md)) : il est asynchrone et trop lent par bloc. Sur une voix, l'écart est négligeable pour un affichage ; le score, lui, utilise l'analyse complète.

## Courbe de référence

- `useReferencePitch(soundId, soundUrl)` relit le son de la manche dans le cache de `soundLoader` (préchargé pendant `loading`, voir [chargement-manche.md](https://github.com/Wiibleyde/mimicmimicparty/blob/main/docs/features/chargement-manche.md#préchargement-côté-front) du dépôt parent) et en extrait le contour avec `extractImitationFeatures`, une fois par son (cache en mémoire).
- L'extraction est synchrone et coûte jusqu'à environ 1 s sur téléphone pour 15 s de son. Le lobby la lance donc à l'avance avec `preloadReferencePitch`, pendant `listening`, une fois le son démarré (`playback.status === "playing"`) : le son joue sur le thread audio et n'est pas retardé, le départ synchronisé est déjà programmé, et la courbe est prête à l'ouverture de G-2 sans bloquer le bouton de prise.
- C'est une indication visuelle : le score compare l'imitation aux features de référence calculées par le back sur le fichier d'origine. Calculer le contour dans le navigateur évite une route et un message de protocole de plus ; les deux contours ne diffèrent que par la normalisation de volume du MP3 de lecture.
- Un son sans trame voisée (bruitage, son percussif) n'a pas de courbe : la légende l'indique (« Pas de mélodie dans ce son »), seul le rythme compte alors.
- `RoundTakeScreen` reçoit `showReferencePitch`. Seul le mode Classique existe et il n'est pas transmis par le back : la courbe s'affiche pour tous (`SHOW_REFERENCE_PITCH` dans le lobby). Un mode sans aide pourra la masquer.

## Affichage

- Axe horizontal : toute la durée de la prise (`maxSeconds`), la référence commence avec la prise. En imitation simultanée, le son n'est pas rejoué pendant la prise : le seul repère commun est le début de la prise, et le score de rythme ne pénalise pas un décalage global.
- Axe vertical : demi-tons MIDI (échelle logarithmique des fréquences), plage calculée sur les deux courbes, au moins une octave. La transposition du joueur n'est pas pénalisée par le score : une voix plus grave que la référence n'est pas une erreur.
- Pendant la prise, le canvas n'est redessiné qu'à l'arrivée d'un nouveau point (vérifié à chaque `requestAnimationFrame`), sans rendu React. Il continue jusqu'à la fin de l'analyse de la prise, pour tracer le dernier bloc partiel envoyé à l'arrêt, puis reste figé ; un `ResizeObserver` le redessine au redimensionnement.

## Tests

- `src/lib/take/live-pitch.test.ts` : un point par bloc daté depuis le début, justesse à 100, 220, 440 et 880 Hz, saut d'octave isolé lissé, trou sur un silence, son faible traité en silence par rapport au moment le plus fort, bloc entier analysé avec un `AudioContext` à 16 kHz.
- `src/lib/take/pitch-curve.test.ts` : même échelle pour les deux courbes, coupures sur les trames non voisées, points après la fin écartés, plage minimale d'une octave.
- `src/lib/mic/mic-capture.test.ts` et `src/hooks/take/use-take-capture.test.ts` : blocs transmis au dernier `onChunk`.
- `src/hooks/audio/use-reference-pitch.test.ts` : un seul calcul par son (préchargement compris), pas de courbe d'un autre son, échec de téléchargement signalé une fois puis nouvel essai.
- `e2e/pitch-curve.spec.ts` : avec un faux micro qui chante un son tenu (`--use-file-for-fake-audio-capture`), la courbe du son de la manche (WAV mélodique servi par la route simulée) puis celle de la voix sont dessinées sur le canvas pendant la prise.

## Position dans le son original

SCRUM-435. La courbe de hauteur donne la mélodie, pas le rythme : `SoundPositionCard` (`src/components/custom/round/sound-position-card.tsx`, deux `Waveform` en mode `slots`) montre où en est le joueur dans le son à imiter.

- `useReferenceTimeline` (`src/hooks/audio/use-reference-timeline.ts`) relit le buffer du son dans le cache de `soundLoader` et reçoit le contour de `useReferencePitch` : les attaques viennent de ses `onsets`, calculés localement comme la courbe de référence. Il suit donc `showReferencePitch` (pas de timeline si l'aide est masquée).
- `buildReferenceTimeline` (`src/lib/take/reference-timeline.ts`, pur) place le son sur l'axe de la prise : il commence avec elle et n'occupe que la part `durée du son / maxSeconds` de la largeur, les pics venant de `peaksFromBuffer`. Un son plus long que `maxSeconds` est coupé à la fin de l'axe (pics et attaques au-delà ignorés), comme la `PitchCurve` : le curseur et le son restent alignés. La timeline porte son `slotCount` (nombre de barres de l'axe), que la carte réutilise pour la voix.
- Le curseur et la couleur de la partie déjà passée dépendent de `takeProgress(elapsedSeconds, maxSeconds)` : 0 au début de la capture, 1 à `maxSeconds`. Le compte à rebours 3, 2, 1 n'avance pas le curseur.
- Repli : tant que le son ou son contour n'est pas prêt, ou s'ils échouent, `TakeScreen` garde la waveform de la voix. La barre de progression sous la carte reste dans les deux cas.
- Écarts avec la maquette G8 : les attaques sont marquées par de petits points sous l'onde originale (la maquette n'en montre pas, le ticket les demande), et la `PitchCurve` reste affichée sous la carte (absente des maquettes G2 et G8).

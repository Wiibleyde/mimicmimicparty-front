# Lecture synchronisée du son (SCRUM-39)

Quand une manche passe en phase `listening` (voir [chargement-manche.md](chargement-manche.md)),
le front affiche l'écran d'écoute G-1 (`RoundListeningScreen`, voir
[manche-g1-g2.md](manche-g1-g2.md) pour le branchement des écrans de manche) et planifie la
lecture du son pour qu'elle démarre au même instant chez tous les joueurs. Formule et heure de
départ côté back : voir `playback-sync.md` du repo back.

## Planification (`useRoundPlayback`)

`src/hooks/audio/use-round-playback.ts` reçoit la manche en écoute (`round.startAt`, en ms Unix, heure
serveur) et `serverNow()` (offset d'horloge, voir `synchro-horloge.md`) :

1. Le son est récupéré via `soundLoader` : déjà en cache depuis le préchargement de la phase
   `loading` (`useSoundPreload`), le second appel résout immédiatement.
2. `délai = (startAt - serverNow()) / 1000`, puis la lecture est planifiée avec
   `source.start(audioContext.currentTime + délai - latence)`, où `latence` vient de
   `audioContext.outputLatency` (ou `baseLatency` si absent), pour compenser le délai entre la
   commande et le son réellement audible.
3. Un délai négatif (le message est arrivé après `startAt`) ne bloque pas : la lecture démarre
   immédiatement (`Math.max(audioContext.currentTime, …)`), avec un léger retard.
4. Une manche sans son (`soundUrl` à `null`) passe directement à l'état `playing`.

La lecture est replanifiée quand la manche, le son ou `startAt` changent : la source précédente est
arrêtée et un chargement en cours est abandonné au profit du nouveau. Ce cycle couvre aussi le double
montage de `StrictMode` en dev (SCRUM-429). Un callback `serverNow` recréé à chaque rendu
n'interrompt pas une lecture déjà planifiée.

En plus du statut, le hook expose `duration` (durée du son décodé, 0 tant qu'il n'est pas chargé),
`currentTime` (progression depuis `startAt`, mise à jour toutes les 100 ms tant que `playing`,
plafonnée à `duration`) et `peaks` (pics normalisés entre 0 et 1, via `peaksFromBuffer`, voir
`src/lib/audio/audio-peaks.ts`), pour alimenter la waveform de l'écran G-1.

## Autoplay

`AudioContext` démarre suspendu hors geste utilisateur (voir `chargement-manche.md`). Le front
appelle `resume()` sur deux gestes déjà présents dans le lobby : le clic sur « Lancer la partie »
(hôte) et sur « Je suis prêt·e » (invité), avant même que la manche ne démarre.

## Limites

- Aucune mesure de l'écart entre clients n'est envoyée (`playback_started`/`playback_report`, voir
  `playback-sync.md` du repo back) : l'outil de debug SCRUM-86 n'a pas de contrepartie front.
- Un joueur exclu de la manche (`round.skippedIds`) n'entend pas le son : `useRoundPlayback` reçoit
  `null`, voir [manche-g1-g2.md](manche-g1-g2.md#joueur-exclu-de-la-manche).

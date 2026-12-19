# Capture du micro pendant la prise

Pendant la phase `imitating`, tous les joueurs imitent le son en même temps. Chacun enregistre sa
prise telle que le micro la capte, pour que l'analyse du pitch travaille sur le signal brut.

## Flux sans traitement navigateur

`useMicrophone` (voir [micro.md](micro.md)) demande le micro avec `echoCancellation`,
`noiseSuppression` et `autoGainControl` à `false`, `channelCount: 1` et la fréquence de l'`AudioContext`
partagé. Ces traitements modifient le signal (suppression de bandes de fréquence, variations de
volume, coupures) et fausseraient l'analyse.

Ces contraintes ne sont que des préférences : un navigateur peut les ignorer sans erreur. Une fois le
micro accordé, `track.getSettings()` est relu et un avertissement Sentry part si un des trois
traitements est encore actif ou si la fréquence du micro diffère de celle de l'`AudioContext` (le
navigateur rééchantillonne alors le flux). Le micro reste utilisable dans les deux cas.

Le même flux sert au test micro de `/join` et `/create` et à la prise : il est demandé une seule
fois, donc toujours brut. Conséquences :

- sans casque, le son à imiter peut repasser dans le micro (pas d'annulation d'écho), d'où le
  conseil casque affiché en ligne sous le test du micro (voir [micro.md](micro.md#conseil-casque)) ;
- sans gain automatique, les barres de niveau de `useMicLevel` sont plus basses ;
- le chat vocal aura besoin d'un flux avec annulation d'écho : il devra demander son propre flux.

## Fichiers

- `src/lib/mic/mic-capture-processor.ts` : l'`AudioWorkletProcessor` (nom `mic-capture`), sur le thread
  audio.
- `src/lib/mic/mic-capture-protocol.ts` : nom du processor, taille des blocs et messages échangés,
  partagés par les deux côtés.
- `src/lib/mic/mic-capture.ts` : côté page, `loadMicCaptureWorklet()` et `startMicCapture(stream, onChunk?)`.
  `onChunk` reçoit une copie de chaque bloc pendant la prise, pour le pitch en direct (voir
  [pitch-direct.md](pitch-direct.md)).
- `src/hooks/take/use-take-capture.ts` (`useTakeCapture`) : pilote la capture selon le statut de la prise.

## Processor

- Copie le canal mono (le nœud mixe l'entrée en mono : `channelCount: 1`, `explicit`) échantillon
  par échantillon dans un bloc de 2048 frames, quelle que soit la taille des quanta.
- Un bloc plein est transféré à la page (`postMessage` avec le buffer en liste de transfert, sans
  copie), avec sa longueur utile.
- Pas d'allocation de buffer dans `process()` : le processor démarre avec un pool de 4 blocs et la
  page lui renvoie chaque buffer (`recycle`) après en avoir copié le contenu. Un bloc n'est alloué
  qu'en secours, si la page tarde à renvoyer les buffers. Les messages eux-mêmes (petits objets
  clonés par `postMessage`) restent alloués.
- Au premier quantum qui contient du son, il envoie `start` avec `currentFrame`.
- À la commande `stop`, il envoie le bloc partiel puis `end` et s'arrête.

## Capture

`stop()` renvoie `{ samples, sampleRate, startTime, complete }` :

- `samples` : PCM mono en `Float32Array`, à `sampleRate` (celle de l'`AudioContext`, souvent
  48 kHz). 5 s représentent environ 240 000 échantillons, moins de 1 Mo.
- `startTime` : instant du premier échantillon, en secondes sur l'horloge de l'`AudioContext`
  (`currentFrame / sampleRate`), `null` si aucun son n'est arrivé. Pour l'aligner sur l'heure
  serveur (`startAt`), passer par `getOutputTimestamp()` de l'`AudioContext` puis l'offset d'horloge
  du WebSocket.
- `complete` : `false` si le processor n'a pas répondu au `stop` sous 200 ms (contexte audio
  suspendu ou `interrupted` sur iOS). La capture garde alors ce qui a été reçu, la fin peut manquer.

`startMicCapture` relance l'`AudioContext` (`resume()`) au démarrage, sans attendre : hors d'un geste
utilisateur, la promesse peut ne jamais se résoudre.

## Chargement du worklet avec Vite

Le processor est importé avec le suffixe `?worker&url` : Vite le compile (TypeScript, imports
inclus) en un fichier JS autonome et renvoie son URL, passée à `audioWorklet.addModule`. Un simple
`?url` copierait le `.ts` sans le compiler, et `new URL("./processor.ts", import.meta.url)` ne le
compile pas non plus au build.

Les globaux du scope worklet (`AudioWorkletProcessor`, `registerProcessor`, `currentFrame`) ne sont
pas dans la lib DOM de TypeScript : ils sont déclarés dans le fichier du processor. Un tsconfig
dédié avec `@types/audioworklet` ne suffirait pas à isoler le fichier : le test du processor
l'importe, il serait donc aussi vérifié avec la config de l'application.

`loadMicCaptureWorklet()` charge le module une seule fois, avec un nouvel essai possible après un
échec. Sans `audioWorklet` sur le contexte ou sans `AudioWorkletNode` (contexte non sécurisé, vieux
Safari, certaines webviews), la promesse est rejetée avec `AudioWorkletUnsupportedError` au lieu de
lever une erreur.

## Cycle de vie sur `/take`

- Le module du worklet est préchargé à l'ouverture de `/take`, pour que la capture démarre sans
  attendre le réseau au clic.
- La capture démarre quand la prise passe à `recording` (en même temps que la piste est activée) et
  s'arrête quand elle en sort.
- Prise terminée (`done`) : la capture est exposée par `useTakeCapture`, avec le fichier de
  `MediaRecorder` démarré en même temps (voir [enregistrement-prise.md](enregistrement-prise.md)).
  Prise annulée (`idle`, micro perdu) : elle est jetée.
- Quitter la page pendant la prise arrête la capture.
- AudioWorklet non supporté : avertissement Sentry, la prise se déroule sans capture. Autre échec du
  démarrage : erreur Sentry, même conséquence.

## Utilisation de la capture

La capture PCM sert à calculer les `features` d'`imitation_submitted` (pitch et attaques, au format
`SoundFeatures`), voir [analyse-imitation.md](analyse-imitation.md). Elle n'est pas envoyée telle
quelle : le fichier audio de la prise, attendu en HTTP par le back, vient d'un `MediaRecorder` sur un
clone du même flux (voir [enregistrement-prise.md](enregistrement-prise.md)).

# Capture du micro pendant la prise

La prise du joueur actif est enregistrée telle que le micro la capte, pour que l'analyse du pitch
travaille sur le signal brut.

## Flux sans traitement navigateur

`useMicrophone` (voir [micro.md](micro.md)) demande le micro avec `echoCancellation`,
`noiseSuppression` et `autoGainControl` à `false`. Ces traitements modifient le signal (suppression
de bandes de fréquence, variations de volume, coupures) et fausseraient l'analyse.

Le même flux sert au test micro de `/join` et `/create` et à la prise : il est demandé une seule
fois, donc toujours avec ces contraintes. Conséquence : sans casque, le son à imiter peut repasser
dans le micro (pas d'annulation d'écho), d'où le conseil casque.

## Fichiers

- `src/lib/mic-capture-processor.ts` : l'`AudioWorkletProcessor` (nom `mic-capture`). Il tourne sur
  le thread audio, accumule le canal mono par blocs de 2048 frames et les envoie au thread principal
  par son `port`. À la commande `stop`, il envoie le bloc partiel puis `end` et s'arrête.
- `src/lib/mic-capture-protocol.ts` : nom du processor et messages échangés, partagés par les deux
  côtés.
- `src/lib/mic-capture.ts` : côté page. `loadMicCaptureWorklet()` charge le module une seule fois
  sur l'`AudioContext` partagé (nouvel essai possible après un échec). `startMicCapture(stream)`
  branche `MediaStreamSource -> AudioWorkletNode -> destination` et renvoie une session dont
  `stop()` donne `{ samples, sampleRate }`.
- `src/hooks/use-take-capture.ts` (`useTakeCapture`) : pilote la capture selon le statut de la prise.

## Chargement du worklet avec Vite

Le processor est importé avec le suffixe `?worker&url` : Vite le compile (TypeScript, imports
inclus) en un fichier JS autonome et renvoie son URL, passée à `audioWorklet.addModule`. Un simple
`?url` copierait le `.ts` sans le compiler.

Les globaux du scope worklet (`AudioWorkletProcessor`, `registerProcessor`) ne sont pas dans la lib
DOM de TypeScript : ils sont déclarés dans le fichier du processor.

## Cycle de vie sur `/take`

- Le module du worklet est préchargé à l'ouverture de `/take`, pour que la capture démarre sans
  attendre le réseau au clic.
- La capture démarre quand la prise passe à `recording` (en même temps que la piste est activée) et
  s'arrête quand elle en sort.
- Prise terminée (`done`) : la capture est exposée par `useTakeCapture`. Prise annulée (`idle`,
  micro perdu) : elle est jetée.
- Quitter la page pendant la prise arrête la capture.
- Si le processor ne répond pas au `stop` sous 200 ms (contexte audio suspendu), la capture garde
  les échantillons déjà reçus.
- Un échec du démarrage (module introuvable, navigateur sans `AudioWorklet`) remonte à Sentry et la
  prise se déroule sans capture.

Un canal mono à la fréquence de l'`AudioContext` (souvent 48 kHz) pendant 5 s représente environ
240 000 échantillons, soit moins de 1 Mo.

## Reste à brancher

La capture n'est pas encore exploitée : l'analyse du pitch et l'envoi de la prise
(`imitation_submitted`) la consommeront.

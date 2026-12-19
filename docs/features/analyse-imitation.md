# Analyse de l'imitation (SCRUM-46)

À la fin de la prise, le front transforme la capture du micro (voir `capture-micro.md`) en features : contour de pitch et attaques (onsets). Ce sont elles, et pas l'audio, qui partent au back dans `imitation_submitted` pour le calcul du score.

| Fichier                         | Rôle                                                                                        |
| ------------------------------- | ------------------------------------------------------------------------------------------- |
| `src/lib/sound-features.ts`     | `extractFeatures(samples, sampleRate)` : copie de l'extraction du back                      |
| `src/lib/take/imitation-features.ts` | `extractImitationFeatures(capture)` (avec `resampleForAnalysis`) et `imitationSubmittedMessage` |

## Même extraction que la référence

Le back calcule les features de référence de chaque son à l'import (`src/game/scoring/features.ts` du repo back). Pour que l'imitation soit comparée à la référence sur les mêmes bases, il faut le même algorithme **et** la même entrée.

### Le même algorithme

`src/lib/sound-features.ts` est une copie de `features.ts` du back : pitch par YIN (fenêtre de 25 ms, 60 à 2000 Hz) en demi-tons MIDI arrondis au centième, attaques par flux d'énergie, trames de 10 ms. Il **doit rester synchronisé** avec lui : toute modification se fait dans les deux repos. Seul l'en-tête diffère (type importé du protocole, constantes non exportées), un `diff -w` entre les deux fichiers suffit à le vérifier.

Le test `src/lib/sound-features.test.ts` vérifie la copie : trois signaux déterministes (`src/test/feature-signals.ts`, à 48 kHz, 44,1 kHz bruité et 12 kHz) doivent donner exactement les features calculées par le back, enregistrées dans `src/test/fixtures/sound-features.json`.

Après une modification de l'extraction côté back, régénérer ce fichier depuis le repo back, `FRONT` pointant vers le clone du front :

```sh
FRONT=../mimicmimicparty-front bun -e 'import { writeFileSync } from "node:fs";
const front = process.env.FRONT;
const { extractFeatures } = await import("./src/game/scoring/features.ts");
const { featureSignals } = await import(`${front}/src/test/feature-signals.ts`);
const out = Object.fromEntries(featureSignals().map((s) => [s.name, extractFeatures(s.samples, s.sampleRate)]));
writeFileSync(`${front}/src/test/fixtures/sound-features.json`, JSON.stringify(out) + "\n");'
```

Puis, dans le repo front, `bunx biome format --write src/test/fixtures/sound-features.json` pour que le fichier passe `biome ci`.

### La même entrée : rééchantillonnage à 16 kHz

`extractFeatures` analyse à 16 kHz. La référence y arrive déjà, rééchantillonnée par ffmpeg, avec un filtre anti-repliement. Le micro capte à 44,1 ou 48 kHz : si `extractFeatures` rééchantillonnait lui-même, sa simple moyenne laisserait les fréquences au-dessus de 8 kHz (souffle, sifflantes) se replier dans le signal analysé. `resampleForAnalysis` fait donc rééchantillonner le navigateur avant l'analyse, comme le demande `scoring.md` du back.

La capture est encodée en WAV (float 32 bits, mono) en mémoire, puis décodée par `decodeAudioData` d'un `OfflineAudioContext` à 16 kHz : le décodage rééchantillonne avec un vrai filtre. Lire la capture avec un `AudioBufferSourceNode` dans un `OfflineAudioContext` à 16 kHz, l'approche la plus directe, ne filtre pas dans Chrome (interpolation linéaire) et fait pire que la moyenne.

Mesuré dans Chromium (19/11/2026) sur 3 s de voix synthétique (220 Hz et son harmonique) avec un souffle modulé à 9, 11 ou 14 kHz, en comparant aux features du même signal passé par ffmpeg avec les arguments du back. Erreur moyenne de pitch en demi-tons :

| Rééchantillonnage                                      | 48 kHz : 9 / 11 / 14 kHz | 44,1 kHz : 9 / 11 / 14 kHz |
| ------------------------------------------------------ | ------------------------ | -------------------------- |
| WAV décodé par `decodeAudioData` (retenu)              | 0,10 / 0,004 / 0,004     | 0,07 / 0,005 / 0,005       |
| Moyenne de `extractFeatures` (repli)                   | 0,40 / 0,31 / 0,17       | 0,37 / 0,24 / 0,02         |
| `AudioBufferSourceNode` dans un `OfflineAudioContext`  | 0,55 / 5,95 / 0,51       | 0,51 / 5,89 / 1,47         |

Avec le décodage WAV, les trames voisées concordent à plus de 99 % avec ffmpeg et les attaques sont identiques. Sur les sons du catalogue (sons purs, sans aigus), les trois approches donnent le même résultat.

Si le navigateur refuse (pas d'`OfflineAudioContext`, fréquence de 16 kHz non supportée, WAV float non décodé), l'extraction retombe sur la moyenne de `extractFeatures` et un avertissement part dans Sentry (`Imitation resampling unavailable`). Non vérifié sur Safari ni Firefox : surveiller cet avertissement.

## Features envoyées

`extractImitationFeatures({ samples, sampleRate })`, asynchrone :

- coupe la capture à 16 s (`MAX_IMITATION_DURATION_MS`, limite `takeMaxDurationMs` du back) ;
- rééchantillonne à 16 kHz (voir ci-dessus), puis analyse à 10 ms comme la référence ;
- ne garde qu'une trame de pitch sur deux : `hopMs` vaut 20. Les attaques, en ms, sont inchangées. Le back compare une imitation à 20 ms à une référence à 10 ms sans rééchantillonnage (voir `scoring.md` du repo back). Si le pas d'analyse ne divise plus 20 ms, elle lève une erreur plutôt que d'envoyer un contour faux ;
- renvoie `null` pour une capture vide (aucun son reçu) : rien n'est envoyé, le back compte la prise comme non soumise (score 0). Des features de durée nulle seraient de toute façon rejetées (`INVALID_MESSAGE`).

Le format respecte le schéma validé par le back (`features-schema.ts`) : au plus `floor(durationMs / hopMs) + 1` valeurs de pitch, attaques croissantes, espacées d'au moins 50 ms et inférieures ou égales à `durationMs`.

## Taille du message

Au-delà de 16 Kio (`wsPayloadMaxBytes`), le back ferme la connexion WebSocket. Le message est borné bien en dessous : même pour une prise de 16 s avec 801 valeurs de pitch à `127.99` et une attaque toutes les 50 ms, il fait moins de 8 Kio (test dans `imitation-features.test.ts`). Une vraie prise de 5 s fait environ 2 Ko, une de 15 s environ 5 Ko.

## Alignement dans le temps

Les attaques sont relatives au premier échantillon de la capture. Le score n'a pas besoin de plus : le score de rythme cherche lui-même le décalage global entre attaques chantées et attendues, et le contour de pitch est étiré sur 100 points avant comparaison (voir `scoring.md` du repo back). `startTime` de la capture reste disponible si un affichage doit un jour placer l'imitation sur la timeline du son.

## Performance

Une fois à la fin de la prise, dans Chromium sur PC portable : environ 145 ms pour 5 s de capture et 450 ms pour 15 s. Le décodage WAV ne pèse que quelques millisecondes ; le reste est l'extraction, sur le thread principal. Sur un téléphone d'entrée de gamme, compter 3 à 5 fois plus (1 à 1,5 s pour une longue prise). Si ce délai gêne, déplacer l'extraction dans un Web Worker.

## Envoi

Branché dans l'écran de manche G-2 (SCRUM-431) :

1. `useTakeRecording` expose la capture de `useTakeCapture` une fois la prise terminée : la capture PCM et le fichier audio de `MediaRecorder` (voir [enregistrement-prise.md](enregistrement-prise.md)). Elle arrive de façon asynchrone (arrêt du worklet), après l'affichage de « prise terminée » : l'analyse ne fige donc pas cette transition.
2. `useImitationSubmission` (`src/hooks/take/use-imitation-submission.ts`) passe d'abord l'audio à `onImitation.onAudio`, qui lance son envoi en HTTP, puis analyse la capture PCM avec `extractImitationFeatures` et passe les features à `onImitation.onFeatures`, une seule fois par prise. Rien n'est passé pour une capture vide, ni si l'écran est démonté avant la fin de l'analyse (phase terminée). Une erreur d'analyse remonte à Sentry.
3. Le lobby attend la fin de l'envoi de l'audio (au plus 1,5 s, et jamais au-delà de 1 s après la `deadline`, voir [enregistrement-prise.md](enregistrement-prise.md#envoi)), puis envoie `imitationSubmittedMessage(roundId, features)` avec l'id de la manche en cours, seulement si la phase est encore `imitating`. Un joueur exclu de la manche (`skippedIds`) ne voit pas G-2 et n'envoie donc rien (voir [manche-g1-g2.md](manche-g1-g2.md#joueur-exclu-de-la-manche)).

### Délai de grâce après la fin de la phase

La prise s'arrête au plus tard à la `deadline` de `imitating`, puis il faut encore arrêter la capture (200 ms au plus), l'analyser (jusqu'à ~1,5 s sur téléphone pour une prise de 15 s) et envoyer. Le back garde donc la phase `imitating` ouverte `submitGraceMs` (2 s) après la `deadline` diffusée (voir `game-phases.md` du repo back) : une prise de toute la durée est acceptée, et un son de 15 s peut être imité en entier. Une soumission arrivée après ce délai est refusée.

### Renvoi après une coupure

Les features restent en mémoire jusqu'à la phase `wheel`, `loading` ou `lobby` suivante, même après un envoi qui semble réussi : une connexion morte n'est détectée qu'au heartbeat. À chaque `phase_changed` en `imitating` (dont celui de la reconnexion), le lobby les renvoie si c'est la même manche et, en Téléphone sans fil ou Son mystère, toujours le tour du joueur. Le back ignore une seconde soumission du même joueur pour la même manche et garde la première. Un rechargement de la page perd les features.

### Échecs d'envoi

Ils remontent à Sentry en `warning` :

- `Imitation not sent: connection closed` : `send` a échoué (WebSocket fermé). Les features sont gardées, voir ci-dessous.
- `Imitation not sent: phase over` : la phase `imitating` de ce round s'est terminée pendant l'attente de l'envoi de l'audio.
- `Imitation refused` (tags `roundId`, `code`) : le back a répondu par une `error` `INVALID_PHASE`, `ROUND_NOT_FOUND` ou `PLAYER_SKIPPED` après un envoi. Le protocole ne relie pas une `error` au message qui l'a causée : le lobby retient le dernier round envoyé (`submittedRoundRef`) jusqu'à la phase `loading` suivante, et lui attribue ces codes. Le front n'envoie pas d'autre message qui renvoie ces codes entre la fin de `imitating` et le `loading` suivant.

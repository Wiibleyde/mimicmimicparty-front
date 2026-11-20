# Enregistrement de la prise (SCRUM-44)

Pendant la prise, en plus de la capture PCM qui sert à l'analyse (voir [capture-micro.md](capture-micro.md)), le navigateur enregistre l'imitation dans un fichier audio compressé avec `MediaRecorder`. Ce fichier part au back, qui le convertit en MP3 et le fait réécouter à tous pendant le reveal (voir `docs/features/takes.md` du repo back).

| Fichier                           | Rôle                                                                     |
| --------------------------------- | ------------------------------------------------------------------------ |
| `src/lib/take/take-recorder.ts`        | `startTakeRecorder(stream)` : choix du format, enregistrement, limites   |
| `src/hooks/take/use-take-capture.ts`   | démarre la capture PCM et l'enregistrement ensemble, expose les deux     |
| `src/lib/api/takes.ts`            | `uploadTake` : `POST /rooms/{code}/rounds/{roundId}/take`                |
| `src/hooks/lobby/use-imitation-submitter.ts` | envoie l'audio, puis les features une fois l'envoi terminé    |

## Enregistrement

- `MediaRecorder` démarre quand la prise passe à `recording` et s'arrête quand elle en sort, comme la capture PCM. Prise annulée (micro perdu) : le fichier est jeté.
- Il enregistre un **clone** du flux micro (`stream.clone()`), pas un nœud du graphe Web Audio : il ne dépend pas de l'`AudioContext` (suspendu ou `interrupted` sur iOS) et ne touche pas au flux analysé par le worklet. L'encodage tourne hors du thread principal : pas d'impact sur la waveform ni sur l'analyse.
- Le clone hérite de l'état `enabled` de la piste au moment du clonage. La piste du micro n'est activée qu'après le démarrage de la prise (`setEnabled` dans `useTakeRecording`), donc les pistes du clone sont activées explicitement. Elles sont arrêtées à la fin de l'enregistrement, ou tout de suite si `MediaRecorder` refuse de démarrer : le micro d'origine reste ouvert pour les prises suivantes.
- Les données arrivent par tranches d'une seconde (`dataavailable`, timeslice de 1 s) et sont gardées en mémoire, puis assemblées en un `Blob` à l'arrêt.
- Si `MediaRecorder` ne confirme pas l'arrêt (`stop`) sous 500 ms, le fichier est construit avec les tranches déjà reçues.
- Conservation : le fichier vit dans l'état de `useTakeCapture` jusqu'à la fin de la phase `imitating` (démontage de l'écran G-2), puis dans l'envoi en cours, rattaché au `roundId` par le lobby jusqu'à la phase `loading` suivante. Il n'est pas gardé pour le reveal : la réécoute passe par le MP3 servi par le back (`takeUrl`), aucune URL d'objet (`URL.createObjectURL`) n'est créée, il n'y a donc rien à révoquer.

## Format

`MediaRecorder.isTypeSupported` choisit le premier format accepté par le navigateur et par le back (`audio/webm`, `audio/ogg` ou `audio/mp4`) :

| Ordre | Type                     | Navigateurs                                |
| ----- | ------------------------ | ------------------------------------------ |
| 1     | `audio/webm;codecs=opus` | Chrome, Edge, Firefox, Safari 18.4 et plus |
| 2     | `audio/ogg;codecs=opus`  | Firefox (repli)                            |
| 3     | `audio/mp4`              | Safari avant 18.4                          |

Le type réellement produit (`recorder.mimeType`, ex. `audio/webm; codecs=opus` dans Chrome) est gardé avec le fichier et envoyé en `Content-Type` : le back choisit son démuxeur d'après lui. La relecture se fait sur le MP3 converti par le back, lisible partout : le format d'origine n'a pas besoin d'être décodable par les autres navigateurs.

Sans `MediaRecorder` ou sans format accepté, un avertissement part à Sentry (`MediaRecorder is not supported`) et la prise continue sans audio : les features sont envoyées, le reveal n'affiche que le score.

## Limites

- Débit demandé de 64 kbit/s : une prise de 16 s (durée maximale gardée par le back) fait environ 130 Ko. Mesuré dans Chromium : 28 Ko pour 3,2 s.
- Au-delà de 512 Kio (limite `takeAudioMaxBytes` du back), le fichier serait refusé : il est jeté et l'erreur remonte à Sentry (`TakeAudioTooLargeError`).
- La durée est bornée par la prise elle-même (durée du son, `deadline` de la phase).

## Envoi

1. Une fois la prise terminée, `useTakeCapture` expose `{ pcm, audio }` quand la capture PCM **et** l'enregistrement sont arrêtés.
2. `useImitationSubmission` passe d'abord l'audio à `onAudio`, puis lance l'analyse et passe les features à `onFeatures`.
3. `onAudio` (lobby) lance `uploadTake` avec l'id du round en cours et le `sessionToken` de la session. L'envoi est retenu pour ce round jusqu'à la phase `loading` suivante.
4. `onFeatures` attend la fin de l'envoi avant d'envoyer `imitation_submitted`, comme le demande le back : une fois toutes les imitations reçues, le round peut se terminer et une prise arrivée après serait refusée (`INVALID_PHASE`). Les features passent avant l'audio : l'attente s'arrête au plus tôt de 1,5 s après le début de l'envoi (`TAKE_UPLOAD_WAIT_MS`) et de 1 s après la `deadline` en heure serveur (`LATEST_SUBMIT_AFTER_DEADLINE_MS`, moitié du délai de grâce de 2 s, voir [analyse-imitation.md](analyse-imitation.md#délai-de-grâce-après-la-fin-de-la-phase)). Sans cette seconde borne, une prise qui va jusqu'à la `deadline` avec un envoi lent (plus de 4 conversions en cours sur le back, réponses `503` puis nouveaux essais) enverrait ses features vers 1,8 s après la `deadline`, trop près de la fin du délai. L'analyse tourne pendant l'envoi.
5. Si la phase n'est plus `imitating` pour ce round après l'attente, les features ne partent pas (`Imitation not sent: phase over` en `warning`).

Un échec de l'envoi n'empêche pas l'envoi des features. Il remonte à Sentry en `warning` (`Take audio not uploaded`, tags `roundId` et `code` : code d'erreur du back, `NETWORK_ERROR` ou `UNKNOWN`). Sur `503 SERVER_BUSY`, `uploadTake` réessaie deux fois, à 300 ms d'intervalle.

## Tests

- `src/lib/take/take-recorder.test.ts` : choix du format, clone activé, tranches d'1 s, assemblage, arrêt sans réponse, limite de taille, erreur de l'enregistreur.
- `src/lib/api/takes.test.ts` : requête envoyée, nouvel essai sur `SERVER_BUSY`, autres refus, erreur réseau.
- `src/lib/take/take-upload.test.ts` : attente de l'envoi (`waitForTakeUpload`) : pas d'attente sans envoi pour ce round, fin de l'envoi, plafond de 1,5 s, plafond à 1 s après la `deadline`, `deadline` déjà dépassée, pas de `deadline`.
- `e2e/take-upload.spec.ts` : dans Chromium avec un faux micro, l'audio (webm) part avant `imitation_submitted`, et pour une prise qui va jusqu'à la `deadline` avec un envoi qui ne répond pas, les features partent moins de 1,5 s après la `deadline`.

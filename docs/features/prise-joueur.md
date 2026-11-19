# Prise du joueur (écran G-2 « Ta prise »)

## Fonctionnement

L'écran `/take` s'affiche quand c'est le tour du joueur d'imiter le son. Il est composé de :

- `TakeScreen` (`src/components/custom/take-screen.tsx`) : écran présentationnel (badge d'écho optionnel, chrono, bouton d'enregistrement, waveform, barre de progression, message d'aide).
- `useTakeTimer(maxSeconds)` (`src/hooks/use-take-timer.ts`) : statut de la prise (`idle`, `recording`, `done`), instant de départ et temps écoulé. `reset()` remet à `idle` pour un nouveau tour.
- `useMicLevel` : niveaux du micro en direct.
- `useTakeWaveform` : dessine la waveform au fil de la prise. La durée est découpée en autant de tranches que de barres, chaque barre garde le pic de niveau (max des niveaux du micro) mesuré pendant sa tranche, la tranche étant calculée depuis l'instant de départ. Les barres futures restent à plat, et la forme finale reste affichée une fois la prise terminée.
- `useTakeCapture` : enregistre le flux brut du micro pendant la prise via un `AudioWorklet`, voir [capture-micro.md](capture-micro.md).
- `Score` et `VoiceChat` : panneau des scores partagé avec les autres écrans de partie.

## Règles

- Une seule prise par tour : une fois terminée, le bouton est désactivé.
- La prise s'arrête toute seule à `maxSeconds` (5 s sur `/take`), à la `deadline` serveur si elle est fournie (manche G-2), ou quand le joueur appuie sur le bouton d'arrêt.
- Si le micro est déjà autorisé (voir `micro.md`), le clic sur « Commencer la prise » lance la prise directement. Sinon il demande la permission, et la prise démarre une fois le micro accordé.
- Le micro reste ouvert pendant la partie mais ne capte que pendant la prise (`setEnabled`, voir `micro.md`) : pas de nouvelle demande à chaque tour. « Quitter » le ferme.
- Le bouton est désactivé tant que la permission est en attente.
- Si le micro se coupe pendant la prise, elle est annulée (retour à `idle`, waveform vidée) et la cause s'affiche (ex. « Le micro s'est déconnecté. »). Le joueur peut relancer la prise.
- À la fin de la prise, un message masqué (`role="status"`) annonce « Prise terminée » aux lecteurs d'écran.
- Si le micro est refusé ou absent, le message d'erreur remplace le texte d'aide sous la barre de progression.
- Le chat vocal est coupé pendant la prise.

## Brancher l'API

Les joueurs, le numéro de manche, `echoFrom` et `maxSeconds` sont mockés dans `src/routes/take.tsx`. À remplacer par l'état de partie reçu en WebSocket. L'envoi de la prise reste à brancher, en deux temps (voir `docs/features/takes.md` du repo back) : d'abord l'audio brut en HTTP (`POST /rooms/{code}/rounds/{roundId}/take`, en-tête `Authorization: Bearer <sessionToken>`), puis `imitation_submitted { roundId, features }` sur le WebSocket, au format `SoundFeatures` de `src/lib/ws/protocol.ts`. Les `features` se calculent à partir de la capture PCM de `useTakeCapture` avec `extractImitationFeatures` (voir [analyse-imitation.md](analyse-imitation.md)), alors que le fichier envoyé en HTTP vient d'un `MediaRecorder` sur le même flux. Sans l'audio, le reveal n'affiche que le score. Si les features sont invalides, le back répond par une `error` de code `INVALID_MESSAGE`. Les phases et messages de la partie (reveal, `round_results`, `leaderboard`) sont décrits dans `docs/features/game-phases.md` du repo back.

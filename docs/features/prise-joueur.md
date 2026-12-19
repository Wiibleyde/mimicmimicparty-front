# Prise du joueur (écran G-2 « Ta prise »)

## Fonctionnement

L'écran `/take` s'affiche quand c'est le tour du joueur d'imiter le son. Il est composé de :

- `TakeScreen` (`src/components/custom/round/take-screen.tsx`) : écran présentationnel (badge d'écho optionnel, chrono, bouton d'enregistrement (qui porte le compte à rebours), waveform, barre de progression, message d'aide).
- `useTakeTimer(maxSeconds)` (`src/hooks/take/use-take-timer.ts`) : statut de la prise (`idle`, `countdown`, `recording`, `done`), chiffre du compte à rebours, instant de départ et temps écoulé. `reset()` remet à `idle` (nouveau tour ou décompte annulé).
- `useMicLevelListener` : niveaux du micro en direct, passés à `useTakeWaveform` à chaque image (voir [micro.md](micro.md)).
- `useTakeWaveform` : dessine la waveform au fil de la prise. L'écran n'est redessiné que quand une barre monte. La durée est découpée en autant de tranches que de barres, chaque barre garde le pic de niveau (max des niveaux du micro) mesuré pendant sa tranche, la tranche étant calculée depuis l'instant de départ. Les barres futures restent à plat, et la forme finale reste affichée une fois la prise terminée.
- `useTakeCapture` : enregistre le flux brut du micro pendant la prise via un `AudioWorklet` (voir [capture-micro.md](capture-micro.md)) et, en parallèle, un fichier audio compressé via `MediaRecorder` (voir [enregistrement-prise.md](enregistrement-prise.md)).
- `useImitationSubmission` : en manche (G-2), une fois la prise terminée, passe l'audio à `onImitation.onAudio` (envoyé en HTTP par le lobby) puis analyse la capture et passe ses features à `onImitation.onFeatures`, que le lobby envoie dans `imitation_submitted`, voir [analyse-imitation.md](analyse-imitation.md#envoi).
- `SoundPositionCard` : en manche (G-2), une fois le son de la manche chargé, carte « Position dans le son original » (maquette G8) à la place de la waveform de la voix. Deux lignes sur le même axe, la durée de la prise (`maxSeconds`) : le son original en bleu (pics, attaques marquées) et la voix du joueur en rose, avec un curseur et la partie déjà passée colorée. Sans son chargé (manche sans son, erreur de chargement), la waveform de la voix et la barre de progression d'avant restent. Voir [pitch-direct.md](pitch-direct.md#position-dans-le-son-original).
- `PitchCurve` : en manche (G-2), courbe de la hauteur de la voix en direct, avec celle du son à imiter, voir [pitch-direct.md](pitch-direct.md).
- `Score` et `VoiceChat` : panneau des scores partagé avec les autres écrans de partie.

## Règles

- Une seule prise par tour : une fois terminée, le bouton est désactivé.
- La prise s'arrête toute seule à `maxSeconds` (5 s sur `/take`), en manche (G-2) à la durée du son et au plus tard à la `deadline` de la phase `imitating` (voir [manche-g1-g2.md](manche-g1-g2.md)), ou quand le joueur appuie sur le bouton d'arrêt. Une fois la `deadline` passée, une prise pas encore lancée ne peut plus l'être.
- Si le micro est déjà autorisé (voir `micro.md`), le clic sur « Commencer la prise » lance le compte à rebours. Sinon il demande la permission, et le décompte démarre une fois le micro accordé.
- Compte à rebours « 3, 2, 1 » (`TAKE_COUNTDOWN_SECONDS`, `src/lib/take/take-countdown.ts`), une seconde par chiffre, affiché dans le bouton et dans le bouton, le titre « Prépare-toi… » (`role="status"`) l'annonçant aux lecteurs d'écran, puis « On t'écoute ! » au départ de la prise. La capture, le chrono, la waveform et la barre de progression ne démarrent qu'à la fin : ces 3 s ne sont pas enregistrées et ne comptent pas dans `maxSeconds`.
- Un clic pendant le décompte l'annule (retour à `idle`) sans consommer la prise. La perte du micro l'annule aussi.
- Si la `deadline` arrive pendant le décompte, la prise ne démarre pas. Quand rien n'a été enregistré à la `deadline`, le bouton et l'annonce disent « Temps écoulé ».
- Le micro reste ouvert pendant la partie mais ne capte que pendant la prise (`setEnabled`, voir `micro.md`) : pas de nouvelle demande à chaque tour. « Quitter » le ferme.
- Le bouton est désactivé tant que la permission est en attente.
- Si le micro se coupe pendant la prise, elle est annulée (retour à `idle`, waveform vidée) et la cause s'affiche (ex. « Le micro s'est déconnecté. »). Le joueur peut relancer la prise.
- À la fin de la prise, le titre (`role="status"`) devient « Prise envoyée ! » (« Temps écoulé » si rien n'a été enregistré).
- Si le micro est refusé ou absent, le message d'erreur remplace le texte d'aide sous la barre de progression.

## Brancher l'API

Les joueurs, le numéro de manche, `echoFrom` et `maxSeconds` sont mockés dans `src/routes/take.tsx`. À remplacer par l'état de partie reçu en WebSocket. En manche (G-2), l'envoi complet de la prise est branché, en deux temps (voir `docs/features/takes.md` du repo back) : d'abord l'audio brut en HTTP (`POST /rooms/{code}/rounds/{roundId}/take`, en-tête `Authorization: Bearer <sessionToken>`, voir [enregistrement-prise.md](enregistrement-prise.md#envoi)), puis `imitation_submitted { roundId, features }` sur le WebSocket, au format `SoundFeatures` de `src/lib/ws/protocol.ts` (voir [analyse-imitation.md](analyse-imitation.md#envoi)). Sans l'audio, le reveal n'affiche que le score. Si les features sont invalides, le back répond par une `error` de code `INVALID_MESSAGE`. Les phases et messages de la partie (reveal, `round_results`, `leaderboard`) sont décrits dans `docs/features/game-phases.md` du repo back.

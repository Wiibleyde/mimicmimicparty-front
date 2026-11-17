# Prise du joueur (écran G-2 « Ta prise »)

## Fonctionnement

L'écran `/take` s'affiche quand c'est le tour du joueur d'imiter le son. Il est composé de :

- `TakeScreen` (`src/components/custom/take-screen.tsx`) : écran présentationnel (badge d'écho optionnel, chrono, bouton d'enregistrement, waveform, barre de progression, message d'aide).
- `useTakeTimer(maxSeconds)` (`src/hooks/use-take-timer.ts`) : statut de la prise (`idle`, `recording`, `done`) et temps écoulé.
- `useMicLevel` : niveaux du micro en direct.
- `useTakeWaveform` : dessine la waveform au fil de la prise. La durée est découpée en autant de tranches que de barres, chaque barre garde le pic de niveau (max des niveaux du micro) mesuré pendant sa tranche. Les barres futures restent à plat, et la forme finale reste affichée une fois la prise terminée.
- `Score` et `VoiceChat` : panneau des scores partagé avec les autres écrans de partie.

## Règles

- Une seule prise par tour : une fois terminée, le bouton est désactivé.
- La prise s'arrête toute seule à `maxSeconds` (5 s), ou quand le joueur appuie sur le bouton d'arrêt.
- Si le micro est déjà autorisé (voir `micro.md`), le clic sur « Commencer la prise » lance la prise directement. Sinon il demande la permission, et la prise démarre une fois le micro accordé.
- Le micro est relâché (`release()`) à la fin de la prise (arrêt manuel ou au bout des `maxSeconds`) et quand le joueur quitte l'écran. Le tour suivant redemande le flux.
- Le bouton est désactivé tant que la permission est en attente.
- Si le micro se coupe pendant la prise, elle s'arrête et le message « Le micro s'est coupé pendant la prise. » s'affiche.
- À la fin de la prise, un message masqué (`role="status"`) annonce « Prise terminée » aux lecteurs d'écran.
- Si le micro est refusé ou absent, le message d'erreur remplace le texte d'aide sous la barre de progression.
- Le chat vocal est coupé pendant la prise.

## Brancher l'API

Les joueurs, le numéro de manche, `echoFrom` et `maxSeconds` sont mockés dans `src/routes/take.tsx`. À remplacer par l'état de partie reçu en WebSocket. L'envoi de la prise (`imitation_submitted`) reste à brancher.

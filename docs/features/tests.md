# Tests

## Tests unitaires (Vitest)

- `bun run test` : exécution unique.
- `bun run test:watch` : mode watch pendant le développement.
- `bun run quality:coverage` : exécution avec couverture (lcov dans `reports/coverage`), seule exécution des tests en CI (job `quality`), utilisée par le quality gate, voir [qualite.md](qualite.md).

Configuration : `vitest.config.ts` (alias `@/`), en deux projets. `dom` (jsdom) prend les composants (`*.test.tsx`) et les hooks (`src/hooks/**/*.test.ts`) ; `src/test/setup.ts` y charge les matchers de `@testing-library/jest-dom` et nettoie le DOM après chaque test. `node` prend les autres `*.test.ts` (`src/lib/`, `scripts/`) : monter jsdom coûte plus que la plupart de ces tests. Un test de `node` qui a besoin d'une API du navigateur (`sessionStorage`, ...) le déclare en première ligne avec `// @vitest-environment jsdom`.

## Conventions

- Un fichier de test à côté du code testé : `format-time.ts` -> `format-time.test.ts`. Un test qui dépasse ~200 lignes se découpe par thème (`use-web-socket.test.ts`, `use-web-socket-reconnect.test.ts`, `use-web-socket-clock.test.ts`...) et les faux partagés (`WebSocket`, micro, `OfflineAudioContext`...) vivent dans `src/test/`.
- La logique extraite d'un composant ou d'une route (dans `src/lib/<domaine>/` ou `src/hooks/<domaine>/`) a son propre test à côté.
- Pas de variables globales Vitest : `describe`, `it`, `expect` et `vi` s'importent depuis `vitest`.
- Les composants se testent par leur rendu avec Testing Library, en passant par le rôle ou le texte accessible, pas par la structure DOM.
- Les interactions utilisateur passent par `@testing-library/user-event`.
- Le `WebSocket` du navigateur est remplacé par une classe factice (voir `src/test/fake-web-socket.ts`) et les timers par `vi.useFakeTimers()`.
- `src/components/ui/` est du code généré par shadcn : on teste les composants de `src/components/custom/` qui l'utilisent, pas `ui/`.

## Tests de bout en bout (Playwright)

- `bun run test:e2e` : construit l'application, lance `bun run preview` sur le port 4173 puis exécute `e2e/*.spec.ts` dans Chromium. Un serveur déjà lancé sur ce port est réutilisé hors CI.
- Première utilisation : `bunx playwright install chromium`.
- Le back n'est pas lancé : les appels HTTP (`POST /rooms/{code}/join`) sont interceptés avec `page.route` et répondent avec les corps d'erreur ou de succès du back.
- Les sélecteurs passent par le rôle accessible (`getByRole`, `getByLabel`). Les CTA de l'accueil sont des liens rendus avec le rôle `button` (Base UI).
- En CI, le rapport (`playwright-report`) et les traces (`test-results`) sont conservés en artefact quand un test échoue.

Si Chromium ne démarre pas en local (librairies système absentes, par exemple sous NixOS), lancer les tests dans l'image officielle, contre un `bun run preview --port 4173` démarré sur l'hôte :

```bash
docker run --rm --network host --ipc=host -v "$PWD":/work -w /work \
  mcr.microsoft.com/playwright:v1.64.1-noble npx playwright test
```

La version de l'image doit correspondre à celle de `@playwright/test`.

## Couverture actuelle

Fonctions utilitaires (`format-time`, `parseServerMessage`, `clock-sync`), hooks `useWebSocket` (connexion, heartbeat, reconnexion, nettoyage, avertissements Sentry, rafale de synchro d'horloge, offset au meilleur RTT, RTT monotone, mesures sans `serverTs` ignorées, offset conservé à la reconnexion), `useMicrophone` (états, erreurs, libération des pistes, contraintes sans traitement navigateur, réglages ignorés signalés à Sentry), capture micro (processor du worklet : blocs de 2048 frames quels que soient les quanta, buffers transférés puis recyclés, premier frame daté, flush à l'arrêt ; page : chargement unique du module, AudioWorklet absent, contexte relancé, arrêt sans réponse du processor) et `useTakeCapture` (démarrage au début de la prise, capture exposée à la fin, jetée à l'annulation ou si le micro est perdu, échec remonté à Sentry), filtrage des URL envoyées à Sentry, remontée d'une erreur de route et écran de repli, `RoomCodeInput`, le chargeur de sons (cache, téléchargement partagé, retry, délai dépassé, échec non retenté, son illisible), `useSoundPreload` (chargement, manche sans son, lenteur, échec puis nouvel essai, manche suivante), `RoundLoadingScreen`, la roue des règles (angle d'arrêt, rotation à l'heure serveur, aucune roue précédente montrée arrêtée, carte de la règle, son préchargé pendant la roue), les sabotages audio (signaux synthétiques, original du cache intact, copie préparée au préchargement puis réutilisée) et le bonus au reveal, `Waveform` (hauteur des barres selon `maxBarHeight`, partie jouée, libellé). Le module `src/lib/sentry` est remplacé par `vi.mock` dans les tests qui vérifient ce qui remonte. En e2e : parcours accueil vers `/join`, `/create`, validation du formulaire de `/join`, succès, code introuvable et serveur injoignable, lancement de la partie et chargement de la manche (`e2e/round-loading.spec.ts`, faux serveur WebSocket avec `page.routeWebSocket` : son préchargé puis `ready` envoyé, refus `NOT_ENOUGH_SOUNDS`, erreur inattendue et coupure pendant le lancement qui débloquent le bouton, son en échec puis « Réessayer », pas de `ready` renvoyé à la reconnexion), puis roue des règles (`e2e/round-wheel.spec.ts` : carte de la règle tirée, pas de `ready` avant `loading`). Les helpers de ce faux serveur sont partagés dans `e2e/support/lobby-socket.ts`.

Interface refondue : textes de la prise (`takeTitle`, `takeHint`), verdicts et mascottes (`verdictOf`), bonus de la roue (`ruleBoost`), classement de manche avec ex aequo (`RoundStandings`), réglage de la roue (`useLobbyWheel`, y compris un back sans `wheel` traité comme roue active), panneau de réglages et interrupteurs (`LobbySettingsPanel`, `LobbyRecordingNotice`), départ volontaire (`leaveRoom` envoie `leave` et efface la session), redirection de `/lobby/$roomCode` sans session vers `/join?code=`, menu du compte (`AccountHeaderButton`), conseil casque en ligne (`MicTestField`), `hostStartHint`, `packCoverColor` et les manches sans règle (`rule: null`) en Son mystère et Téléphone sans fil. Les écrans de manche se testent avec `src/test/fake-page-layout.tsx` (en-tête simplifié qui garde les badges) et le lecteur audio avec `src/test/fake-audio-player.ts`.

Enregistrement de la prise (voir [enregistrement-prise.md](enregistrement-prise.md#tests)) : `startTakeRecorder` (format, clone activé, tranches, arrêt sans réponse, limite de taille, erreur), `uploadTake` (requête, nouvel essai sur `SERVER_BUSY`), `useTakeCapture` (audio exposé avec la capture PCM, prise sans `MediaRecorder`), `useImitationSubmission` (audio passé avant les features) et, en e2e, l'ordre envoi de l'audio puis `imitation_submitted`.

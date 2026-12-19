# MimicMimicParty - Front

Client web React 19 + Vite + TypeScript, géré avec Bun. Voir `README.md` pour le démarrage et les scripts.

## Commandes

- `bun dev` : serveur de développement Vite.
- `bun run build` : `tsc -b` puis build de production. **Doit passer avant toute proposition de changement.**
- `bun run check` / `bun run check:fix` : lint + format + tri des imports via Biome (lecture seule / avec correction). **Doit passer avant tout commit.**
- `bun run test` : tests unitaires Vitest. **Doit passer avant tout commit.** `bun run test:e2e` : tests de bout en bout Playwright (CI). Conventions dans `docs/features/tests.md`.

## Architecture

- Routing par fichiers avec TanStack Router : les routes vivent dans `src/routes/` (`__root.tsx` pour le layout racine, `index.tsx` pour `/`). L'arbre `src/routeTree.gen.ts` est **généré automatiquement** par le plugin Vite `@tanstack/router-plugin` (configuré dans `vite.config.ts`) : ne jamais l'éditer à la main.
- Alias d'import `@/` -> `src/` (défini dans `tsconfig.app.json` et `vite.config.ts`).
- `src/components/ui/` : composants installés via la CLI shadcn à partir de [neobrutalism.dev](https://www.neobrutalism.dev/docs) (voir `README.md`). Code généré, **exclu** du typecheck strict (`tsconfig.app.json`) et du lint Biome (`biome.json`) : ne pas le modifier à la main, repasser par la CLI.
- `src/components/custom/` : composants métier. Racine = composants partagés par plusieurs écrans (`page-layout`, `header`, `centered-page`, `page-title`, `leave-button`, `form-error-banner`, `sound-wave-bars`, `color-picker`, `player-avatar`, `pager`, `sound-dropzone`, `audio-player`, `text-field`...), un sous-dossier par feature : `home/`, `room-entry/` (créer/rejoindre une salle, dont `mic-test.tsx` piloté par `useMicLevel`, qui ne demande la permission que sur action explicite), `lobby/` (salle d'attente et `lobby-page.tsx`), `round/` (écrans de manche), `telephone/` (écrans propres au mode Téléphone arabe : attente, reveal de la chaîne, courbe de dérive), `mystery/` (écrans du mode Son mystère : attente, réponse, résultat), `wheel/` (roue des règles), `scoreboard/` (scores, résultat, classement final), `replay/` (réécoute des meilleures imitations), `submissions/` (propositions de sons des joueurs), `packs/` (packs personnels et partagés), `voice/` (chat vocal et caméra), `lab/`.
- `src/hooks/` : hooks React par domaine : `audio/`, `mic/` (`useMicrophone`, `useMicLevel`), `take/`, `realtime/` (`useWebSocket` pour la connexion temps réel et `serverNow`, compteurs liés à l'heure serveur), `lobby/` (état de la partie côté client, composé dans `use-lobby.ts`), `wheel/` (`useWheelSpin`, rotation à l'heure serveur), `room-entry/`, `voice/` (`useVoiceChat`, `useVoiceCamera`), `lab/`.
- `src/lib/` : logique pure et accès aux API par domaine : `audio/`, `mic/`, `take/`, `lobby/`, `lab/`, `room-entry/`, `ws/`, `api/`, `scoring/`, `wheel/` (catalogue des règles de la roue, géométrie et rotation), `telephone/` (vue de la chaîne, audio du reveal, courbe de dérive), `mystery/` (textes et résultats du Son mystère), `voice/` (connexion LiveKit du chat vocal, chargée à la demande, voir `docs/features/chat-vocal.md`). À la racine seulement les modules transverses (`sentry`, `paths`, `format-time`, `query-client`, `sound-features`, `utils`).
- `src/lib/utils.ts` : `cn`, seule source du helper (exigé par la CLI shadcn, alias `utils` de `components.json`, importé par `components/ui/`).
- `src/lib/audio/sound-loader.ts` : téléchargement et décodage des sons avec cache, via l'`AudioContext` partagé de `src/lib/audio/audio-context.ts`, voir `docs/features/chargement-manche.md` du dépôt parent.
- `src/lib/take/take-recorder.ts` : enregistrement de la prise avec `MediaRecorder` (format selon le navigateur), envoyé au back par `src/lib/api/takes.ts` avant `imitation_submitted`, voir `docs/features/enregistrement-prise.md`.
- `src/lib/ws/protocol.ts` : types des messages WebSocket (importe `PlayerColorId` depuis `src/lib/player-colors.ts`, palette des 8 couleurs de joueur, alignée sur `PLAYER_COLORS` de `src/game/runtime/room.ts` du back). **Doit rester synchronisé** avec `src/ws/protocol.ts` du repo back : toute modification du protocole se fait dans les deux repos, et `docs/protocole/websocket.md` du dépôt parent est mis à jour.
- `src/lib/sound-features.ts` : extraction du pitch et des attaques, copie de `src/game/scoring/features.ts` du repo back. **Doit rester synchronisé** avec lui (test de parité et régénération décrits dans `docs/features/analyse-imitation.md`).
- `src/lib/scoring/` : copie de `pitch.ts`, `rhythm.ts` et `take.ts` de `src/game/scoring/` du repo back, pour la page de test du scoring `/lab` (protégée par la clé admin du back). **Doit rester synchronisé** de la même façon (parité et régénération dans `docs/features/lab.md`).
- `src/lib/ws/socket-connection.ts` : connexion, heartbeat, reconnexion et synchro d'horloge du WebSocket, sans React ; `useWebSocket` n'en garde que l'état.
- `src/lib/sentry.ts` : init Sentry (désactivé sans `VITE_SENTRY_DSN`) et `errorReporter`, seul point d'envoi des erreurs. Les erreurs de route remontent par `defaultOnCatch` du routeur (`src/router.tsx`), les query strings sont retirées avant envoi, voir `docs/features/sentry.md`.
- Configuration via variables `VITE_*` (voir `.env.example`).
- CI GitHub Actions (`.github/workflows/ci.yml`) : exécute `biome ci .`, `bun run build` et `scripts/check-bun-version.sh` (versions de Bun alignées sur `.bun-version`) sur chaque PR et sur `dev`. Voir `docs/features/ci.md`.
- Qualité : job `quality` (couverture Vitest, jscpd, knip, Semgrep) et quality gate de `scripts/quality-report.ts` (modules dans `scripts/quality-report/`), voir `docs/features/qualite.md`.

## Organisation du code

Erreurs constatées lors de la repasse de refactoring : ne les refais pas.

- **Routes minces** : un fichier de `src/routes/` ne contient que `createFileRoute`, `validateSearch` et le rendu d'un composant de page de feature. Une route avait atteint 757 lignes en mêlant état, fetch, logique métier et UI. Le contenu va dans `components/custom/<feature>/`, l'état et les effets dans `hooks/<domaine>/`, la logique pure dans `lib/<domaine>/`.
- **Taille** : au-delà de ~150 lignes hors tests (~200 pour un fichier de test), découpe avant d'ajouter. Un fichier = une responsabilité, nommé d'après ce qu'il contient. Un test de 400 lignes se découpe par thème (`use-x.test.ts`, `use-x-reconnect.test.ts`), avec le faux partagé dans `src/test/`.
- **Pas de barrel files** : aucun `index.ts` de ré-export, `export * from`, `export { x } from`. Ils cachent le vrai emplacement des symboles et facilitent les cycles d'import. Importe le fichier qui définit le symbole. Pas d'alias ni de shim quand tu déplaces un fichier : migre tous les importeurs.
- **Pas de dossier plat** : dès que `components/custom/`, `hooks/` ou `lib/` accumule des fichiers d'un même domaine (`lobby-*`, `lab-*`, `round-*`, `mic-*`), crée le sous-dossier. Le préfixe de domaine reste dans le nom du fichier (`lobby-page.tsx`) pour garder des onglets lisibles.
- **Nommage** : fichiers en kebab-case partout, y compris les hooks (`use-web-socket.ts`, pas `useWebSocket.ts`), deux mots séparés (`page-layout`, `voice-chat`, pas `pagelayout`). Pas de nom vague (`game.tsx`, `player.tsx`, `data`, `handle*`, `utils`, `helpers`) : nomme le rôle (`listening-card`, `score-row`). Composants React en `export default`, hooks et fonctions en exports nommés.
- **Dépendances** : `lib/` ne dépend jamais de `components/` ni de `hooks/` (un type partagé vit dans `lib/`, le composant l'importe). Un hook ne dépend pas d'un composant.
- **Pas de doublon** : cherche avant de créer (`cn` existait deux fois, la barre d'ondes animée trois fois, la carte centrée six fois, le bouton « Quitter » une dizaine de fois). Réutilise `centered-page`, `page-title`, `leave-button`, `sound-wave-bars`, `round-layout`. Une copie volontaire (synchronisée avec le back) est documentée comme telle, jamais une copie accidentelle.
- **Alias `@/`** dès qu'on sort du dossier du fichier ; jamais de `../`. `./x` seulement pour un voisin direct.
- **Constantes nommées** pour les nombres et textes magiques (délais, tailles, codes d'erreur, messages), dans le module qui les utilise. Pas de drapeau figé à `true`.
- **Code mort** : supprime-le (une page `Preview.tsx` et un composant `blob.tsx` jamais importés sont restés des mois). `bun run quality:dead-code` (knip) ne doit pas signaler de nouvel export ou fichier orphelin ; n'exporte pas ce que seul le fichier utilise.
- **Un test à côté du code testé**, y compris pour la logique extraite d'un composant ou d'une route.

## Commentaires

Le code n'est pas commenté : il doit se suffire à lui-même. Par défaut, **pas de commentaire**.

- N'écris un commentaire que pour expliquer un **pourquoi** non évident : contrainte externe, contournement, choix technique surprenant, invariant à respecter.
- Pas de commentaire qui paraphrase le code, le nom d'une fonction ou d'un type (`/** Messages envoyés par le client */` au-dessus de `ClientMessage`, `// Message ignoré.` dans un `catch` vide, etc.).
- Pas de JSDoc systématique. Une JSDoc n'est utile que si elle apporte une info absente de la signature (unité, effet de bord, cas limite).
- Pas de commentaire de structure (`// Imports`, `// State`, `// Handlers`), ni de code commenté, ni de `TODO` sans ticket Jira (`TODO(SCRUM-XX): ...`).
- Pas de commentaire qui raconte l'historique d'une modification ("changé pour...", "avant on faisait..."). Ça va dans le message de commit ou la PR.
- Si un bloc semble avoir besoin d'un commentaire pour être compris, préfère d'abord renommer ou extraire une fonction (ex. `timeoutMs` plutôt que `timeout` + commentaire d'unité).
- Une règle déjà documentée dans `CLAUDE.md`, le `README.md` ou `docs/` ne se répète pas en commentaire dans le code.
- En cas de doute, supprime le commentaire.

## Documentation

Ce qui mérite d'être documenté ne va pas en commentaire dans le code mais dans un fichier Markdown :

- `docs/features/<feature>.md` : fonctionnement d'une fonctionnalité (flux, règles métier, cas limites).
- `docs/adr/NNNN-titre-court.md` : Architecture Decision Records, une décision technique par fichier (contexte, décision, conséquences), numérotés dans l'ordre (`0001-...`).

Ce qui concerne aussi le back (protocole WebSocket, fichiers synchronisés, synchro d'horloge, chargement des manches, lecture synchronisée, stack de dev complète) est documenté dans le dépôt parent [`mimicmimicparty`](https://github.com/Wiibleyde/mimicmimicparty), où ce dépôt est un submodule. Un lien vers une de ces pages est une URL GitHub absolue (`https://github.com/Wiibleyde/mimicmimicparty/blob/main/docs/...`).

Crée le dossier s'il n'existe pas. Mets à jour la doc concernée dans la même PR que le code, et ouvre une PR dans le dépôt parent si une de ses pages change.

## Style

- Code et identifiants en anglais, commentaires et documentation en français.
- Pas de tiret long, uniquement des tirets simples (`-`).
- Lint et format via Biome : `bun run check` avant de commit (`bun run check:fix` pour corriger).
- Respecte le style du code existant (nommage, structure des fichiers, idiomes).

## Git

- Branches : `feature/SCRUM-XX-description-courte`. Les PR ciblent `dev` ; `main` ne reçoit que les releases (workflow Release, voir `docs/features/release.md`).
- Ne jamais merger une PR dont le job `quality` échoue : le blocage est une convention, GitHub ne l'impose pas (voir `docs/features/qualite.md`).
- Commits au format Conventional Commits avec le ticket Jira : `feat: add X (SCRUM-XX)`.
- Titre de PR : `[SCRUM-XX] Description`.
- Pas de ligne `Co-Authored-By` ni de mention "Generated with" dans les commits et PR.
- Une PR = un ticket, garde-la petite.
- Tout ce que la CI vérifie (`.github/workflows/ci.yml`) doit passer en local avant de pousser : `./scripts/check-bun-version.sh`, `bunx biome ci .`, `bun run build`, `bun run test`, `bun run test:e2e` (Chromium requis), `bun run audit`, `bun run quality:coverage`, `quality:duplication` et `quality:dead-code`. Pas de push « pour voir si la CI passe » : regroupe les changements pour limiter le nombre de runs.
- Si tu modifies un workflow, vérifie-le en local (`actionlint` ou `act` si disponibles). Ne propose que des économies sûres (`concurrency` avec `cancel-in-progress`, `paths-ignore` pour la doc, cache des dépendances) sans affaiblir les gates.

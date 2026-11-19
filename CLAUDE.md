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
- `src/components/custom/` : composants métier propres au projet. Les pages utilisent `PageLayout`/`Header` pour la structure commune (logo, boutons d'en-tête) ; composants réutilisables ex. `room-code-input.tsx` (saisie du code de salle), `form-error-banner.tsx`, `mic-test.tsx` (test micro, piloté par le hook `useMicLevel`, ne demande la permission que sur action explicite de l'utilisateur).
- `src/hooks/` : hooks React (ex. `useWebSocket` pour la connexion temps réel et l'heure serveur `serverNow`, `useMicrophone` pour la permission et le flux micro, `useMicLevel` pour le niveau du micro, `useSoundPreload` pour le préchargement du son d'une manche).
- `src/lib/sound-loader.ts` : téléchargement et décodage des sons avec cache, via l'`AudioContext` partagé de `src/lib/audio-context.ts`, voir `docs/features/chargement-manche.md`.
- `src/lib/take-recorder.ts` : enregistrement de la prise avec `MediaRecorder` (format selon le navigateur), envoyé au back par `src/lib/api/takes.ts` avant `imitation_submitted`, voir `docs/features/enregistrement-prise.md`.
- `src/lib/ws/protocol.ts` : types des messages WebSocket. **Doit rester synchronisé** avec `src/ws/protocol.ts` du repo back : toute modification du protocole se fait dans les deux repos.
- `src/lib/sound-features.ts` : extraction du pitch et des attaques, copie de `src/game/scoring/features.ts` du repo back. **Doit rester synchronisé** avec lui (test de parité et régénération décrits dans `docs/features/analyse-imitation.md`).
- `src/lib/scoring/` : copie de `pitch.ts`, `rhythm.ts` et `take.ts` de `src/game/scoring/` du repo back, pour la page de test du scoring `/lab` (protégée par la clé admin du back). **Doit rester synchronisé** de la même façon (parité et régénération dans `docs/features/lab.md`).
- `src/lib/sentry.ts` : init Sentry (désactivé sans `VITE_SENTRY_DSN`) et `errorReporter`, seul point d'envoi des erreurs. Les erreurs de route remontent par `defaultOnCatch` du routeur (`src/router.tsx`), les query strings sont retirées avant envoi, voir `docs/features/sentry.md`.
- Configuration via variables `VITE_*` (voir `.env.example`).
- CI GitHub Actions (`.github/workflows/ci.yml`) : exécute `biome ci .`, `bun run build` et `scripts/check-bun-version.sh` (versions de Bun alignées sur `.bun-version`) sur chaque PR et sur `dev`. Voir `docs/features/ci.md`.
- Qualité : job `quality` (couverture Vitest, jscpd, knip, Semgrep) et quality gate de `scripts/quality-report.ts`, voir `docs/features/qualite.md`.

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

Crée le dossier s'il n'existe pas. Mets à jour la doc concernée dans la même PR que le code.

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

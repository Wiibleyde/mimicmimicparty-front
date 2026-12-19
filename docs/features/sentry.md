# Suivi des erreurs (Sentry)

Les erreurs du front remontent dans [Sentry](https://sentry.io) via `@sentry/react`. Le back a son propre projet Sentry (voir `docs/features/sentry.md` du repo back).

## À quoi sert Sentry

Sentry est un service en ligne qui collecte les erreurs de l'application. Quand le jeu plante chez un joueur, il reçoit l'erreur, sa stack trace (la ligne de code fautive, grâce aux source maps) et son contexte : page, navigateur, version déployée. Il regroupe les erreurs identiques, compte leurs occurrences et prévient l'équipe par e-mail à la première occurrence d'une nouvelle erreur.

Sans lui, une erreur dans le navigateur d'un joueur reste invisible tant qu'il ne la signale pas.

## Initialisation

`src/lib/sentry.ts` exporte `initSentry(router)`, appelé dans `src/main.tsx` avant le rendu. Il branche l'intégration TanStack Router : les transactions portent le nom de la route (`/lobby/$roomCode`) plutôt que l'URL.

| Variable | Rôle |
|---|---|
| `VITE_SENTRY_DSN` | DSN du projet Sentry du front. **Vide = Sentry désactivé** (dev local par défaut) |
| `VITE_SENTRY_RELEASE` | Release des événements. Dans l'image de production, c'est `APP_VERSION` (la version publiée, `X.Y.Z`), la même que `/version.json` |

L'environnement est le mode Vite (`development` avec `bun dev`, `production` pour un build). 10 % des navigations sont tracées (`tracesSampleRate`).

## Ce qui remonte

`errorReporter` (`src/lib/sentry.ts`) est le seul point d'envoi vers Sentry.

| Source | Comment |
|---|---|
| Erreur de rendu dans une route (route racine comprise) | `defaultOnCatch` du routeur (`src/router.tsx`) remonte l'erreur avec sa pile de composants, `defaultErrorComponent` affiche l'écran de repli |
| Erreur de rendu hors du routeur | `ErrorBoundary` Sentry autour de `QueryClientProvider` et `RouterProvider` dans `src/main.tsx`, même écran de repli |
| Erreur JavaScript non gérée, promesse rejetée | Capturées automatiquement par `@sentry/react` |
| Message WebSocket illisible reçu du serveur | `useWebSocket`, niveau `warning` : signe d'un protocole désynchronisé avec le back |
| Serveur WebSocket injoignable | `useWebSocket`, niveau `warning`, une fois après 5 tentatives de reconnexion (une coupure réseau ponctuelle ne remonte pas) |

L'écran de repli (`src/components/custom/error-screen.tsx`) propose de recharger la page.

## Données personnelles

Les query strings sont retirées de tout ce qui part chez Sentry (`beforeSend`, `beforeSendTransaction`, `beforeBreadcrumb` dans `src/lib/sentry.ts`) : URL de la requête, en-tête `Referer`, fil d'Ariane de navigation (`from`, `to`) et des appels réseau (`url`), attributs `url`, `url.full` et `url.query` des spans. `dataCollection` désactive aussi `urlQueryParams` et `userInfo` à la source (adresse IP, identité). Une donnée passée en query string (code de salle, et tout ce qui pourrait y être ajouté) ne quitte donc jamais le navigateur. Le token de session et le pseudo ne sont de toute façon pas dans l'URL (`sessionStorage`, voir `src/lib/lobby/session.ts`).

## Source maps

`@sentry/vite-plugin` (`vite.config.ts`) n'est actif que si `SENTRY_AUTH_TOKEN` est défini. Il génère alors des source maps `hidden`, les envoie à Sentry pour la release `VITE_SENTRY_RELEASE`, puis les supprime de `dist/` : elles ne sont jamais servies aux joueurs. Un échec de l'envoi (jeton expiré, droits insuffisants) fait échouer le build, donc la release : par défaut, le plugin le logue seulement et la release partirait avec des stack traces illisibles. Le `Dockerfile` supprime en plus tous les `.map` restants après le build, au cas où le plugin ne l'aurait pas fait.

Le bundle déployé est construit dans l'image Docker (`Dockerfile`, étape `build`). L'envoi n'a lieu que dans le job `publish` de la CI, lors d'une release : le build et les source maps envoyées sont donc ceux de l'image publiée, sous la même release. Les PR et le job `docker` construisent sans DSN ni jeton : Sentry désactivé, aucun envoi.

Le jeton passe en secret BuildKit (`sentry_auth_token`) et non en `build-arg` : il ne reste pas dans les métadonnées de l'image. À configurer dans *Settings > Secrets and variables > Actions* (dépôt ou environment `production`) :

| Nom | Type | Valeur |
|---|---|---|
| `SENTRY_AUTH_TOKEN` | Secret | Jeton d'organisation Sentry (droits `project:releases`) |
| `SENTRY_DSN` | Variable | DSN du projet front |
| `SENTRY_ORG` | Variable | Slug de l'organisation Sentry |
| `SENTRY_PROJECT` | Variable | Slug du projet front |

Sans ces valeurs, la release se publie normalement, avec Sentry désactivé.

Build local avec envoi des source maps :

```bash
docker build --build-arg VITE_SENTRY_DSN=... --build-arg SENTRY_ORG=... --build-arg SENTRY_PROJECT=... \
  --build-arg APP_VERSION=1.2.3 --secret id=sentry_auth_token,env=SENTRY_AUTH_TOKEN -t mimicmimicparty-front .
```

## Alertes

À la création du projet Sentry, garder la règle d'alerte par défaut : un e-mail pour chaque nouvelle erreur.

## CSP

Quand la CSP de l'hébergement sera posée (voir [`securite.md`](securite.md) une fois SCRUM-365 mergée), ajouter l'hôte d'ingestion Sentry du DSN (`https://oXXX.ingest.sentry.io`) à `connect-src`.

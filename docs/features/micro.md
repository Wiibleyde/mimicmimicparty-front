# Accès au micro

## Hooks

- `src/hooks/mic/use-microphone.ts` (`useMicrophone`) : permission et cycle de vie du flux micro
  (`getUserMedia` en mono, sans annulation d'écho, réduction de bruit ni gain automatique, réglages
  réellement appliqués vérifiés, voir [capture-micro.md](capture-micro.md)). Ne fait aucune analyse audio.
- `src/hooks/mic/use-mic-level.ts` (`useMicLevel`) : s'appuie sur `useMicrophone` et calcule le niveau
  en direct via la Web Audio API (`AudioContext` + `AnalyserNode`) tant qu'un flux est disponible.
  Amplitude RMS du signal temporel (`getByteTimeDomainData`) par tranche, plutôt que la magnitude
  fréquentielle : plus fiable pour une voix captée à faible niveau par un micro d'ordinateur
  portable. Un gain (`MIC_LEVEL_GAIN`) amplifie le résultat pour que les barres réagissent
  visiblement sans son très fort.
- `src/components/custom/room-entry/mic-test.tsx` : bloc "Tester le micro" de `/join` et `/create`.

- `useMicLevelListener(barCount, onLevels)` (même fichier) : la même mesure, passée à un callback à
  chaque image sans état React. L'écran de prise l'utilise pour ne pas se redessiner 60 fois par
  seconde pendant l'analyse de la voix ; `useMicLevel` garde l'état, pour `MicTest`.

## États

| État        | Signification                                                  |
| ----------- | -------------------------------------------------------------- |
| `idle`      | Aucune demande en cours, aucun flux.                           |
| `prompting` | `getUserMedia` appelé, en attente de la réponse du navigateur. |
| `granted`   | Flux disponible dans `stream`.                                 |
| `denied`    | L'utilisateur ou le navigateur a refusé la permission.         |
| `error`     | Accès impossible pour une autre raison (voir ci-dessous).      |

La demande n'est jamais déclenchée automatiquement : seul un appel explicite à `request()` (clic
"Tester") ouvre la fenêtre de permission du navigateur.

## Erreurs

`errorMessage` contient un message affichable, différent selon la cause :

| Cause                                     | État     | Message                                                               |
| ----------------------------------------- | -------- | --------------------------------------------------------------------- |
| Contexte non sécurisé                     | `error`  | L'accès au micro nécessite une connexion sécurisée (HTTPS).           |
| `navigator.mediaDevices` absent           | `error`  | Ton navigateur ne permet pas l'accès au micro.                        |
| `NotAllowedError`                         | `denied` | Accès au micro refusé. Autorise-le dans les réglages du navigateur.   |
| `NotFoundError`                           | `error`  | Aucun micro détecté. Branche un micro puis réessaie.                  |
| Autre erreur                              | `error`  | Impossible d'accéder au micro.                                        |
| Piste terminée (micro débranché, etc.)    | `error`  | Le micro s'est déconnecté. Branche-le puis réessaie.                  |

`getUserMedia` n'est exposé que dans un contexte sécurisé (HTTPS ou `localhost`). En développement,
ouvrir l'application via l'IP du réseau local en HTTP (`bun dev --host`) déclenche donc l'erreur de
contexte sécurisé : utiliser `localhost` ou un tunnel HTTPS.

## Libération du flux

- `release()` (bouton "Couper") arrête toutes les pistes (`track.stop()`) et repasse en `idle`.
- `request()` ne fait rien si le micro est déjà `granted` avec une piste vivante (le flux est réutilisé) ou si une demande est en cours (`prompting`). Sinon il libère l'éventuel flux terminé avant de redemander.
- Le flux est partagé entre tous les écrans (store au niveau du module) et **survit au démontage
  d'un composant** : le micro autorisé sur `/join` ou `/create` est réutilisé tel quel sur `/take`,
  sans nouvelle demande (Safari redemande sinon la permission à chaque `getUserMedia`).
- `setEnabled(false)` coupe la capture (`track.enabled`) sans fermer le flux : la piste reste
  `live`, donc `request()` la réutilise sans prompt. Chaque écran active la capture quand il en a
  besoin et la désactive en partant (`MicTest` tant que le micro est testé, `/take` pendant la
  prise). Le voyant du navigateur peut rester allumé : non vérifié sur Safari.
- Le flux n'est fermé (`release()`) que par « Couper » (`MicTest`) et l'arrivée sur l'accueil `/`
  (dont « Quitter » sur `/take`), ou au rechargement de la page.
- `enabled` est exposé dans l'état : `useMicLevel` n'analyse le flux que quand la piste capte, ce
  qui évite un calcul par frame pour des niveaux à 0.
- Si la piste se termine (micro débranché, permission retirée), l'état passe à `error` avec le
  message de déconnexion. Le listener `ended` est retiré à la libération.
- Une réponse de `getUserMedia` qui arrive après un `release()` ou un nouveau `request()` est
  ignorée et ses pistes sont arrêtées immédiatement, pour ne pas laisser le micro allumé.
- `useMicLevel` utilise l'`AudioContext` partagé (`src/lib/audio/audio-context.ts`), le même que le
  préchargement des sons. Son `request()` relance le contexte (`resume()`) dans le geste de
  l'utilisateur, ce que Safari exige.

## Conseil casque

Un message en ligne sous le test du micro (`MicTestField`, `src/components/custom/room-entry/mic-test-field.tsx`) recommande un casque pour que le son à imiter ne repasse pas dans le micro. Il remplace la notification (toast) d'avant : rien ne masque le bouton « Rejoindre » ou « Créer la salle », et il n'y a ni préférence mémorisée ni minuteur.

- Tant que le micro n'est pas testé, la même zone dit « Teste ton micro pour rejoindre la salle » (ou « créer la salle »).
- Une fois le micro accordé (`micTested`), elle affiche « Joue avec un casque, sinon le son à imiter repasse dans ton micro », avec une icône.
- Couvert par `mic-test-field.test.tsx` et les tests de `create-room-page` et `join-room-page`.

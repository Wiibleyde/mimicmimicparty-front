# Accès au micro

## Hooks

- `src/hooks/use-microphone.ts` (`useMicrophone`) : permission et cycle de vie du flux micro
  (`getUserMedia`). Ne fait aucune analyse audio.
- `src/hooks/use-mic-level.ts` (`useMicLevel`) : s'appuie sur `useMicrophone` et calcule le niveau
  en direct via la Web Audio API (`AudioContext` + `AnalyserNode`) tant qu'un flux est disponible.
- `src/components/custom/mic-test.tsx` : bloc "Tester le micro" de `/join` et `/create`.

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

`getUserMedia` n'est exposé que dans un contexte sécurisé (HTTPS ou `localhost`). En développement,
ouvrir l'application via l'IP du réseau local en HTTP (`bun dev --host`) déclenche donc l'erreur de
contexte sécurisé : utiliser `localhost` ou un tunnel HTTPS.

## Libération du flux

- `release()` (bouton "Couper") arrête toutes les pistes (`track.stop()`) et repasse en `idle`.
- `request()` libère d'abord un éventuel flux en cours avant de redemander.
- Au démontage du composant, les pistes sont arrêtées.
- Une réponse de `getUserMedia` qui arrive après un `release()`, un nouveau `request()` ou un
  démontage est ignorée et ses pistes sont arrêtées immédiatement, pour ne pas laisser le micro
  allumé.

# Rejoindre une salle

## Flux (D-3)

Écran `/join` (maquette Figma D-3) : le joueur saisit le code de salle (5 caractères
alphanumériques, mis en majuscule automatiquement, saisie case par case avec avance auto, collage
et retour arrière gérés nativement par `input-otp`) et son pseudo, puis teste son micro.

Le bloc micro (`src/components/custom/mic-test.tsx`, `src/hooks/use-mic-level.ts`) ne demande
l'accès au micro que sur clic explicite ("Tester") : rien ne se déclenche au chargement de la page.
Une fois autorisé, il affiche le niveau audio en direct via la Web Audio API (`AnalyserNode`) et
permet de couper le micro ("Couper"), qui relâche le flux et l'`AudioContext`. Si la permission est
refusée ou l'API indisponible, le bloc affiche un état neutre sans visualiseur.

À la soumission, le code est vérifié via `checkRoomCode` (`src/routes/join.tsx`). Si la salle
n'existe pas, l'écran affiche l'état d'erreur E-1 : les 5 cases du code passent en bordure rose
(`--main`) et un encart "Code introuvable" apparaît, avec le rappel du piège O (lettre) / 0
(chiffre). Modifier le code ou le pseudo efface immédiatement l'erreur, le joueur peut resoumettre
sans rechargement de page.

Si le code est valide, le joueur est redirigé vers `/lobby/$roomCode` (placeholder du lobby invité
D-6, pas encore implémenté) avec le pseudo en paramètre de recherche.

## Limite connue

`checkRoomCode` est un stub qui renvoie toujours `false` : le protocole WebSocket
(`src/lib/ws/protocol.ts`) ne définit pas encore de message pour vérifier une salle côté back.
Cette fonction est le seul point à brancher une fois ce message ajouté (dans les deux repos, cf.
règle de synchronisation du protocole).

## Composants réutilisables

- `src/components/custom/room-code-input.tsx` : 5 cases de code, bascule visuelle en erreur via la
  prop `error`.
- `src/components/custom/form-error-banner.tsx` : encart d'erreur générique (titre + description).
- `src/components/custom/mic-test.tsx` + `src/hooks/use-mic-level.ts` : test du niveau micro,
  activation/coupure pilotées par l'utilisateur (`start`/`stop` du hook).

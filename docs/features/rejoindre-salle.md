# Rejoindre une salle

## Flux (D-3)

Écran `/join` (maquette Figma D-3) : le joueur saisit le code de salle (5 chiffres, saisie case
par case avec avance auto, collage et retour arrière gérés nativement par `input-otp`), son
pseudo et une couleur (`ColorPicker`, même composant que `/create`), puis teste son micro. Le
code de salle pré-remplit depuis le paramètre de recherche `code` de l'URL (lien d'invitation
`/join?code=12345`).

Le bloc micro (`src/components/custom/room-entry/mic-test.tsx`, `src/hooks/mic/use-mic-level.ts`) ne demande
l'accès au micro que sur clic explicite ("Tester") : rien ne se déclenche au chargement de la page.
Une fois autorisé, il affiche le niveau audio en direct via la Web Audio API (`AnalyserNode`) et
permet de couper le micro ("Couper"), qui relâche le flux et l'`AudioContext`. Si la permission est
refusée ou l'accès impossible, le bloc affiche le message d'erreur et propose "Réessayer". Détail des
états et des erreurs dans `micro.md`. Le test est obligatoire pour rejoindre : `MicTest` remonte son
statut via `onStatusChange`, et le bouton "Rejoindre" reste désactivé tant qu'il n'est pas `granted`
(même mécanisme sur `/create`).

À la soumission, `src/lib/api/rooms.ts` appelle `POST {VITE_API_URL}/rooms/{code}/join` avec le
pseudo et la couleur choisie (voir `rooms.md` du repo back). Les erreurs serveur sont réparties
ainsi (mapping dans `src/lib/room-entry/join-errors.ts`, état du formulaire dans
`src/hooks/room-entry/use-join-room-form.ts`, page dans `src/components/custom/room-entry/join-room-page.tsx`) :

- `ROOM_NOT_FOUND` → état E-1 : les 5 cases du code passent en bordure rose (`--main`) et un
  encart "Code introuvable" apparaît. Modifier le code ou le pseudo efface immédiatement l'erreur.
- `ROOM_FULL` → écran E-2 (`room-full-screen.tsx`) : remplace tout le formulaire, pas de données
  sur l'hôte ni les joueurs dans la réponse d'erreur donc texte générique (pas de personnalisation
  façon maquette Figma).
- `GAME_STARTED` → écran E-3 (`game-started-screen.tsx`) : même traitement, remplace le
  formulaire, texte générique (pas de numéro de manche ni de pseudo d'hôte disponible côté erreur
  HTTP, contrairement à la maquette Figma). Bouton "Attendre la prochaine partie" affiché sans
  `onClick` : pas de message WS annonçant la fin de partie pour rediriger automatiquement.
- `NICKNAME_TAKEN` → erreur inline sous le champ pseudo (bordure rose + message, pas de maquette
  dédiée, suit la convention documentée du composant `Input`).
- Tout autre code (ex. `INVALID_REQUEST`) → encart générique réutilisant `FormErrorBanner` avec le
  message du back.

Si la salle est rejointe, le joueur est redirigé vers `/lobby/$roomCode` (placeholder du lobby
invité D-6, pas encore implémenté) ; le pseudo, la couleur, le `token`, le `playerId` et le
`hostId` sont stockés via `storeLobbySession` (`src/lib/lobby/session.ts`, `sessionStorage`) plutôt
que dans l'URL : D-6 les relit pour ouvrir la connexion WebSocket (`token` à usage unique, expire
en 30 s côté back).

## Vue invitation

Quand l'URL contient un `code` complet de 5 chiffres (`/join?code=12345`), `/join` affiche la
maquette D-4 "Invitation (lien)" (`join-invitation-form.tsx`) : badge "Invitation", code de la salle,
pseudo (`pseudo-field.tsx`, partagé avec le formulaire classique) et test micro, sans saisie du code
ni choix de couleur. Le bouton "Rejoindre la partie" reste désactivé tant que le micro n'est pas
testé, avec l'aide "Teste ton micro pour pouvoir rejoindre la salle.". Le bouton "← Retour" du header
ramène à l'accueil.

Si le code n'existe pas (`ROOM_NOT_FOUND`), l'encart devient "Lien invalide" ("Ce lien n'est plus
valide. Demande un nouveau lien à l'hôte.") puisqu'il n'y a pas de champ code à corriger.

Le prénom de l'hôte, les avatars et le nombre de joueurs de la maquette ne sont pas affichés : le
back n'expose pas encore d'endpoint d'infos de salle, c'est l'objet de SCRUM-375.

## Limites connues

- Vue invitation : la couleur du joueur est forcée à `chart-1` (pas de sélecteur dans la maquette
  D-4), donc tous les invités par lien ont la même couleur.
- Les écrans E-2/E-3 affichent un texte générique au lieu du contenu personnalisé de la maquette
  Figma (prénom de l'hôte, liste des joueurs, numéro de manche) : cette donnée n'existe pas dans
  le corps d'erreur HTTP (`{ error: { code, message } }`), seulement dans les réponses `201` de
  succès.
- Le nœud Figma E-4 ("Micro refusé") n'est pas implémenté ici : son bouton ("Créer la salle")
  indique qu'il appartient à l'écran de création de salle, pas à `/join`.
- `/lobby/$roomCode` (D-5/D-6, voir `lobby-hote.md`/`lobby-invite.md`) ouvre une vraie connexion
  WebSocket avec `token` et affiche la liste de joueurs reçue en temps réel (`players_updated`).

## Composants réutilisables

- `src/components/custom/room-entry/room-code-input.tsx` : 5 cases de code (chiffres uniquement), bascule
  visuelle en erreur via la prop `error`.
- `src/components/custom/form-error-banner.tsx` : encart d'erreur générique (titre + description).
- `src/components/custom/room-entry/room-full-screen.tsx`, `game-started-screen.tsx` : écrans de remplacement
  E-2/E-3, structure de carte identique à celle du formulaire `/join`.
- `src/components/custom/room-entry/mic-test.tsx` + `src/hooks/mic/use-mic-level.ts` : test du niveau micro,
  activation/coupure pilotées par l'utilisateur (`request`/`release` de `useMicrophone`).
- `src/lib/api/rooms.ts` : client HTTP `joinRoom`, typé d'après `rooms.md`/`http-api.md` du repo
  back.

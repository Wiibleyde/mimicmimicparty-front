# Rejoindre une salle

## Flux en 3 étapes (D-3)

Écran `/join`, une étape à la fois dans la même carte, avec un indicateur "1. Salle · 2. Profil ·
3. Micro" (`join-step-indicator.tsx`). La touche Entrée valide l'étape courante ("Continuer"), le
bouton "← Précédent" revient à l'étape d'avant en gardant ce qui a été saisi.

1. **Salle** (`join-code-step.tsx`) : code à 5 chiffres (saisie case par case avec avance auto,
   collage et retour arrière gérés nativement par `input-otp`). "Continuer" appelle
   `GET {VITE_API_URL}/rooms/{code}` (`fetchRoomPreview` de `src/lib/api/rooms.ts`, voir `rooms.md`
   du repo back) : un code inconnu, une salle pleine ou une partie lancée sont signalés dès
   cette étape, avant de demander pseudo et micro.
2. **Profil** (`join-profile-step.tsx`) : rappel de la salle ("Salle 12345 de Alice · 3/8
   joueurs"), pseudo et couleur. Les couleurs déjà portées dans la salle sont désactivées et
   marquées d'une ×, la couleur proposée par défaut est la première libre de la palette
   (`firstFreeColor` de `src/lib/player-colors.ts`). Un pseudo déjà pris (sans tenir compte de la
   casse) est refusé sur place, sans appel au back.
3. **Micro** (`join-mic-step.tsx`) : rappel du pseudo et de la couleur choisis, puis test du
   micro. Le bloc micro (`src/components/custom/room-entry/mic-test.tsx`,
   `src/hooks/mic/use-mic-level.ts`) ne demande l'accès au micro que sur clic explicite
   ("Tester"). Une fois autorisé, il affiche le niveau audio en direct via la Web Audio API
   (`AnalyserNode`) et permet de couper le micro ("Couper"), qui relâche le flux et
   l'`AudioContext`. Si la permission est refusée ou l'accès impossible, le bloc affiche le message
   d'erreur et propose "Réessayer". Détail des états et des erreurs dans `micro.md`. Le bouton
   "Rejoindre la partie" reste désactivé tant que le statut n'est pas `granted` (même mécanisme
   sur `/create`). Le micro autorisé reste partagé (`use-microphone.ts`) : revenir au profil puis
   à l'étape micro ne redemande pas le test.

"Rejoindre la partie" appelle `POST {VITE_API_URL}/rooms/{code}/join` avec le pseudo et la
couleur. L'aperçu de l'étape 1 ne réserve rien : la salle peut changer entre-temps. Les erreurs
serveur, de l'aperçu comme de la jonction, sont réparties ainsi (mapping dans
`src/lib/room-entry/join-errors.ts`, état et étapes dans `src/hooks/room-entry/use-join-room-form.ts`,
page dans `src/components/custom/room-entry/join-room-page.tsx`) :

- `ROOM_NOT_FOUND` → retour à l'étape 1, état E-1 : les 5 cases du code passent en bordure rose
  (`--main`) et un encart "Code introuvable" apparaît. Modifier le code efface l'erreur.
- `ROOM_FULL` → écran E-2 (`room-full-screen.tsx`) : remplace tout le formulaire, texte générique.
- `GAME_STARTED` → écran E-3 (`game-started-screen.tsx`) : même traitement, texte générique.
  Bouton "Attendre la prochaine partie" affiché sans `onClick` : pas de message WS annonçant la fin
  de partie pour rediriger automatiquement.
- `NICKNAME_TAKEN` → retour à l'étape 2, erreur inline sous le champ pseudo.
- `COLOR_TAKEN` → retour à l'étape 2, erreur sous les couleurs ; l'aperçu est rechargé pour
  désactiver la couleur prise entre-temps.
- Tout autre code (ex. `INVALID_REQUEST`) ou serveur injoignable → encart `FormErrorBanner` sur
  l'étape courante.

Si la salle est rejointe, le joueur est redirigé vers `/lobby/$roomCode` ; le pseudo, la couleur,
le `token`, le `playerId` et le `hostId` sont stockés via `storeLobbySession`
(`src/lib/lobby/session.ts`, `sessionStorage`) plutôt que dans l'URL : le lobby les relit pour
ouvrir la connexion WebSocket (`token` à usage unique, expire en 30 s côté back).

## Vue invitation

Quand l'URL contient un `code` complet de 5 chiffres (`/join?code=12345`, maquette D-4), la page
affiche le badge "Invitation" et vérifie le code dès l'ouverture : le joueur arrive directement à
l'étape 2, sans saisir le code, et ne peut pas revenir à l'étape 1. Le bouton "← Retour" du header
ramène à l'accueil.

Si le code n'existe pas (`ROOM_NOT_FOUND`), la page reste sur l'étape 1 avec l'encart "Lien
invalide" ("Ce lien n'est plus valide. Demande un nouveau lien à l'hôte."), et le code peut être
corrigé.

## Couleurs

8 couleurs (`chart-1` à `chart-8`, `src/lib/player-colors.ts`, variables `--chart-6` à `--chart-8`
ajoutées dans `src/index.css`) pour 8 places : chaque joueur de la salle a la sienne, le back
refuse une couleur déjà prise (`COLOR_TAKEN`). Une couleur se libère quand son joueur quitte la
salle.

## Limites connues

- Les écrans E-2/E-3 affichent un texte générique au lieu du contenu personnalisé de la maquette
  Figma (prénom de l'hôte, liste des joueurs, numéro de manche) : le corps d'erreur HTTP
  (`{ error: { code, message } }`) ne contient pas ces données.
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
- `src/lib/api/rooms.ts` : client HTTP `fetchRoomPreview` et `joinRoom`, typé d'après
  `rooms.md`/`http-api.md` du repo back.

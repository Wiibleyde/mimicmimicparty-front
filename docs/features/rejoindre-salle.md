# Rejoindre une salle

## Flux (D-3)

Écran `/join` (maquette Figma D-3) : le joueur saisit le code de salle (5 caractères
alphanumériques, mis en majuscule automatiquement, saisie case par case avec avance auto, collage
et retour arrière gérés nativement par `input-otp`) et son pseudo, puis teste son micro.

Le bloc micro (`src/components/custom/mic-test.tsx`, `src/hooks/use-mic-level.ts`) demande l'accès
au micro et affiche le niveau audio en direct via la Web Audio API (`AnalyserNode`). Si la
permission est refusée ou l'API indisponible, le bloc bascule sur un état neutre sans visualiseur.

À la soumission, le joueur est redirigé vers `/lobby/$roomCode` (placeholder du lobby invité D-6,
pas encore implémenté) avec le pseudo en paramètre de recherche.

## Emplacement de l'état d'erreur (E-1)

Le formulaire réserve l'affichage de l'erreur "Code introuvable" (bordure rose sur les cases du
code + encart `FormErrorBanner`), mais ne déclenche aucune vérification de salle pour l'instant :
c'est le périmètre du ticket SCRUM-348, qui vient brancher la logique de validation sur l'état
`error` déjà en place ici.

## Composants réutilisables

- `src/components/custom/room-code-input.tsx` : 5 cases de code, bascule visuelle en erreur via la
  prop `error`.
- `src/components/custom/form-error-banner.tsx` : encart d'erreur générique (titre + description).
- `src/components/custom/mic-test.tsx` + `src/hooks/use-mic-level.ts` : test du niveau micro.

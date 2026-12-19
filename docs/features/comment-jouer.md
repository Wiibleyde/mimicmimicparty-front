# Comment jouer ?

Popup déclenchée par le bouton "Comment jouer ?" du header de la home, via le composant
`HowToPlayDialogContent` (`src/components/custom/home/how-to-play-dialog.tsx`), rendu dans un `Dialog`
de base-ui.

## Contenu

- 4 étapes (Écoute, Imite, La note, La roue), chacune avec une icône dédiée (`public/how-to-play/`),
  un numéro et une description.
- Bandeau "Les sabotages" listant les 5 sabotages de la roue (Saturé, Écho, Pitch, Découpé, Pet)
  via le composant `Badge`, lus dans `SABOTAGE_RULES` (`src/lib/wheel/wheel-rules.ts`, voir
  [roue.md](roue.md)).
- CTA "Compris" (ferme la popup) et "Créer une salle" (navigue vers `paths.createRoom`).

## Responsive

- **Desktop (`lg:` et plus)** : modal centrée, grille 4 colonnes pour les étapes, bandeau meta
  (joueurs, durée, micro requis, confidentialité voix) et phrase de conclusion visibles.
- **Mobile** : feuille ancrée en bas de l'écran (poignée de glisser, coins arrondis en haut
  uniquement), étapes empilées en lignes icône + texte, descriptions raccourcies, pas de bandeau
  meta ni de phrase de conclusion, CTA "Créer une salle" affiché avant "Compris".

Le nombre de joueurs affiché ("2 à 8 joueurs") reste aligné avec le reste de l'app (badge de la
home, mode de jeu du lobby), même si la maquette Figma mentionne "1 à 5 joueurs".

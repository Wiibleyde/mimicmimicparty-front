# Spectateur (écran G-3 « <joueur> se lance… »)

## Fonctionnement

L'écran `/spectate` s'affiche pour les joueurs qui attendent pendant la prise d'un autre joueur. Il est composé de :

- `SpectatorScreen` (`src/components/custom/round/spectator-screen.tsx`) : écran présentationnel (initiale du joueur actif dans sa couleur, titre « <joueur> se lance… », badge du sabotage actif, waveform de la prise en cours, message d'aide).
- `Waveform` : la partie déjà jouée de la prise s'affiche en couleur (`bg-chart-3`), le reste en gris. Cette progression sert d'indicateur d'enregistrement, avec le badge « En train » du joueur actif dans le panneau des scores. Les niveaux reçus sont entre 0 et 1, mis à l'échelle sur une hauteur de 76 px.
- `Score` et `VoiceChat` : panneau des scores partagé avec les autres écrans de partie. Sur mobile, le chat vocal passe sous l'écran en version compacte.

## Règles

- Le badge « Sabotage actif » et la mention « avec son sabotage » n'apparaissent que si un sabotage est actif.
- Le chat vocal et le micro du spectateur sont coupés jusqu'à la fin de la prise. Sur ordinateur, le rappel est dans le message d'aide ; sur mobile, dans le bandeau du chat vocal.

## Brancher l'API

Le joueur actif, les scores, le sabotage, les niveaux et la progression sont mockés dans `src/routes/spectate.tsx`. Le flux en direct de la prise est l'objet de SCRUM-373 : les niveaux reçus alimenteront `levels` et `progress`.

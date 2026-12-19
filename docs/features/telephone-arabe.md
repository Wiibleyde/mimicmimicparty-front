# Téléphone sans fil (SCRUM-130)

Mode de jeu où chaque joueur imite l'imitation du joueur précédent, puis où la chaîne entière est comparée au son original. Flux de bout en bout et règles côté serveur : [`telephone-arabe.md`](https://github.com/Wiibleyde/mimicmimicparty/blob/main/docs/features/telephone-arabe.md) du dépôt parent ; messages et champs `round.mode` / `round.chain` : [`websocket.md`](https://github.com/Wiibleyde/mimicmimicparty/blob/main/docs/protocole/websocket.md).

## Choix du mode dans le lobby (SCRUM-133)

- `lobby-game-mode-panel.tsx` (hôte) propose les quatre modes, dont « Classique », « Téléphone sans fil » et « Son mystère ». Le catalogue des cartes (libellé, description, nombre de joueurs) est dans `src/lib/lobby/game-modes.ts`.
- Le mode vit dans `useLobbyMode` (`src/hooks/lobby/use-lobby-mode.ts`) : un clic envoie `update_settings { mode }` (sans `packIds`, qui ne change pas), et chaque `settings_updated` (aussi reçu à la connexion et à la reconnexion) remplace le mode affiché. `useLobbyPacks` n'envoie de son côté que `{ packIds }`.
- Les invités voient le mode choisi dans `lobby-game-mode-summary.tsx`.
- Choisir un mode remet le nombre de manches à celui du mode (`modeDefaultRounds` : 3 en classique, 2 en Téléphone sans fil, comme `rounds` des modes du back).
- « Lancer la partie » reste grisé en Téléphone sans fil sous 3 joueurs, avec l'explication sous le bouton (`modeStartBlocker`). Si le serveur refuse quand même (`NOT_ENOUGH_PLAYERS`, salle vidée entre-temps), le bandeau d'erreur affiche le message du back (« Il faut au moins 3 joueurs pour ce mode de jeu »).

Le nom « Téléphone sans fil » remplace « Téléphone sans fil » dans l'interface ; l'identifiant du mode (`telephone`), le nom de ce fichier et les URL ne changent pas. Quand la roue est désactivée, `round.rule` vaut `null` : l'original est joué sans sabotage (voir [roue.md](roue.md#réglage-du-lobby)). Le détail d'un maillon de la chaîne se lit « Imite … » (en cours) puis « A imité … », avec son score « 11/100 » et un bouton de réécoute à icône.

## Déroulé d'une manche (SCRUM-134, SCRUM-135)

- **Roue** : inchangée. L'ordre de la chaîne, tiré dès l'entrée en `wheel`, s'affiche sous la roue (« Ordre de la chaîne : A → B → C »).
- **Joueur actif** (`chain.activePlayerId` = soi) : il voit les écrans de la manche classique.
  - `loading` : préchargement de `chain.sourceUrl` par `useSoundPreload`, puis `ready { roundId }`. `RoundLoadingScreen` passe en mode `solo` : pas de compteur de joueurs prêts, et le texte prévient que le tour sera passé si le son n'arrive pas à temps. La clé du cache de `soundLoader` est `soundId` pour le son original et `take:<roundId>:<sourcePlayerId>` pour une prise, pour ne jamais confondre deux prises d'une même manche.
  - `listening` : lecture à `startAt`. Le sabotage de la roue ne s'applique que si la source est le son original.
  - `imitating` : écran de prise habituel, envoi de l'audio puis `imitation_submitted`. La courbe de hauteur de référence n'est affichée que si le joueur a écouté l'original.
  - La logique est dans `deriveRoundView` (`src/lib/lobby/round-view.ts`).
- **Autres joueurs** : `ChainWaitingScreen` (`src/components/custom/telephone/`) en `loading`, `listening` et `imitating`. Il affiche ce que fait le joueur actif (« Bob écoute la prise de Alice… », « Bob imite… »), le compte à rebours jusqu'à `deadline`, la chaîne dans l'ordre avec le statut de chaque maillon (en attente, en cours, prise envoyée, manqué) et le joueur actif mis en avant, plus un rappel de son propre tour. Ils ne chargent ni ne jouent jamais `sourceUrl`, et n'envoient pas `ready`.
- Un joueur présent dans `round.skippedIds` voit lui aussi l'écran d'attente : l'écran « Le son n'a pas chargé à temps » est réservé au mode classique.
- `NOT_YOUR_TURN` est traité comme un refus de soumission (`isSubmissionRefusal`) : signalé à Sentry, sans message à l'écran.

## Reveal (SCRUM-136)

- En `reveal`, `LobbyRevealView` affiche `ChainRevealScreen` quand `round.chain` existe : score de la prise révélée « par rapport à » ce que le joueur a écouté (bonus de la roue à côté), **courbe de dérive** (`DriftCurveChart`) et chaîne avec, pour chaque maillon déjà révélé, son score par rapport à l'original et au maillon précédent.
- La courbe part de l'original (100) puis suit `originalScore` de chaque maillon révélé, dans l'ordre de la chaîne. L'axe horizontal compte tous les maillons à révéler (`revealOrder`) dès le début du reveal, pour que les points ne bougent pas d'une étape à l'autre (`driftCurve`, `src/lib/telephone/drift-curve.ts`).
- Lecture automatique (`useAudioSequence`) : pour le premier maillon révélé, le son original puis la prise ; ensuite la prise seule (`chainRevealAudio`). Chaque maillon révélé a un bouton « Réécouter » pour sa prise.
- Coup de cœur et compte à rebours vers l'étape suivante comme en classique.
- En `results`, l'écran d'intermission garde la courbe et la chaîne complète avec les scores.

## Cas limites

- Maillon manqué (pas prêt, pas de prise, joueur parti) : affiché « Manqué », absent de la courbe ; le joueur suivant écoute la même source.
- Aucun maillon réussi : la courbe ne montre que l'original.
- Prise absente sur le serveur : pas de lecture automatique ni de bouton « Réécouter » pour ce maillon ; le serveur ne s'en sert pas comme source.
- Joueur parti après avoir joué : son maillon n'est pas révélé, affiché « Parti ». L'axe de la courbe compte les maillons de `revealOrder`, pas tous les maillons réussis.
- Autoplay bloqué par le navigateur : les boutons « Réécouter » restent utilisables.

# Chat vocal

Les joueurs d'une salle se parlent entre les manches, par un serveur LiveKit. Flux complet, règles par phase et mise en production : [`chat-vocal.md`](https://github.com/Wiibleyde/mimicmimicparty/blob/main/docs/features/chat-vocal.md) du dépôt parent. Côté serveur : [`chat-vocal.md`](https://github.com/Wiibleyde/mimicmimicparty-back/blob/develop/docs/features/chat-vocal.md) du back.

## Fichiers

- `src/lib/voice/voice-connection.ts` : connexion au salon LiveKit, publication du micro, lecture des autres. Sans React. Seul fichier qui importe `livekit-client`, avec un `import()` : la bibliothèque n'est téléchargée qu'au premier clic sur "Rejoindre le vocal".
- `src/hooks/voice/use-voice-chat.ts` : état affiché (connexion, micro, erreurs, joueurs qui parlent, volumes). Utilisé par `LobbyPage`, donc gardé d'une phase à l'autre ; quitter la salle déconnecte.
- `src/hooks/lobby/use-lobby-voice.ts` : ce que la salle dit du vocal (`voice_state`).
- `src/components/custom/voice/` : `VoiceDock`, posé en bas à gauche du lobby et des manches.
- `src/components/custom/round/voice-chat.tsx` : encart "Chat vocal" des écrans de manche. Il suit l'état réel par `VoiceOpenContext` et disparaît si le vocal n'est pas configuré ; hors d'une salle (pages de démonstration), il garde ses propriétés.

## Rejoindre (SCRUM-237)

Le back n'envoie `voice_state { open }` que si le chat vocal est configuré : sans ce message, rien ne s'affiche. Un clic demande un jeton (`POST /voice/token`) puis ouvre la connexion, micro coupé. Le micro n'est demandé qu'au clic sur "Micro coupé".

| Panne                        | Effet                                                                    |
| ---------------------------- | ------------------------------------------------------------------------ |
| Jeton refusé par le back     | Son message est affiché                                                  |
| LiveKit injoignable          | "Le chat vocal ne répond pas", bouton pour réessayer                     |
| Connexion perdue pour de bon | "Chat vocal interrompu", bouton pour revenir                             |
| Micro refusé                 | Message de `useMicrophone`, le joueur reste connecté et entend les autres |
| Son bloqué par le navigateur | Bouton "Activer le son"                                                  |

Dans tous les cas la partie continue.

## Micro : un seul flux

Le vocal publie une copie (`track.clone()`) de la piste brute de `useMicrophone`, celle de la prise : le micro n'est ouvert qu'une fois et l'arrêt de la copie ne touche pas à l'enregistrement. La copie existe seulement si le joueur a ouvert son micro, si la parole est ouverte et si LiveKit lui donne le droit de publier. Dès qu'une de ces conditions tombe, elle est arrêtée tout de suite, sans attendre le réseau.

La piste est brute, donc sans annulation d'écho (voir [capture-micro.md](capture-micro.md)) : sans casque, les autres peuvent s'entendre en retour.

Les autres joueurs sont aussi coupés à la lecture pendant les phases fermées, au cas où le serveur tarderait à retirer un droit.

## Pendant la partie (SCRUM-238)

- Le bouton micro ouvre ou coupe son propre micro. L'état est gardé d'une manche à l'autre : un micro ouvert se tait pendant une phase fermée et reprend tout seul.
- Le bouton "Joueurs du chat vocal" liste les autres joueurs, chacun avec "Ne plus entendre" et un volume. Ces réglages ne concernent que l'appareil, et durent jusqu'à la sortie de la salle. iOS ignore le volume d'un élément audio : le curseur n'y a pas d'effet sauf à zéro, qui coupe bien le joueur.
- Les joueurs qui parlent (`ActiveSpeakersChanged` de LiveKit) apparaissent à côté du micro, et leur avatar est entouré dans le lobby. L'animation est retirée si le système demande moins d'animations.
- L'hôte, un modérateur ou un administrateur présent dans la salle peut "Couper pour tous" (`PUT /voice/players/{id}/mute`). `players_updated` porte `voiceMuted` : le joueur coupé voit "Micro bloqué".

## Phases et réglage de l'hôte (SCRUM-239)

Le back décide si la parole est ouverte et l'annonce par `voice_state` avant chaque phase ; le front ne recalcule pas la règle. Phase fermée : la copie du micro est arrêtée, les autres sont coupés à la lecture et le bouton affiche "Micro en pause". À la réouverture, tout reprend sans action du joueur, avec les mêmes volumes.

L'hôte choisit "Désactivé", "Entre les manches" (défaut) ou "Toujours" dans le lobby (`voice-mode-selector.tsx`, `update_settings { voiceChatMode }`). Le choix est visible seulement si le vocal est configuré. "Désactivé" déconnecte tout le monde et retire le dock. "Toujours" ouvre aussi la roue et le vote du public, jamais l'écoute, l'imitation ni le reveal.

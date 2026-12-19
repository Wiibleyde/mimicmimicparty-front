# Chat vocal et caméra

Les joueurs d'une salle se parlent entre les manches, par un serveur LiveKit. Flux complet, règles par phase et mise en production : [`chat-vocal.md`](https://github.com/Wiibleyde/mimicmimicparty/blob/main/docs/features/chat-vocal.md) du dépôt parent. Côté serveur : [`chat-vocal.md`](https://github.com/Wiibleyde/mimicmimicparty-back/blob/develop/docs/features/chat-vocal.md) du back.

## Fichiers

- `src/lib/voice/voice-connection.ts` : connexion au salon LiveKit, publication du micro et de la caméra, abonnements, lecture des autres. Sans React. Seul fichier qui importe `livekit-client`, avec un `import()` : la bibliothèque n'est téléchargée qu'au premier clic sur "Rejoindre le vocal".
- `src/lib/voice/track-publisher.ts` : publie une copie d'une piste (micro ou caméra) quand elle est permise, l'arrête sinon.
- `src/lib/voice/camera.ts` et `src/hooks/voice/use-camera.ts` : ouverture de la caméra, liste des appareils, messages d'erreur. `use-voice-camera.ts` la relie à la salle (état partagé, tour, caméras masquées).
- `src/hooks/voice/use-voice-chat.ts` : état affiché (connexion, micro, erreurs, joueurs qui parlent, volumes). Utilisé par `LobbyPage`, donc gardé d'une phase à l'autre ; quitter la salle déconnecte.
- `src/hooks/lobby/use-lobby-voice.ts` : ce que la salle dit du vocal (`voice_state`).
- `src/components/custom/voice/` : `VoiceDock`, posé en bas à gauche du lobby et des manches ; `CameraTile`, l'image du joueur dont c'est le tour, placée sous l'en-tête par `PageLayout` (`CameraSlotContext`) et qui reste visible au défilement.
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

## Caméra (SCRUM-240, SCRUM-241, SCRUM-242)

Facultative, éteinte par défaut, et seulement une fois dans le vocal. Le bouton caméra du dock ouvre un panneau qui dit qui la verra, puis "Activer ma caméra" demande la permission. Permission refusée ou caméra absente : un message, et la partie continue. Le panneau permet ensuite de choisir l'appareil.

- Capture en 640x480 à 15 images par seconde, 854x480 au plus. Publiée dans le même salon que la voix, en deux couches (simulcast) : 640x480 et 320x240.
- La couper arrête la piste elle-même, donc le voyant de l'appareil s'éteint. Quitter le vocal ou le réglage "Désactivé" font de même. Entre deux tours, elle reste ouverte sur l'appareil mais rien n'est envoyé.
- Le back désigne le seul joueur montré (`voice_state.cameraPlayerId`) : reveal, plus l'imitation en Téléphone arabe, jamais en Son mystère. Le front s'abonne aux micros et à cette seule caméra (`autoSubscribe: false`), et vérifie le type et la source de chaque piste.
- `CameraTile` apparaît seulement si au moins un joueur a allumé sa caméra. Sans image, elle montre l'avatar et la raison : "Sans caméra", "Caméra masquée", "En attente de l'image" ou "Connexion trop faible : pas de vidéo".
- Connexion faible (`ConnectionQuality` `Poor` ou `Lost`) : la vidéo est abandonnée jusqu'au tour suivant, la voix reste.
- "Masquer" désabonne de la caméra d'un joueur, pour soi seul. Le choix est gardé avec la session de la salle, donc aussi après un rechargement.
- "Signaler" envoie `POST /rooms/{code}/reports` avec `camera: true` et le motif `OTHER`, sans aucune image, et masque la caméra. Le signalement arrive dans la file admin avec le type "Caméra" ([admin-signalements.md](admin-signalements.md)).

Il n'existe pas de page de conditions d'utilisation dans le projet, seulement la case à cocher de l'inscription : l'information sur la caméra est donnée dans le panneau.

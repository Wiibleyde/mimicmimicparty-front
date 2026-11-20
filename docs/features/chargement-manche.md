# Lancement de la partie et chargement des manches (SCRUM-38)

Avant chaque manche, chaque joueur télécharge et décode le son, puis prévient le serveur qu'il est prêt. La manche ne démarre que quand tout le monde est prêt, ou au bout de 15 s côté serveur, pour que personne ne soit retardé par le réseau au moment d'écouter. Côté back, voir `docs/features/round-loading.md`.

## Flux

1. L'hôte clique sur « Lancer la partie » dans le lobby : le front envoie `start_game` avec `payload.rounds` (nombre de manches choisi par l'hôte, voir `lobby-hote.md`) et le bouton passe en « Lancement… ».
2. Le serveur répond `game_started`, puis `phase_changed` (`loading`) avec la manche : `round.id`, `round.index`, `round.total`, `round.soundId` et `round.soundUrl`.
3. Tous les joueurs passent sur l'écran de chargement (`RoundLoadingScreen`) et le son est préchargé (`useSoundPreload`).
4. Une fois le son décodé, le front envoie `ready { roundId }`. Il le renvoie à la reconnexion, le serveur ignore les doublons.
5. `ready_progress { ready, total }` met à jour la barre « x joueurs prêts sur N ».
6. Quand tout le monde est prêt (ou au délai maximum), le serveur envoie `phase_changed` (`listening`) : le front passe sur l'écran d'écoute (`RoundListeningScreen`) et lance la lecture synchronisée du son, voir [lecture-synchronisee.md](lecture-synchronisee.md) (SCRUM-39). Le serveur n'envoie pas de `ready_progress` final, le décompte est donc masqué une fois la manche démarrée.

À l'expiration du délai, les joueurs pas prêts sont exclus du round : leurs ids sont dans `round.skippedIds`, et leurs `imitation_submitted` et `playback_started` sont refusés avec l'erreur `PLAYER_SKIPPED`. En `listening` et `imitating`, un joueur exclu voit un écran d'attente au lieu de G-1/G-2 et le son ne lui est pas joué, voir [manche-g1-g2.md](manche-g1-g2.md#joueur-exclu-de-la-manche).

L'écran de chargement s'affiche dans la page du lobby (`src/components/custom/lobby/lobby-page.tsx`) (`/lobby/$roomCode`) : le WebSocket y reste ouvert, et le token de connexion est à usage unique côté back.

## Préchargement

- `src/lib/audio/sound-loader.ts` : `fetch`, puis `arrayBuffer`, puis `decodeAudioData`. Les buffers décodés sont gardés en cache par `soundId` (`Map<soundId, Promise<AudioBuffer>>`) : deux demandes du même son partagent le même téléchargement.
- Chaque téléchargement est interrompu après 15 s, ce qui compte comme une erreur réseau. Une erreur réseau ou une réponse 5xx est retentée 2 fois (après 500 ms puis 1 s). Une réponse 4xx ou un fichier illisible échoue tout de suite. Un échec est retiré du cache, pour pouvoir réessayer.
- `soundUrl` est un chemin relatif (`/sounds/{id}/playback.mp3`), préfixé par `VITE_API_URL` (`src/lib/api/url.ts`). Le back autorise le CORS depuis l'origine du front.
- Le son est décodé par un `AudioContext` partagé (`src/lib/audio/audio-context.ts`). `decodeAudioData` rééchantillonne le son à la fréquence du contexte qui le décode (souvent 48 kHz, quand le fichier est en 44,1 kHz) : la lecture (SCRUM-39) devra utiliser ce même contexte. Créé hors geste utilisateur, le contexte démarre suspendu, ce qui n'empêche pas de décoder ; il faudra le reprendre (`resume()`) avant de jouer.
- Une manche sans son (`soundUrl` à `null`) est considérée comme chargée.

## Écran de chargement

| État                                    | Message                                                                                  |
| --------------------------------------- | ---------------------------------------------------------------------------------------- |
| Téléchargement en cours                 | « Chargement du son… »                                                                   |
| Toujours en cours après 5 s             | « Le chargement prend plus de temps que prévu. La manche démarrera quand même… »         |
| Son prêt                                | « Son prêt. On attend les autres joueurs… »                                              |
| Échec                                   | Alerte « Impossible de charger le son » avec un bouton « Réessayer », signalée à Sentry  |
| Manche démarrée (`phase` ≠ `loading`)   | « C'est parti ! », sans décompte                                                         |

## Refus du lancement

Les erreurs renvoyées après `start_game` s'affichent dans un bandeau « Impossible de lancer la partie » au-dessus du bouton, qui redevient cliquable :

| `error.code`           | Message affiché                                                    |
| ---------------------- | ------------------------------------------------------------------ |
| `NOT_ENOUGH_SOUNDS`    | Message du serveur suivi de « Réduis le nombre de manches. » (« Pas assez de sons actifs dans le catalogue : 2 pour 3 nécessaires. Réduis le nombre de manches. ») |
| `PLAYERS_NOT_READY`    | « Tous les joueurs ne sont pas encore prêts. »                     |
| `NOT_HOST`             | « Seul l'hôte peut lancer la partie. »                             |
| `GAME_ALREADY_STARTED` | « La partie est déjà lancée. »                                     |
| `INTERNAL_ERROR`       | « Le serveur n'a pas pu lancer la partie. Réessaie dans un instant. » |

## Limites

- Après l'écoute, l'écran reste sur l'écran de chargement (« C'est parti ! ») jusqu'au chargement de la manche suivante, y compris en fin de partie : les écrans de prise, de résultat et de classement sont branchés par d'autres tickets (SCRUM-51...).
- Une reconnexion pendant la partie échoue, comme dans le lobby : le token WebSocket est à usage unique (voir `connexion-perdue.md`).

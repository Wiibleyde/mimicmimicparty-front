# Replay des meilleures imitations (SCRUM-226)

En fin de partie, l'écran G-6 ([classement-final.md](classement-final.md)) propose de réécouter les meilleures imitations, chacune après son original. Le choix des prises et leur conservation sont côté back (`takes.md` du repo back). Flux complet : [replay.md du dépôt parent](https://github.com/Wiibleyde/mimicmimicparty/blob/main/docs/features/replay.md).

| Fichier                                           | Rôle                                                              |
| ------------------------------------------------- | ----------------------------------------------------------------- |
| `src/hooks/lobby/use-lobby-replay.ts`             | prises reçues, état de lecture, accord de conservation             |
| `src/hooks/replay/use-replay-playback.ts`         | chargement des deux sons, lecture et position                     |
| `src/lib/audio/replay-playback.ts`                | enchaînement des sons sur l'horloge du serveur                    |
| `src/components/custom/replay/`                   | liste, lecteur et courbes                                         |
| `src/components/custom/lobby/lobby-recording-notice.tsx` | information et accord dans le lobby                         |

## Lecteur

- La liste donne la manche, le joueur et la note de chaque prise. Les prises d'un joueur parti sont masquées ; sans prise, le panneau n'apparaît pas.
- Choisir une prise ou le bouton suivant la charge sans la lancer : « Lecture » joue le son original puis l'imitation. « Pause » garde la position. À la fin, « Lecture » reprend au début.
- Les deux courbes de hauteur sont superposées avec `PitchCurve` ([pitch-direct.md](pitch-direct.md)). Elles sont extraites des sons dans le navigateur, le protocole ne les transporte pas.
- Les prises ont leur propre cache audio, libéré avec l'écran. Le son original vient du cache commun.

## Lecture synchronisée (SCRUM-256)

L'état de lecture est `{ roundId, playerId, positionMs, startAt }` : `positionMs` est audible à `startAt` (heure serveur), `null` en pause. Le même lecteur sert dans les deux cas :

- seul : l'état est posé sur place, avec `startAt` à maintenant ;
- « Lire pour toute la salle » (hôte) : chaque action envoie `replay_control`, et tout le monde, hôte compris, applique le `replay_state` reçu. Choisir une prise la fait charger par tous avant la lecture. Un joueur en retard reprend là où en sont les autres.

Un invité peut toujours lancer sa propre lecture : la commande suivante de l'hôte la remplace.

## Accord préalable (SCRUM-254)

Le lobby explique ce qui est enregistré, pour combien de temps et pour qui, avec une case « Garder mes meilleures imitations pour le replay », décochée par défaut. Rien n'est gardé tant que le joueur ne l'a pas cochée. Le choix est gardé dans la session de la salle (`sessionStorage`, clé `keepTakesConsent`, une ancienne valeur `keepTakes` est ignorée) et envoyé au back (`keep_takes`) à chaque connexion et à chaque changement. En fin de partie, « Supprimer mes imitations » retire l'accord, qui vaut aussi pour les parties suivantes de la salle. Quand aucune prise n'est gardée, l'écran de fin affiche un message à la place de la liste.

# Lecture audio (écran de résultat)

## Fonctionnement

L'écran `/result` compare le son original et la prise du joueur. Chaque piste est lue par deux hooks qui ne dépendent que de l'URL du fichier :

- `useAudioPlayer(src)` : lecture, pause, arrêt, `currentTime` et `duration` (en secondes). La durée est lue dans les métadonnées du fichier (`preload="metadata"`), elle vaut 0 tant qu'elle n'est pas connue.
- `useAudioPeaks(src, count)` : décode le fichier et renvoie `count` pics normalisés entre 0 et 1, utilisés pour dessiner la waveform.

`formatTime` (`src/lib/format-time.ts`) formate les secondes en `mm:ss`.

## Règles

- Une seule piste joue à la fois : lancer l'une arrête l'autre.
- À l'arrêt, la durée totale est affichée. Pendant la lecture (ou en pause), c'est le temps courant, et les barres pas encore lues sont atténuées.
- En fin de lecture, le lecteur revient à l'état initial et peut être relancé.
- Si le fichier ne se charge pas, le bouton correspondant est désactivé (`status: "error"`).

## Brancher l'API

Dans `src/routes/result.tsx`, remplacer `originalAudioUrl` et `takeAudioUrl` par les URLs renvoyées par l'API. Rien d'autre à changer : la durée et la waveform sont déduites des fichiers.

Les URLs de l'API doivent autoriser le CORS, car `useAudioPeaks` les télécharge avec `fetch` pour les décoder.

## Fichiers de test

`public/audio/original.mp3` (4 s) et `public/audio/take.mp3` (3,5 s) sont des sons synthétiques générés avec ffmpeg, sans droits à gérer. À supprimer une fois l'API branchée.

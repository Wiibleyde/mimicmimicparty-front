# Lecture audio (écran de résultat)

## Fonctionnement

L'écran `/result` compare le son original et la prise du joueur. Chaque piste est lue par deux hooks qui ne dépendent que de l'URL du fichier :

- `useAudioPlayer(src)` : lecture, pause, arrêt, `currentTime` et `duration` (en secondes). La durée est lue dans les métadonnées du fichier (`preload="metadata"`), elle vaut 0 tant qu'elle n'est pas connue.
- `useAudioPeaks(src, count, { soundId, loader })` : décode le fichier avec un chargeur de `sound-loader.ts` et renvoie `count` pics normalisés entre 0 et 1, utilisés pour dessiner la waveform.

`formatTime` (`src/lib/format-time.ts`) formate les secondes en `mm:ss`.

## Règles

- Une seule piste joue à la fois : lancer l'une arrête l'autre.
- À l'arrêt, la durée totale est affichée. Pendant la lecture (ou en pause), c'est le temps courant, et les barres pas encore lues sont atténuées.
- En fin de lecture, le lecteur revient à l'état initial et peut être relancé.
- Si le fichier ne se charge pas, le bouton correspondant est désactivé (`status: "error"`).

## Branchement

L'écran G-4 (`round-reveal-screen.tsx`, voir [resultat-prise.md](resultat-prise.md)) passe aux deux hooks les URLs de `phase_changed.round` en `reveal` : `soundUrl` pour l'original et `takeUrl` pour la prise, préfixées par `apiUrl`. La durée et la waveform sont déduites des fichiers. `/result` reste une maquette statique sur les fichiers de test.

Les URLs de l'API doivent autoriser le CORS, car `useAudioPeaks` les télécharge avec `fetch` pour les décoder. Au reveal, l'original est relu dans le cache de `soundLoader` (clé `soundId`), déjà rempli par la manche, et les prises passent par un chargeur propre à l'écran. `useAudioPlayer` charge le fichier de son côté, par le cache HTTP.

## Cache des sons décodés

`src/lib/audio/sound-loader.ts` ne garde que les 10 derniers sons utilisés par chargeur : un son de 15 s décodé en stéréo à 48 kHz pèse environ 5,5 Mo, ce qui s'accumulait d'une partie à l'autre. Un son sorti du cache est retéléchargé (ou relu dans le cache HTTP) à la demande suivante.

## Fichiers de test

`public/audio/original.mp3` (4 s) et `public/audio/take.mp3` (3,5 s) sont des sons synthétiques générés avec ffmpeg, sans droits à gérer. À supprimer une fois l'API branchée.

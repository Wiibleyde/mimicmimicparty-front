# Easter egg

`EasterEgg` (`src/components/custom/easter-egg.tsx`), monté dans `src/routes/__root.tsx`, est donc actif sur toutes les pages.

- Déclencheur : Ctrl + clic dans le carré de 80 px en haut à droite de la fenêtre. Sur macOS, Ctrl + clic émet `contextmenu` au lieu de `click` : les deux événements sont écoutés en phase de capture et stoppés, ce qui bloque le menu contextuel et empêche le bouton d'en-tête situé dans cette zone de réagir.
- Effet : un overlay plein écran affiche le GIF `public/easter-egg/rickroll.gif` et joue `public/easter-egg/rickroll.mp3` en boucle. La lecture automatique est autorisée par le navigateur car la page a déjà reçu une interaction utilisateur (le clic).
- Fermeture : clic n'importe où sur l'overlay ou touche Échap ; le son s'arrête avec le démontage de l'élément `audio`.

Les fichiers ne sont chargés qu'à l'ouverture de l'overlay.

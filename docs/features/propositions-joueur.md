# Proposer un son (joueur)

Page `/submissions`, réservée aux comptes connectés (un visiteur voit un bouton « Se connecter »). Lien « Proposer un son » dans l'en-tête quand on est connecté.

## Formulaire

- Fichier audio (MP3, WAV, OGG, FLAC, 5 Mio maximum) déposé ou choisi, avec aperçu audio local avant l'envoi. La durée (15 s maximum) est contrôlée par le back.
- Nom (obligatoire, prérempli depuis le nom du fichier), catégorie et lien source facultatifs.
- Pas de saisie d'alias : `POST /submissions` ne les accepte pas, c'est le modérateur qui les ajoute à l'acceptation.
- Envoi en multipart vers `POST /submissions`. Le message d'erreur renvoyé par le back est affiché tel quel (doublon, trop de propositions en attente, compte muet, limite d'envois).
- Succès : le formulaire est vidé et la liste se rafraîchit.

## Mes propositions

`GET /me/submissions`, de la plus récente à la plus ancienne, paginé. Chaque ligne affiche le nom, le statut (en attente, à modifier, acceptée, refusée) et le motif du modérateur quand il existe.

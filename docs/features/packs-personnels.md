# Packs personnels (SCRUM-233)

Page `/packs` (`src/components/custom/packs/packs-page.tsx`), réservée aux comptes connectés : un visiteur voit un bouton « Se connecter » et aucun appel API n'est émis. Lien « Mes packs » dans l'en-tête quand on est connecté.

Contrat côté back : `docs/features/packs-personnels.md` du repo back.

## Packs créés

- Création avec un nom (60 caractères maximum), puis « Modifier » déplie l'éditeur du pack : nom, partage, sons. Suppression après confirmation.
- Ajout d'un son depuis une recherche commune dans ses sons et la bibliothèque (`GET /me/sounds` et toutes les pages de `GET /sounds`), ou par envoi d'un fichier (`POST /me/sounds`). Le back calcule les features de scoring et contrôle la durée à l'envoi.
- `PUT /me/packs/{id}/sounds` remplace toute la liste. Chaque ajout ou retrait relit donc le pack juste avant, et les modifications d'un même pack passent l'une après l'autre (`scope` de la mutation), pour ne pas écraser un ajout récent.
- L'ajout au pack suit l'envoi même si l'éditeur est fermé entre-temps. Si l'envoi réussit mais pas l'ajout au pack, le son reste dans « Mes sons » et peut être ajouté par la recherche.
- Un son de la bibliothèque désactivé n'est plus dans `GET /sounds` : il s'affiche « Son indisponible » et reste retirable. Un son personnel désactivé par la modération garde son nom, car `GET /me/sounds` ne renvoie pas son état : seul le compteur du pack le signale. Si une des deux listes ne charge pas, un son introuvable s'affiche « Son non chargé ». 50 sons maximum par pack.

## Partage

- « Partager avec tous mes amis » bascule `visibility` entre `FRIENDS` et `PRIVATE`.
- Le code se crée, se copie, se change (l'accès déjà donné reste) ou se révoque après confirmation (l'accès est retiré).
- « Packs partagés avec moi » liste les packs obtenus par code ou par amitié. Un code mal formé est refusé sans appel au back. « Retirer » ne marche que pour un pack obtenu par code : pour un pack d'ami, le message du back s'affiche.

## Mes sons

Écoute et suppression des sons envoyés. Supprimer un son le retire de tous ses packs. Le back refuse de supprimer un son signalé (`SOUND_REPORTED`), son message s'affiche.

## Dans le lobby

`use-lobby-packs.ts` ajoute aux packs officiels ceux du compte (« Ton pack ») et ceux partagés avec lui (« Pack de ... »). Le back vérifie l'accès de l'hôte au lancement, avec le compte enregistré à son entrée en salle : ces packs ne sont donc proposés que si ce compte (`RoomPlayer.userId`) est celui de la session. Un invité qui se connecte après coup doit recréer ou rejoindre la salle.

- Un invité sans accès à un pack choisi voit « 1 pack de l'hôte », pas son nom.
- Après un changement d'hôte ou une révocation, un pack sélectionné peut être inaccessible : le panneau l'indique et permet de le retirer, sinon le lancement échouerait avec `PACK_UNAVAILABLE`. Ce refus recharge aussi les listes de packs.

## Limites

- Les erreurs et quotas du back (20 packs, 50 sons, compte rendu muet) sont affichés avec son message.
- Pas d'ordre modifiable des sons, ni de choix ami par ami.

# Boutique de packs (SCRUM-234)

Les packs `SHOP` s'obtiennent gratuitement avec un compte, sans paiement. Le fonctionnement côté serveur est décrit dans [`boutique.md` du back](https://github.com/Wiibleyde/mimicmimicparty-back/blob/develop/docs/features/boutique.md).

## Code

- `src/lib/api/shop.ts` : `listShopPacks` (`GET /shop/packs`, sans compte requis), `listOwnedShopPacks` (`GET /me/shop/packs`), `obtainShopPack` (`POST /me/shop/packs/{id}`).
- `src/hooks/packs/use-shop-packs.ts` : `useShopPacks`, `useOwnedShopPacks`, `useObtainShopPack` (sous la clé `player-packs`, donc rechargés après toute action sur les packs). La liste de la boutique est clée par compte : `owned` dépend de la session.
- `src/components/custom/shop/` : `shop-page.tsx` (route `/shop`) et `shop-pack-card.tsx`.

## Page boutique

Catalogue des packs publiés avec visuel, nombre de sons et aperçu audio, consultable sans compte. Sans compte, une invitation à se connecter remplace les boutons « Obtenir ». Un pack obtenu affiche « Obtenu ». Chargement, liste vide et erreur (`role="alert"`) viennent de `PackSection`. Les boutons ont un nom accessible (`Obtenir <pack>`) et sont atteignables au clavier. Le lien « Boutique » est dans l'en-tête de compte.

## Mes packs

La section « Packs de la boutique » de `/packs` liste les packs obtenus, avec un aperçu et un lien vers la boutique.

## Lobby

`useLobbyPacks` ajoute `owned` à chaque pack public d'après `/me/shop/packs`, chargé seulement si le compte connecté est celui enregistré dans la salle (comme les packs personnels). `isPackPlayable` accepte un pack `SHOP` s'il est obtenu. Un pack non obtenu est affiché verrouillé (badge « Verrouillé », case désactivée) avec un lien « Boutique » qui s'ouvre dans un nouvel onglet pour ne pas quitter la salle. Au retour dans l'onglet, la liste se recharge (react-query).

Le refus `PACK_LOCKED` au lancement affiche : « Un des packs choisis vient de la boutique : obtiens-le d'abord avec ton compte. »

# Liste d'amis

Écran `/friends` (`src/components/custom/friends/friends-page.tsx`), réservé aux comptes connectés : un invité voit un bouton « Se connecter » et aucun appel API n'est émis.

## Données

`GET /friends` renvoie `friends` (avec `online`), `incoming`, `outgoing` et `blocked`. La requête est rafraîchie toutes les 15 s pour suivre la présence. Chaque action invalide la requête.

Contrat côté back : `src/modules/friends/route-definitions.ts` du repo back.

## Écran

- Ajout par pseudo : `POST /friends/requests`. Le message d'erreur du back (pseudo inconnu, déjà ami, compte bloqué...) s'affiche sous le champ. Le back répond 204 aussi quand l'autre joueur avait déjà envoyé une demande (acceptée directement) : le message de confirmation reste donc neutre.
- Onglets : En ligne, Tous, Demandes (reçues puis envoyées), Bloqués. Le compteur de chaque onglet vient de `countFriendTab`.
- Un ami hors ligne a son avatar et son texte atténués, pas ses boutons. Le bouton « ··· » d'une ligne révèle Retirer et Bloquer (le blocage demande une confirmation, car il supprime l'amitié). Les boutons d'action sont désactivés pendant la mutation.
- Demande reçue : Accepter ou Refuser. Demande envoyée : Annuler. Compte bloqué : Débloquer.
- Les erreurs d'action remontent dans un toast.

## Écarts avec la maquette

- Le panneau « Invitations de partie » et les actions Regarder, Rejoindre, Inviter ne sont pas inclus : le back ne fournit pas de statut de partie dans `GET /friends`.
- Les demandes reçues vivent dans l'onglet Demandes sur toutes les largeurs, pas dans un panneau latéral.
- Un onglet Bloqués est ajouté pour pouvoir débloquer.
- Pas de `#1234` dans le pseudo : le back identifie un joueur par son pseudo seul.

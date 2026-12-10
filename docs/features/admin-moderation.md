# File de modération des sons (SCRUM-194)

Page `/admin/submissions` de la console admin ([admin.md](admin.md)), entrée « Propositions » de la navigation, visible des modérateurs et des administrateurs (permission `moderation` du back).

## Fonctionnement

- Liste paginée par le back (`GET /admin/submissions?page=...&status=...`, 20 par page, de la plus ancienne à la plus récente). Le filtre de statut (En attente par défaut, À modifier, Acceptées, Refusées, Toutes) est appliqué côté serveur. Un changement de filtre revient à la page 1.
- Le bouton « Inverser l'ordre de la page » inverse l'affichage de la page chargée (`src/lib/admin/submission-filter.ts`) : le back n'a pas de paramètre de tri, l'ordre ne vaut donc que dans la page.
- Un clic sur une ligne ouvre le panneau : lecteur audio, lien d'origine, motif d'une décision passée.
- Le fichier audio est téléchargé avec `fetch` et le cookie de session (`credentials: "include"`) puis lu via une URL blob, révoquée à la fermeture du panneau (`src/hooks/admin/use-admin-audio.ts`, partagé avec les signalements). Une balise `<audio src>` directe vers l'API est bloquée par `Cross-Origin-Resource-Policy: same-origin` sur cette route.
- Pour une proposition en attente :
  - `Accepter` envoie `POST /admin/submissions/<id>/accept` avec les seuls champs corrigés (nom 60 caractères, catégorie 40, alias, `src/lib/admin/submission-form.ts`). Le back ajoute le son à la bibliothèque, calcule ses features pendant la requête et notifie l'auteur.
  - `Refuser` et `Demander une modification` envoient `POST /admin/submissions/<id>/decline` avec `status` (`REJECTED` ou `NEEDS_CHANGES`) et un motif obligatoire (500 caractères).
- Quand la proposition sort de la liste rechargée après une action en erreur (déjà traitée par un autre modérateur), le panneau reste affiché avec l'erreur et le lecteur, sans les boutons d'action. Changer de filtre ou de page le ferme.
- Le bouton « Inverser l'ordre de la page » est enfoncé (`aria-pressed`) quand l'ordre est inversé.
- Chaque proposition a ses propres mutations (`use-submission-panel-actions.ts`, clé `admin-submission/<id>/<action>`) : une acceptation en cours reste visible (bouton désactivé, erreur affichée) quand on regarde une autre proposition puis qu'on revient. La liste des propositions et celle des sons sont rechargées à la fin de chaque action, réussie ou non (une proposition déjà traitée par un autre modérateur disparaît de « En attente »).
- Les erreurs du back (`ALREADY_REVIEWED`, `NAME_TAKEN`, `INVALID_AUDIO`...) sont affichées telles quelles dans le panneau.
- Les composants de liste (mise en page, tableau, boutons de filtre, champ de formulaire, pagination) sont partagés avec la bibliothèque de sons : `admin-list-layout`, `admin-table-shell`, `admin-toggle-buttons`, `admin-text-field`, `use-page-clamp`.

## Limites

- Le back ne renvoie que l'id de l'auteur, pas son pseudo : il n'est pas affiché.
- Pas de tri côté serveur (voir plus haut).

# File de modération des sons (SCRUM-194)

Page `/admin/submissions` de la console admin ([admin.md](admin.md)), entrée « Propositions » de la navigation, visible des modérateurs et des administrateurs (permission `moderation` du back).

## Fonctionnement

- Liste paginée par le back (`GET /admin/submissions?page=...&status=...`, 20 par page, de la plus ancienne à la plus récente). Le filtre de statut (En attente par défaut, À modifier, Acceptées, Refusées, Toutes) est appliqué côté serveur. Un changement de filtre revient à la page 1.
- Le bouton d'ordre inverse l'affichage de la page chargée (`src/lib/admin/submission-filter.ts`) : le back n'a pas de paramètre de tri, l'ordre ne vaut donc que dans la page.
- Un clic sur une ligne ouvre le panneau : lecteur audio (`GET /admin/submissions/<id>/audio`, cookie de session), lien d'origine, motif d'une décision passée.
- Pour une proposition en attente :
  - `Accepter` envoie `POST /admin/submissions/<id>/accept` avec les seuls champs corrigés (nom, alias, catégorie, `src/lib/admin/submission-form.ts`). Le back ajoute le son à la bibliothèque, calcule ses features pendant la requête et notifie l'auteur. La liste des sons est invalidée.
  - `Refuser` et `Demander une modification` envoient `POST /admin/submissions/<id>/decline` avec `status` (`REJECTED` ou `NEEDS_CHANGES`) et un motif obligatoire (500 caractères).
- Les erreurs du back (`ALREADY_REVIEWED`, `NAME_TAKEN`, `INVALID_AUDIO`...) sont affichées telles quelles dans le panneau.
- Les appels passent par `src/lib/api/admin-request.ts`, commun à la bibliothèque de sons.

## Limites

- Le back ne renvoie que l'id de l'auteur, pas son pseudo : il n'est pas affiché.
- Pas de tri côté serveur (voir plus haut).

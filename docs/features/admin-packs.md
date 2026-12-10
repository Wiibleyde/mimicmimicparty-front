# Éditeur de packs admin (SCRUM-203)

Page `/admin/packs` de la console admin ([admin.md](admin.md)), réservée au rôle `ADMIN` (entrée « Packs » de la navigation, permission `packs` du back).

## Fonctionnement

- La liste vient de `GET /admin/packs` (nom, accès, état publié, nombre de sons). Un champ « Nouveau pack » crée un pack vide, gratuit et non publié (`POST /admin/packs`), puis l'ouvre dans l'éditeur.
- Un clic sur un pack ouvre l'éditeur : nom, accès (Gratuit ou Boutique), publication, liste ordonnée des sons. Les modifications sont gardées dans un brouillon local jusqu'à `Enregistrer`.
- Composition : les sons du pack s'affichent dans l'ordre, avec monter, descendre et retirer. La recherche (nom ou alias, sans accent ni casse) porte sur tout le catalogue, chargé en entier par pages de 100 (`GET /admin/sounds?pageSize=100`), et exclut les sons déjà présents.
- Enregistrement (`src/hooks/admin/use-admin-pack-library.ts`) : `PUT /admin/packs/{id}/sounds` avec la liste complète si l'ordre ou le contenu change, puis `PATCH /admin/packs/{id}` avec les seuls champs modifiés. Les sons passent en premier pour qu'une publication voie le pack rempli. Les erreurs du back (`PACK_NAME_TAKEN`, `PACK_EMPTY`, `UNKNOWN_SOUNDS`) sont affichées telles quelles.
- L'aperçu boutique reflète le brouillon en direct (nom, nombre de sons, accès).

## Limites (manque côté back)

- Pas de visuel ni de couverture : le modèle de pack n'a aucun champ d'image et aucun endpoint d'upload. L'aperçu affiche l'initiale du nom à la place. À ajouter quand le back l'expose.
- Pas de prix : un pack `SHOP` n'a qu'un type d'accès.
- Pas de suppression de pack dans l'écran (`DELETE /admin/packs/{id}` existe côté back).
- Pas de recherche côté serveur : le filtrage du catalogue se fait dans le navigateur.

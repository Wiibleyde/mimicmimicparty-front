# Éditeur de packs admin (SCRUM-203)

Page `/admin/packs` de la console admin ([admin.md](admin.md)), réservée au rôle `ADMIN` (entrée « Packs » de la navigation, permission `packs` du back).

## Fonctionnement

- La liste vient de `GET /admin/packs` (nom, accès, état publié, nombre de sons). Un champ « Nouveau pack » crée un pack vide, gratuit et non publié (`POST /admin/packs`), puis l'ouvre dans l'éditeur.
- Un clic sur un pack ouvre l'éditeur : nom, accès (Gratuit ou Boutique), publication, liste ordonnée des sons. Les modifications sont gardées dans un brouillon local jusqu'à `Enregistrer`.
- Composition : les sons du pack s'affichent dans l'ordre, avec monter, descendre et retirer. La recherche (nom ou alias, sans accent ni casse) porte sur tout le catalogue, chargé en entier par pages de 100 (`GET /admin/sounds?pageSize=100`), et exclut les sons déjà présents.
- Enregistrement (`src/hooks/admin/use-admin-pack-library.ts`) : `PUT /admin/packs/{id}/sounds` avec la liste complète si l'ordre ou le contenu change, et `PATCH /admin/packs/{id}` avec les seuls champs modifiés. L'ordre dépend de la publication : le `PATCH` passe avant le `PUT` quand il dépublie (le back refuse de vider un pack encore publié, `PACK_EMPTY`), après sinon (une publication voit le pack rempli). Si la seconde requête échoue, la première est déjà enregistrée : la liste est rechargée et l'éditeur n'enverra plus que le reste. Les erreurs du back (`PACK_NAME_TAKEN`, `PACK_EMPTY`, `UNKNOWN_SOUNDS`) sont affichées telles quelles.
- L'aperçu boutique reflète le brouillon en direct (nom, accès, nombre de sons actifs d'après le catalogue) et affiche « Non visible en boutique » si le pack n'est pas publié ou n'a aucun son actif, comme `GET /packs`.
- Le nom est limité à 60 caractères et ne peut pas être vide ; un pack contient au plus 200 sons (`limits` du back), le bouton Ajouter est alors désactivé.

## Limites (manque côté back)

- Pas de visuel ni de couverture : le modèle de pack n'a aucun champ d'image et aucun endpoint d'upload. L'aperçu affiche l'initiale du nom à la place. À ajouter quand le back l'expose.
- Pas de prix : un pack `SHOP` n'a qu'un type d'accès.
- Pas de suppression de pack dans l'écran (`DELETE /admin/packs/{id}` existe côté back).
- Pas de recherche côté serveur : le filtrage du catalogue se fait dans le navigateur.

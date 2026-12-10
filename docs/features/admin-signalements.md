# File de signalements admin (SCRUM-200)

Page `/admin/reports` de la console admin ([admin.md](admin.md)), accessible aux rôles `MODERATOR` et `ADMIN` (permission `moderation` du back). Les joueurs créent les signalements via `POST /rooms/{code}/reports` (SCRUM-199).

## Fonctionnement

- La page charge les signalements ouverts (`GET /admin/reports?status=OPEN&pageSize=100`, du plus ancien au plus récent) et les regroupe par cible côté client (`src/lib/admin/report-groups.ts`) : une imitation (joueur + manche), un joueur sans manche (pseudo), ou un son.
- Un joueur avec compte est identifié par son `reportedUserId`, un invité par sa salle et son pseudo.
- Les groupes sont triés par nombre de signalements décroissant, puis par ancienneté du plus ancien signalement.
- Un clic sur un groupe ouvre le détail : salle, manche, lecteur de l'imitation, et la liste des signalements (auteur, motif, commentaire, date).
- L'imitation est téléchargée avec le cookie de session (`GET /admin/reports/{id}/audio`) puis lue depuis un blob. Le back ne la conserve que si elle est encore en mémoire au moment du signalement : sinon la page indique qu'aucune imitation n'est conservée.

## Limites

- Le regroupement et le tri portent sur la page chargée (100 signalements) : un groupe réparti sur deux pages apparaît deux fois. Le back ne propose pas de regroupement.
- Une cible son n'affiche que le début de son identifiant : le signalement ne porte pas le nom du son.
- Les actions de traitement (`POST /admin/reports/{id}/resolve` : classer sans suite, supprimer le contenu, sanctionner) ne sont pas encore branchées dans l'interface.

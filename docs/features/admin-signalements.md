# File de signalements admin (SCRUM-200)

Page `/admin/reports` de la console admin ([admin.md](admin.md)), accessible aux rôles `MODERATOR` et `ADMIN` (permission `moderation` du back). Les joueurs créent les signalements via `POST /rooms/{code}/reports` (SCRUM-199).

## Fonctionnement

- La page charge tous les signalements ouverts : `GET /admin/reports?status=OPEN&pageSize=100` pour la page 1, puis les pages suivantes (le `total` de la réponse donne leur nombre). Le back ne regroupe pas : le regroupement et le tri se font côté client (`src/lib/admin/report-groups.ts`) sur l'ensemble, donc les compteurs sont justes.
- Une cible est une imitation (joueur + manche, type « Imitation »), un joueur sans manche (pseudo, type « Joueur »), la caméra d'un joueur (type « Caméra », sans image conservée) ou un son (type « Son »). Un joueur avec compte est identifié par son `reportedUserId`, un invité par sa salle et son pseudo.
- Les groupes sont triés par nombre de signalements décroissant, puis par ancienneté du plus ancien signalement.
- Un clic sur un groupe ouvre le détail : manche, lecteur, et la liste des signalements (auteur, motif, salle, commentaire, date). Un groupe peut couvrir plusieurs salles (un son, un joueur sans manche) : la table affiche « N salles » et chaque signalement porte la sienne.
- Imitation : téléchargée avec le cookie de session (`GET /admin/reports/{id}/audio`) puis lue depuis un blob, libéré (`revokeObjectURL`) au changement de groupe. Le back ne la conserve que si elle est encore en mémoire au moment du signalement : sinon la page indique qu'aucune imitation n'est conservée.
- Son : lu depuis `/sounds/{id}/playback.mp3`, public, comme dans la bibliothèque de sons.

## Limites

- Une cible son affiche le début de son identifiant : le signalement ne porte pas le nom du son.
- Les actions de traitement (`POST /admin/reports/{id}/resolve` : classer sans suite, supprimer le contenu, sanctionner) ne sont pas encore branchées dans l'interface.

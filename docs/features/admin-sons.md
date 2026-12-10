# Bibliothèque de sons admin (SCRUM-191, SCRUM-192)

Page `/admin/sounds` de la console admin ([admin.md](admin.md)). Maquette : écran `DA · A4 Bibliothèque de sons`.

## Fonctionnement

- Liste paginée par le back (`GET /admin/sounds?page=...`, 20 sons par page) avec boutons Tous, Actifs, Désactivés et sélecteurs Catégorie et Pack, tous appliqués côté serveur (`src/lib/admin/sound-filter.ts`). Un changement de filtre revient à la page 1. Les catégories du sélecteur viennent de la réponse de la liste, les packs de `GET /admin/packs`. Le tableau affiche les packs de chaque son, et seul le total de la requête en cours est affiché (pas de compte par filtre, il coûterait une requête de plus chacun). Un clic sur une ligne ouvre le panneau d'édition : écoute, courbe de pitch (`GET /admin/sounds/{id}/features`), nom, alias (séparés par des virgules), catégorie, activation.
- `+ Ajouter un son` ouvre un dialogue : dépôt (drag and drop ou parcours) d'un MP3, WAV, OGG ou FLAC, nom (pré-rempli avec le nom du fichier), alias, catégorie. Envoi en `multipart/form-data` vers `POST /admin/sounds`. Le back calcule les features pendant la requête : il n'y a pas d'état « en cours de génération » côté back, le bouton affiche « Analyse du son en cours... » jusqu'à la réponse, puis la liste est rechargée.
- `Régénérer les features` envoie `POST /admin/sounds/{id}/features/regenerate` : le back relit le fichier original et relance l'analyse. Le bouton affiche « Analyse en cours... », puis la liste et la courbe de pitch (cache infini par défaut) sont rechargées. Le son garde ses features si l'analyse échoue, et l'erreur est affichée.
- L'enregistrement envoie un `PATCH /admin/sounds/{id}` avec les seuls champs modifiés (`src/lib/admin/sound-form.ts`).
- Les erreurs du back (`NAME_TAKEN`, `SOUND_TOO_LONG`, `NO_ONSET`...) sont affichées telles quelles. Le format et les 5 Mio sont vérifiés avant l'envoi (`src/lib/admin/sound-upload.ts`).

## Accès

Les appels utilisent le cookie de session (`credentials: "include"`). Le back réserve la permission `sounds` au rôle `ADMIN` : l'entrée « Sons » de la navigation n'apparaît que pour lui (`src/lib/admin/admin-nav.ts`).

## Limites (manque côté back)

- Pas de bouton « Importer en lot » : aucun endpoint d'import multiple.
- Pas de suivi d'état de génération (en cours, prêt, erreur) : la génération est synchrone.
- La case « Features de scoring générées » de la maquette n'est pas affichée : un son existant a toujours ses features.
- La page `/lab` lit tout le catalogue en parcourant les pages de `GET /admin/sounds` (100 par page).

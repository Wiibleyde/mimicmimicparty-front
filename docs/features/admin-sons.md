# Bibliothèque de sons admin (SCRUM-191)

Page `/admin/sounds` de la console admin ([admin.md](admin.md)). Maquette : écran `DA · A4 Bibliothèque de sons`.

## Fonctionnement

- Liste des sons avec filtre Tous, Actifs, Désactivés (`src/lib/admin/sound-filter.ts`). Un clic sur une ligne ouvre le panneau d'édition : écoute, courbe de pitch (`GET /admin/sounds/{id}/features`), nom, alias (séparés par des virgules), catégorie, activation.
- `+ Ajouter un son` ouvre un dialogue : dépôt (drag and drop ou parcours) d'un MP3, WAV, OGG ou FLAC, nom (pré-rempli avec le nom du fichier), alias, catégorie. Envoi en `multipart/form-data` vers `POST /admin/sounds`. Le back calcule les features pendant la requête : il n'y a pas d'état « en cours de génération » côté back, le bouton affiche « Analyse du son en cours... » jusqu'à la réponse, puis la liste est rechargée.
- L'enregistrement envoie un `PATCH /admin/sounds/{id}` avec les seuls champs modifiés (`src/lib/admin/sound-form.ts`).
- Les erreurs du back (`NAME_TAKEN`, `SOUND_TOO_LONG`, `NO_ONSET`...) sont affichées telles quelles. Le format et les 5 Mio sont vérifiés avant l'envoi (`src/lib/admin/sound-upload.ts`).

## Accès

Les appels utilisent le cookie de session (`credentials: "include"`). Le back réserve la permission `sounds` au rôle `ADMIN` : l'entrée « Sons » de la navigation n'apparaît que pour lui (`src/lib/admin/admin-nav.ts`).

## Limites (manque côté back)

- Pas de colonne ni de sélecteur Pack : `Sound` n'expose pas ses packs.
- Pas de bouton « Importer en lot » : aucun endpoint d'import multiple.
- Pas de suivi d'état de génération (en cours, prêt, erreur) : la génération est synchrone.
- La case « Features de scoring générées » de la maquette n'est pas affichée : un son existant a toujours ses features.

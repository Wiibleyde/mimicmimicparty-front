# 0005 - Image de production et registry

- Statut : proposé
- Date : 2026-10-27
- Ticket : SCRUM-400

## Contexte

Le front est une application statique construite par Vite : les variables `VITE_*` sont figées dans le bundle à la compilation. L'image de production (`Dockerfile`, nginx) doit être publiée sur un registry avec un versionnage lisible, comme celle du back ([ADR 0004 du back](https://github.com/MimicMimicParty/mimicmimicparty-back/blob/develop/docs/adr/0004-image-de-production-et-registry.md)).

## Décision

- **Registry** : GitHub Container Registry (`ghcr.io/<organisation>/<dépôt>`), authentifié avec le `GITHUB_TOKEN` du workflow : aucun secret à gérer.
- **Versionnage** : l'image n'est publiée que par le workflow `Release`, avec les tags `X.Y.Z`, `X.Y` et `latest`. Les PR et les push sur `dev` construisent et scannent l'image sans la publier.
- **Configuration** : `VITE_WS_URL` et `VITE_API_URL` sont des variables de l'environment GitHub `production`, passées en `--build-arg`. La publication échoue si l'une est absente.
- **Version déployée** : `APP_VERSION` (build-arg) est écrit dans `/version.json`, servi par nginx sans cache. Le healthcheck s'en sert, et on le lit après un déploiement pour savoir quelle version tourne.
- **Approbation** : le job `publish` déclare `environment: production`. Si cet environment exige des relecteurs (selon le plan GitHub, voir [release.md](../features/release.md)), ils approuvent donc la publication, avant le build et le push.

## Alternatives écartées

- **Configuration au lancement du conteneur** (`config.js` généré par nginx) : une seule image promue d'un environnement à l'autre, mais un refactor du code pour lire la configuration à l'exécution. Inutile tant qu'il n'y a qu'un environnement déployé (le développement tourne en local).
- **Docker Hub** : demande un compte, des secrets et a des limites de pull.
- **Versionnage uniquement par SHA** : peu lisible pour savoir quelle version est en ligne.

## Conséquences

- Une image est liée à un environnement : changer l'URL du back oblige à publier une nouvelle version.
- Le tag Git est posé avant l'approbation : si elle est refusée ou si le build échoue, le tag existe sans image. Corriger puis publier une nouvelle version.
- `latest` est mobile : tout ce qui déploie (Watchtower) suit ce tag.

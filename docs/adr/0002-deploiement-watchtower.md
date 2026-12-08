# 0002 - Déploiement avec Watchtower

- Statut : remplacé par l'[ADR 0002 du dépôt parent](https://github.com/Wiibleyde/mimicmimicparty/blob/main/docs/adr/0002-production-sur-rivendell.md)
- Date : 2026-10-27
- Ticket : SCRUM-403

## Contexte

Le front est déployé sur un serveur Docker unique, comme le back. Le développement n'a pas d'environnement déployé : chaque développeur construit l'image avec `Dockerfile.dev` en local. Il faut mettre en ligne chaque release sans que la CI ait un accès au serveur.

## Décision

- **Watchtower** tourne à côté du front (`docker-compose.prod.yml`), surveille GHCR à intervalle fixe (`WATCHTOWER_INTERVAL`, 300 s par défaut) et recrée le conteneur quand le tag `latest` change.
- **Périmètre** : Watchtower démarre avec `--label-enable`, il ne touche que les conteneurs portant `com.centurylinklabs.watchtower.enable=true`. Le back et tout autre conteneur du serveur sont ignorés.
- **Image de Watchtower** : le fork maintenu `ghcr.io/nicholas-fedor/watchtower`, version épinglée. L'image `containrrr/watchtower` négocie l'API Docker 1.25 par défaut, que les Docker récents refusent (minimum 1.40).
- **Authentification** : Watchtower reçoit les identifiants GHCR par variables d'environnement (`REPO_USER`, `REPO_PASS`, alimentées par `GHCR_USER` et `GHCR_TOKEN`, jeton `read:packages`), sans dépendre d'un fichier de l'hôte.
- **Pas d'accès SSH** depuis la CI : le serveur tire l'image, la CI ne pousse rien vers le serveur.

## Alternatives écartées

- **Déploiement par SSH** (`docker compose pull` lancé depuis la CI) : demande une clé SSH et l'ouverture du serveur aux runners GitHub.
- **Runner GitHub auto-hébergé** sur le serveur : un service de plus à maintenir et à sécuriser.
- **Mise à jour manuelle avec un tag fixe**, comme le back : correct, mais une release ne part pas toute seule.
- **Monter le `~/.docker/config.json` du serveur dans Watchtower** (`${HOME}/.docker/config.json:/config.json:ro`) : choix initial, abandonné avec le déploiement par Portainer. Portainer interpole le compose avec son propre environnement, `${HOME}` ne désigne pas l'utilisateur qui a fait le `docker login`. Le fichier n'existe pas à ce chemin, Docker crée un dossier vide à la place, et Watchtower échoue sur tous les pulls (`read /config.json: is a directory`).

## Conséquences

- Chaque release publiée sur `latest` est en ligne au plus `WATCHTOWER_INTERVAL` secondes plus tard, sans action manuelle. Il n'y a pas de validation sur le serveur : le seul garde-fou est l'approbation de l'environment `production` dans GitHub, quand elle est disponible (voir [release.md](../features/release.md)), sinon le lancement manuel du workflow `Release`.
- Watchtower ne sait pas revenir en arrière : le retour arrière passe par le tag `latest` de GHCR (voir [deploiement.md](../features/deploiement.md)).
- Le jeton GHCR de Watchtower est en clair dans son environnement (`docker inspect`, Portainer) : un jeton dédié limité à `read:packages` réduit l'exposition. `GHCR_USER` et `GHCR_TOKEN` sont obligatoires tant que le paquet est privé.
- Watchtower a accès au socket Docker du serveur, donc des droits équivalents à root sur la machine. Son image est épinglée et mise à jour par Dependabot.
- Une version dont le conteneur ne démarre pas reste en ligne tant que `latest` n'est pas repointé : d'où le smoke test et le rollback automatique du workflow Release, qui repointent `latest` sur le digest précédent ([release.md](../features/release.md)).

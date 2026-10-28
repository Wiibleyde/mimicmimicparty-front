# Déploiement

Cible : un serveur Linux avec Docker et le plugin Compose, comme le back. Le HTTPS (et le reverse proxy devant le conteneur) est géré hors de ce dépôt. L'image vient de GHCR ([ADR 0001](../adr/0001-image-de-production-et-registry.md)).

`docker-compose.prod.yml` lance deux services :

| Service      | Rôle                                                                                              |
| ------------ | ------------------------------------------------------------------------------------------------- |
| `front`      | Image du front (nginx, port 8080 dans le conteneur), `restart: unless-stopped`, healthcheck sur `/version.json` |
| `watchtower` | Surveille GHCR et redémarre `front` quand `latest` change, uniquement pour les conteneurs portant le label `com.centurylinklabs.watchtower.enable=true` |

## Prérequis

- Docker démarré au boot du serveur (`systemctl enable docker`), pour que les conteneurs reviennent après un redémarrage.
- Un accès en lecture au paquet GHCR. Le paquet est privé par défaut : `docker login ghcr.io -u <utilisateur>` avec un jeton `read:packages`. Watchtower réutilise ces identifiants : le compose monte `~/.docker/config.json` de l'utilisateur qui lance la commande.
- Un reverse proxy qui termine le HTTPS et redirige vers le port du front.

## Installation

Récupérer `docker-compose.prod.yml` sur le serveur, puis :

```bash
docker compose -f docker-compose.prod.yml up -d
docker compose -f docker-compose.prod.yml ps
```

Variables facultatives (environnement ou fichier `.env` à côté du compose) :

| Variable             | Défaut                                                   | Rôle                                             |
| -------------------- | -------------------------------------------------------- | ------------------------------------------------ |
| `FRONT_IMAGE`        | `ghcr.io/mimicmimicparty/mimicmimicparty-front:latest`   | Image du front. Garder `latest` pour que Watchtower déploie les releases |
| `FRONT_PORT`         | `8080`                                                   | Port publié sur le serveur                       |
| `WATCHTOWER_INTERVAL`| `300`                                                    | Intervalle de vérification de GHCR, en secondes  |

## Déploiement d'une release

Rien à faire sur le serveur : après la publication d'une version (voir [release.md](release.md)), Watchtower détecte le nouveau `latest` au prochain passage (au plus `WATCHTOWER_INTERVAL` secondes), récupère l'image, recrée `front` et supprime l'ancienne image.

La version en ligne se lit avec :

```bash
curl https://<domaine>/version.json
```

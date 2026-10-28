# Déploiement

Cible : un serveur Linux avec Docker et le plugin Compose, comme le back. Choix : [ADR 0002](../adr/0002-deploiement-watchtower.md). Le HTTPS (et le reverse proxy devant le conteneur) est géré hors de ce dépôt. L'image vient de GHCR ([ADR 0001](../adr/0001-image-de-production-et-registry.md)).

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

## Retour arrière

Watchtower ne revient pas en arrière : il suit `latest`. Pour annuler une release, repointer `latest` sur la version précédente dans GHCR, puis laisser Watchtower la récupérer :

```bash
docker buildx imagetools create \
  --tag ghcr.io/mimicmimicparty/mimicmimicparty-front:latest \
  ghcr.io/mimicmimicparty/mimicmimicparty-front:<version précédente>
```

Pour figer le serveur sur une version précise sans attendre, utiliser `FRONT_IMAGE=ghcr.io/mimicmimicparty/mimicmimicparty-front:X.Y.Z`. Watchtower ne remplace pas une image à tag fixe tant que ce tag ne change pas.

## Mise à jour de Watchtower

Le tag de l'image de Watchtower est épinglé dans `docker-compose.prod.yml` et suivi par Dependabot (écosystème `docker-compose`). Après un changement de version, relancer `docker compose -f docker-compose.prod.yml up -d`.

## Commandes utiles

```bash
docker compose -f docker-compose.prod.yml logs -f watchtower
docker compose -f docker-compose.prod.yml logs -f front
docker compose -f docker-compose.prod.yml ps
```

Forcer une mise à jour immédiate, sans attendre Watchtower :

```bash
docker compose -f docker-compose.prod.yml pull front
docker compose -f docker-compose.prod.yml up -d front
```

## Limites

- Délai entre la publication et la mise en ligne : jusqu'à `WATCHTOWER_INTERVAL` secondes.
- La vérification après déploiement et le rollback automatique sont faits par le workflow Release (voir [release.md](release.md)) : ils dépendent de `PRODUCTION_URL` et d'un `WATCHTOWER_INTERVAL` inférieur au délai du smoke test.
- Les paquets GHCR privés exigent un `docker login` sur le serveur ; un jeton expiré bloque les mises à jour sans erreur côté front (voir les logs de Watchtower).

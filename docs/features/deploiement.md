# Déploiement

Cible : un serveur Linux avec Docker et le plugin Compose, comme le back. Choix : [ADR 0002](../adr/0002-deploiement-watchtower.md). Le HTTPS (et le reverse proxy devant le conteneur) est géré hors de ce dépôt. Le front et le back sont deux stacks indépendantes : le navigateur appelle le back par son URL publique (`VITE_API_URL`, `VITE_WS_URL`), les conteneurs ne communiquent pas entre eux. L'image vient de GHCR ([ADR 0005](../adr/0005-image-de-production-et-registry.md)).

La production actuelle n'utilise pas ce compose : elle tourne sur rivendell avec le back, derrière un seul nom de domaine, et se met à jour à la main (voir [`deploiement.md` du dépôt parent](https://github.com/Wiibleyde/mimicmimicparty/blob/main/docs/features/deploiement.md)). Cette page décrit le déploiement sur un serveur dédié au front.

`docker-compose.prod.yml` lance deux services :

| Service      | Rôle                                                                                              |
| ------------ | ------------------------------------------------------------------------------------------------- |
| `front`      | Image du front (nginx, port 8080 dans le conteneur), `restart: unless-stopped`, healthcheck sur `/version.json` |
| `watchtower` | Surveille GHCR et redémarre `front` quand `latest` change, uniquement pour les conteneurs portant le label `com.centurylinklabs.watchtower.enable=true` |

## Prérequis

- Docker démarré au boot du serveur (`systemctl enable docker`), pour que les conteneurs reviennent après un redémarrage.
- Un accès en lecture au paquet GHCR, privé par défaut, avec un jeton `read:packages`. Il sert à deux endroits distincts :
  - le premier pull de l'image et les commandes manuelles (`docker compose pull`) : `docker login ghcr.io -u <utilisateur>` sur le serveur, ou le registry GHCR configuré dans Portainer ;
  - les mises à jour de Watchtower, qui n'utilise que `GHCR_USER` et `GHCR_TOKEN` (aucun fichier de l'hôte n'est monté).

  Préférer un jeton dédié (compte de service ou jeton fine-grained limité aux paquets de l'organisation) à un jeton personnel : il est lisible par quiconque a accès à Docker (`docker inspect` sur Watchtower, variables de la stack Portainer).
- Le réseau Docker `proxy_network`, créé en amont avec le reverse proxy choisi (celui qui termine le HTTPS), et non par ce compose qui le déclare `external`. Si le reverse proxy ne le crée pas lui-même, le créer avant de déployer la stack :

  ```bash
  docker network create proxy_network
  ```

  Sinon le déploiement échoue avec `network proxy_network declared as external, but could not be found`. Le reverse proxy doit être connecté à ce réseau. Le front n'expose aucun port sur l'hôte : le reverse proxy le joint sur `http://mimicmimicparty-front:8080`.

## Installation

Le compose se déploie tel quel comme stack Portainer (*Repository* ou *Web editor*), ou sur le serveur avec :

```bash
docker compose -f docker-compose.prod.yml up -d
docker compose -f docker-compose.prod.yml ps
```

Variables (*Environment variables* de la stack Portainer, environnement ou fichier `.env` à côté du compose) :

| Variable             | Défaut                                                   | Rôle                                             |
| -------------------- | -------------------------------------------------------- | ------------------------------------------------ |
| `FRONT_IMAGE`        | `ghcr.io/wiibleyde/mimicmimicparty-front:latest`   | Image du front. Garder `latest` pour que Watchtower déploie les releases |
| `WATCHTOWER_INTERVAL`| `300`                                                    | Intervalle de vérification de GHCR, en secondes  |
| `GHCR_USER`          | Obligatoire                                              | Compte GitHub utilisé par Watchtower pour lire GHCR |
| `GHCR_TOKEN`         | Obligatoire                                              | Jeton `read:packages` de ce compte               |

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
  --tag ghcr.io/wiibleyde/mimicmimicparty-front:latest \
  ghcr.io/wiibleyde/mimicmimicparty-front:<version précédente>
```

Pour figer le serveur sur une version précise sans attendre, utiliser `FRONT_IMAGE=ghcr.io/wiibleyde/mimicmimicparty-front:X.Y.Z`. Watchtower ne remplace pas une image à tag fixe tant que ce tag ne change pas.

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

- Les `container_name` sont fixes (`mimicmimicparty-front`, `mimicmimicparty-front-watchtower`) : une seule instance de la stack par serveur. Une seconde (préproduction par exemple) échoue avec `container name already in use`.
- Délai entre la publication et la mise en ligne : jusqu'à `WATCHTOWER_INTERVAL` secondes.
- Rien ne vérifie la mise en ligne après une release : contrôler `/version.json` une fois Watchtower passé.
- Les paquets GHCR privés exigent un jeton valide : un `GHCR_TOKEN` expiré bloque les mises à jour sans erreur côté front (voir les logs de Watchtower).

## En-têtes de sécurité du front

nginx (`nginx.conf`) ajoute `Content-Security-Policy: frame-ancestors 'none'; base-uri 'self'; object-src 'none'` à toutes les réponses : le jeu ne peut pas être affiché dans une iframe. Ce n'est pas une CSP complète. L'en-tête est répété dans chaque `location`, car un `add_header` dans une `location` annule ceux du `server`.

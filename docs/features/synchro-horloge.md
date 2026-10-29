# Synchronisation de l'horloge client/serveur

Objectif : estimer l'heure du serveur côté client pour que tous les joueurs déclenchent le son au même instant (epic SCRUM-7).

## Code

- `src/lib/clock-sync.ts` : calcul d'une mesure (`measureClockSample`) et fenêtre glissante qui retient la meilleure (`createClockSync`). Fonctions pures, sans timer ni WebSocket.
- `src/hooks/useWebSocket.ts` : envoie les pings, alimente la fenêtre à chaque `pong` et expose le résultat.

## Mesure

Le client envoie `ping { ts: t0 }`, le serveur répond `pong { ts: t0, serverTs }` avec son `Date.now()` (back, `src/ws/handler.ts`). À la réception (`t1`) :

- `rtt = t1 - t0`
- `offset = serverTs + rtt / 2 - t1`

On suppose l'aller et le retour de même durée : `serverTs` correspond au milieu du trajet. Plus le RTT est court, plus l'asymétrie possible est faible. On retient donc l'offset de la mesure au **plus petit RTT** parmi les 10 dernières.

## Déroulé

1. À l'ouverture de la connexion, la fenêtre est vidée et une rafale démarre : chaque `pong` déclenche un nouveau ping 300 ms plus tard (`clockSyncIntervalMs`), jusqu'à 10 mesures (environ 3 s). Les pings sont séquentiels, un seul est en vol à la fois, avec le même timeout que le heartbeat.
2. Ensuite, le heartbeat (un ping toutes les 10 s) continue d'alimenter la fenêtre glissante : l'offset est réévalué en continu et suit la dérive d'horloge sans rafale supplémentaire.
3. Après une reconnexion, la fenêtre repart de zéro et une nouvelle rafale démarre. L'offset précédent reste utilisé jusqu'au premier `pong`.

## API

`useWebSocket` retourne en plus :

- `clockOffsetMs: number | null` : offset retenu en ms, `null` tant qu'aucun `pong` n'a été reçu.
- `serverNow(): number` : `Date.now() + offset`, heure du serveur estimée (ms epoch). Vaut `Date.now()` avant la première mesure. Référence stable, utilisable dans un callback audio sans re-rendu.

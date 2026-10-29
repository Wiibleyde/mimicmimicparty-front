# Connexion perdue (E-6, SCRUM-353)

## Flux

`useWebSocket` (`src/hooks/useWebSocket.ts`) tente une reconnexion automatique dès que le socket
se ferme, avec un délai qui double à chaque tentative (jitter inclus, cf. `rooms.md`). Il expose
désormais, en plus de `status` :

- `retryInMs` : temps restant avant la prochaine tentative programmée, mis à jour toutes les
  250 ms ; `null` hors statut `reconnecting`.
- `retryNow()` : annule le délai programmé et tente une reconnexion immédiate.

`ConnectionLostToast` (`src/components/custom/connection-lost-toast.tsx`) affiche un bandeau
jaune (maquette Figma E-6) au-dessus du contenu de la page tant que `status === "reconnecting"` :
indicateur animé (même motif que `ReadyPanel`), "On se reconnecte… nouvel essai dans N s." et
bouton "Réessayer" branché sur `retryNow`. Le bandeau disparaît dès que le statut repasse à
`open`.

Utilisé pour l'instant dans `src/routes/lobby.$roomCode.tsx`, seul endroit du front qui ouvre une
connexion WebSocket.

## Limite connue

Le token WebSocket est à usage unique (cf. `lobby-hote.md`). Si le back a déjà consommé le token
initial, chaque tentative de reconnexion (automatique ou via "Réessayer") échoue tant que le
joueur n'est pas repassé par `/create` ou `/join` : le bandeau reste affiché indéfiniment dans ce
cas, ce qui est le comportement attendu en attendant un mécanisme de token renouvelable côté back.

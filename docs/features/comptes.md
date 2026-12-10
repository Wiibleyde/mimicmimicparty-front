# Comptes (inscription et connexion)

Le back expose `/auth/register`, `/auth/login`, `/auth/logout` et `/auth/me` (module `auth` du back). La session est un cookie `mmp_session` `HttpOnly` : le front ne lit jamais le token et envoie `credentials: "include"` sur chaque appel (`src/lib/api/auth.ts`).

## Écrans

Maquette « DS · S0 Connexion / Inscription » (et variantes S0c, S0e, S0f, mobile). Un seul composant, `auth-page.tsx`, sert deux routes : `/login` et `/register` (`?pseudo=` pré-remplit le pseudo et affiche le bandeau « Session invité »). Les onglets `auth-tabs.tsx` sont des liens entre les deux routes.

- Colonne d'accroche (`auth-pitch.tsx`), carte avec onglets, formulaire, puis « Continuer avec un pseudo seul » (retour à `/`). En mobile, la carte devient une page à plat et la liste d'avantages disparaît.
- Validation locale (`src/lib/auth/auth-validation.ts`, mêmes limites que le back), puis erreurs de l'API : `EMAIL_TAKEN` et `PSEUDO_TAKEN` sous le champ concerné, `INVALID_CREDENTIALS` en bandeau rose avec les deux champs signalés. L'inscription demande d'accepter les conditions d'utilisation (contrôle côté front uniquement).
- Connexion réussie : retour à `/`. Inscription réussie : écran « Bienvenue » (`auth-welcome.tsx`) avec le bouton « Jouer ».

## Écarts volontaires avec la maquette

Le back ne couvre pas ces éléments, ils sont omis ou reformulés :

- « Mot de passe oublié » (S0d) : pas de route de réinitialisation.
- « Il te reste N essais » : le back ne renvoie pas de compteur d'essais.
- Trophées, niveau, e-mail de confirmation, « Voir mon profil » : pas de trophées, de confirmation d'e-mail ni de page profil. Les avantages affichés sont ceux qui existent (pseudo réservé, amis, packs).
- Le bandeau invité affiche le pseudo, sans le suffixe `#4821` : l'invité n'a pas de tag.

## `useAuth`

`AuthProvider` (monté dans `__root.tsx`) charge `/auth/me` au démarrage via TanStack Query et expose `{ account, loading, login, register, logout }`. Un 401 ou un serveur injoignable donne `account: null` (invité).

## Invité vers compte

Le back n'a pas de route de conversion : un invité n'est qu'un pseudo dans une salle. Dans le lobby, un invité voit « Créer un compte », qui ouvre `/register?pseudo=<pseudo>` dans un nouvel onglet pour ne pas quitter la salle (quitter la route déconnecterait le joueur). La partie en cours reste jouée en invité ; le compte est utilisé à la prochaine connexion.

L'accueil affiche « Se connecter » ou le pseudo du compte avec « Déconnexion » (`account-header-button.tsx`).

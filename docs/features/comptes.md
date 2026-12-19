# Comptes (inscription et connexion)

Le back expose `/auth/register`, `/auth/login`, `/auth/logout` et `/auth/me` (module `auth` du back). La session est un cookie `mmp_session` `HttpOnly` : le front ne lit jamais le token et envoie `credentials: "include"` sur chaque appel (`src/lib/api/auth.ts`).

## Écrans

Maquette « DS · S0 Connexion / Inscription » (et variantes S0c, S0e, S0f, mobile). Un seul composant, `auth-page.tsx`, sert deux routes : `/login` et `/register` (`?pseudo=` pré-remplit le pseudo et affiche le bandeau « Session invité »). Les onglets `auth-tabs.tsx` sont des liens entre les deux routes.

- Colonne d'accroche (`auth-pitch.tsx`), carte avec onglets, formulaire, puis « Continuer avec un pseudo seul » (retour à `/`). En mobile, la carte devient une page à plat et la liste d'avantages disparaît.
- Validation locale (`src/lib/auth/auth-validation.ts`, mêmes limites que le back), puis erreurs de l'API : `EMAIL_TAKEN` et `PSEUDO_TAKEN` sous le champ concerné, `INVALID_CREDENTIALS` en bandeau rose avec les deux champs signalés, `ACCOUNT_BANNED` avec la date de fin formatée. L'inscription demande d'accepter les conditions d'utilisation (contrôle côté front uniquement).
- Connexion réussie : retour à `/`. Inscription réussie : écran « Bienvenue » (`auth-welcome.tsx`) avec le bouton « Jouer ».

## Écarts volontaires avec la maquette

Le back ne couvre pas ces éléments, ils sont omis ou reformulés :

- « Mot de passe oublié » (S0d) : pas de route de réinitialisation.
- « Il te reste N essais » : le back ne renvoie pas de compteur d'essais.
- Trophées, niveau, e-mail de confirmation : pas de trophées ni de confirmation d'e-mail. La page profil existe (voir `profil.md`). Les avantages affichés sont ceux qui existent (pseudo réservé, amis, packs).
- Le bandeau invité affiche le pseudo, sans le suffixe `#4821` : l'invité n'a pas de tag.

## `useAuth`

`AuthProvider` (monté dans `__root.tsx`) charge `/auth/me` au démarrage via TanStack Query (rafraîchi au retour sur l'onglet, `staleTime` de 30 s) et expose `{ account, loading, login, register, logout }`. Un 401 ou un serveur injoignable donne `account: null` (invité).

## Salles avec un compte

Connecté, le pseudo est rempli et verrouillé sur `/create` et sur l'étape profil de `/join` (`use-entry-profile.ts`), et les appels de salle envoient le cookie (`credentials: "include"`). La session de salle stocke le pseudo admis par le back, pas celui du formulaire. `NICKNAME_RESERVED` s'affiche sous le champ pseudo, `ALREADY_IN_ROOM` et un pseudo de compte déjà pris dans la salle en bandeau (`join-errors.ts`).

## Invité vers compte

Dans le lobby, un invité voit « Créer un compte » (`guest-signup-button.tsx`), qui ouvre `/register?pseudo=<pseudo>` dans un nouvel onglet. Le flux complet, y compris le côté back, est décrit dans [`invite-vers-compte.md`](https://github.com/Wiibleyde/mimicmimicparty/blob/main/docs/features/invite-vers-compte.md) du dépôt parent.

L'en-tête affiche « Se connecter » ou, connecté, un menu déroulant (`account-menu.tsx`, Menu de Base UI) ouvert par l'avatar et le pseudo : « Mon profil », « Mes amis », « Mes packs », « Proposer un son », « Boutique », « Administration » (administrateurs et modérateurs seulement, `canAccessAdmin`) puis « Se déconnecter ». Un échec de déconnexion affiche le toast « Déconnexion impossible ». La console admin a aussi son propre bouton « Se déconnecter » dans la barre latérale.

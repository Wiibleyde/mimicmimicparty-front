# Profil (pseudo et photo)

Page `/profile` (`src/components/custom/profile/profile-page.tsx`), réservée aux comptes connectés : un visiteur voit « Connecte-toi pour modifier ton pseudo et ta photo » sans aucun appel API. Lien « Profil » dans `account-header-button.tsx`, comme les liens Amis, Mes packs et Proposer un son.

## Appels

Fonctions de `src/lib/api/profile.ts`, qui passent par `requestApi` :

- `PATCH /me` `{ pseudo }` : pseudo unique (casse ignorée), `409 PSEUDO_TAKEN` s'il est pris.
- `POST /me/avatar` : l'image est envoyée telle quelle dans le corps avec son `Content-Type` (PNG, JPEG ou WebP). Le back la recadre au carré, la réduit à 256 px et la convertit en WebP : le front n'a pas d'outil de recadrage.
- `DELETE /me/avatar`.
- `GET /avatars/{fichier}` : l'`avatarUrl` du compte est un chemin, préfixé par l'URL de l'API (`apiUrl`).

Chaque appel renvoie le compte mis à jour, que `use-profile.ts` écrit dans le cache TanStack Query de `AuthProvider` (`ACCOUNT_QUERY_KEY`) : l'en-tête et la page se mettent à jour sans rechargement.

## Contrôles et erreurs

- Pseudo : même validation que l'inscription (`validatePseudo`), puis message du back (pseudo pris) sous le champ, annoncé (`role="alert"`).
- Photo : `avatarFileError` (`src/lib/profile/avatar-file.ts`) refuse avant l'envoi un format hors PNG, JPEG, WebP et un fichier de plus de 2 Mio. Le fichier choisi s'affiche en aperçu, avec « Envoyer » et « Annuler ». Les refus du back (image illisible, plus de 4096 px de côté, trop de requêtes) s'affichent au même endroit.
- Le sélecteur de fichier est piloté au clavier par le bouton « Choisir une photo » ou « Remplacer la photo ».

## Où la photo s'affiche

`PlayerAvatar` (`avatarUrl` optionnel) et la ligne de score affichent la photo, avec l'initiale colorée en repli si elle est absente ou ne charge pas (`AvatarFallback`). `avatarUrl` vient de `players_updated` et traverse `waiting-room.ts`, `score-board.ts` et `final-ranking.ts` : salle d'attente, scores, classement final (podium et suite), vote du plus drôle et écran public. Le replay et le reveal n'affichent que des pseudos en texte, sans avatar.

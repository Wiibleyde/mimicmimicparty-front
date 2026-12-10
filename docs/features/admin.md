# Console admin (SCRUM-189)

Squelette de la console admin, dans ce dépôt (pas de dépôt séparé : l'auth, le design system et le routeur sont partagés). Maquette : écrans `DA · A0 Connexion admin` et `DA · A1 Tableau de bord`.

## Routes

| Route          | Fichier                          | Rôle                                                          |
| -------------- | -------------------------------- | ------------------------------------------------------------- |
| `/admin/login` | `src/routes/admin.login.tsx`     | connexion (e-mail + mot de passe), hors garde                 |
| `/admin`       | `src/routes/_admin.admin.index.tsx` | tableau de bord, sous le layout pathless `_admin` (garde + navigation) |

## Garde par rôle

`admin-shell.tsx` lit le compte via `useAuth` (cookie de session de `/auth/me`) :

- pas de compte : redirection vers `/admin/login` ;
- rôle `PLAYER` : écran « Accès refusé » ;
- `MODERATOR` ou `ADMIN` : sidebar + contenu.

À la connexion, `use-admin-login-form.ts` déconnecte un compte `PLAYER` et affiche l'erreur, pour ne pas laisser une session ouverte depuis la console. La règle vit dans `src/lib/admin/admin-access.ts`.

## Pages

- Bibliothèque de sons : [admin-sons.md](admin-sons.md).
- Éditeur de packs : [admin-packs.md](admin-packs.md).
- File de signalements : [admin-signalements.md](admin-signalements.md).
- File de modération des sons : [admin-moderation.md](admin-moderation.md).

## Limites

- Le sélecteur de rôle de la maquette de connexion n'est pas implémenté : le rôle vient du compte, un choix à l'écran n'aurait aucun effet.
- Le tableau de bord n'a pas encore d'API côté back : valeurs à `-`, graphique et tableau des salles vides.
- La navigation est définie dans `src/lib/admin/admin-nav.ts` et évolue avec les écrans de la console.
- Les restrictions par écran (un modérateur ne gère ni sons ni packs) restent à faire avec les écrans concernés.

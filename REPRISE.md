# Reprise - ShinedeHub

## Reprise du 27 décembre 2026

La version active dans DEV utilise src/site/main.ts, Vue 3 et Vite. Lire la section Vue du README avant toute modification. Ne pas déployer dist-ssr. Les fichiers TSX et la suite de ce document décrivent uniquement l’ancienne version React.


Derniere mise a jour: 2026-10-05.

Projet: **ShinedeHub**
Repo: `P:\DEV\GitHub\App-ShinedeHub`
Runtime: `P:\PROD\ShinedeHub`
URL: `https://shinederu.ch/`
Nom public du site: **Shinederu**

Ce document sert a reprendre rapidement le contexte lors d'une intervention
sans devoir relire toute
la conversation Codex historique.

## Etat global

ShinedeHub est le site principal de l'ecosysteme Shinede.
ShinedeHub est le nom projet; `Shinederu` est le nom public utilise pour le SEO,
les titres et les apercus de partage.

Etat observe:

- frontend React/Vite deploye et fonctionnel;
- version publique affichee: `0.3.3`;
- maintenance des dependances validee le 2026-09-25;
- les noms des assets Vite courants sont ceux references par `index.html`;
- les images dashboard lourdes sont conservees volontairement;
- aucun flux Mercure n'est utilise par ce frontend.

Le projet principal est stable mais pas considere "termine". Il sert surtout de
portail, dashboard et zone admin.

Statut de travail: maintenance a la demande. ShinedeHub peut recevoir une
correction ou une petite evolution liee a un besoin concret, mais il n'a pas de
roadmap proactive permanente. Une intervention doit rester bornee au besoin
ouvert.

## Perimetre de reprise

Par defaut, une reprise ShinedeHub concerne uniquement:

- `P:\DEV\GitHub\App-ShinedeHub`
- `P:\PROD\ShinedeHub`

Ne pas modifier les repos suivants sans demande explicite:

- `Module-Auth-API`
- `Module-ShinedeCore-PHP`
- `Module-Auth-Core`
- `Module-Auth-React`
- `App-ShinedeHub-API`
- autres apps/API Shinede

Si un bug frontend revele un probleme backend, documenter le constat et demander
l'ouverture explicite du repo backend concerne.

## But produit

ShinedeHub sert a:

- presenter Shinederu, les chaines et la communaute;
- afficher les annonces publiques du site principal;
- ouvrir les flux auth utilisateur;
- centraliser un dashboard apres connexion;
- presenter MelodyQuest, ShinedeBox, ShinedeWake et Ananas sur `/projects`,
  accessible sans connexion depuis le menu Projets;
- administrer les utilisateurs;
- administrer les annonces;
- administrer les permissions centralisees.

## Chemins importants

Frontend:

- source: `P:\DEV\GitHub\App-ShinedeHub`
- build: `P:\DEV\GitHub\App-ShinedeHub\dist`
- prod: `P:\PROD\ShinedeHub`

Backends dependants, a ne pas modifier sans perimetre explicite:

- auth/users/permissions: `P:\DEV\GitHub\Module-Auth-API`
- API main-site/annonces: `P:\DEV\GitHub\App-ShinedeHub-API`
- socle permissions PHP: `P:\DEV\GitHub\Module-ShinedeCore-PHP`
- client auth TS: `P:\DEV\GitHub\Module-Auth-Core`
- bindings auth React: `P:\DEV\GitHub\Module-Auth-React`

Runtime API:

- `P:\PROD\API\auth`
- `P:\PROD\API\main-site`
- `P:\PROD\API\core`

## URLs

- Site: `https://shinederu.ch/`
- Projets: `https://shinederu.ch/projects`
- Auth API: `https://api.shinederu.ch/auth/`
- Auth front controller conseille: `https://api.shinederu.ch/auth/index.php`
- Main-site API: `https://api.shinederu.ch/main-site/`
- MelodyQuest: `https://melodyquest.shinederu.ch/#/main`
- ShinedeBox: `https://box.shinederu.ch/`
- ShinedeWake: `https://wake.shinederu.ch/`

## Stack frontend

- React 19.3
- TypeScript 6.0
- Vite 8.3 et plugin React 6.1
- Tailwind CSS 4.3
- React Router 7
- ESLint 10.11 et `@typescript-eslint` 8.70
- lucide-react 1.48
- `@shinederu/auth-core`
- `@shinederu/auth-react`

Scripts:

```powershell
npm run dev
npm run lint
npm run typecheck
npm run build
npm run preview
```

`npm run build` lance `npm run typecheck && vite build`. Le typecheck couvre
l'application et `vite.config.ts`, sans emission JavaScript.

L'installation reproductible utilise `npm ci`. Les deux packages
`@typescript-eslint/parser` et `@typescript-eslint/eslint-plugin` sont
declares dans le projet. PostCSS reste uniquement une dependance de
developpement. Les versions exactes sont conservees dans `package-lock.json`.

Executer les builds sur le PC Windows depuis ce repo DEV, meme lorsque
`P:` est un lecteur reseau. L'outillage exige Node.js `^22.13.0 || >=24.0.0`.

La maintenance du 2026-09-25 migre les versions majeures et retire NextUI
avec son plugin Tailwind, `react-icons`, `tailwind-merge`, l'utilitaire
inutilise `src/utils/classNames.ts` ainsi qu'Autoprefixer.
`@eslint/js` est maintenant utilise par `eslint.config.js`; `.eslintrc.cjs`
est retire. Les regles recommandees React Hooks sont actives, sans exclusions
ajoutees pour contourner la migration.

Le theme Tailwind est dans `src/index.css`, avec `@tailwindcss/postcss`.
`tailwind.config.js` est retire. Palette, transitions 250 ms, ombres, gradients
sRGB et marges historiques sont preserves. Navigateurs minimums: Chrome/Edge
111, Safari 16.4 et Firefox 128.

Vite deduplique React/React DOM pour les imports source des modules auth.
Les modules auth et les APIs voisines restent inchanges.

Sur Windows, le serveur Vite utilise le polling (500 ms) pour supporter le
partage reseau `P:`; la surveillance native echoue avec `UNKNOWN: watch`.
Ce comportement n'affecte pas la production.

Apres une maintenance des dependances, completer lint/typecheck/build par
`npm audit` et `npm audit --omit=dev`.

Environnement de validation: Node.js 24.16.0 / npm 11.13.0.
TypeScript reste en `~6.0.3` car `@typescript-eslint` 8.70.1 exige `<6.1.0`;
TypeScript 7 n'est pas encore compatible avec ce controleur. Les types Node
restent sur la branche 24 correspondant au runtime utilise.

Validation du 2026-09-25: installation neuve, lint, typecheck, build et mode dev
reussis. Audits npm complet/runtime: aucune vulnerabilite signalee. Les tests
ponctuels navigateur couvrent 22 controles et 36 captures a 1440/390 px,
avec toutes les APIs simulees (aucune ecriture reelle): formulaires auth,
dashboard selon droits, profil, utilisateurs, annonces et permissions.

## Architecture

Entrees:

- `src/main.tsx`: providers.
- `src/App.tsx`: layout global et reload auth initial.
- `src/index.css`: Tailwind.

Routing:

- `src/utils/routes.tsx`: routes selon auth et permissions.

Contextes:

- `src/shared/context/AuthContext.tsx`
- `src/shared/context/ModalContext.tsx`

Clients API:

- `src/shared/auth/client.ts`
- `src/shared/mainSite/client.ts`

Pages:

- `Homepage.tsx`
- `Projects.tsx`
- `Channels.tsx`
- `Community.tsx`
- `AboutMe.tsx`
- `Dashboard.tsx`
- `Profile.tsx`
- `Users.tsx`
- `Announcements.tsx`
- `CoreAccess.tsx`
- `ResetPassword.tsx`
- `NewPassword.tsx`
- `NewEmail.tsx`

Composants sensibles:

- `ModalLogin.tsx`: login/register et reset entrypoint.
- `ModalMessage.tsx`: result/error/confirm/prompt.
- `MenuCards.tsx`: tuiles dashboard.
- `src/components/cards/ProjectCard.tsx`: cartes de la page Projets.
- `Title.tsx`: titres semantiques.
- `TwitchEmbed.tsx`: chargement a la demande.
- `YouTubeEmbed.tsx`: apercu image.

Catalogue public:

- `src/data/projects.ts`: noms, descriptions, images, liens et disponibilite
  de MelodyQuest, ShinedeBox, ShinedeWake et Ananas.

## Variables d'environnement

Fichiers:

- `.env`
- `.env.production`

Variables attendues par nom:

- `VITE_DEV_MODE`
- `VITE_SHINEDEHUB_VERSION`
- `VITE_SHINEDEHUB_API_AUTH_URL`
- `VITE_SHINEDEHUB_API_MAIN_SITE_URL`
- `VITE_TWITCH_CHANNEL_LINK`
- `VITE_YOUTUBE_CHANNEL_LINK`
- `VITE_YOUTUBE_CHANNEL_ID`
- `VITE_YOUTUBE_API_KEY`
- `VITE_DISCORD_INVITE`

Ne pas recopier les valeurs dans une reponse ou une doc publique.

Compatibilite:

- les anciens `VITE_SHINEDERU_*` restent lus en fallback par certains fichiers;
- les nouvelles configurations doivent utiliser `VITE_SHINEDEHUB_*`.

## Auth

Le frontend utilise `@shinederu/auth-react`.

Au montage:

1. `ExternalAuthProvider` fournit le client auth.
2. `AuthProvider` local mappe l'utilisateur en flags pratiques.
3. `App.tsx` appelle `reload()` une seule fois grace a `hasLoadedAuth`.

Point historique:

- une boucle de reload auth avait fait ramer Firefox;
- `App.tsx` utilise maintenant un `useRef` pour eviter les reloads repetes.

Mode dev:

- si `VITE_DEV_MODE=true`, `AuthContext` injecte un utilisateur local de test;
- ce mode ne doit pas etre actif en production.

## Permissions

Flags frontend:

- `is_admin`
- `can_manage_users`
- `can_manage_announcements`
- `can_access_box`
- `can_access_wake`

Mapping actuel:

- `is_admin`: `user.is_admin`, `users.role='admin'` ou `project_access.is_global_admin`.
- `can_manage_users`: super-admin ou permission auth `users_manage`.
- `can_manage_announcements`: super-admin ou permission main `announcements_manage`.
- `can_access_box`: super-admin ou permission box `files_manage`.
- `can_access_wake`: super-admin ou permissions wake `devices_wake`,
  `devices_manage` ou `users_manage`.

Notation de documentation:

- `auth.users.manage`
- `main.announcements.manage`
- `box.files.manage`
- `wake.devices.wake`
- `wake.devices.manage`
- `wake.users.manage`

Ne pas changer ce mapping sans verifier `Module-Auth-API`.

Les flags Box/Wake restent calcules, mais ne conditionnent plus l'affichage
des cartes: `/projects` est une vitrine publique. Les droits d'utilisation
restent verifies par chaque service; aucun acces supplementaire n'est accorde.

## Routes et acces

Publiques:

- `/`
- `/projects`
- `/channels`
- `/community`
- `/aboutme`
- `/resetPassword`
- `/newPassword`
- `/newEmail`

Connectees:

- `/dashboard`
- `/profile`

Protegees:

- `/users`: `can_manage_users`
- `/announcements`: `can_manage_announcements`
- `/permissions`: `is_admin`
- `/core-access`: redirection vers `/permissions`

Fallback:

- `*` redirige vers `/`.

## Dashboard

Tuiles:

- Profil: toujours visible connecte.
- Utilisateurs: visible avec `can_manage_users`.
- Annonces: visible avec `can_manage_announcements`.
- Permissions: visible avec `is_admin`.

Un lien vers `/projects` remplace les cartes MelodyQuest, ShinedeBox,
ShinedeWake et Ananas, deplacees sur la page publique Projets le 2026-10-05.

Images:

- Les images dans `public/img/dashboard` sont conservees telles quelles.
- Les cartes projets reutilisent ces images, dont `ShinedeBox.gif`.
- `MenuCards.tsx` utilise un mapping explicite et ne teste plus plusieurs URLs.
- Ne pas compresser ou remplacer ces images sans demande explicite.

## Pages publiques

Projets (`/projects`):

- menu Projets visible sans connexion;
- quatre cartes avec image et description: MelodyQuest, ShinedeBox,
  ShinedeWake et Ananas;
- liens historiques vers les trois services disponibles, sans changement de
  leurs URLs ni de leurs regles d'acces;
- Ananas reste indisponible, sans lien invente;
- donnees dans `src/data/projects.ts`, rendu via `ProjectCard.tsx`;
- metadonnees SEO de route et entree dans `public/sitemap.xml`.

Validation du 2026-10-05: lint/typecheck/build reussis sur le PC; 27 controles
navigateur a 390/768/1024/1440 px, acces anonyme/basic/admin, dashboard,
navigation, clavier, hover/focus, mouvements reduits, images et SEO.
Toutes les APIs de ces tests sont simulees, sans ecriture reelle.

Accueil:

- texte d'introduction court;
- annonces publiques;
- cartes Twitch/YouTube.

Channels:

- Twitch charge son lecteur uniquement au clic;
- YouTube affiche une image locale;
- pas de timer de rotation automatique.

Community:

- Discord charge son widget uniquement au clic;
- pas de timer de rotation automatique.

AboutMe:

- bio mise a jour apres obtention du CFC;
- layout responsive valide desktop/mobile;
- un seul `h1` visible attendu.

## SEO

Fichiers:

- `index.html`: metadonnees statiques d'accueil;
- `src/components/seo/Seo.tsx`: metadonnees dynamiques par route React;
- `public/robots.txt`: declaration du sitemap;
- `public/sitemap.xml`: sitemap public.

Le JSON-LD `WebSite` dans `index.html` doit garder `name: "Shinederu"`. Ne pas remettre `Shinederu.ch` comme nom public; `Shinederu.ch` est seulement le domaine.

Routes indexables:

- `/`
- `/projects`
- `/aboutme`
- `/channels`
- `/community`

Routes volontairement `noindex, follow`:

- `/resetPassword`
- `/newPassword`
- `/newEmail`
- `/dashboard`
- `/profile`
- `/users`
- `/announcements`
- `/permissions`
- `/core-access`

Search Console:

- propriete domaine validee par DNS TXT;
- soumettre `https://shinederu.ch/sitemap.xml` apres deploiement;
- utiliser l'inspection d'URL pour demander l'indexation de l'accueil;
- suivre les resultats sur plusieurs jours/semaines.

Limite: le projet est une SPA. Les metadonnees route par route sont appliquees
par React apres chargement. Pour un SEO plus ambitieux, envisager pre-render/SSR
ou generation HTML statique des pages publiques.

## Utilisateurs

Fichier: `src/pages/Users.tsx`.

Fonctions:

- listing utilisateurs;
- stats rapides;
- recherche client;
- filtres;
- panneau admin par utilisateur;
- modification pseudo;
- changement mot de passe;
- upload avatar;
- blocage/deblocage avec motif.

Contraintes:

- pseudo min 4, max 24;
- source frontend: `src/shared/auth/constraints.ts`;
- validation definitive: backend auth.

Actions API utilisees:

- `listUsers`
- `updateUserAdmin`
- `updateUserAvatarAdmin`

Limite:

- recherche/pagination sont encore cote client;
- prevoir pagination serveur si le nombre de comptes grossit.

## Annonces

Fichier admin: `src/pages/Announcements.tsx`.
Fichier public: `src/pages/Homepage.tsx`.
Client: `src/shared/mainSite/client.ts`.

Actions:

- `listPublicAnnouncements`
- `listAnnouncements`
- `createAnnouncement`
- `updateAnnouncement`
- `deleteAnnouncement`

Endpoint: `https://api.shinederu.ch/main-site/`.
Table backend: `main_announcements`.

## Permissions

Fichier: `src/pages/CoreAccess.tsx`.

Route: `/permissions`.

Fonctions:

- lister les projets declares;
- creer/modifier projets;
- creer/modifier roles;
- creer/modifier permissions;
- associer permissions a un role;
- associer roles projet a un utilisateur.

Attention technique:

- `CoreAccess.tsx` utilise des refs pour auth/modal;
- eviter de remettre `auth` ou `modalCtx` comme dependances directes de
  `loadOverview`;
- cela peut relancer `listCoreAccess` en boucle via l'etat `isLoading` du client
  auth partage.

## Reset password et email

Routes:

- `/resetPassword`
- `/newPassword`
- `/newEmail`

Historique:

- le reset password avait echoue avec `405 Not Allowed` quand l'URL auth ciblait
  `/auth/` au lieu de `/auth/index.php`;
- `src/shared/auth/client.ts` normalise maintenant l'URL.

## Base de donnees

Le frontend ne touche pas MySQL directement.

Tables backend qui impactent ShinedeHub:

- `users`
- `auth_sessions`
- `auth_password_reset_tokens`
- `auth_email_verification_tokens`
- `core_projects`
- `core_project_roles`
- `core_project_permissions`
- `core_project_role_permissions`
- `core_user_project_roles`
- `main_announcements`

Migrations backend connues:

- `Module-ShinedeCore-PHP/sql/001_core_project_access.sql`
- `Module-Auth-API/sql/001_auth_prefix_tables.sql`
- `Module-Auth-API/sql/002_user_account_moderation.sql`
- `App-ShinedeHub-API/sql/001_main_site_announcements.sql`
- `App-ShinedeHub-API/sql/002_rename_main_announcements.sql`

Ne pas appliquer de migration depuis ce repo frontend.

## Deploiement

Deploiement frontend uniquement:

```powershell
cd P:\DEV\GitHub\App-ShinedeHub
npm run lint
npx tsc --noEmit
npm run build
```

Puis copier `dist/` vers `P:\PROD\ShinedeHub`.

Commande recommandee:

```powershell
$distRoot = Resolve-Path -LiteralPath 'P:\DEV\GitHub\App-ShinedeHub\dist'
$distAssets = Resolve-Path -LiteralPath 'P:\DEV\GitHub\App-ShinedeHub\dist\assets'
$prodRoot = Resolve-Path -LiteralPath 'P:\PROD\ShinedeHub'
$prodAssetsPath = Join-Path $prodRoot.Path 'assets'
if (-not (Test-Path -LiteralPath $prodAssetsPath)) {
  New-Item -ItemType Directory -Path $prodAssetsPath | Out-Null
}
$prodAssets = Resolve-Path -LiteralPath $prodAssetsPath

Copy-Item -Path (Join-Path $distAssets.Path '*') -Destination $prodAssets.Path -Force -ErrorAction Stop
# Si des images ont change, copier les fichiers concernes de dist/img vers PROD/img ici.
Copy-Item -LiteralPath (Join-Path $distRoot.Path 'robots.txt') -Destination (Join-Path $prodRoot.Path 'robots.txt') -Force -ErrorAction Stop
Copy-Item -LiteralPath (Join-Path $distRoot.Path 'sitemap.xml') -Destination (Join-Path $prodRoot.Path 'sitemap.xml') -Force -ErrorAction Stop
Copy-Item -LiteralPath (Join-Path $distRoot.Path 'index.html') -Destination (Join-Path $prodRoot.Path 'index.html') -Force -ErrorAction Stop
```

Executer la copie seulement apres la reussite des verifications et du build.
Copier les assets et les images modifiees avant `index.html`, publie en dernier.
Conserver les anciens assets lors du deploiement; leur nettoyage est une
operation separee, apres verification qu'ils ne sont plus references.
Les images dashboard restent conservees telles quelles.

Ne pas utiliser `Copy-Item -LiteralPath ...\*`: PowerShell ne developpe pas le
wildcard en `-LiteralPath`.

Ne pas deployer les docs projet en PROD.

## Verifications de reprise

Git:

```powershell
git -c safe.directory=* -C P:\DEV\GitHub\App-ShinedeHub status --short --branch
```

Checks front:

```powershell
cd P:\DEV\GitHub\App-ShinedeHub
npm run lint
npx tsc --noEmit
npm run build
```

Smoke HTTP:

```powershell
curl.exe -sI https://shinederu.ch/
curl.exe -sI https://shinederu.ch/projects
curl.exe -sI https://shinederu.ch/robots.txt
curl.exe -sI https://shinederu.ch/sitemap.xml
curl.exe -sI https://shinederu.ch/assets/<asset-js-courant>.js
curl.exe -sI https://shinederu.ch/assets/<asset-css-courant>.css
```

Remplacer les noms d'assets par ceux references dans `index.html` deploye.

Smoke manuel public:

- ouvrir `/`;
- ouvrir `/projects` sans connexion depuis le menu Projets;
- verifier les quatre images/descriptions, les trois liens existants et Ananas
  indisponible sans lien, puis le titre/canonical et l'entree sitemap;
- ouvrir `/aboutme`;
- ouvrir `/channels`;
- verifier que le lecteur Twitch n'est pas charge avant clic;
- ouvrir `/community`;
- verifier que le widget Discord n'est pas charge avant clic;
- tester mobile pour absence d'overflow horizontal.

Smoke utilisateur:

- login;
- ouvrir `/dashboard`;
- verifier les tuiles profil/admin selon permissions, le lien vers `/projects`
  et l'absence des quatre anciennes cartes projets;
- ouvrir `/profile`;
- modifier pseudo dans la limite 4-24;
- tester upload avatar si besoin.

Smoke admin utilisateurs:

- ouvrir `/users`;
- rechercher/filtrer;
- modifier pseudo d'un compte de test;
- modifier mot de passe d'un compte de test;
- remplacer avatar d'un compte de test;
- bloquer/debloquer un compte de test.

Smoke admin annonces:

- ouvrir `/announcements`;
- creer une annonce de test;
- verifier l'accueil;
- modifier puis supprimer l'annonce.

Smoke super-admin:

- ouvrir `/permissions`;
- charger overview;
- verifier projets/roles/permissions;
- ne modifier qu'un role/assignation non critique.

## Historique recent

Commits front recents:

- `17274b9` Fix page heading semantics
- `e251712` Improve ShinedeHub UI polish
- `c5dc0f2` Reduce repetition in about page copy
- `471f380` Restore French accents on about page
- `c6e0f2a` Refresh about page biography
- `c296af1` Fix managed user panel layout
- `f96a413` Add admin password management and Box dashboard tile
- `c4f7edf` Fix auth front controller URL
- `2ca2545` Gate Wake dashboard tile by access
- `7c8669b` Prevent repeated auth reloads

Changements fonctionnels importants:

- bio `/aboutme` remise a jour: CFC obtenu, streams moins centraux, projets plus
  presents;
- page `/users` transformee en panneau de management utilisateur;
- admins peuvent modifier pseudo, mot de passe, avatar et blocage;
- historiquement, ShinedeBox ajoute au dashboard et ShinedeWake filtre selon
  permission; depuis le 2026-10-05, leurs cartes sont sur `/projects`;
- URL Auth forcee vers `index.php` pour eviter les 405;
- reload auth limite pour eviter boucle JS;
- timers UI inutiles retires;
- Twitch/Discord charges a la demande;
- titres HTML corriges.
- titres et descriptions SEO reformules pour le public sous le seul nom
  `Shinederu`, avec accents, metadonnees sociales et donnees structurees;
- GIF historique ShinedeBox reintegre dans les sources, puis conserve pour sa
  carte sur `/projects`;
- 2026-10-05: catalogue public Projets pour les quatre projets, dashboard
  recentre sur le profil/admin; aucun changement des services ni de leurs droits.

## Limites connues

- Debordement mobile preexistant a 390 px dans l'onglet Utilisateurs de
  `/permissions`, observe aussi sur la baseline avant migration.
- Pas de tests automatises applicatifs.
- `CoreAccess.tsx` contient encore des libelles historiques sans accents.
- `src/assets/react.svg` semble etre un reliquat Vite.
- Les images dashboard sont lourdes mais conservees volontairement.
- `updateUserRole` reste une compatibilite cote auth; utiliser `/permissions`
  pour les roles.
- Pagination `/users` cote client uniquement.
- Pas de journal d'audit admin pour `/users`.

## Parking d'idees (pas une roadmap)

Cette liste conserve des pistes possibles sans les planifier. Ne prendre un
point que sur decision explicite, pour un besoin concret et avec un perimetre
borne. Ne pas enchainer les autres points « au passage ».

- Ajouter audit log admin pour `/users`.
- Ajouter pagination/recherche serveur pour `/users`.
- Nettoyer `src/assets/react.svg` si confirme inutilise.
- Harmoniser les libelles FR de `CoreAccess.tsx`.
- Ajouter tests d'integration API cote repos backend, si ces projets sont ouverts
  explicitement.
- Ajouter checks e2e legers sur login/dashboard/pages publiques.
- Envisager pre-render/SSR si le SEO devient un vrai objectif de croissance.

## Regle finale pour le prochain agent

Avant toute action, se poser la question:

```text
Est-ce que je suis en train de modifier un autre projet que App-ShinedeHub?
```

Si oui, s'arreter, documenter le besoin, et attendre une demande explicite.

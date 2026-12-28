# ShinedeHub

## Version Vue 3 du 28 décembre 2026

Les instructions de cette section priment sur le dossier de référence React conservé plus bas pour la maintenance de l’ancienne version.

Le point d’entrée est src/site/main.ts. Vue 3 et TypeScript strict pilotent les pages publiques, le compte, le tableau de bord et les trois outils d’administration. Le rendu initial de chaque route est pré-généré dans dist/ par scripts/prerender.mjs. Les pages privées ne contiennent aucune donnée personnelle et restent en noindex. Les annonces et la session sont actualisées côté navigateur. Les anciens composants React restent disponibles en source et hors du bundle servi. Les illustrations historiques restent intactes. Les illustrations sont chargées à la demande et les intégrations externes attendent un clic.

## Navigation dans le Hub

Les liens internes du Hub changent la vue sous l’en-tête sans recréer l’application Vue. La liste des routes vient de `src/site/meta.ts`, commune au prérendu et à `src/site/navigation.ts`. Les URL directes et le rechargement du navigateur utilisent toujours le HTML pré-généré. Les liens externes, les nouvelles fenêtres, les téléchargements, les ancres et les liens contenant des paramètres conservent le comportement du navigateur.

Le profil reste en mémoire. Au premier affichage, l’en-tête réserve la place du compte jusqu’à la réponse de `me`. Les boutons de connexion ne sont affichés qu’après vérification. Les changements de page mettent à jour le titre, le lien canonique, les métadonnées et le contenu principal. Les formulaires et les vues privées sont démontés en quittant leur page. La déconnexion et la suppression d’un compte provoquent volontairement un nouveau chargement. Les contrôles au retour sur l’onglet et les refus de session restent actifs.

## Identité visuelle du Hub

Le gabarit Vue reprend le rendu du 5 octobre 2026, commit `2b33d11`. Le bandeau dégradé, les deux barres d’en-tête, le fond anthracite, les textes et les cartes illustrées reprennent la présentation du site d’origine. La feuille `src/index.css` conserve le thème Tailwind. Poppins est distribuée localement avec sa licence. Les lecteurs Twitch et Discord restent chargés à la demande. Le tableau de bord et les formulaires de gestion conservent les droits et le journal introduits lors de la migration.

Pour une maintenance technique, garder la charte, les textes et les illustrations. Comparer à 390 et 1 280 px l’accueil, les projets, le menu, la connexion et les pages de gestion avant publication. Les tests Playwright vérifient la structure, le thème et la navigation.

## Compte et administration

Les archives npm de `@shinederu/auth-core` et `@shinederu/auth-vue` 0.4.0 sont fournies dans `packages/` et vérifiées par le verrou npm. Le navigateur conserve le profil en mémoire. Le Hub utilise les formulaires Vue communs pour la connexion, l’inscription et la récupération. La connexion réussie établit le cookie de session. Le Hub charge ensuite le profil par `me` avant de consulter les données protégées. Le changement d’adresse demande le mot de passe actuel. Les confirmations d’e-mail nécessitent un clic explicite. Les jetons des liens sont retirés de la barre d’adresse à l’ouverture.

La session commune expire après sept jours d’inactivité. Sur chaque page, y compris les pages publiques, le navigateur signale à l’API Auth l’ouverture visible et les interactions de l’utilisateur via `sessionActivity`. Le prérendu HTML et la lecture du profil par `me` ne prolongent pas la session. Les onglets du Hub se signalent les connexions et déconnexions sans échanger de profil. Au retour dans un onglet ou une page restaurée, le Hub vérifie la session, sauf pendant une déconnexion ou si celle-ci attend une nouvelle tentative.

Une session expirée ou un 401 retire les données privées. Un refus d’accès à une page de gestion permet de revérifier ses droits. Une panne du service de profil masque les données et propose une nouvelle tentative. Les chargements des vues sont indépendants du verrou des formulaires. Une reconnexion sur place relance la lecture de la vue.

L’annuaire `/users` charge 50 comptes à la fois. La requête POST `listUsers` transmet `limit`, `offset`, `search` et `filter` en JSON pour éviter d’inscrire la recherche dans l’URL. Le total porte sur le filtre actif et `stats` sur tout l’annuaire. La page `/permissions` demande `listCoreAccess` avec `compact=1` et charge `listCoreAccessHistory` à l’ouverture du journal. Enregistrer un rôle puis appliquer ses permissions séparément. L’API Auth doit aussi accepter les requêtes DELETE en JSON. L’accueil demande quatre annonces à la fois.

## Configuration et tests

Les variables VITE_SHINEDEHUB_API_AUTH_URL et VITE_SHINEDEHUB_API_MAIN_SITE_URL désignent les API publiques. Fournir VITE_TWITCH_CHANNEL_LINK, VITE_YOUTUBE_CHANNEL_LINK, VITE_DISCORD_INVITE et VITE_SHINEDEHUB_VERSION pour les liens et la version. Ne mettre aucune clé privée dans le frontend. Le montage Vue n’utilise pas le faux utilisateur de l’ancien mode de développement React.

Sous Node 24 ou ultérieur, exécuter `npm ci`, `npm run lint`, `npm run build` puis `npm test`. Les tests Playwright utilisent Chrome sous Windows et Chromium ailleurs. Ils interceptent les requêtes externes et couvrent notamment les largeurs de 390 et 1 280 px, les droits, la reconnexion après expiration, les déconnexions entre onglets, les pannes de service, le changement d’e-mail, la pagination et le HTML produit.

Tailwind recherche les classes dans `index.html` et `src/site/`. Déclarer toute nouvelle source de classes dans `src/index.css`. Seul le build client copie les ressources publiques. Le prérendu vérifie la présence d’une seule illustration de profil et normalise sa casse dans `dist/img/dashboard/Profile.gif` pour les serveurs Linux. Les annonces attendent une réponse JSON avec `success` à vrai et une liste. En cas de réponse invalide, l’accueil propose une nouvelle tentative.

Déployer le contenu complet de dist/ dans P:/PROD/ShinedeHub, y compris les sous-répertoires de routes. Le serveur doit savoir servir une route par son index.html local puis retomber sur /index.html. Ne pas publier dist-ssr. Préserver les fichiers de la livraison précédente hors de la racine publique pour pouvoir restaurer l’ensemble HTML et assets d’une même version. Livrer le journal SQL, le module PHP et les API avant le site.

## Référence historique de la version React


Frontend principal de l'ecosysteme Shinede, servi sur
`https://shinederu.ch/`.

Derniere mise a jour documentaire: 2026-10-05.

## Role

ShinedeHub est le nom du projet frontend. Le nom public affiche et indexe du
site est **Shinederu**.

Le site est le portail public et le tableau de bord utilisateur/admin du domaine
`shinederu.ch`.

## Statut produit

ShinedeHub est maintenu a la demande. Il n'est ni en pause ni archive: une
correction ou une petite evolution peut etre realisee lorsqu'un besoin concret
apparait. Il n'a pas de roadmap proactive permanente; les idees non priorisees
restent dans un parking et ne declenchent aucun travail.

Le site sert a:

- presenter l'accueil public, les chaines, la communaute et la bio;
- ouvrir les flux login, inscription, reset password et confirmation email;
- donner acces au dashboard apres connexion;
- presenter les projets Shinede dans la page publique `/projects`;
- administrer les utilisateurs via `/users`;
- administrer les annonces publiques via `/announcements`;
- administrer les projets, roles et permissions via `/permissions`.

Le projet est le frontend uniquement. Les donnees, sessions, permissions,
annonces et avatars passent par les APIs proprietaires sous
`https://api.shinederu.ch`.

## Repo et deploiement

- Repo source: `P:\DEV\GitHub\App-ShinedeHub`
- Remote: `https://github.com/Shinederu/App-ShinedeHub.git`
- Branche standard: `main`
- Build local: `P:\DEV\GitHub\App-ShinedeHub\dist`
- Runtime PROD: `P:\PROD\ShinedeHub`
- URL publique: `https://shinederu.ch/`
- Version publique affichee: `VITE_SHINEDEHUB_VERSION=0.3.3`
- Version package npm privee: `package.json` `0.2.2`

`P:\PROD\ShinedeHub` ne doit contenir que le runtime public genere par Vite:

- `index.html`
- `assets/`
- `img/`
- `robots.txt`
- `sitemap.xml`

Ne pas deployer `.git`, `node_modules`, `src/`, fichiers de config dev, tests,
caches, brouillons, docs internes ou secrets.

Les noms des assets Vite changent selon le contenu du build; `index.html`
indique les fichiers JavaScript et CSS courants.

## Endpoints

Le frontend consomme uniquement les APIs publiques sous `api.shinederu.ch`.

- Auth/users/permissions: `https://api.shinederu.ch/auth/`
- Site principal/annonces: `https://api.shinederu.ch/main-site/`

Important pour l'auth:

- `VITE_SHINEDEHUB_API_AUTH_URL` doit pointer vers
  `https://api.shinederu.ch/auth/index.php`.
- Les appels `PUT` ou `DELETE` vers le dossier `/auth/` peuvent etre bloques
  par Nginx avec `405 Not Allowed` avant PHP.
- Le client normalise l'URL dans `src/shared/auth/client.ts` pour ajouter
  `index.php` si besoin.

Les endpoints backend restent documentes dans les repos proprietaires:

- `Module-Auth-API`
- `App-ShinedeHub-API`
- `Module-ShinedeCore-PHP`

Regle de perimetre workspace: ne pas modifier ces repos depuis une tache
ShinedeHub frontend, sauf demande explicite de l'utilisateur.

## Authentification et permissions

Modules utilises:

- `@shinederu/auth-core`
- `@shinederu/auth-react`

Aliases Vite:

- `@` -> `src`
- `@shinederu/auth-core` -> `../Module-Auth-Core/src/index.ts`
- `@shinederu/auth-react` -> `../Module-Auth-React/src/index.ts`

Le contexte frontend est dans `src/shared/context/AuthContext.tsx`.
Il mappe `auth?action=me` vers des flags simples:

- `isLoggedIn`
- `is_admin`
- `can_manage_users`
- `can_manage_announcements`
- `can_access_box`
- `can_access_wake`

Permissions stables consommees:

- `core.super_admin`: acces `/permissions` et bypass dashboard.
- `auth.users_manage`: alimente `can_manage_users`.
- `main.announcements_manage`: alimente `can_manage_announcements`.
- `box.files_manage`: alimente `can_access_box`.
- `wake.devices_wake`, `wake.devices_manage`, `wake.users_manage`: alimentent
  `can_access_wake`.

Les flags Box/Wake restent dans le contexte, mais ne filtrent pas la vitrine
publique `/projects`. Les permissions des services eux-memes restent
inchangees: voir une carte ou suivre son lien n'accorde aucun droit d'acces.

Notation documentaire ecosysteme:

- `auth.users.manage`
- `main.announcements.manage`
- `box.files.manage`
- `wake.devices.wake`
- `wake.devices.manage`
- `wake.users.manage`

Le backend renvoie les permissions sous forme compatible avec le code actuel
(`users_manage`, `announcements_manage`, etc.). Ne pas changer ce mapping cote
frontend sans verifier le contrat `Module-Auth-API`.

Les roles se gerent dans `/permissions`; `/users` ne doit pas devenir le panneau
principal de gestion des roles.

## Routes

Routes publiques:

- `/`
- `/projects`
- `/channels`
- `/community`
- `/aboutme`
- `/resetPassword`
- `/newPassword`
- `/newEmail`

Routes connectees:

- `/dashboard`
- `/profile`

Routes privilegiees:

- `/users`: `auth.users_manage` ou super-admin.
- `/announcements`: `main.announcements_manage` ou super-admin.
- `/permissions`: super-admin global.
- `/core-access`: redirection historique vers `/permissions`.

Les routes inconnues redirigent vers `/`.

## SEO et Search Console

Le site utilise une couche SEO route par route dans
`src/components/seo/Seo.tsx`.

Nom public:

- site: `Shinederu`
- projet/repo: `ShinedeHub`

Metadonnees gerees:

- `document.title`
- `meta description`
- `meta robots`
- canonical
- OpenGraph
- Twitter card
- JSON-LD `WebSite` sur `/`
- JSON-LD `Person` sur `/aboutme`

La page d'accueil est presentee publiquement comme
`Shinederu — Projets, streams et communaute`. Les titres et descriptions
destines aux moteurs et aux apercus sociaux doivent parler aux visiteurs et ne
doivent jamais exposer le nom technique `ShinedeHub`.

Pages indexables et presentes dans `public/sitemap.xml`:

- `/`
- `/projects`
- `/aboutme`
- `/channels`
- `/community`

Routes non indexables via `robots=noindex, follow`:

- routes auth: `/resetPassword`, `/newPassword`, `/newEmail`
- routes connectees: `/dashboard`, `/profile`
- routes admin: `/users`, `/announcements`, `/permissions`, `/core-access`

`public/robots.txt` autorise le crawl et declare le sitemap:

- `https://shinederu.ch/sitemap.xml`

Apres deploiement SEO, actions conseillees dans Google Search Console:

- soumettre `https://shinederu.ch/sitemap.xml`;
- inspecter `https://shinederu.ch/` puis demander l'indexation;
- verifier les pages publiques principales avec l'outil d'inspection d'URL;
- suivre l'onglet Performance apres quelques jours/semaines.

Limite technique: ShinedeHub est une SPA Vite. Le HTML initial contient les
metadonnees d'accueil; les metadonnees par route sont appliquees apres rendu
React. Google sait rendre le JavaScript, mais un pre-render/SSR serait plus fort
si le SEO devenait un objectif majeur.

## Pages et composants principaux

- `src/App.tsx`: layout global, header, footer, reload auth au montage.
- `src/main.tsx`: providers React, auth et modales.
- `src/utils/routes.tsx`: routes selon auth/permissions.
- `src/pages/Homepage.tsx`: accueil public + annonces.
- `src/pages/Projects.tsx`: catalogue public des quatre projets.
- `src/data/projects.ts`: noms, descriptions, images, liens et disponibilite des projets.
- `src/pages/Channels.tsx`: Twitch/YouTube, lecteur Twitch charge au clic.
- `src/pages/Community.tsx`: Discord, widget charge au clic.
- `src/pages/AboutMe.tsx`: bio publique responsive.
- `src/pages/Dashboard.tsx`: profil, outils admin selon droits et lien vers Projets.
- `src/pages/Profile.tsx`: profil, avatar, email, reset password, zone sensible.
- `src/pages/Users.tsx`: management utilisateurs.
- `src/pages/Announcements.tsx`: CRUD annonces.
- `src/pages/CoreAccess.tsx`: projets, roles, permissions, assignations.
- `src/components/decoration/Title.tsx`: titres semantiques `h1` a `h6`.
- `src/components/cards/MenuCards.tsx`: tuiles dashboard avec mapping image explicite.
- `src/components/cards/ProjectCard.tsx`: presentation des projets et de leur disponibilite.
- `src/components/integrations/TwitchEmbed.tsx`: charge le script Twitch au clic.
- `src/components/modals/ModalLogin.tsx`: login/register, submit avec `Enter`.
- `src/components/modals/ModalMessage.tsx`: result/error/confirm/prompt.

## Projets

La page publique `/projects`, accessible depuis le menu Projets, presente les
images historiques et les descriptions de quatre projets, sans exiger de
connexion:

- MelodyQuest -> `https://melodyquest.shinederu.ch/#/main`
- ShinedeBox -> `https://box.shinederu.ch/`
- ShinedeWake -> `https://wake.shinederu.ch/`
- Ananas -> indisponible, sans lien

Les URLs et les droits propres aux services ne changent pas. Les donnees sont
centralisees dans `src/data/projects.ts` et rendues par `ProjectCard.tsx`.
La page dispose de metadonnees SEO et figure dans le sitemap.

Validation du 2026-10-05: lint, typecheck et build reussis sur le PC Windows.
Un smoke navigateur ponctuel valide 27 controles a 390/768/1024/1440 px:
acces public et connecte, navigation, dashboard selon droits, images, SEO,
clavier, survol et mouvements reduits. APIs simulees, aucune ecriture reelle.

Les images restent a leur emplacement historique `public/img/dashboard`,
sans compression ni remplacement. ShinedeBox utilise toujours `ShinedeBox.gif`.

## Dashboard

Tuiles:

- Profil -> `/profile`
- Utilisateurs -> `/users`, visible avec `can_manage_users`
- Annonces -> `/announcements`, visible avec `can_manage_announcements`
- Permissions -> `/permissions`, visible avec `is_admin`

Un lien vers `/projects` remplace les quatre cartes projets du dashboard.
`MenuCards` n'essaie plus plusieurs URLs par tuile; les chemins sont explicites
pour eviter les probes/404 en cascade.

## Utilisateurs

Contraintes pseudo:

- minimum: 4 caracteres
- maximum: 24 caracteres
- source frontend: `src/shared/auth/constraints.ts`
- la validation definitive reste cote API auth.

Page `/users`:

- liste les comptes;
- recherche par pseudo, email, ID, role projet ou motif de blocage;
- filtre tous/verifies/en attente/bloques/super-admins;
- affiche email, verification, statut actif/bloque, roles projet;
- permet de modifier pseudo, mot de passe, avatar;
- permet de bloquer/debloquer un compte avec motif admin.

Le panneau de gestion est limite a deux colonnes maximum pour rester lisible
dans la table.

Le blocage de compte est une responsabilite `Module-Auth-API`.
ShinedeHub ne modifie pas directement la base.

## Annonces

Frontend:

- public: `src/pages/Homepage.tsx`
- admin: `src/pages/Announcements.tsx`
- client API: `src/shared/mainSite/client.ts`

Actions API utilisees:

- `listPublicAnnouncements`
- `listAnnouncements`
- `createAnnouncement`
- `updateAnnouncement`
- `deleteAnnouncement`

Table backend documentee: `main_announcements`.

## Base de donnees

Le frontend ne se connecte jamais directement a MySQL.

Schema partage documente: `ShinedeCore`.

Tables impactant ShinedeHub via APIs:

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

Toute migration ou correction DB doit etre faite dans le repo backend
proprietaire explicitement ouvert par l'utilisateur.

## Dossiers runtime et fichiers partages

ShinedeHub n'a pas de stockage persistant propre.

- Avatars: API Auth.
- Sessions: API Auth.
- Annonces: API main-site.
- Permissions: API Auth/Core.

`P:\PROD\ShinedeHub` est public. Ne jamais y placer de secret ou de document
interne.

## Temps reel et evenements

ShinedeHub ne consomme et ne publie aucun flux Mercure actuellement.

HTTP suffit au besoin actuel et aucun panneau temps reel n'est planifie. Ne pas
ajouter de flux sans besoin explicite et observe. Si ce besoin apparait, les
commandes restent dans l'API proprietaire et l'etat reste relisible en HTTP.

## Dependances inter-projets

Dependances fonctionnelles:

- `Module-Auth-API`: auth, sessions, profil, utilisateurs, permissions.
- `Module-ShinedeCore-PHP`: modele de permissions `core_*` cote backend.
- `App-ShinedeHub-API`: annonces du site principal.
- `Module-Auth-Core`: client auth TypeScript.
- `Module-Auth-React`: provider/hooks React.

Liens externes de la page Projets:

- MelodyQuest
- ShinedeBox
- ShinedeWake

Regle importante: ShinedeHub ne doit pas modifier ces projets. Si une correction
semble necessaire ailleurs, la documenter et attendre une demande explicite.

## Dependances et outillage

Migration du 2026-09-25: React/React DOM 19.3, React Router 7.18,
Vite 8.3, plugin React 6.1, Tailwind CSS 4.3, TypeScript 6.0,
ESLint 10.11 et Lucide 1.48.
Les versions exactes sont verrouillees dans `package-lock.json`.

- ESLint utilise `eslint.config.js` (flat config), les recommandations
  TypeScript/React Hooks et les regles React Refresh de Vite.
- TypeScript reste en `~6.0.3`: `@typescript-eslint` 8.70.1 exige une version
  `<6.1.0`. Ne pas forcer TypeScript 7 tant que cette compatibilite manque.
- Les types Node suivent Node 24, utilise pour la validation, pas Node 26.
- Tailwind utilise `@tailwindcss/postcss` et un theme CSS dans `src/index.css`.
  Les anciens fichiers `.eslintrc.cjs` et `tailwind.config.js` sont retires.
  Autoprefixer n'est plus necessaire; PostCSS reste une dependance dev.
- NextUI, son plugin Tailwind, `react-icons`, `tailwind-merge`, l'utilitaire
  inutilise `src/utils/classNames.ts` ont ete retires lors du nettoyage initial.
- `src/index.css` preserve palette sRGB, ombres, transitions 250 ms et
  espacements historiques. Les utilitaires `stack-y-*` gardent les anciennes
  marges entre freres; ne pas les remplacer aveuglement par `space-y-*` v4.
- Vite deduplique React/React DOM pour les modules auth importes en source.
  Aucun module partage ni backend n'est modifie par cette migration.
- Le pictogramme Twitch existant est conserve en SVG local dans `AboutMe.tsx`:
  Lucide 1 ne fournit plus les icones de marques.

Node.js requis par l'outillage: `^22.13.0 || >=24.0.0`.
Environnement de validation: Node.js 24.16.0 et npm 11.13.0.
Executer les commandes depuis le PC Windows dans le repo DEV, y compris
lorsque `P:` est un lecteur reseau.

Sur Windows, Vite surveille les fichiers par polling (500 ms): les evenements
natifs du partage `P:` provoquent sinon une erreur `UNKNOWN: watch`.
Ce reglage ne concerne que le serveur de developpement, pas le site publie.

Navigateurs minimums pour Tailwind 4: Chrome/Edge 111, Safari 16.4,
Firefox 128. Voir le [guide de migration officiel](https://tailwindcss.com/docs/upgrade-guide).

Pour recreer les dependances a partir du verrouillage et les verifier:

```powershell
cd P:\DEV\GitHub\App-ShinedeHub
npm ci
npm run lint
npm run typecheck
npm run build
npm audit
npm audit --omit=dev
```

`npm run typecheck` verifie l'application, ses imports auth et la configuration
Vite. `npm run build` execute ce controle avant la compilation de production.

Validation de migration du 2026-09-25: installation neuve, lint sans erreur ni
avertissement, typecheck, build et demarrage dev valides sur le PC. Les deux
audits npm ne signalent aucune vulnerabilite. Un test navigateur ponctuel a
valide 22 controles a 1440/390 px, avec 36 captures et API simulees uniquement:
connexion/inscription, recuperation, droits dashboard, profil, utilisateurs,
annonces et permissions. Aucune ecriture de test sur les APIs reelles.

## Configuration

Fichiers suivis:

- `.env`
- `.env.production`

Ces fichiers ne doivent contenir que des variables Vite publiques.
Ne pas ajouter de secret serveur.

Variables par nom:

- `VITE_DEV_MODE`
- `VITE_SHINEDEHUB_VERSION`
- `VITE_SHINEDEHUB_API_AUTH_URL`
- `VITE_SHINEDEHUB_API_MAIN_SITE_URL`
- `VITE_TWITCH_CHANNEL_LINK`
- `VITE_YOUTUBE_CHANNEL_LINK`
- `VITE_YOUTUBE_CHANNEL_ID`
- `VITE_DISCORD_INVITE`

Les anciens noms `VITE_SHINEDERU_*` sont lus en fallback par compatibilite, mais
les nouvelles configurations doivent utiliser `VITE_SHINEDEHUB_*`.

## Verifications

Commandes standard:

```powershell
cd P:\DEV\GitHub\App-ShinedeHub
npm run lint
npx tsc --noEmit
npm run build
```

Executer `npm run build` sur le PC Windows depuis ce repo, meme lorsque
les fichiers sont sur le partage reseau `P:`.

Smoke HTTP apres deploiement:

```powershell
curl.exe -sI https://shinederu.ch/
curl.exe -sI https://shinederu.ch/projects
curl.exe -sI https://shinederu.ch/robots.txt
curl.exe -sI https://shinederu.ch/sitemap.xml
curl.exe -sI https://shinederu.ch/assets/<asset-js-courant>.js
curl.exe -sI https://shinederu.ch/assets/<asset-css-courant>.css
```

Smoke API, sans afficher de secret:

```powershell
Invoke-WebRequest -Uri 'https://api.shinederu.ch/main-site/?action=listPublicAnnouncements' -UseBasicParsing -TimeoutSec 20
```

`auth?action=listUsers` sans session doit renvoyer une erreur auth controlee,
pas une erreur fatale.

Pour la page Projets, verifier sans connexion et sur mobile: lien du menu,
quatre cartes et images, trois URLs existantes et Ananas sans lien. Verifier
le titre/canonical de `/projects`, sa presence dans le sitemap et le dashboard
connecte recentre sur le profil/admin avec son lien vers Projets.

## Deploiement

Workflow:

1. Modifier dans `P:\DEV\GitHub\App-ShinedeHub`.
2. Linter, typer, builder.
3. Commit/push sur `main`.
4. Synchroniser uniquement `dist/` vers `P:\PROD\ShinedeHub`.

Commande de deploiement front:

```powershell
cd P:\DEV\GitHub\App-ShinedeHub
npm run build

if ($LASTEXITCODE -ne 0) { throw 'Build echoue: deploiement annule.' }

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

Copier les assets et les images modifiees avant `index.html`, publie en dernier.
Conserver les anciens assets lors du deploiement; leur nettoyage est une
operation separee, apres verification qu'ils ne sont plus references.
Les images dashboard restent conservees telles quelles.

Ne pas copier `README.md`, `REPRISE.md`, `AGENTS.md`, `src/` ou `node_modules`
en production: ce ne sont pas des artefacts runtime.

## Notes de reprise

Lire `REPRISE.md` avant une reprise froide.

Lire aussi:

- `P:\AGENTS.md`
- `P:\ECOSYSTEM.md`
- `P:\DEV\GitHub\README.md`
- `P:\DEV\GitHub\AGENTS.md`
- `AGENTS.md` du projet courant

## Limites connues

- Sur mobile 390 px, l'onglet Utilisateurs de `/permissions` deborde deja
  horizontalement avant la migration; ce defaut preexistant reste distinct.
- Plusieurs textes historiques dans `CoreAccess.tsx` restent sans accents; cela
  n'impacte pas le fonctionnement.
- `src/assets/react.svg` semble etre un reliquat Vite; a confirmer avant
  suppression.
- Les images dashboard sont lourdes mais conservees volontairement.
- `updateUserRole` existe encore cote auth pour compatibilite, mais les roles
  doivent etre geres via `/permissions`.
- Aucun framework de test automatique n'est configure; les verifications sont
  lint/build/smoke manuel.

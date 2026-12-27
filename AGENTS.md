# AGENTS - App-ShinedeHub

## Version du 28 décembre 2026

Préserver le visuel historique de Shinederu, y compris les titres, illustrations et composants de navigation, lors des migrations techniques. La référence graphique est la version du 5 octobre 2026. Les vues maintenues sont celles de Vue 3.

Le site actuel utilise Vue 3, TypeScript strict et Vite. Lire le README et intervenir dans src/site. Contrôler aussi les pages générées par scripts/prerender.mjs, exécuter npm test après le build et livrer les sous-dossiers HTML de dist/. Les consignes relatives aux fichiers React ci-dessous concernent la version précédente.


Projet courant: **ShinedeHub**, frontend principal servi sur
`https://shinederu.ch/`.

Derniere mise a jour: 2026-10-05.

## Lecture obligatoire

Avant toute modification:

1. Lire `P:\AGENTS.md`.
2. Lire `P:\ECOSYSTEM.md`.
3. Lire `P:\DEV\GitHub\README.md`.
4. Lire `P:\DEV\GitHub\AGENTS.md`.
5. Lire `README.md`.
6. Lire `REPRISE.md` si la tache touche auth, routes protegees, dashboard,
   `/users`, `/permissions`, annonces, build ou deploiement.

## Statut produit

ShinedeHub est maintenu a la demande, sans roadmap proactive permanente.
Intervenir pour un besoin concret et borne, puis s'arreter. Une idee ou une
amelioration voisine peut etre documentee, mais n'est pas a implementer sans
priorisation explicite. Preferer le plus petit changement complet.

## Perimetre strict

Ce repo est le frontend ShinedeHub uniquement.

Autorise dans une tache ShinedeHub:

- modifier `P:\DEV\GitHub\App-ShinedeHub`;
- builder/linter/tester ce repo;
- deployer le contenu de `dist/` vers `P:\PROD\ShinedeHub`;
- mettre a jour `README.md`, `REPRISE.md` et ce fichier.

Interdit sans demande explicite:

- modifier `Module-Auth-API`;
- modifier `Module-ShinedeCore-PHP`;
- modifier `Module-Auth-Core`;
- modifier `Module-Auth-React`;
- modifier `App-ShinedeHub-API`;
- modifier un autre frontend/API Shinede;
- modifier une table DB directement;
- corriger un projet voisin "au passage".

Si un probleme semble venir d'un autre projet, documenter le constat dans le
compte-rendu ou dans `P:\DEV\AI-Exchange`, puis attendre une demande explicite.

## Regles locales

- Garder le nom produit `ShinedeHub`.
- Garder `Shinederu` comme nom public du site pour les titres, metadonnees SEO
  et apercus de partage.
- Garder le runtime public `P:\PROD\ShinedeHub`.
- Utiliser les variables `VITE_SHINEDEHUB_*`.
- Les anciens `VITE_SHINEDERU_*` ne sont que des fallbacks de transition.
- Ne jamais ajouter de secret dans `.env`, `.env.production`, docs ou code.
- Ne jamais recopier de valeur sensible depuis `P:\DEV\Access`.
- Ne pas deployer `.git`, `node_modules`, `src`, docs, configs dev, caches,
  tests ou brouillons vers `P:\PROD\ShinedeHub`.
- Les commandes metier passent par les APIs proprietaires sous
  `https://api.shinederu.ch/`.
- Mercure n'est pas utilise actuellement par ce frontend.

## Workflow attendu

```powershell
cd P:\DEV\GitHub\App-ShinedeHub
git checkout main
git pull --rebase
npm run lint
npx tsc --noEmit
npm run build
git status
git add <files>
git commit -m "Message clair"
git push origin main
```

Pour une modification documentaire uniquement, `npm run lint` et `npm run build`
ne sont pas obligatoires, mais `git status` doit etre propre a la fin.

## Deploiement

Deployer seulement apres un build:

- `dist/index.html` -> `P:\PROD\ShinedeHub\index.html`
- `dist/assets/*` -> `P:\PROD\ShinedeHub\assets`
- `dist/robots.txt` -> `P:\PROD\ShinedeHub\robots.txt`
- `dist/sitemap.xml` -> `P:\PROD\ShinedeHub\sitemap.xml`
- `dist/img` si le build en produit ou si les assets publics changent

Ne pas deployer la documentation projet en production: elle n'est pas runtime.

Avant de supprimer un ancien asset PROD, verifier que `index.html` ne le
reference plus.

## Points d'attention

- `/projects`, accessible par le menu Projets sans connexion, presente
  MelodyQuest, ShinedeBox, ShinedeWake et Ananas. Cette vitrine ne change pas
  les permissions propres aux services; Ananas reste indisponible et sans lien.
- Le dashboard conserve le profil, les outils admin selon permissions et un
  lien vers `/projects`; ne pas y reintroduire les quatre cartes projets.
- Le lecteur Twitch et le widget Discord sont charges a la demande pour limiter
  les scripts/iframes tiers au rendu initial.
- `Title` gere le niveau semantique des titres; eviter de reintroduire plusieurs
  `h1` visibles sur une meme page.
- `src/components/seo/Seo.tsx` gere les titres/metadonnees par route; les pages
  admin/auth doivent rester `noindex`.
- Les images historiques de `public/img/dashboard` sont conservees telles
  quelles, dont `ShinedeBox.gif`, reutilise par la page Projets.

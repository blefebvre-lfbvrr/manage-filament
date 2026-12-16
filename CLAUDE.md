# FilaTrack — conventions durables

Application de stock de filaments (React + TypeScript + Vite + Dexie). Une seule base de code pour la
version web (GitHub Pages, PWA), le logiciel Windows (Tauri 2, en cours) et plus tard le mobile.
Lire `docs/desktop/README.md` avant tout travail sur le logiciel Windows plutôt que de réauditer.

## Règles

- Tout ce qui dépend de la plateforme (secrets, enregistrement de fichiers, notifications, stockage
  persistant, mises à jour) passe par `src/platform/`. Aucun `localStorage` de secret, `<a download>`
  ni `new Notification` ailleurs.
- Ne jamais modifier une version Dexie existante (`src/db/db.ts`) : toute évolution passe par une
  nouvelle version, avec `upgrade` et sauvegarde préalable. Voir `docs/data-model.md`.
- Une fois publiés, ne jamais changer l'identifiant Tauri ni le schéma d'URL de WebView2
  (`useHttpsScheme`) : cela ferait « disparaître » la base IndexedDB.
- Le stock d'une bobine = somme de ses mouvements. Une impression Bambu ne doit jamais être déduite
  deux fois, même validée sur deux appareils.
- Le format du dépôt privé `manage-filament-data` (`data/`, `projects/`, `contacts/`, `files/`,
  `bambu/prints.json`) et le format de sauvegarde JSON sont des contrats : rétrocompatibles.
- Aucun secret dans le code, les journaux, les sauvegardes, les installateurs ni le dépôt de données.
  Les journaux d'Actions d'un dépôt public sont publics.
- Interface, messages et commits en français.

## Branches et publication

- `main` = version publiée (GitHub Pages). Travail Windows sur `feature/desktop-app`, une PR par phase.
- Publication du logiciel : tag `v*` → release en brouillon, publiée à la main. Ne jamais publier une
  release ni modifier un secret GitHub sans l'accord explicite de Benji.

## Commandes

`npm ci`, `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm run test`,
`npm run test:coverage`, `npm run e2e`, `npm run build` (web), `npx vite build --mode desktop`
(fichiers du logiciel, sans service worker).

Benji travaille sous Windows (PowerShell). Ne jamais lui demander de token ni de mot de passe en chat.

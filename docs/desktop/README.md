# FilaTrack Windows — notes techniques

Synthèse des décisions (audit du 14/12/2026). Le plan complet, avec risques et comparatifs, est
dans le document « FilaTrack Windows — audit et plan ».

## Décisions

| Sujet                   | Décision                                                                          | Raison                                                                                                                |
| ----------------------- | --------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| Coque bureau            | Tauri 2 (WebView2)                                                                | Réutilise le build Vite tel quel, installateur de quelques Mo, mise à jour signée officielle, cible aussi Android/iOS |
| Base locale             | Dexie / IndexedDB conservée                                                       | Données ~150 Ko ; SQLite imposerait de réécrire `repo.ts` et les écrans réactifs                                      |
| Synchro                 | Dépôt privé `manage-filament-data` conservé, synchro renforcée (phase 4)          | Gratuit, historique git, aucune limite atteinte                                                                       |
| Secrets                 | Gestionnaire d'identifiants Windows (phase 3) ; `localStorage` dans le navigateur | Pas de token en clair sur disque                                                                                      |
| Mises à jour            | Plugin `updater` + `latest.json` sur GitHub Releases, release en brouillon        | Aucun token nécessaire, signature vérifiée                                                                            |
| Migration web → Windows | Sauvegarde JSON complète (pièces jointes incluses)                                | L'IndexedDB du navigateur n'est pas lisible par le logiciel                                                           |

## Couche plateforme (`src/platform/`)

- `types.ts` : contrat `Platform` (secrets, `saveFile`, `notify`, stockage persistant, service worker).
- `web.ts` : implémentation navigateur. Les clés `localStorage` historiques sont conservées
  (`filatrack:githubToken`).
- `index.ts` : `platform()` renvoie l'implémentation active, `isDesktopRuntime()` détecte Tauri.
- Les secrets sont chargés en mémoire avant le premier rendu (`loadSecrets`), puis lus de façon
  synchrone ; l'écriture est asynchrone (le coffre Windows l'est).

## Builds

- Web : `npm run build` (base `/manage-filament/`, service worker Workbox).
- Logiciel : `npx vite build --mode desktop` ou via la CLI Tauri (`TAURI_ENV_PLATFORM`) : chemins
  relatifs, pas de service worker (module `virtual:pwa-register` remplacé par un module vide),
  constante `__DESKTOP_BUILD__` à `true`.

## Phases

P0 préparation (fait) · P1 socle commun · P2 coque Windows · P3 intégration bureau · P4 synchro
robuste · P5 mises à jour et CI/CD · P6 migration · P7 Bambu intégré (facultatif) · P8 documentation.

## Points ouverts

- SheetJS est installé depuis `cdn.sheetjs.com` ; à vendoriser dans le dépôt (`vendor/`) pour ne plus
  dépendre de ce site au build.

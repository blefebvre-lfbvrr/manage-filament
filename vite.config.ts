/// <reference types="vitest/config" />
import { fileURLToPath, URL } from 'node:url';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';
import pkg from './package.json' with { type: 'json' };

// Build du logiciel Windows : lancé par la CLI Tauri (TAURI_ENV_PLATFORM) ou `vite build --mode desktop`.
// Pas de service worker (le logiciel a son propre système de mise à jour) et chemins relatifs.
const desktop = Boolean(process.env.TAURI_ENV_PLATFORM) || process.argv.includes('desktop');

// Sur GitHub Pages, le site est servi sous /<nom-du-dépôt>/.
// VITE_BASE permet de surcharger (ex. "/" pour un domaine personnalisé).
const base = desktop ? './' : (process.env.VITE_BASE ?? '/manage-filament/');

export default defineConfig({
  base,
  define: { __APP_VERSION__: JSON.stringify(pkg.version), __DESKTOP_BUILD__: JSON.stringify(desktop) },
  plugins: [
    react(),
    tailwindcss(),
    // Logiciel Windows : le module du service worker est remplacé par un module vide.
    desktop && {
      name: 'filatrack-no-pwa',
      resolveId: (id: string) => (id === 'virtual:pwa-register' ? '\0no-pwa' : null),
      load: (id: string) => (id === '\0no-pwa' ? 'export const registerSW = () => () => {};' : null),
    },
    !desktop &&
      VitePWA({
        // L'utilisateur choisit quand recharger (toast « Nouvelle version disponible »).
        registerType: 'prompt',
        injectRegister: false,
        includeAssets: ['favicon.svg', 'apple-touch-icon.png'],
        manifest: {
          id: base,
          name: 'FilaTrack — stock de filaments',
          short_name: 'FilaTrack',
          description: 'Gestion de stock de filaments pour Bambu Lab A1 Combo, hors ligne.',
          lang: 'fr',
          start_url: base,
          scope: base,
          display: 'standalone',
          background_color: '#ffffff',
          theme_color: '#1f8a5b',
          icons: [
            { src: 'pwa-192.png', sizes: '192x192', type: 'image/png' },
            { src: 'pwa-512.png', sizes: '512x512', type: 'image/png' },
            { src: 'pwa-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          ],
          shortcuts: [
            { name: 'Scanner une bobine', url: `${base}#/scan` },
            { name: 'Peser une bobine', url: `${base}#/weigh` },
            { name: 'À valider', url: `${base}#/inbox` },
          ],
        },
        workbox: {
          globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
          maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
          cleanupOutdatedCaches: true,
        },
      }),
  ],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  build: {
    chunkSizeWarningLimit: 1500,
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}', 'sync-bambu/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      include: ['src/lib/**/*.ts'],
      exclude: ['src/lib/**/*.test.ts'],
      thresholds: { lines: 80, functions: 80, statements: 80, branches: 70 },
    },
  },
});

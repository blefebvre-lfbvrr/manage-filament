import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { ensureSeed } from '@/db/repo';
import { App } from '@/app/App';
import { registerPwa } from '@/app/pwa';
import { platform } from '@/platform';
import './index.css';

const root = createRoot(document.getElementById('root')!);

platform()
  .loadSecrets()
  .catch((e: unknown) => console.error('Lecture des identifiants impossible', e))
  .then(() => ensureSeed())
  .catch((e: unknown) => console.error('Initialisation de la base impossible', e))
  .finally(() =>
    root.render(
      <StrictMode>
        <App />
      </StrictMode>,
    ),
  );

if (!__DESKTOP_BUILD__ && platform().usesServiceWorker) void registerPwa();
// Demande au navigateur de ne jamais effacer IndexedDB sous pression d'espace disque.
void platform().requestPersistentStorage();

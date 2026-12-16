/** Implémentation navigateur (GitHub Pages, PWA installée, téléphone). */
import type { Platform, SecretKey } from './types';

/** Clés localStorage historiques : ne pas les renommer (données des utilisateurs existants). */
export const WEB_SECRET_KEYS: Record<SecretKey, string> = {
  githubToken: 'filatrack:githubToken',
  bambuToken: 'filatrack:bambuToken',
};

function readLocal(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function webDownload(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export function createWebPlatform(): Platform {
  return {
    kind: 'web',
    usesServiceWorker: true,
    async loadSecrets() {
      /* localStorage est synchrone : rien à précharger */
    },
    getSecret: (key) => readLocal(WEB_SECRET_KEYS[key]),
    async setSecret(key, value) {
      try {
        if (value) localStorage.setItem(WEB_SECRET_KEYS[key], value.trim());
        else localStorage.removeItem(WEB_SECRET_KEYS[key]);
      } catch {
        /* stockage indisponible */
      }
    },
    async saveFile(blob, fileName) {
      webDownload(blob, fileName);
      return { saved: true };
    },
    notify(title, body, tag) {
      if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return;
      try {
        new Notification(title, { body, tag });
      } catch {
        /* navigateur sans notifications hors service worker (mobile) : ignoré */
      }
    },
    async requestPersistentStorage() {
      try {
        if (!navigator.storage?.persist) return false;
        if (await navigator.storage.persisted()) return true;
        return await navigator.storage.persist();
      } catch {
        return false;
      }
    },
  };
}

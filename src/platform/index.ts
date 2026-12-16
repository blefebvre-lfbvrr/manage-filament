/**
 * Point d'entrée unique de la couche plateforme. Le logiciel Windows (Tauri) fournira sa propre
 * implémentation (phases 2 et 3) ; en attendant, tout passe par l'implémentation navigateur.
 */
import type { Platform } from './types';
import { createWebPlatform } from './web';

export type { Platform, PlatformKind, SecretKey, SaveFileResult } from './types';

/** Vrai dans la fenêtre du logiciel Windows (Tauri injecte cet objet avant le chargement). */
export function isDesktopRuntime(): boolean {
  return typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;
}

let current: Platform = createWebPlatform();

export function platform(): Platform {
  return current;
}

/** Pour les tests et pour brancher l'implémentation Tauri au démarrage. */
export function setPlatform(p: Platform) {
  current = p;
}

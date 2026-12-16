/**
 * Couche plateforme : tout ce qui dépend de l'environnement d'exécution (navigateur, logiciel
 * Windows Tauri, plus tard mobile) passe par ici. Le reste du code reste commun.
 */
export type PlatformKind = 'web' | 'desktop';

/** Noms des secrets connus (jamais stockés dans la base, les sauvegardes ni les journaux). */
export type SecretKey = 'githubToken' | 'bambuToken';

export interface SaveFileResult {
  /** false si l'utilisateur a annulé la boîte « Enregistrer sous ». */
  saved: boolean;
}

export interface Platform {
  kind: PlatformKind;
  /** Charge les secrets en mémoire (appelé une fois au démarrage, avant le rendu). */
  loadSecrets(): Promise<void>;
  /** Lecture synchrone depuis le cache chargé au démarrage. */
  getSecret(key: SecretKey): string | null;
  /** Met à jour le cache immédiatement puis enregistre de façon durable. */
  setSecret(key: SecretKey, value: string | null): Promise<void>;
  /** Enregistre un fichier produit par l'application (export, sauvegarde, étiquettes). */
  saveFile(blob: Blob, fileName: string): Promise<SaveFileResult>;
  /** Notification système ; sans effet si non autorisée. */
  notify(title: string, body: string, tag?: string): void;
  /** Demande au système de ne pas effacer les données locales. */
  requestPersistentStorage(): Promise<boolean>;
  /** Service worker / mises à jour web : uniquement pour la version navigateur. */
  usesServiceWorker: boolean;
}

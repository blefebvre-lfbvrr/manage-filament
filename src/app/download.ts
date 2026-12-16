import { platform } from '@/platform';

/** Enregistre un fichier produit par l'application (téléchargement ou « Enregistrer sous »). */
export function downloadBlob(blob: Blob, fileName: string) {
  void platform()
    .saveFile(blob, fileName)
    .catch((e: unknown) => console.error('Enregistrement du fichier impossible', e));
}

export function downloadText(text: string, fileName: string, mime = 'text/plain;charset=utf-8') {
  downloadBlob(new Blob([text], { type: mime }), fileName);
}

export function todayStamp(d = new Date()) {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

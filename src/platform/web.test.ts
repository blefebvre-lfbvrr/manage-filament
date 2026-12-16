import { createWebPlatform, WEB_SECRET_KEYS } from './web';
import { platform, setPlatform, isDesktopRuntime } from './index';

describe('plateforme navigateur', () => {
  beforeEach(() => localStorage.clear());

  it('garde le token GitHub sous la clé historique', async () => {
    const p = createWebPlatform();
    await p.setSecret('githubToken', '  abc  ');
    expect(localStorage.getItem('filatrack:githubToken')).toBe('abc');
    expect(p.getSecret('githubToken')).toBe('abc');
    await p.setSecret('githubToken', null);
    expect(p.getSecret('githubToken')).toBeNull();
    expect(WEB_SECRET_KEYS.githubToken).toBe('filatrack:githubToken');
  });

  it('enregistre un fichier par téléchargement', async () => {
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    URL.createObjectURL = vi.fn(() => 'blob:x');
    URL.revokeObjectURL = vi.fn();
    const r = await createWebPlatform().saveFile(new Blob(['x']), 'a.json');
    expect(r.saved).toBe(true);
    expect(click).toHaveBeenCalledOnce();
    click.mockRestore();
  });

  it('ne notifie pas sans autorisation', () => {
    expect(() => createWebPlatform().notify('t', 'b')).not.toThrow();
  });

  it('détecte le navigateur et permet de remplacer la plateforme', () => {
    expect(isDesktopRuntime()).toBe(false);
    const p = createWebPlatform();
    setPlatform({ ...p, kind: 'desktop' });
    expect(platform().kind).toBe('desktop');
    setPlatform(p);
  });
});

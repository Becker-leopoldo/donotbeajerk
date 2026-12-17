import { leitura, mudarModo } from '@/lib/modo';

describe('modo de leitura', () => {
    it('começa no simples', () => {
        expect(leitura.modo).toBe('simples');
    });
    it('guarda a escolha no aparelho', () => {
        mudarModo('analista');
        expect(localStorage.getItem('mandatos:v1:modo')).toBe('analista');
        mudarModo('simples');
        expect(localStorage.getItem('mandatos:v1:modo')).toBe('simples');
    });
    it('valor estranho no localStorage vira simples', async () => {
        localStorage.setItem('mandatos:v1:modo', '<script>');
        vi.resetModules();
        const m = await import('@/lib/modo');
        expect(m.leitura.modo).toBe('simples');
    });
});

// Defeito: mudar só os pesos ou o perfil (a parte depois do "?") levava a página ao topo,
// porque o roteador tratava isso como troca de tela.
import { router } from '@/router';
import type { RouteLocationNormalized } from 'vue-router';

const rota = (path: string, query: Record<string, string> = {}) => ({ path, query }) as unknown as RouteLocationNormalized;
const rolar = router.options.scrollBehavior!;

describe('rolagem ao navegar', () => {
    it('mudar só o "?" (pesos, perfil) não mexe na rolagem', () => {
        expect(rolar(rota('/teste', { perfil: 'centro' }), rota('/teste'), null)).toBe(false);
        expect(rolar(rota('/teste', { p: '111111112' }), rota('/teste', { p: '111111111' }), null)).toBe(false);
    });
    it('trocar de tela vai ao topo; voltar devolve a posição salva', () => {
        expect(rolar(rota('/temas'), rota('/teste'), null)).toEqual({ top: 0 });
        expect(rolar(rota('/temas'), rota('/teste'), { left: 0, top: 300 })).toEqual({ left: 0, top: 300 });
    });
});

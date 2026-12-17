// Defeito: com o roteador em "#", um link <a href="#id"> vira a rota "/id" e abre
// "Página não encontrada" (aconteceu em "Ir direto para o teste" e em "Pular para o conteúdo").
import { mount, flushPromises } from '@vue/test-utils';
import { createRouter, createWebHashHistory } from 'vue-router';
import VisoesView from '@/views/VisoesView.vue';
import UpIrPara from '@/components/up/UpIrPara.vue';

async function montar() {
    window.location.hash = '#/visoes';
    const router = createRouter({
        history: createWebHashHistory(),
        routes: [
            { path: '/visoes', component: VisoesView },
            { path: '/:resto(.*)*', component: { template: '<h1>Página não encontrada</h1>' } },
        ],
    });
    await router.push('/visoes');
    await router.isReady();
    const w = mount({ template: '<router-view />' }, { global: { plugins: [router] }, attachTo: document.body });
    await flushPromises();
    return { w, router };
}

describe('links para um trecho da página', () => {
    it('"Ir direto para o teste" fica na mesma tela e leva o foco ao teste', async () => {
        const { w, router } = await montar();
        const link = w.findAll('a, button').find((e) => e.text() === 'Ir direto para o teste')!;
        await link.trigger('click');
        await new Promise((r) => setTimeout(r, 30));
        await flushPromises();
        expect(router.currentRoute.value.path).toBe('/visoes');
        expect(window.location.hash).toBe('#/visoes');
        expect(document.activeElement?.id).toBe('titulo-quiz');
        w.unmount();
    });

    it('UpIrPara não muda o endereço e foca o alvo', async () => {
        document.body.innerHTML = '<main id="alvo" tabindex="-1"></main>';
        window.location.hash = '#/temas';
        const w = mount(UpIrPara, { props: { alvo: 'alvo' }, slots: { default: 'Pular' }, attachTo: document.body });
        await w.find('a').trigger('click');
        expect(window.location.hash).toBe('#/temas');
        expect(document.activeElement?.id).toBe('alvo');
        w.unmount();
    });
});

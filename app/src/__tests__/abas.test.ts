import { mount } from '@vue/test-utils';
import { createRouter, createMemoryHistory } from 'vue-router';
import { BookOpen, House } from '@lucide/vue';
import UpTabBar from '@/components/up/UpTabBar.vue';

const router = createRouter({ history: createMemoryHistory(), routes: [{ path: '/:p(.*)*', component: { template: '<div />' } }] });

describe('UpTabBar com seis abas', () => {
    it('mostra o rótulo curto só no celular e o completo a partir do tablet', async () => {
        const w = mount(UpTabBar, {
            props: {
                atual: '/',
                abas: [
                    { para: '/', rotulo: 'Início', icone: House, prefixo: '/' },
                    { para: '/como-foi-feito', rotulo: 'Como foi feito', curto: 'Método', icone: BookOpen, prefixo: '/como-foi-feito' },
                ],
            },
            global: { plugins: [router] },
        });
        const links = w.findAll('a');
        const ultimo = links[1]!;
        expect(ultimo.find('.md\\:hidden').text()).toBe('Método');
        expect(ultimo.find('.hidden.md\\:inline').text()).toBe('Como foi feito');
        // sem rótulo curto, um só texto, visível sempre
        expect(links[0]!.findAll('span').length).toBe(1);
    });
});

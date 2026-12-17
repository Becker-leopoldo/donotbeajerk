import { mount, RouterLinkStub } from '@vue/test-utils';
import { defineComponent, h, nextTick, ref } from 'vue';
import ControlePesos from '@/components/painel/ControlePesos.vue';
import FaixasResultado from '@/components/painel/FaixasResultado.vue';
import BarrasHorizontais from '@/components/painel/BarrasHorizontais.vue';
import UpBottomSheet from '@/components/up/UpBottomSheet.vue';
import { barrasDeNota } from '@/lib/vistas';
import { DADOS } from './apoio';
import ContaExplicada from '@/components/painel/ContaExplicada.vue';
import SeuPerfil from '@/components/painel/SeuPerfil.vue';
import { PERFIS } from '@/conteudo/perfis';
import { resultadoDoPerfil } from '@/lib/perfis';

const temas = DADOS.pilares.map((p) => p.id);
const iguais = Object.fromEntries(temas.map((t) => [t, 1]));
const global = { stubs: { RouterLink: RouterLinkStub, Teleport: true } };

describe('ControlePesos', () => {
    it('um grupo de rádio por tema, com o peso marcado', () => {
        const w = mount(ControlePesos, { props: { pesos: { ...iguais, fiscal: 2 }, temas }, global });
        expect(w.findAll('[role="radiogroup"]')).toHaveLength(temas.length);
        const marcados = w.findAll('[role="radio"][aria-checked="true"]').map((b) => b.text());
        expect(marcados.filter((t) => t === 'Dobro')).toHaveLength(1);
    });

    it('tocar num nível emite os pesos novos sem mexer nos outros', async () => {
        const w = mount(ControlePesos, { props: { pesos: iguais, temas }, global });
        const grupo = w.findAll('[role="radiogroup"]')[0]!;
        await grupo.findAll('button')[0]!.trigger('click');
        expect(w.emitted('mudar')![0]![0]).toEqual({ ...iguais, [temas[0]!]: 0 });
    });

    it('setas do teclado mudam o peso, sem passar de 0 a 3', async () => {
        const w = mount(ControlePesos, { props: { pesos: { ...iguais, [temas[0]!]: 3 }, temas }, global });
        const marcado = w.find('[role="radio"][aria-checked="true"]');
        await marcado.trigger('keydown', { key: 'ArrowRight' });
        expect(w.emitted('mudar')![0]![0]).toMatchObject({ [temas[0]!]: 3 });
    });

    it('marca o conjunto pronto que bate com os pesos', () => {
        const w = mount(ControlePesos, { props: { pesos: iguais, temas }, global });
        const ativo = w.findAll('button[aria-pressed="true"]');
        expect(ativo).toHaveLength(1);
        expect(ativo[0]!.text()).toContain('Pesos iguais');
    });
});

describe('FaixasResultado', () => {
    it('mostra as três faixas com os mandatos do dados.json, em ordem de data', () => {
        const w = mount(FaixasResultado, { props: { dados: DADOS }, global });
        const blocos = w.findAll('.rounded-2xl');
        expect(blocos).toHaveLength(3);
        const nomes = (i: number) => blocos[i]!.findAll('li .font-medium').map((x) => x.text());
        expect(nomes(0)).toEqual(DADOS.faixas.topo);
        expect(nomes(1)).toEqual(DADOS.faixas.meio);
        expect(nomes(2)).toEqual(DADOS.faixas.base);
    });


    it('no modo simples, a prova vem em "de cada 100"', () => {
        const w = mount(FaixasResultado, { props: { dados: DADOS }, global });
        expect(w.text()).toMatch(/em \d+ de cada 100 vezes que a conta foi refeita/);
        expect(w.text()).toContain(`dos ${DADOS.cenarios.length} jeitos de fazer a conta`);
    });
});

describe('BarrasHorizontais', () => {
    it('mantém a ordem de data e alterna para uma tabela de verdade', async () => {
        const w = mount(BarrasHorizontais, { props: { titulo: 'Nota geral', itens: barrasDeNota(DADOS, DADOS.total), simetrico: true }, global });
        expect(w.attributes('role')).toBeUndefined();
        const rotulo = w.find('[role="img"]').attributes('aria-label')!;
        const posicoes = DADOS.mandatos.map((m) => rotulo.indexOf(m.mandato + ' '));
        expect(posicoes).toEqual([...posicoes].sort((a, b) => a - b));
        await w.find('button').trigger('click');
        expect(w.find('table').exists()).toBe(true);
        expect(w.findAll('tbody tr')).toHaveLength(7);
    });
});

describe('UpBottomSheet', () => {
    it('abre como diálogo, fecha com Esc e com o botão Fechar', async () => {
        const w = mount(UpBottomSheet, { props: { aberto: true, titulo: 'Nota' }, slots: { default: 'texto' }, global, attachTo: document.body });
        await nextTick();
        expect(w.find('[role="dialog"]').attributes('aria-modal')).toBe('true');
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
        expect(w.emitted('fechar')).toHaveLength(1);
        await w.findAll('button').find((b) => b.text().includes('Fechar'))!.trigger('click');
        expect(w.emitted('fechar')).toHaveLength(2);
        w.unmount();
    });
});

describe('ListaCenarios', () => {
    it('grupos na ordem da revisão (a chave "2016" não pode passar à frente)', async () => {
        const { default: ListaCenarios } = await import('@/components/painel/ListaCenarios.vue');
        const w = mount(ListaCenarios, { props: { dados: DADOS }, global });
        expect(w.findAll('h3').map((h) => h.text())).toEqual([
            'Mudando quais temas entram',
            'Mudando o peso de um tema',
            'Mudando a quem se atribui 2016',
            'Contando os efeitos com um ano de atraso',
            'Descontando crises',
            'Mudando uma conta',
        ]);
    });
});

describe('ControlePesos com teclado', () => {
    it('a seta leva o foco para a opção nova', async () => {
        const Pai = defineComponent({
            setup() {
                const pesos = ref({ ...iguais });
                return () => h(ControlePesos, { pesos: pesos.value, temas, onMudar: (p: Record<string, number>) => (pesos.value = p) });
            },
        });
        const w = mount(Pai, { global, attachTo: document.body });
        const grupo = w.findAll('[role="radiogroup"]')[0]!;
        await grupo.find('[aria-checked="true"]').trigger('keydown', { key: 'ArrowRight' });
        await nextTick();
        await nextTick();
        expect(document.activeElement?.textContent?.trim()).toBe('Dobro');
        w.unmount();
    });
});

describe('ContaExplicada', () => {
    const conta = DADOS.contas.desemprego!['Lula I']!;
    it('conta em frases, sem fórmula', () => {
        const w = mount(ContaExplicada, { props: { id: 'desemprego', conta } });
        expect(w.findAll('li').length).toBe(4);
        expect(w.text()).toContain('No fim das contas');
        expect(w.text()).toContain('de cada 100 pessoas');
        expect(w.text()).not.toContain('÷');
    });
});

describe('SeuPerfil', () => {
    it('sem perfil escolhido mostra só as opções', () => {
        const w = mount(SeuPerfil, { props: { dados: DADOS, escolhido: null }, global });
        expect(w.findAll('[role="radio"]')).toHaveLength(PERFIS.length);
        expect(w.find('article').exists()).toBe(false);
    });

    it('com perfil mostra topo, base, sentidos trocados, o que não mede e o aviso de que não é recomendação de voto', () => {
        const esquerda = PERFIS.find((p) => p.id === 'esquerda')!;
        const w = mount(SeuPerfil, { props: { dados: DADOS, escolhido: 'esquerda' }, global });
        const r = resultadoDoPerfil(DADOS, esquerda.pesos, esquerda.sentidos);
        const t = w.text();
        expect(t).toContain(`O mandato com resultados mais altos foi ${r.topo}`);
        expect(t).toContain('neste perfil, não entra na conta');
        expect(t).toContain(esquerda.foraDosDados);
        expect(t).toContain('Não é recomendação de voto');
        expect(w.find('[role="radio"][aria-checked="true"]').text()).toContain(esquerda.titulo);
    });

    it('clicar emite a escolha; clicar no já marcado não desmarca; "Limpar escolha" limpa', async () => {
        const w = mount(SeuPerfil, { props: { dados: DADOS, escolhido: 'contas' }, global });
        await w.findAll('[role="radio"]')[0]!.trigger('click');
        expect(w.emitted('escolher')).toBeUndefined();
        await w.findAll('[role="radio"]')[1]!.trigger('click');
        expect(w.emitted('escolher')![0]).toEqual([PERFIS[1]!.id]);
        const limpar = w.findAll('button').find((b) => b.text() === 'Limpar escolha')!;
        await limpar.trigger('click');
        expect(w.emitted('escolher')![1]).toEqual([null]);
    });

    it('Home e End levam ao primeiro e ao último perfil', async () => {
        const w = mount(SeuPerfil, { props: { dados: DADOS, escolhido: 'centro' }, global, attachTo: document.body });
        const marcado = w.find('[role="radio"][aria-checked="true"]');
        await marcado.trigger('keydown', { key: 'End' });
        await marcado.trigger('keydown', { key: 'Home' });
        expect(w.emitted('escolher')).toEqual([[PERFIS.at(-1)!.id], [PERFIS[0]!.id]]);
        w.unmount();
    });

    it('só a frase principal é anunciada ao leitor de tela', () => {
        const w = mount(SeuPerfil, { props: { dados: DADOS, escolhido: 'centro' }, global });
        const vivos = w.findAll('[aria-live]');
        expect(vivos).toHaveLength(1);
        expect(vivos[0]!.text()).toMatch(/resultados mais altos foi/);
        expect(vivos[0]!.find('article').exists()).toBe(false);
    });

    it('"Ajustar estes pesos à mão" entrega os pesos do perfil', async () => {
        const w = mount(SeuPerfil, { props: { dados: DADOS, escolhido: 'esquerda' }, global });
        await w.findAll('button').find((b) => b.text() === 'Ajustar estes pesos à mão')!.trigger('click');
        expect(w.emitted('ajustar')![0]).toEqual([PERFIS.find((p) => p.id === 'esquerda')!.pesos]);
    });

    it('nada do perfil vai para o localStorage', async () => {
        localStorage.clear();
        const w = mount(SeuPerfil, { props: { dados: DADOS, escolhido: null }, global });
        await w.findAll('[role="radio"]')[2]!.trigger('click');
        expect(Object.keys(localStorage)).toEqual([]);
    });
});

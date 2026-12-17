// Toda escolha tem dono e referência: cada número diz por que entra, por que subir ou cair conta a
// favor e quem mede; toda fonte do script aparece explicada; e o que ainda falta conferir fica escrito.
import { mount, RouterLinkStub } from '@vue/test-utils';
import { DADOS } from './apoio';
import { BASE_DO_METODO, COMO_CONFERIR, FUNDAMENTOS, ORGAOS } from '@/conteudo/fundamentos';
import { INDICADORES } from '@/conteudo/textos';
import BaseDoNumero from '@/components/painel/BaseDoNumero.vue';
import { mudarModo } from '@/lib/modo';

describe('base técnica de cada número', () => {
    it.each(DADOS.indicadores.map((i) => [i.id] as const))('%s tem por que entra, critério, quem mede e referência', (id) => {
        const f = FUNDAMENTOS[id];
        expect(f, id).toBeDefined();
        expect(f!.porQueEntra.length).toBeGreaterThan(30);
        expect(f!.criterio.length).toBeGreaterThan(30);
        expect(f!.referencia.length).toBeGreaterThan(30);
        expect(f!.quemMede.length).toBeGreaterThan(0);
        for (const o of f!.quemMede) expect(ORGAOS[o], `${id}/${o}`).toBeDefined();
    });

    it('número com selo "Escolha de valor" diz no critério que é escolha de valor (ou cita o selo)', () => {
        for (const ind of DADOS.indicadores) {
            if (!INDICADORES[ind.id]?.selos.includes('escolha')) continue;
            expect(FUNDAMENTOS[ind.id]!.criterio, ind.id).toMatch(/escolha de valor|selo/i);
        }
    });

    it('o sentido escrito no critério bate com o do script', () => {
        for (const ind of DADOS.indicadores) {
            const c = FUNDAMENTOS[ind.id]!.criterio.toLowerCase();
            if (ind.id === 'inflacao_meta') continue; // "perto da meta": distância, sem sentido
            if (ind.maior_melhor) expect(c, ind.id).toMatch(/crescer conta a favor|subir conta a favor|subir acima da inflação conta a favor|mais investimento conta a favor/);
            else expect(c, ind.id).toMatch(/cair conta a favor|subir menos|sobrar dinheiro conta a favor/);
        }
    });

    it('a série citada na referência é a que o script baixa', () => {
        const codigo = (serie: string) => serie.replace(/^(bcb|wb|ibge)_/, '');
        for (const ind of DADOS.indicadores) {
            const ref = FUNDAMENTOS[ind.id]!.referencia;
            for (const f of ind.fontes) {
                if (!/^(bcb|wb)_/.test(f.serie)) continue; // manuais e tabelas IBGE citadas pelo nome
                expect(ref, `${ind.id}/${f.serie}`).toContain(codigo(f.serie));
            }
        }
    });

    it('a pendência do gasto federal fica escrita enquanto a fonte disser "conferir"', () => {
        const desp = DADOS.indicadores.find((i) => i.id === 'despesa')!;
        const aConferir = desp.fontes.some((f) => /conferir/i.test(f.descricao));
        if (aConferir) expect(FUNDAMENTOS.despesa!.pendente).toBeTruthy();
    });

    it('método e "como conferir" estão escritos nos dois modos', () => {
        expect(BASE_DO_METODO.simples.length).toBeGreaterThanOrEqual(3);
        expect(BASE_DO_METODO.analista.join(' ')).toMatch(/Handbook on Constructing Composite Indicators/);
        expect(COMO_CONFERIR.length).toBeGreaterThanOrEqual(3);
    });
});

describe('BaseDoNumero', () => {
    const global = { stubs: { RouterLink: RouterLinkStub } };
    it('modo simples: por que entra, critério e quem mede em palavras; sem a referência formal', () => {
        mudarModo('simples');
        const w = mount(BaseDoNumero, { props: { id: 'desemprego' }, global });
        expect(w.text()).toContain(FUNDAMENTOS.desemprego!.porQueEntra);
        expect(w.text()).toContain(FUNDAMENTOS.desemprego!.criterio);
        expect(w.text()).toContain(ORGAOS.oit!.quem);
        expect(w.text()).not.toContain(FUNDAMENTOS.desemprego!.referencia);
    });
    it('modo analista: mostra a referência formal', () => {
        mudarModo('analista');
        const w = mount(BaseDoNumero, { props: { id: 'desemprego' }, global });
        expect(w.text()).toContain(FUNDAMENTOS.desemprego!.referencia);
        mudarModo('simples');
    });
    it('mostra a pendência quando existe, sempre à vista (fora do bloco que fecha)', () => {
        const w = mount(BaseDoNumero, { props: { id: 'despesa' }, global });
        const nota = w.find('[role="note"]');
        expect(nota.text()).toContain('Falta conferir');
        expect(nota.element.closest('details')).toBeNull();
    });
    it('fica fechada, com um resumo que diz o que tem dentro', () => {
        const w = mount(BaseDoNumero, { props: { id: 'desemprego' }, global });
        const d = w.find('details');
        expect(d.exists()).toBe(true);
        expect(d.attributes('open')).toBeUndefined();
        expect(d.find('summary').text()).toMatch(/base técnica/);
    });
});

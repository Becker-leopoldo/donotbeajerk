import { mount } from '@vue/test-utils';
import MandalaTemas from '@/components/painel/MandalaTemas.vue';
import { pontoDaMandala, LIMITE_MANDALA } from '@/lib/mandala';
import { DADOS } from './apoio';

const valores = (m: string) => Object.fromEntries(DADOS.pilares.map((p) => [p.id, p.valores[m] ?? null]));

describe('mandala dos temas', () => {
    it('uma ponta por tema, o desenho do mandato e o círculo da média', () => {
        const w = mount(MandalaTemas, { props: { dados: DADOS, nome: 'Temer', valores: valores('Temer') } });
        expect(w.findAll('[data-eixo]')).toHaveLength(DADOS.pilares.length);
        expect(w.findAll('[data-ponto]')).toHaveLength(DADOS.pilares.length);
        expect(w.find('[data-media]').exists()).toBe(true);
        expect(w.find('[data-comparado]').exists()).toBe(false);
    });

    it('todo tema tem nome escrito em volta da mandala, nunca o código interno (defeito: aparecia "seguranca")', () => {
        const w = mount(MandalaTemas, { props: { dados: DADOS, nome: 'Temer', valores: valores('Temer') } });
        const nomes = w.findAll('svg text').map((t) => t.text());
        for (const p of DADOS.pilares) expect(nomes, p.id).not.toContain(p.id);
    });

    it('descreve cada tema em palavras para o leitor de tela', () => {
        const w = mount(MandalaTemas, { props: { dados: DADOS, nome: 'Temer', valores: valores('Temer') } });
        const rotulo = w.find('[role="img"]').attributes('aria-label')!;
        expect(rotulo).toContain('Temer');
        expect(rotulo).toMatch(/abaixo da média|acima da média|perto da média/);
        expect(rotulo.split(';').length).toBeGreaterThanOrEqual(DADOS.pilares.length);
    });

    it('com comparação, desenha o segundo mandato tracejado e põe os dois na legenda', () => {
        const w = mount(MandalaTemas, {
            props: { dados: DADOS, nome: 'Temer', valores: valores('Temer'), comparar: { nome: 'Lula I', valores: valores('Lula I') } },
        });
        expect(w.find('[data-comparado]').attributes('stroke-dasharray')).toBeTruthy();
        expect(w.text()).toContain('Lula I');
        expect(w.text()).toContain('Temer');
    });

    it('nota zero cai no círculo da média; nota fora da escala fica no limite', () => {
        const r0 = Math.hypot(pontoDaMandala(0, 0, 9).x - 200, pontoDaMandala(0, 0, 9).y - 200);
        const rMax = Math.hypot(pontoDaMandala(99, 0, 9).x - 200, pontoDaMandala(99, 0, 9).y - 200);
        const rLim = Math.hypot(pontoDaMandala(LIMITE_MANDALA, 0, 9).x - 200, pontoDaMandala(LIMITE_MANDALA, 0, 9).y - 200);
        expect(rMax).toBeCloseTo(rLim, 6);
        expect(r0).toBeCloseTo(rLim / 2, 6);
    });
});

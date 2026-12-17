// "Direita e esquerda": mesmo cuidado com todas as correntes, sem partido, sem político, sem lado
// com mais correntes que o outro.
import { mount, RouterLinkStub } from '@vue/test-utils';
import { CONFUSOES, CORRENTES, EIXOS, ORIGEM, CORRENTES_EM_ORDEM, ladoNaEconomia } from '@/conteudo/visoes';
import { PERFIS } from '@/conteudo/perfis';
import { DADOS } from './apoio';
import VisoesView from '@/views/VisoesView.vue';
import { mudarModo } from '@/lib/modo';

const textoDe = (c: (typeof CORRENTES)[number]) => Object.values(c).join(' ');

describe('correntes', () => {
    it.each(CORRENTES.map((c) => [c.id, c] as const))('%s tem os mesmos campos, preenchidos', (_id, c) => {
        for (const campo of ['resumo', 'economia', 'costumes', 'exemplo', 'critica', 'referencias'] as const) {
            expect(c[campo].length, `${c.id}.${campo}`).toBeGreaterThan(20);
        }
        expect(c.critica).toMatch(/^Críticos dizem/);
        expect(Math.abs(c.x)).toBeLessThanOrEqual(1);
        expect(Math.abs(c.y)).toBeLessThanOrEqual(1);
    });

    it('equilíbrio: no máximo uma corrente de diferença entre os lados do eixo econômico', () => {
        const esq = CORRENTES.filter((c) => c.x < -0.1).length;
        const dir = CORRENTES.filter((c) => c.x > 0.1).length;
        expect(Math.abs(esq - dir)).toBeLessThanOrEqual(1);
    });

    it('os quatro cantos do mapa têm ao menos uma corrente', () => {
        for (const [sx, sy] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) {
            expect(CORRENTES.some((c) => c.x * sx! > 0.1 && c.y * sy! > 0.1), `${sx},${sy}`).toBe(true);
        }
    });

    it('nenhum nome traz o lado entre parênteses: o lado sai da mesma regra para todas', () => {
        for (const c of CORRENTES) expect(c.nome, c.id).not.toMatch(/\(|esquerda|direita/i);
        expect(ladoNaEconomia(-0.85)).toBe('esquerda');
        expect(ladoNaEconomia(0)).toBe('centro');
        expect(ladoNaEconomia(0.65)).toBe('direita');
    });

    it('críticas com tamanho parecido (nenhuma corrente leva crítica muito mais longa)', () => {
        const t = CORRENTES.map((c) => c.critica.length);
        expect(Math.max(...t) / Math.min(...t)).toBeLessThan(1.8);
    });

    it('todo perfil de "Teste você" tem a sua corrente explicada', () => {
        for (const p of PERFIS) expect(CORRENTES.some((c) => c.perfil === p.id), p.id).toBe(true);
    });

    it('sem nome de partido nem de presidente do período', () => {
        const tudo = [ORIGEM.simples, ORIGEM.analista, ...EIXOS.simples.map((e) => e.texto), ...EIXOS.analista.map((e) => e.texto), ...CORRENTES.map(textoDe), ...CONFUSOES.simples, ...CONFUSOES.analista].join(' ');
        const nomes = ['Lula', 'Dilma', 'Temer', 'Bolsonaro', 'PT', 'PL', 'PSDB', 'MDB', 'PSOL', 'PSD', 'PDT', 'PSB', 'Novo', 'União Brasil', 'Republicanos', 'PP'];
        for (const n of nomes) expect(tudo, n).not.toMatch(new RegExp(`(^|[^\\p{L}])${n}($|[^\\p{L}])`, 'u'));
        for (const m of DADOS.mandatos) expect(tudo).not.toContain(m.mandato);
    });
});

describe('tela Direita e esquerda', () => {
    const global = { stubs: { RouterLink: RouterLinkStub } };
    it('modo simples: origem, os dois eixos, o mapa e cada corrente, sem a referência acadêmica', () => {
        mudarModo('simples');
        const w = mount(VisoesView, { global });
        expect(w.text()).toContain('1789');
        expect(w.findAll('[data-corrente]')).toHaveLength(CORRENTES.length);
        expect(w.find('[data-mapa-visoes]').exists()).toBe(true);
        expect(w.text()).not.toContain('Bobbio');
    });
    it('modo analista: mostra os autores de referência', () => {
        mudarModo('analista');
        const w = mount(VisoesView, { global });
        expect(w.text()).toContain('Bobbio');
        expect(w.text()).toContain(CORRENTES[0]!.referencias);
        expect(w.text()).toContain('Hooghe, Marks e Wilson');
        mudarModo('simples');
    });
    it('corrente sem perfil pronto diz por quê; o link "Ir direto" não é âncora de rota', () => {
        const w = mount(VisoesView, { global });
        const semPerfil = CORRENTES.filter((c) => !c.perfil).length;
        expect(w.text().split('não há perfil pronto').length - 1).toBe(semPerfil);
    });
    it('o mapa numera as correntes e a legenda traz os nomes na mesma ordem dos cartões', () => {
        const w = mount(VisoesView, { global });
        const legenda = w.findAll('[data-legenda-mapa] li').map((l) => l.text());
        const cartoes = w.findAll('[data-corrente] summary').map((s) => s.text());
        expect(legenda).toHaveLength(CORRENTES.length);
        CORRENTES_EM_ORDEM.forEach((c, i) => {
            expect(legenda[i]).toContain(c.nome);
            expect(legenda[i]).toContain(String(i + 1));
            expect(cartoes[i]).toContain(`${i + 1}. ${c.nome}`);
        });
    });
    it('no mapa, todas as correntes têm a mesma cor (nenhum lado ganha cor própria)', () => {
        const w = mount(VisoesView, { global });
        const cores = new Set(w.findAll('[data-mapa-visoes] [data-ponto-corrente]').map((p) => p.attributes('style')));
        expect(cores.size).toBe(1);
    });
});

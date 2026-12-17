// Quiz: perguntas equilibradas e resultado coerente com o mapa; nada sai da página.
import { mount, RouterLinkStub } from '@vue/test-utils';
import { AMBAS, NAO_SEI, PERGUNTAS } from '@/conteudo/quiz';
import { completo, posicao, resultadoDoQuiz, type Respostas } from '@/lib/quiz';
import { PERFIS } from '@/conteudo/perfis';
import QuizVisoes from '@/components/painel/QuizVisoes.vue';

const todas = (v: -1 | 0 | 1 | null): Respostas => Object.fromEntries(PERGUNTAS.map((p) => [p.id, v]));

describe('perguntas do quiz', () => {
    it('3 de economia e 3 de costumes', () => {
        expect(PERGUNTAS.filter((p) => p.eixo === 'economia')).toHaveLength(3);
        expect(PERGUNTAS.filter((p) => p.eixo === 'costumes')).toHaveLength(3);
    });
    it('cada pergunta tem uma frase de cada lado', () => {
        for (const p of PERGUNTAS) expect(p.opcoes.map((o) => o.valor).sort()).toEqual([-1, 1]);
    });
    it('a ordem alterna: metade começa por um lado, metade pelo outro', () => {
        const primeiroEsq = PERGUNTAS.filter((p) => p.opcoes[0].valor === -1).length;
        expect(primeiroEsq).toBe(PERGUNTAS.length / 2);
    });
    it('frases dos dois lados com tamanho parecido', () => {
        for (const p of PERGUNTAS) {
            const [a, b] = p.opcoes.map((o) => o.texto.length);
            expect(Math.max(a!, b!) / Math.min(a!, b!), p.id).toBeLessThan(1.7);
        }
    });
});

describe('resultado do quiz', () => {
    it('"as duas" em tudo cai no centro', () => {
        expect(resultadoDoQuiz(todas(0)).principal?.id).toBe('centro');
    });
    it('"não sei" não conta como centro: com 3 ou mais, o teste não indica corrente', () => {
        expect(resultadoDoQuiz(todas(null)).principal).toBeUndefined();
        const r = todas(1);
        r.servicos = null;
        r.empresas = null;
        r.tradicao = null;
        expect(resultadoDoQuiz(r).principal).toBeUndefined();
    });
    it('"não sei" fica fora da média do eixo', () => {
        const r = todas(1);
        r.tradicao = null;
        r.mudanca = null;
        expect(posicao(r)).toEqual({ x: 1, y: 1 });
    });
    it('mais Estado e mais tradição tem corrente própria', () => {
        const r: Respostas = {};
        for (const p of PERGUNTAS) r[p.id] = p.eixo === 'economia' ? -1 : 1;
        expect(resultadoDoQuiz(r).principal?.id).toBe('democrata-cristao');
    });
    it('mais Estado e mais mudança cai na esquerda; mais mercado e mais tradição, na direita', () => {
        const esq: Respostas = {};
        const dir: Respostas = {};
        for (const p of PERGUNTAS) {
            esq[p.id] = -1;
            dir[p.id] = 1;
        }
        expect(posicao(esq)).toEqual({ x: -1, y: -1 });
        expect(['socialista', 'ecologista']).toContain(resultadoDoQuiz(esq).principal?.id);
        expect(['liberal-conservador', 'conservador']).toContain(resultadoDoQuiz(dir).principal?.id);
    });
    it('mais mercado e mais mudança cai no libertarianismo, e sugere um perfil que existe', () => {
        const r: Respostas = {};
        for (const p of PERGUNTAS) r[p.id] = p.eixo === 'economia' ? 1 : -1;
        const res = resultadoDoQuiz(r);
        expect(res.principal?.id).toBe('libertario');
        expect(PERFIS.map((p) => p.id)).toContain(res.perfil);
    });
    it('só fica completo com as 6 respondidas', () => {
        expect(completo({ servicos: 1 })).toBe(false);
        expect(completo(todas(0))).toBe(true);
    });
});

describe('QuizVisoes', () => {
    const global = { stubs: { RouterLink: RouterLinkStub } };
    it('mostra as perguntas com a opção do meio e só dá resultado no fim', async () => {
        const w = mount(QuizVisoes, { global });
        expect(w.findAll('fieldset')).toHaveLength(PERGUNTAS.length);
        expect(w.text()).toContain(AMBAS);
        expect(w.text()).toContain(NAO_SEI);
        expect(w.findAll('legend')[0]!.text()).toMatch(/qual frase combina mais com você\?/);
        expect(w.find('[data-resultado-quiz]').exists()).toBe(false);
        for (const f of w.findAll('fieldset')) await f.findAll('input[type="radio"]')[0]!.setValue(true);
        expect(w.find('[data-resultado-quiz]').exists()).toBe(true);
    });
    it('não grava nada no aparelho, não muda o endereço e não chama a rede', async () => {
        localStorage.clear();
        sessionStorage.clear();
        const hash = window.location.hash;
        const rede = vi.spyOn(globalThis, 'fetch');
        const w = mount(QuizVisoes, { global });
        for (const f of w.findAll('fieldset')) await f.findAll('input[type="radio"]')[1]!.setValue(true);
        expect(w.find('[data-resultado-quiz]').exists()).toBe(true);
        expect(Object.keys(localStorage)).toEqual([]);
        expect(Object.keys(sessionStorage)).toEqual([]);
        expect(window.location.hash).toBe(hash);
        expect(rede).not.toHaveBeenCalled();
        rede.mockRestore();
    });
    it('avisa que o perfil, ao ser aberto, aparece no endereço', async () => {
        const w = mount(QuizVisoes, { global });
        for (const f of w.findAll('fieldset')) await f.findAll('input[type="radio"]')[0]!.setValue(true);
        expect(w.find('[data-resultado-quiz]').text()).toMatch(/aparece no endereço/);
    });
    it('com muitos "não sei", explica que não dá para indicar uma corrente', async () => {
        const w = mount(QuizVisoes, { global });
        for (const f of w.findAll('fieldset')) await f.findAll('input[type="radio"]')[3]!.setValue(true);
        const res = w.find('[data-resultado-quiz]');
        expect(res.text()).toMatch(/não consegue indicar uma corrente/);
        expect(res.find('[data-mapa-visoes]').exists()).toBe(false);
    });
});

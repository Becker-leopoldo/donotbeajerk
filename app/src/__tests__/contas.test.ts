// "De onde vem cada número": a conta refeita no app com os valores de partida tem de dar
// exatamente o número que o script usou, e as frases nunca podem mostrar NaN ou undefined.
import { DADOS } from './apoio';
import { contaAnalista, contaSimples, duracao, refazConta } from '@/lib/contas';
import { FRASE_SIMPLES, HISTORIAS, HISTORIAS_TEMA } from '@/conteudo/historias';
import type { Conta } from '@/types';

const conta = (id: string, m: string): Conta => {
    const c = DADOS.contas[id]?.[m];
    if (!c) throw new Error(`sem conta ${id}/${m}`);
    return c;
};

const todas = Object.entries(DADOS.contas).flatMap(([id, porMandato]) =>
    Object.entries(porMandato).map(([mandato, conta]) => ({ id, mandato, conta })),
);

describe('contas', () => {
    it('há conta para cada indicador com valor', () => {
        for (const ind of DADOS.indicadores) {
            for (const [m, v] of Object.entries(ind.valores)) {
                if (v === null) continue;
                expect(DADOS.contas[ind.id]?.[m], `${ind.id}/${m}`).toBeDefined();
            }
        }
    });

    it.each(todas.map((t) => [`${t.id}/${t.mandato}`, t] as const))('refaz %s', (_n, t) => {
        const ind = DADOS.indicadores.find((i) => i.id === t.id)!;
        expect(refazConta(t.conta)).toBeCloseTo(ind.valores[t.mandato] as number, 3);
    });

    it('frases sem NaN nem undefined, nos dois modos', () => {
        for (const t of todas) {
            const texto = [...contaSimples(t.id, t.conta), contaAnalista(t.conta)].join(' ');
            expect(texto, `${t.id}/${t.mandato}`).not.toMatch(/NaN|undefined|Infinity|null/);
        }
    });

    it('todo indicador tem história e fórmula', () => {
        for (const ind of DADOS.indicadores) {
            expect(HISTORIAS[ind.id]?.historia.length, ind.id).toBeGreaterThan(40);
            expect(HISTORIAS[ind.id]?.formula.length, ind.id).toBeGreaterThan(20);
        }
    });

    it('conta o desemprego de Lula I como história', () => {
        const f = contaSimples('desemprego', conta('desemprego', 'Lula I'));
        expect(f[0]).toMatch(/^No fim de 2002, de cada 100 pessoas que queriam trabalhar, 10,6 não achavam emprego\.$/);
        expect(f[2]).toBe('Em 4 anos, foram 9,5 pessoas sem emprego a menos de cada 1.000. Dividindo pelos anos:');
        expect(f[3]).toBe('No fim das contas: a cada ano, 2,4 pessoas a menos de cada 1.000 que queriam trabalhar ficaram sem emprego.');
    });

    it('resultado primário fala em sobrou ou faltou', () => {
        const f = contaSimples('primario', conta('primario', 'Lula I')).join(' ');
        expect(f).toMatch(/sobraram/);
    });

    it('marca o valor estimado entre dois anos', () => {
        expect(contaSimples('gasto_saude', conta('gasto_saude', 'Temer'))[0]).toMatch(/estimado entre dois anos/);
    });

    it('ano incompleto diz quantos meses entraram', () => {
        expect(contaSimples('pib_pc', conta('pib_pc', 'Temer'))[0]).toMatch(/^2016 \(8 meses no mandato\): caiu/);
    });

    it('inflação quase igual à meta não vira "0,0 abaixo"', () => {
        const f = contaSimples('inflacao_meta', conta('inflacao_meta', 'Temer')).join(' ');
        expect(f).not.toMatch(/Ficou 0,0/);
        expect(f).toMatch(/praticamente na meta/);
    });

    it('número negativo vai entre parênteses na fórmula', () => {
        expect(contaAnalista(conta('corrupcao', 'Temer'))).not.toMatch(/− −/);
    });

    it('a última frase da conta é a frase simples do resultado, sem jargão', () => {
        for (const t of todas) {
            const f = contaSimples(t.id, t.conta);
            expect(f.at(-1), `${t.id}/${t.mandato}`).toBe(`No fim das contas: ${FRASE_SIMPLES[t.id]!(refazConta(t.conta))}.`);
            expect(f.join(' '), `${t.id}/${t.mandato}`).not.toMatch(/ponto percentual|pontos percentuais|% do PIB|Gini|desvio/);
        }
    });

    it('todo indicador tem frase simples', () => {
        for (const ind of DADOS.indicadores) expect(FRASE_SIMPLES[ind.id], ind.id).toBeTypeOf('function');
    });

    it('duração por extenso', () => {
        expect(duracao(4)).toBe('4 anos');
        expect(duracao(4 / 12)).toBe('4 meses');
        expect(duracao(2 + 8 / 12)).toBe('2 anos e 8 meses');
        expect(duracao(1 + 1 / 12)).toBe('1 ano e 1 mês');
    });
});

describe('histórias dos temas', () => {
    it('cada tema tem a sua história', () => {
        for (const p of DADOS.pilares) expect(HISTORIAS_TEMA[p.id], p.id).toBeTruthy();
    });
});

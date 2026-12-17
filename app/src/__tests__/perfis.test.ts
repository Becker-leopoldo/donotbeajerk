// Perfis de eleitor: pesos por tema e, para os números de "Escolha de valor", o sentido de cada perfil.
// A conta tem de ser a mesma do script quando o sentido é o padrão.
import { DADOS } from './apoio';
import { notasPorPerfil, resultadoDoPerfil, type Sentidos } from '@/lib/perfis';
import { PERFIS } from '@/conteudo/perfis';
import { INDICADORES } from '@/conteudo/textos';
import { cenarioBase } from '@/lib/calculo';

const iguais = Object.fromEntries(DADOS.pilares.map((p) => [p.id, 1]));

describe('conta por perfil', () => {
    it('com a régua padrão e pesos iguais, reproduz temas e nota geral do script', () => {
        const r = notasPorPerfil(DADOS, iguais, {});
        for (const p of DADOS.pilares)
            for (const m of DADOS.mandatos) {
                const esperado = p.valores[m.mandato];
                if (esperado == null) expect(r.temas[p.id]![m.mandato]).toBeNull();
                else expect(r.temas[p.id]![m.mandato]).toBeCloseTo(esperado, 5); // o dados.json grava 6 casas
            }
        for (const m of DADOS.mandatos) expect(r.total[m.mandato]).toBeCloseTo(DADOS.total[m.mandato]!, 5);
    });

    it('trocar o sentido de um número troca o sinal da nota dele dentro do tema', () => {
        const padrao = notasPorPerfil(DADOS, iguais, {});
        const trocado = notasPorPerfil(DADOS, iguais, { despesa: 'sobe' });
        for (const m of DADOS.mandatos) {
            const zP = padrao.indicadores.despesa![m.mandato];
            const zT = trocado.indicadores.despesa![m.mandato];
            if (zP == null) continue;
            expect(zT).toBeCloseTo(-zP, 9);
        }
    });

    it('"fora" tira o número da média do tema', () => {
        const r = notasPorPerfil(DADOS, iguais, { carga: 'fora' });
        const est = DADOS.pilares.find((p) => p.id === 'estado')!;
        const resto = est.indicadores.filter((i) => i !== 'carga');
        const m = 'Lula I';
        const zs = resto.map((i) => r.indicadores[i]![m]).filter((v): v is number => v != null);
        expect(r.temas.estado![m]).toBeCloseTo(zs.reduce((a, b) => a + b, 0) / zs.length, 9);
        expect(r.indicadores.carga).toBeUndefined();
    });
});

describe('perfis', () => {
    it.each(PERFIS.map((p) => [p.id, p] as const))('%s é coerente', (_id, p) => {
        expect(p.titulo.length).toBeGreaterThan(5);
        expect(p.rotulo).toMatch(/^costuma ser chamad/);
        expect(p.porque.length).toBeGreaterThan(60);
        expect(p.foraDosDados.length).toBeGreaterThan(30);
        for (const t of DADOS.pilares) expect([0, 1, 2, 3], `${p.id}/${t.id}`).toContain(p.pesos[t.id]);
        expect(Object.values(p.pesos).some((w) => w > 0)).toBe(true);
        // sentido trocado só em número marcado "Escolha de valor"
        for (const id of Object.keys(p.sentidos as Sentidos)) expect(INDICADORES[id]?.selos, `${p.id}/${id}`).toContain('escolha');
    });

    it('cada perfil tem resultado com topo, base e quanto ele se mantém', () => {
        for (const p of PERFIS) {
            const r = resultadoDoPerfil(DADOS, p.pesos, p.sentidos);
            expect(DADOS.mandatos.map((m) => m.mandato)).toContain(r.topo);
            expect(DADOS.mandatos.map((m) => m.mandato)).toContain(r.base);
            expect(r.topo).not.toBe(r.base);
            expect(r.seMantemTopo).toBeGreaterThanOrEqual(0);
            expect(r.seMantemTopo).toBeLessThanOrEqual(100);
            expect(r.alternativasTopo.every((a) => a.mandato !== r.topo)).toBe(true);
        }
    });

    it('o resultado é sempre o mesmo (sorteio com semente)', () => {
        const p = PERFIS[1]!;
        expect(resultadoDoPerfil(DADOS, p.pesos, p.sentidos)).toEqual(resultadoDoPerfil(DADOS, p.pesos, p.sentidos));
    });

    it('pesos iguais e régua padrão dão o topo e a base do cálculo padrão', () => {
        const r = resultadoDoPerfil(DADOS, iguais, {});
        const o = cenarioBase(DADOS).ordem;
        expect([r.topo, r.base]).toEqual([o[0], o.at(-1)]);
    });

    it('equilíbrio: três perfis de cada lado do centro, e nenhum conta "mais imposto" ou "mais gasto" a favor', () => {
        expect(PERFIS).toHaveLength(7);
        expect(PERFIS[3]!.id).toBe('centro');
        for (const p of PERFIS) expect(Object.values(p.sentidos)).not.toContain('sobe');
    });

    it('nenhum perfil dá peso triplo à corrupção sem dar triplo também às contas (o número de corrupção é frágil)', () => {
        for (const p of PERFIS) if (p.pesos.corrupcao === 3) expect(p.pesos.fiscal, p.id).toBe(3);
    });

    it('ids únicos', () => {
        expect(new Set(PERFIS.map((p) => p.id)).size).toBe(PERFIS.length);
    });
});

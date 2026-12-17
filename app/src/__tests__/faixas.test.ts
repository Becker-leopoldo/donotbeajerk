import { DADOS } from './apoio';

describe('faixas do dados.json', () => {
    const f = DADOS.faixas;
    const crono = DADOS.mandatos.map((m) => m.mandato);

    it('cada mandato está em uma faixa só', () => {
        const todos = [...f.topo, ...f.meio, ...f.base];
        expect(todos.sort()).toEqual([...crono].sort());
    });

    it('dentro de cada faixa, ordem de data (nunca por nota)', () => {
        for (const faixa of [f.topo, f.meio, f.base]) {
            const idx = faixa.map((m) => crono.indexOf(m));
            expect(idx).toEqual([...idx].sort((a, b) => a - b));
        }
    });

    it('quem está nas pontas cumpre a regra declarada', () => {
        for (const m of [...f.topo, ...f.base]) {
            const e = f.estavel[m]!;
            expect(e.pct_sorteio).toBeGreaterThanOrEqual(f.limiar);
            expect(e.de - e.cenarios).toBeLessThanOrEqual(f.folga);
        }
    });
});

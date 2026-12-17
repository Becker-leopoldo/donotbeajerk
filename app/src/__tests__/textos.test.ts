import { EVENTOS, selosDoTema } from '@/conteudo/textos';
import { DADOS } from './apoio';

const ind = (id: string) => DADOS.pilares.find((p) => p.id === id)!.indicadores;

describe('selos do tema', () => {
    it('o tema herda os selos dos seus números, com o ano da mudança de pesquisa', () => {
        expect(selosDoTema('fiscal', ind('fiscal'))).toEqual([{ selo: 'escolha' }, { selo: 'pesquisa', extra: '2007' }]);
        expect(selosDoTema('emprego', ind('emprego'))).toEqual([{ selo: 'pesquisa', extra: '2012' }]);
        expect(selosDoTema('estado', ind('estado'))).toContainEqual({ selo: 'pesquisa', extra: '2010' });
    });
    it('não repete selo', () => {
        for (const p of DADOS.pilares) {
            const s = selosDoTema(p.id, p.indicadores).map((x) => x.selo);
            expect(new Set(s).size).toBe(s.length);
        }
    });
});

describe('eventos', () => {
    it('sem resultado do próprio país na lista (regra de entrada)', () => {
        expect(EVENTOS.map((e) => e.texto).join(' ').toLowerCase()).not.toMatch(/recess|crise no brasil/);
    });
});

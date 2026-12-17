import { cenarioBase, fraseDasMudancas, ordemPorNota, pontasMantidas, totalComPesos } from '@/lib/calculo';
import { escreverPesos, lerPesos } from '@/lib/pesosNaUrl';
import { DADOS } from './apoio';

describe('nota com pesos (a mesma conta do Python)', () => {
    const comPesos = DADOS.cenarios.filter((c) => c.pesos);

    it('há cenários só de pesos para conferir', () => {
        expect(comPesos.length).toBeGreaterThanOrEqual(20);
    });

    it.each(comPesos.map((c) => [c.cenario, c] as const))('bate com o Python: %s', (_nome, c) => {
        const t = totalComPesos(DADOS, c.pesos!);
        for (const m of DADOS.mandatos) {
            expect(t[m.mandato]).toBeCloseTo(c.totais[m.mandato]!, 3);
        }
        expect(ordemPorNota(t)).toEqual(c.ordem);
    });

    it('tema com peso 0 fica fora; todos em 0 não dão nota', () => {
        const zero = Object.fromEntries(DADOS.pilares.map((p) => [p.id, 0]));
        expect(Object.values(totalComPesos(DADOS, zero)).every((v) => v === null)).toBe(true);
    });

    it('com pesos iguais, as pontas estáveis ficam onde estão', () => {
        expect(pontasMantidas(DADOS, cenarioBase(DADOS).ordem).mantidas).toBe(true);
    });
});

describe('frase das mudanças', () => {
    const crono = ['A', 'B', 'C', 'D'];
    it('diz quando nada muda', () => {
        expect(fraseDasMudancas(['A', 'B', 'C'], ['A', 'B', 'C'], crono)).toBe('Nenhuma mudança na ordem.');
    });
    it('diz a troca de dois, citando em ordem de data', () => {
        expect(fraseDasMudancas(['C', 'A', 'B'], ['A', 'C', 'B'], crono)).toBe('A e C trocam de lugar.');
    });
    it('lista quem muda quando são mais de dois', () => {
        expect(fraseDasMudancas(['A', 'B', 'C'], ['C', 'A', 'B'], crono)).toBe('Mudam de posição: A (1ª → 2ª), B (2ª → 3ª), C (3ª → 1ª).');
    });
});

describe('pesos no endereço', () => {
    const temas = DADOS.pilares.map((p) => p.id);
    it('ida e volta', () => {
        const p = Object.fromEntries(temas.map((t, i) => [t, i % 4]));
        expect(lerPesos(escreverPesos(p, temas), temas)).toEqual(p);
    });
    it.each([['9'.repeat(9)], ['11111111'], ['1'.repeat(11)], ['11111111a'], ['<script>'], [['111111111']], [undefined]])(
        'recusa endereço adulterado: %s',
        (v) => {
            expect(lerPesos(v, temas)).toBeNull();
        },
    );
});

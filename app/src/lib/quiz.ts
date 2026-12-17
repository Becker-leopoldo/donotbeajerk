// Resultado do quiz, calculado no aparelho. As respostas ficam só na memória da página:
// nada vai para o endereço, o localStorage ou a rede (opinião política é dado sensível, LGPD art. 11).
import { PERGUNTAS } from '@/conteudo/quiz';
import { CORRENTES, type Corrente } from '@/conteudo/visoes';

/** −1 ou +1 (um lado ou outro), 0 (concorda com as duas) ou null (não sei: fica fora da conta). */
export type Respostas = Record<string, -1 | 0 | 1 | null>;

/** Com tantos "não sei", o teste não indica corrente. */
export const LIMITE_NAO_SEI = 3;

export function posicao(r: Respostas): { x: number; y: number } {
    const media = (eixo: 'economia' | 'costumes') => {
        const vals = PERGUNTAS.filter((p) => p.eixo === eixo)
            .map((p) => r[p.id])
            .filter((v): v is -1 | 0 | 1 => typeof v === 'number');
        return vals.length ? vals.reduce<number>((a, v) => a + v, 0) / vals.length : 0;
    };
    return { x: media('economia'), y: media('costumes') };
}

/** Correntes da mais próxima para a mais distante do ponto. */
export function maisProximas(p: { x: number; y: number }): { corrente: Corrente; distancia: number }[] {
    return CORRENTES.map((c) => ({ corrente: c, distancia: Math.hypot(c.x - p.x, c.y - p.y) })).sort((a, b) => a.distancia - b.distancia);
}

export interface ResultadoQuiz {
    x: number;
    y: number;
    /** Corrente mais próxima; ausente quando houve "não sei" demais. */
    principal?: Corrente;
    /** Segunda corrente, quando está quase tão perto quanto a primeira. */
    tambem?: Corrente;
    /** Perfil de "Teste você" a sugerir: o da corrente mais próxima que tem perfil. */
    perfil?: string;
    naoSei: number;
}

export function resultadoDoQuiz(r: Respostas): ResultadoQuiz {
    const p = posicao(r);
    const naoSei = PERGUNTAS.filter((q) => r[q.id] === null).length;
    if (naoSei >= LIMITE_NAO_SEI) return { ...p, naoSei };
    const lista = maisProximas(p);
    const [a, b] = lista;
    const perfil = lista.find((x) => x.corrente.perfil)?.corrente.perfil;
    return { ...p, naoSei, principal: a!.corrente, tambem: b && b.distancia - a!.distancia < 0.15 ? b.corrente : undefined, perfil };
}

export function completo(r: Respostas): boolean {
    return PERGUNTAS.every((p) => p.id in r);
}

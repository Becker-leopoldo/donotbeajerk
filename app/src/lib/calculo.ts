// O mesmo cálculo do Python (ranking_mandatos.pontuar), feito no aparelho para "Teste você".
// Nada sai do aparelho: os pesos ficam na memória e no endereço da página.
import type { Cenario, Dados } from '@/types';

export type Pesos = Record<string, number>;

/** Nota geral com pesos por tema: média ponderada das notas dos temas; tema sem nota fica de fora. */
export function totalComPesos(dados: Dados, pesos: Pesos): Record<string, number | null> {
    const out: Record<string, number | null> = {};
    for (const m of dados.mandatos.map((x) => x.mandato)) {
        let soma = 0;
        let pesoTotal = 0;
        for (const p of dados.pilares) {
            const v = p.valores[m];
            const w = pesos[p.id] ?? 1;
            if (v == null || w === 0) continue;
            soma += w * v;
            pesoTotal += w;
        }
        out[m] = pesoTotal > 0 ? soma / pesoTotal : null;
    }
    return out;
}

/** Mandatos da nota mais alta para a mais baixa (sem dado vai para o fim). */
export function ordemPorNota(totais: Record<string, number | null>): string[] {
    return Object.keys(totais).sort((a, b) => (totais[b] ?? -Infinity) - (totais[a] ?? -Infinity));
}

export interface Mudanca {
    mandato: string;
    de: number;
    para: number;
}

/** O que mudou de posição entre duas ordens. */
export function mudancas(base: string[], outra: string[]): Mudanca[] {
    return base
        .map((m, i) => ({ mandato: m, de: i + 1, para: outra.indexOf(m) + 1 }))
        .filter((x) => x.de !== x.para);
}

/**
 * Frase do que mudou, sem placar: "Nenhuma mudança na ordem.", "Lula I e Lula III trocam de lugar."
 * ou "Mudam de posição: A (3ª → 2ª), B (…)". A ordem de citação é a de data, nunca a de nota.
 */
export function fraseDasMudancas(base: string[], outra: string[], cronologia: string[]): string {
    const ms = mudancas(base, outra).sort((a, b) => cronologia.indexOf(a.mandato) - cronologia.indexOf(b.mandato));
    if (ms.length === 0) return 'Nenhuma mudança na ordem.';
    if (ms.length === 2 && ms[0] && ms[1] && ms[0].de === ms[1].para && ms[1].de === ms[0].para) {
        return `${ms[0].mandato} e ${ms[1].mandato} trocam de lugar.`;
    }
    return 'Mudam de posição: ' + ms.map((x) => `${x.mandato} (${x.de}ª → ${x.para}ª)`).join(', ') + '.';
}

/** As pontas estáveis (grupo de cima e de baixo) continuam nas mesmas posições? */
export function pontasMantidas(dados: Dados, ordem: string[]): { mantidas: boolean; quais: Mudanca[] } {
    const est = dados.faixas.estavel;
    const quais = [...dados.faixas.topo, ...dados.faixas.base]
        .map((m) => ({ mandato: m, de: est[m]?.posicao ?? 0, para: ordem.indexOf(m) + 1 }))
        .filter((x) => x.de !== x.para);
    return { mantidas: quais.length === 0, quais };
}

export function cenarioBase(dados: Dados): Cenario {
    const c = dados.cenarios.find((x) => x.grupo === 'base');
    if (!c) throw new Error('dados.json sem cenário base');
    return c;
}

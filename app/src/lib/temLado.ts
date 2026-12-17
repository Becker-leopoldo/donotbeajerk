// "Esse app tem lado?": resposta calculada dos dados, igual para as duas acusações. A quem diz
// "de esquerda", os perfis que costumam ser chamados de direita e o ponto fraco do mandato do topo;
// a quem diz "de direita", os perfis que costumam ser chamados de esquerda e o ponto forte da base.
import type { Dados } from '@/types';
import { cenarioBase, ordemPorNota } from '@/lib/calculo';
import { notasPorPerfil } from '@/lib/perfis';
import { PERFIS } from '@/conteudo/perfis';

export type Lado = 'esquerda' | 'direita';

export const ACUSACOES: Record<Lado, string> = {
    esquerda: '“Isso aí é app de esquerda!”',
    direita: '“Isso aí é app de direita!”',
};

/** Perfis do outro lado de quem acusa, na ordem de "Teste você". */
const PERFIS_DO_OUTRO_LADO: Record<Lado, string[]> = {
    esquerda: ['contas', 'liberal-conservador', 'conservador'],
    direita: ['social', 'desenvolvimentista', 'esquerda'],
};

export interface RespostaTemLado {
    lado: Lado;
    /** Mandato do topo (acusação "esquerda") ou da base (acusação "direita") no cálculo padrão. */
    mandato: string;
    /** Com cada perfil do outro lado: o mandato que fica na mesma ponta. */
    perfis: { id: string; titulo: string; mandato: string; mesmo: boolean }[];
    /** Tema mais fraco do topo, ou mais forte da base. */
    tema: { id: string; pilar: string; nota: number };
}

export function respostaTemLado(d: Dados, lado: Lado): RespostaTemLado {
    const ordem = cenarioBase(d).ordem;
    const ponta = (o: string[]) => (lado === 'esquerda' ? o[0]! : o[o.length - 1]!);
    const mandato = ponta(ordem);
    const perfis = PERFIS_DO_OUTRO_LADO[lado].map((id) => {
        const p = PERFIS.find((x) => x.id === id)!;
        const o = ordemPorNota(notasPorPerfil(d, p.pesos, p.sentidos).total).filter((m) => ordem.includes(m));
        const m = ponta(o);
        return { id, titulo: p.titulo, mandato: m, mesmo: m === mandato };
    });
    const temas = d.pilares
        .map((p) => ({ id: p.id, pilar: p.pilar, nota: p.valores[mandato] }))
        .filter((t): t is { id: string; pilar: string; nota: number } => t.nota != null)
        .sort((a, b) => (lado === 'esquerda' ? a.nota - b.nota : b.nota - a.nota));
    return { lado, mandato, perfis, tema: temas[0]! };
}

// Conta por perfil de eleitor, feita no aparelho. É a conta do script (ranking_mandatos.pontuar)
// com duas mudanças que o perfil escolhe: o peso de cada tema e, nos números de "Escolha de valor",
// o sentido (subir ou cair conta a favor, ou o número fica de fora).
// Nada é gravado nem enviado: o perfil escolhido é opinião política, dado sensível.
import type { Dados } from '@/types';
import { ordemPorNota, type Pesos } from '@/lib/calculo';

export type Sentido = 'sobe' | 'cai' | 'fora';
export type Sentidos = Record<string, Sentido>;
type PorMandato = Record<string, number | null>;

/** Nota padronizada como o script: desvio-padrão populacional; com menos de 2 valores, sem nota. */
function z(valores: (number | null)[], maiorMelhor: boolean): (number | null)[] {
    const vs = valores.filter((v): v is number => v != null);
    if (vs.length < 2) return valores.map(() => null);
    const media = vs.reduce((a, b) => a + b, 0) / vs.length;
    const dp = Math.sqrt(vs.reduce((a, b) => a + (b - media) ** 2, 0) / vs.length);
    return valores.map((v) => (v == null || dp === 0 ? null : ((v - media) / dp) * (maiorMelhor ? 1 : -1)));
}

/** Média ponderada das notas dos temas; tema sem nota ou com peso zero fica de fora. */
function totalDosTemas(d: Dados, temas: Record<string, PorMandato>, pesos: Pesos): PorMandato {
    const total: PorMandato = {};
    for (const { mandato: m } of d.mandatos) {
        let soma = 0;
        let w = 0;
        for (const p of d.pilares) {
            const v = temas[p.id]?.[m];
            const peso = pesos[p.id] ?? 0;
            if (v == null || peso === 0) continue;
            soma += peso * v;
            w += peso;
        }
        total[m] = w > 0 ? soma / w : null;
    }
    return total;
}

export function notasPorPerfil(
    d: Dados,
    pesos: Pesos,
    sentidos: Sentidos,
): { indicadores: Record<string, PorMandato>; temas: Record<string, PorMandato>; total: PorMandato } {
    const nomes = d.mandatos.map((m) => m.mandato);
    const indicadores: Record<string, PorMandato> = {};
    for (const ind of d.indicadores) {
        const s = sentidos[ind.id];
        if (s === 'fora') continue;
        const maior = s === 'sobe' ? true : s === 'cai' ? false : ind.maior_melhor;
        const zs = z(nomes.map((m) => ind.valores[m] ?? null), maior);
        indicadores[ind.id] = Object.fromEntries(nomes.map((m, i) => [m, zs[i] ?? null]));
    }
    const temas: Record<string, PorMandato> = {};
    for (const p of d.pilares) {
        temas[p.id] = Object.fromEntries(
            nomes.map((m) => {
                const zs = p.indicadores.map((i) => indicadores[i]?.[m]).filter((v): v is number => v != null);
                return [m, zs.length ? zs.reduce((a, b) => a + b, 0) / zs.length : null];
            }),
        );
    }
    const total = totalDosTemas(d, temas, pesos);
    return { indicadores, temas, total };
}

/** Gerador com semente (mulberry32): o mesmo perfil dá sempre o mesmo resultado. */
function sorteador(semente: number): () => number {
    let a = semente >>> 0;
    return () => {
        a = (a + 0x6d2b79f5) >>> 0;
        let t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

export const VARIACOES = 2000;

export interface ResultadoPerfil {
    total: PorMandato;
    topo: string;
    base: string;
    /** Em quantas de cada 100 variações dos pesos (cada peso entre metade e uma vez e meia) o topo continua o mesmo. */
    seMantemTopo: number;
    seMantemBase: number;
    /** Outros mandatos que chegam ao topo nas variações, com quantas de cada 100. */
    alternativasTopo: { mandato: string; vezes: number }[];
}

export function resultadoDoPerfil(d: Dados, pesos: Pesos, sentidos: Sentidos): ResultadoPerfil {
    const { total, temas } = notasPorPerfil(d, pesos, sentidos);
    const ordem = ordemPorNota(total);
    const topo = ordem[0]!;
    const base = [...ordem].reverse().find((m) => total[m] != null)!;
    const sorteio = sorteador(2026);
    const vezesTopo: Record<string, number> = {};
    let baseIgual = 0;
    for (let k = 0; k < VARIACOES; k++) {
        const p: Pesos = Object.fromEntries(Object.entries(pesos).map(([t, w]) => [t, w * (0.5 + sorteio())]));
        const t = totalDosTemas(d, temas, p);
        const o = ordemPorNota(t);
        vezesTopo[o[0]!] = (vezesTopo[o[0]!] ?? 0) + 1;
        if ([...o].reverse().find((m) => t[m] != null) === base) baseIgual++;
    }
    const pct = (n: number) => Math.round((100 * n) / VARIACOES);
    return {
        total,
        topo,
        base,
        seMantemTopo: pct(vezesTopo[topo] ?? 0),
        seMantemBase: pct(baseIgual),
        alternativasTopo: Object.entries(vezesTopo)
            .filter(([m, n]) => m !== topo && pct(n) >= 1)
            .sort((a, b) => b[1] - a[1])
            .map(([mandato, n]) => ({ mandato, vezes: pct(n) })),
    };
}

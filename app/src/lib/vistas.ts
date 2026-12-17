// Ajudantes das telas: transformam o dados.json no que cada gráfico e frase precisam.
import type { Dados, Indicador, Mandato, Serie } from '@/types';
import type { ItemBarra } from '@/components/painel/BarrasHorizontais.vue';
import { comSinal, falado, faixaDaNota, notaEmPalavras, numero, periodo, type Faixa } from '@/lib/formato';
import { leitura } from '@/lib/modo';
import { INDICADORES } from '@/conteudo/textos';

/** Selo curto ao lado do nome: em andamento, ou a duração quando o mandato foi curto. */
export function seloDoMandato(m: Mandato): string | undefined {
    if (m.em_andamento) return 'em andamento';
    return m.meses < 48 ? `${m.meses} meses` : undefined;
}

export type FaixaMandato = 'topo' | 'meio' | 'base';

export const TEXTO_FAIXA: Record<FaixaMandato, string> = {
    topo: 'Acima dos demais em quase todos os testes',
    meio: 'Grupo do meio: a ordem entre estes muda conforme o cálculo',
    base: 'Abaixo dos demais em quase todos os testes',
};

export function faixaDoMandato(d: Dados, m: string): FaixaMandato {
    if (d.faixas.topo.includes(m)) return 'topo';
    if (d.faixas.base.includes(m)) return 'base';
    return 'meio';
}

/** Barras de nota (z) por mandato, em ordem de data. */
/** Nota em palavras curtas, para a coluna de valor das barras no modo simples. */
export const NOTA_CURTA: Record<Faixa, string> = {
    'bem-abaixo': 'bem abaixo',
    abaixo: 'abaixo',
    perto: 'na média',
    acima: 'acima',
    'bem-acima': 'bem acima',
};

/** Texto da nota: no simples, em palavras ("bem acima"); no analista, o número com sinal. */
export function textoDaNota(v: number | null): { texto: string; falado: string } {
    if (leitura.modo === 'simples') {
        return v == null ? { texto: '–', falado: 'sem dado' } : { texto: NOTA_CURTA[faixaDaNota(v)], falado: notaEmPalavras(v) };
    }
    return { texto: comSinal(v), falado: falado(v) };
}

export function barrasDeNota(d: Dados, valores: Record<string, number | null>): ItemBarra[] {
    return d.mandatos.map((m) => {
        const v = valores[m.mandato] ?? null;
        return {
            chave: m.mandato,
            rotulo: m.mandato,
            sub: periodo(m.inicio, m.fim),
            valor: v,
            ...textoDaNota(v),
            faixa: v == null ? undefined : faixaDaNota(v),
            selo: seloDoMandato(m),
        };
    });
}

/** Valor do indicador como a pessoa lê (o resultado primário vira "sobrou"). */
export function valorExibido(ind: Indicador, v: number | null): number | null {
    if (v == null) return null;
    const t = INDICADORES[ind.id];
    return t?.exibir ? t.exibir(v) : v;
}

/** Nota padronizada de um indicador (para a cor das barras de valor). */
export function notasDoIndicador(d: Dados, ind: Indicador): Record<string, number | null> {
    const vs = d.mandatos.map((m) => ind.valores[m.mandato]).filter((v): v is number => v != null);
    const media = vs.reduce((a, b) => a + b, 0) / vs.length;
    const dp = Math.sqrt(vs.reduce((a, b) => a + (b - media) ** 2, 0) / vs.length) || 1;
    const out: Record<string, number | null> = {};
    for (const m of d.mandatos) {
        const v = ind.valores[m.mandato];
        out[m.mandato] = v == null ? null : ((v - media) / dp) * (ind.maior_melhor ? 1 : -1);
    }
    return out;
}

export function mediaDoIndicador(d: Dados, ind: Indicador): number {
    const vs = d.mandatos.map((m) => valorExibido(ind, ind.valores[m.mandato] ?? null)).filter((v): v is number => v != null);
    return vs.reduce((a, b) => a + b, 0) / vs.length;
}

export function barrasDeValor(d: Dados, ind: Indicador): ItemBarra[] {
    const casas = INDICADORES[ind.id]?.casas ?? 2;
    const z = notasDoIndicador(d, ind);
    return d.mandatos.map((m) => {
        const v = valorExibido(ind, ind.valores[m.mandato] ?? null);
        const zv = z[m.mandato] ?? null;
        return {
            chave: m.mandato,
            rotulo: m.mandato,
            sub: periodo(m.inicio, m.fim),
            valor: v,
            texto: comSinal(v, casas),
            falado: falado(v, casas),
            faixa: zv == null ? undefined : faixaDaNota(zv),
            selo: seloDoMandato(m),
        };
    });
}

export interface InicioFim {
    indicador: string;
    serie: string;
    anoInicio: number;
    valorInicio: number;
    anoFim: number;
    valorFim: number;
    ultimoDado: boolean;
}

/** Os indicadores de nível, cujo começo e fim o leigo entende ("11,6% → 9,3%"). */
export const COM_INICIO_FIM = ['desemprego', 'pobreza', 'gini', 'divida_bruta', 'carga', 'corrupcao'];

function anoDeFronteira(aaaamm: string, inicio: boolean): number {
    const ano = Number(aaaamm.slice(0, 4));
    const mes = Number(aaaamm.slice(5, 7));
    // dado anual: o fim de um ano é a fronteira mais próxima do mês de início ou de fim do mandato
    if (inicio) return mes <= 6 ? ano - 1 : ano;
    return mes >= 6 ? ano : ano - 1;
}

/** Começo e fim do mandato num indicador de nível, com os anos usados escritos. */
export function inicioFim(d: Dados, m: Mandato, id: string): InicioFim | null {
    const series: Serie[] = d.series[id]?.series ?? [];
    const a = anoDeFronteira(m.inicio, true);
    const b = anoDeFronteira(m.fim, false);
    // a série mais nova que tem o ano de início; o fim é o último dado até o fim do mandato
    for (const s of [...series].reverse()) {
        const ini = s.pontos.find((p) => p[0] === a);
        const fins = s.pontos.filter((p) => p[0] > a && p[0] <= b);
        const fim = fins[fins.length - 1];
        if (ini && fim) {
            return {
                indicador: id,
                serie: s.nome,
                anoInicio: a,
                valorInicio: ini[1],
                anoFim: fim[0],
                valorFim: fim[1],
                ultimoDado: fim[0] < b,
            };
        }
    }
    return null;
}

/** Eventos da lista (a mesma para todos) que caem dentro do mandato. */
export function eventosNoMandato<T extends { inicio: number; fim: number }>(m: Mandato, eventos: T[]): T[] {
    const a = Number(m.inicio.slice(0, 4));
    const b = Number(m.fim.slice(0, 4));
    return eventos.filter((e) => e.inicio <= b && e.fim >= a);
}

/** Indicadores sem dado neste mandato. */
export function faltando(d: Dados, m: string): Indicador[] {
    return d.indicadores.filter((i) => i.valores[m] == null);
}

/** "até 2024" para o leitor saber até onde vai cada dado de um mandato em andamento. */
export function dadosAte(d: Dados): { nome: string; ate: string }[] {
    return d.indicadores
        .filter((i) => i.dados_ate && i.dados_ate.slice(0, 4) < '2026')
        .map((i) => ({ nome: INDICADORES[i.id]?.nome ?? i.indicador, ate: i.dados_ate!.slice(0, 4) }));
}

export { numero };

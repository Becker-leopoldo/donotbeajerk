// Forma do saida/dados.json (versão 2), gerado por ranking_mandatos.py.

export type Valores = Record<string, number | null>;

export interface Mandato {
    mandato: string;
    inicio: string; // AAAA-MM
    fim: string;
    meses: number;
    em_andamento: boolean;
}

export interface Pilar {
    id: string;
    pilar: string;
    indicadores: string[];
    valores: Valores;
}

export interface Fonte {
    serie: string;
    descricao: string;
    link: string | null;
    extraida_em?: string;
}

export interface Indicador {
    id: string;
    indicador: string;
    pilar: string;
    maior_melhor: boolean;
    fontes: Fonte[];
    dados_ate: string | null;
    valores: Valores;
}

export interface Cenario {
    cenario: string;
    grupo: 'base' | 'temas' | 'peso' | '2016' | 'defasagem' | 'crises' | 'conta';
    ordem: string[];
    pesos: Record<string, number> | null;
    totais: Valores;
}

export interface Estavel {
    posicao: number;
    pct_sorteio: number;
    cenarios: number;
    de: number;
}

export interface Faixas {
    topo: string[];
    meio: string[];
    base: string[];
    estavel: Record<string, Estavel>;
    limiar: number;
    folga: number;
}

export interface Serie {
    nome: string;
    pontos: [number, number][];
}

/** Valores de partida de uma conta (gerados pelo script; refazer a conta com eles dá o número usado). */
export interface Ponto {
    quando: string;
    valor: number;
    /** No meio do ano numa série anual: estimado entre dois anos. */
    estimado?: boolean;
}

export interface ItemConta {
    quando: string;
    valor: number;
    peso: number;
    meta?: number;
}

export type Conta =
    | { tipo: 'variacao' | 'crescimento'; serie: string; anos: number; inicio: Ponto; fim: Ponto }
    | { tipo: 'media' | 'media_crescimento'; serie: string; itens: ItemConta[] }
    | { tipo: 'distancia_meta'; serie: string; itens: (ItemConta & { meta: number })[] }
    | { tipo: 'real'; serie: string; anos: number; inicio: Ponto; fim: Ponto; economia_cresceu: number }
    | { tipo: 'salario'; serie: string; anos: number; inicio: Ponto; fim: Ponto; inflacao: number };

export interface Dados {
    versao: number;
    gerado_em: string;
    modo: 'offline' | 'online';
    mandatos: Mandato[];
    pilares: Pilar[];
    indicadores: Indicador[];
    total: Valores;
    referencia_total: Record<string, number>;
    cenarios: Cenario[];
    sorteio_pesos: { n: number; semente: number; frequencia: Record<string, number[]> };
    faixas: Faixas;
    series: Record<string, { series: Serie[] }>;
    contas: Record<string, Record<string, Conta>>;
    fontes: Fonte[];
    manuais: { serie: string; fonte: string }[];
    avisos: string[];
}

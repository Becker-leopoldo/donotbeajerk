// Números, datas e palavras em pt-BR (padrão UP, regra 11).

const formatadores = new Map<string, Intl.NumberFormat>();

function formatador(casas: number, sinal: boolean): Intl.NumberFormat {
    const chave = `${casas}:${sinal}`;
    let f = formatadores.get(chave);
    if (!f) {
        f = new Intl.NumberFormat('pt-BR', {
            minimumFractionDigits: casas,
            maximumFractionDigits: casas,
            signDisplay: sinal ? 'exceptZero' : 'auto',
        });
        formatadores.set(chave, f);
    }
    return f;
}

/** 1234,5 → "1.234,50". Sem dado → "sem dado". */
export function numero(v: number | null | undefined, casas = 2): string {
    if (v == null || Number.isNaN(v)) return 'sem dado';
    // −0,00 vira 0,00: o Intl mantém o sinal de zero negativo em alguns navegadores
    const arredondado = Number(v.toFixed(casas));
    return formatador(casas, false).format(arredondado === 0 ? 0 : arredondado).replace('-', '−');
}

/** Com sinal: "+0,90", "−1,39", "0,00". */
export function comSinal(v: number | null | undefined, casas = 2): string {
    if (v == null || Number.isNaN(v)) return 'sem dado';
    const arredondado = Number(v.toFixed(casas));
    return formatador(casas, true).format(arredondado === 0 ? 0 : arredondado).replace('-', '−');
}

/** Para leitor de tela: "menos 0,52", "mais 0,90". */
export function falado(v: number | null | undefined, casas = 2): string {
    if (v == null || Number.isNaN(v)) return 'sem dado';
    const n = numero(Math.abs(v), casas);
    if (Number(v.toFixed(casas)) === 0) return n;
    return (v < 0 ? 'menos ' : 'mais ') + n;
}

/** "ponto" até 1,99; "pontos" a partir de 2 (como se fala em pt-BR). */
export function plural(v: number, singular: string, pluralTexto: string): string {
    return Math.abs(v) < 2 ? singular : pluralTexto;
}

const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

/** "2016-04" → "abr/2016". */
export function mesAno(aaaamm: string): string {
    const [a, m] = aaaamm.split('-');
    return `${MESES[Number(m) - 1] ?? m}/${a}`;
}

/** "2026-12-16T19:56:58" → "16/12/2026". */
export function data(iso: string): string {
    const [a, m, d] = iso.slice(0, 10).split('-');
    return `${d}/${m}/${a}`;
}

/** Período do mandato em anos: "2003–2006". */
export function periodo(inicio: string, fim: string): string {
    const a = inicio.slice(0, 4);
    const b = fim.slice(0, 4);
    return a === b ? a : `${a}–${b}`;
}

export type Faixa = 'bem-abaixo' | 'abaixo' | 'perto' | 'acima' | 'bem-acima';

/** Cortes declarados em "Como foi feito": também são escolha. */
export const CORTES = { bem: 0.75, perto: 0.25 } as const;

export function faixaDaNota(z: number): Faixa {
    if (z <= -CORTES.bem) return 'bem-abaixo';
    if (z < -CORTES.perto) return 'abaixo';
    if (z <= CORTES.perto) return 'perto';
    if (z < CORTES.bem) return 'acima';
    return 'bem-acima';
}

export const PALAVRAS_DA_FAIXA: Record<Faixa, string> = {
    'bem-abaixo': 'bem abaixo da média do período',
    abaixo: 'abaixo da média do período',
    perto: 'perto da média do período',
    acima: 'acima da média do período',
    'bem-acima': 'bem acima da média do período',
};

/** Símbolo que acompanha o texto (nunca sozinho): ▲ acima, ▼ abaixo, ● perto. */
export function simbolo(z: number | null): string {
    if (z == null || Number.isNaN(z)) return '–';
    const f = faixaDaNota(z);
    if (f === 'perto') return '●';
    if (f === 'bem-acima') return '▲▲';
    if (f === 'bem-abaixo') return '▼▼';
    return z > 0 ? '▲' : '▼';
}

export function notaEmPalavras(z: number | null): string {
    if (z == null || Number.isNaN(z)) return 'sem dado';
    return PALAVRAS_DA_FAIXA[faixaDaNota(z)];
}

/** Link de fonte vindo do dados.json: só http(s) absoluto; o resto (javascript:, data:, relativo) vira null. */
export function linkSeguro(u: string | null | undefined): string | null {
    if (!u) return null;
    try {
        const url = new URL(u);
        return url.protocol === 'https:' || url.protocol === 'http:' ? u : null;
    } catch {
        return null;
    }
}

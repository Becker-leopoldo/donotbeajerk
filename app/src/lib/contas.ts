// "De onde vem o número": refaz a conta do script com os valores de partida e a conta em palavras,
// em frases, passo a passo (o app mostra esta). contaAnalista dá a mesma conta como fórmula, para os testes.
import type { Conta } from '@/types';
import { numero } from '@/lib/formato';
import { FRASE_SIMPLES, HISTORIAS } from '@/conteudo/historias';

const anualiza = (fator: number, anos: number) => (Math.pow(fator, 1 / anos) - 1) * 100;

/** O mesmo cálculo de ranking_mandatos.refaz (um teste confere contra o dados.json). */
export function refazConta(c: Conta): number {
    switch (c.tipo) {
        case 'variacao':
            return (c.fim.valor - c.inicio.valor) / c.anos;
        case 'crescimento':
            return anualiza(c.fim.valor / c.inicio.valor, c.anos);
        case 'media':
            return c.itens.reduce((a, i) => a + i.valor * i.peso, 0) / c.itens.reduce((a, i) => a + i.peso, 0);
        case 'media_crescimento': {
            const p = c.itens.reduce((a, i) => a + i.peso, 0);
            return (Math.exp(c.itens.reduce((a, i) => a + i.peso * Math.log1p(i.valor / 100), 0) / p) - 1) * 100;
        }
        case 'distancia_meta':
            return c.itens.reduce((a, i) => a + i.peso * Math.abs(i.valor - i.meta), 0) / c.itens.reduce((a, i) => a + i.peso, 0);
        case 'real':
            return anualiza((c.fim.valor / c.inicio.valor) * (1 + c.economia_cresceu / 100), c.anos);
        case 'salario':
            return anualiza(c.fim.valor / c.inicio.valor / (1 + c.inflacao / 100), c.anos);
    }
}

/** "4 anos", "1 ano e 4 meses", "2 anos e 8 meses". */
export function duracao(anos: number): string {
    const total = Math.round(anos * 12);
    const a = Math.floor(total / 12);
    const m = total % 12;
    const pa = a === 0 ? '' : `${a} ${a === 1 ? 'ano' : 'anos'}`;
    const pm = m === 0 ? '' : `${m} ${m === 1 ? 'mês' : 'meses'}`;
    return [pa, pm].filter(Boolean).join(' e ') || '0 meses';
}

function quando(q: string): string {
    // "fim de 2002" → "No fim de 2002"; "abr/2016" → "Em abr/2016"; "4º tri/2018" → "No 4º tri/2018"
    if (q.startsWith('fim')) return `No ${q}`;
    if (q.includes('tri')) return `No ${q}`;
    return `Em ${q}`;
}

/** "2016 (8 meses)" quando o ano entra só em parte (peso em fração do ano ou em meses). */
function rotuloItem(i: { quando: string; peso: number }): string {
    if (i.quando.includes('(')) return i.quando;
    const meses = Math.round(i.peso <= 1 ? i.peso * 12 : i.peso);
    return meses > 0 && meses < 12 ? `${i.quando} (${meses} ${meses === 1 ? 'mês' : 'meses'} no mandato)` : i.quando;
}

const estimado = (p: { estimado?: boolean }) => (p.estimado ? ' (estimado entre dois anos)' : '');

/** Números "de cada 100 pessoas": a diferença é dita "de cada 1.000", na mesma escala do resultado. */
const POR_MIL: Record<string, string> = { desemprego: 'pessoas sem emprego', pobreza: 'pessoas na pobreza' };

/** A conta em frases curtas, para o modo simples. A última frase é o resultado, igual ao resumo da tela. */
export function contaSimples(id: string, c: Conta): string[] {
    const h = HISTORIAS[id];
    const resultado = refazConta(c);
    const fim = `No fim das contas: ${(FRASE_SIMPLES[id] ?? ((v: number) => numero(v, 2)))(resultado)}.`;
    const um = (v: number) => numero(v, 1);
    switch (c.tipo) {
        case 'variacao': {
            const diz = h?.valorEmPalavras ?? ((v: number) => `o número estava em ${um(v)}`);
            const dif = c.fim.valor - c.inicio.valor;
            const casas = Math.abs(dif) < 0.1 ? 2 : 1;
            return [
                `${quando(c.inicio.quando)}${estimado(c.inicio)}, ${diz(c.inicio.valor)}.`,
                `${quando(c.fim.quando)}${estimado(c.fim)}, ${diz(c.fim.valor)}.`,
                Math.abs(dif) < 0.005
                    ? `Em ${duracao(c.anos)}, ficou praticamente igual.`
                    : POR_MIL[id]
                      ? `Em ${duracao(c.anos)}, foram ${numero(Math.abs(dif) * 10, Math.abs(dif) * 10 >= 9.95 ? 0 : 1)} ${POR_MIL[id]} ${dif > 0 ? 'a mais' : 'a menos'} de cada 1.000. Dividindo pelos anos:`
                      : `Em ${duracao(c.anos)}, ${dif > 0 ? 'subiu' : 'caiu'} ${numero(Math.abs(dif), casas)}. Dividindo pelos anos:`,
                fim,
            ];
        }
        case 'crescimento': {
            const diz = h?.valorEmPalavras ?? ((v: number) => `o número estava em ${um(v)}`);
            const tot = (c.fim.valor / c.inicio.valor - 1) * 100;
            return [
                `${quando(c.inicio.quando)}${estimado(c.inicio)}, ${diz(c.inicio.valor)}.`,
                `${quando(c.fim.quando)}${estimado(c.fim)}, ${diz(c.fim.valor)}.`,
                `Em ${duracao(c.anos)}, ${tot >= 0 ? 'cresceu' : 'caiu'} ${um(Math.abs(tot))}% ao todo. Dividindo pelos anos:`,
                fim,
            ];
        }
        case 'media':
        case 'media_crescimento': {
            const diz = h?.valorEmPalavras;
            const linhas = c.itens.map((i) => {
                const q = rotuloItem(i);
                if (id === 'primario') return `${q}: de cada R$ 100 produzidos, ${i.valor <= 0 ? 'sobraram' : 'faltaram'} R$ ${numero(Math.abs(i.valor), 2)}.`;
                if (c.tipo === 'media_crescimento') return `${q}: ${i.valor >= 0 ? 'cresceu' : 'caiu'} ${um(Math.abs(i.valor))}%.`;
                if (diz) return `${q}: ${diz(i.valor)}.`;
                return `${q}: ${um(i.valor)}%.`;
            });
            const parcial = c.itens.some((i) => rotuloItem(i).includes('no mandato')) ? ['Ano que entrou só em parte pesa só a parte que ficou no mandato.'] : [];
            return [...linhas, ...parcial, fim];
        }
        case 'distancia_meta':
            return [
                ...c.itens.map(
                    (i) =>
                        `${rotuloItem(i)}: os preços subiram ${um(i.valor)}%; a meta era ${um(i.meta)}%. ${
                            Math.abs(i.valor - i.meta) < 0.05
                                ? 'Ficou praticamente na meta.'
                                : `Ficou ${um(Math.abs(i.valor - i.meta))} ${i.valor >= i.meta ? 'acima' : 'abaixo'}.`
                        }`,
                ),
                fim,
            ];
        case 'real': {
            const nome = id === 'gasto_saude' ? 'saúde' : 'educação';
            return [
                `${quando(c.inicio.quando)}${estimado(c.inicio)}, de cada R$ 100 produzidos no país, o governo gastava R$ ${numero(c.inicio.valor, 2)} com ${nome}.`,
                `${quando(c.fim.quando)}${estimado(c.fim)}, R$ ${numero(c.fim.valor, 2)}.`,
                `Nesse tempo, a renda por pessoa ${c.economia_cresceu >= 0 ? 'cresceu' : 'caiu'} ${um(Math.abs(c.economia_cresceu))}%. As duas coisas juntas dizem quanto sobrou para cada pessoa.`,
                fim,
            ];
        }
        case 'salario':
            return [
                `${quando(c.inicio.quando)}, o salário mínimo era R$ ${numero(c.inicio.valor, 0)}.`,
                `${quando(c.fim.quando)}, era R$ ${numero(c.fim.valor, 0)}.`,
                `Nesse tempo, os preços subiram ${um(c.inflacao)}%. Descontando a subida dos preços:`,
                fim,
            ];
    }
}

/** A mesma conta como fórmula com os números (confere, nos testes, que as frases não erram a conta). */
export function contaAnalista(c: Conta, casas = 3): string {
    const n = (v: number, k = casas) => numero(v, k);
    const p = (v: number, k = casas) => (v < 0 ? `(${numero(v, k)})` : numero(v, k));
    const r = n(refazConta(c));
    switch (c.tipo) {
        case 'variacao':
            return `(${n(c.fim.valor)} [${c.fim.quando}] − ${p(c.inicio.valor)} [${c.inicio.quando}]) ÷ ${n(c.anos)} anos = ${r}`;
        case 'crescimento':
            return `(${n(c.fim.valor, 1)} ÷ ${n(c.inicio.valor, 1)})^(1/${n(c.anos)}) − 1 = ${r}%`;
        case 'media':
        case 'media_crescimento':
            return `${c.tipo === 'media' ? 'Média' : 'Média geométrica'} de ${c.itens.map((i) => `${i.quando}: ${n(i.valor, 2)}${i.peso !== 1 ? ` (peso ${n(i.peso, 2)})` : ''}`).join('; ')} = ${r}`;
        case 'distancia_meta':
            return `Σ meses × |IPCA − meta| ÷ meses: ${c.itens.map((i) => `${i.quando}: |${n(i.valor, 2)} − ${n(i.meta, 2)}| × ${i.peso}`).join('; ')} = ${r}`;
        case 'real':
            return `((${n(c.fim.valor)} ÷ ${n(c.inicio.valor)}) × (1 + ${p(c.economia_cresceu)}%))^(1/${n(c.anos)}) − 1 = ${r}%`;
        case 'salario':
            return `((R$ ${n(c.fim.valor, 0)} ÷ R$ ${n(c.inicio.valor, 0)}) ÷ (1 + ${n(c.inflacao)}% INPC))^(1/${n(c.anos)}) − 1 = ${r}%`;
    }
}

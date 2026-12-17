// Textos da interface (revisão de UX, seção 4). Regras de escrita:
// frase curta, verbo neutro (subiu, caiu, ficou), nenhum adjetivo de juízo,
// nomes dos mandatos completos e com período. Um teste reprova palavras de placar.
import { numero, plural } from '@/lib/formato';

export type Selo = 'escolha' | 'fragil' | 'pesquisa' | 'dividida';

export interface TextoPilar {
    nome: string;
    /** Nome do quadro do Início (até 24 letras). Diz o que conta a favor: "acima" em "Queda dos homicídios" é cair mais. */
    curto: string;
    frase: string;
    selos: Selo[];
}

/** O nome diz o que SOBE quando a nota sobe. */
export const PILARES: Record<string, TextoPilar> = {
    crescimento: { nome: 'Crescimento da economia', curto: 'Economia', frase: 'Nota alta: a renda por pessoa cresceu mais que a média do período.', selos: [] },
    inflacao: { nome: 'Inflação perto da meta', curto: 'Inflação na meta', frase: 'Nota alta: a inflação ficou mais perto da meta oficial.', selos: [] },
    fiscal: { nome: 'Contas do governo', curto: 'Contas em ordem', frase: 'Nota alta: a dívida subiu menos (ou caiu) e sobrou mais dinheiro no caixa.', selos: [] },
    emprego: { nome: 'Emprego', curto: 'Emprego', frase: 'Nota alta: o desemprego caiu mais (ou subiu menos).', selos: ['pesquisa'] },
    social: { nome: 'Pobreza e desigualdade em queda', curto: 'Queda da pobreza', frase: 'Nota alta: a pobreza e a desigualdade caíram mais.', selos: [] },
    estado: {
        nome: 'Peso e eficiência do Estado', curto: 'Estado leve e eficiente',
        frase: 'Nota alta: impostos e gasto federal subiram menos, e produtividade e investimento foram maiores.',
        selos: ['escolha'],
    },
    corrupcao: {
        nome: 'Percepção de controle da corrupção', curto: 'Controle da corrupção',
        frase: 'Nota alta: a percepção sobre o controle da corrupção melhorou mais.',
        selos: ['fragil'],
    },
    saude_educacao: {
        nome: 'Gasto público em saúde e educação', curto: 'Gasto saúde e educação',
        frase: 'Nota alta: o gasto por pessoa nessas áreas cresceu mais.',
        selos: ['escolha'],
    },
    poder_compra: { nome: 'Salário mínimo', curto: 'Salário mínimo', frase: 'Nota alta: o salário mínimo cresceu mais acima da inflação.', selos: ['escolha'] },
    seguranca: { nome: 'Segurança: homicídios em queda', curto: 'Queda dos homicídios', frase: 'Nota alta: a taxa de homicídios caiu mais (ou subiu menos).', selos: ['dividida'] },
};

export interface TextoIndicador {
    nome: string;
    oQueMede: string;
    /** "Subir conta a favor" ou "Cair conta a favor" (o sentido do índice, não um fato). */
    sentido: string;
    porque: string;
    unidade: string;
    selos: Selo[];
    /** Ano em que a forma de medir mudou, para o selo e para a marca no gráfico ano a ano. */
    quebra?: number;
    /** Frase do valor do mandato: "o desemprego caiu 0,24 ponto percentual por ano". */
    frase: (v: number) => string;
    casas: number;
    /** Valor como a pessoa lê. O resultado primário aparece como "sobrou" (positivo), não como déficit. */
    exibir?: (v: number) => number;
}

const pp = (v: number) => `${numero(Math.abs(v))} ${plural(v, 'ponto percentual', 'pontos percentuais')}`;
const sobeCai = (v: number, sobe: string, cai: string) => (v >= 0 ? sobe : cai);

export const INDICADORES: Record<string, TextoIndicador> = {
    pib_pc: {
        nome: 'Crescimento da renda por pessoa',
        oQueMede: 'Quanto a riqueza produzida no país, dividida pelo número de habitantes, cresceu por ano, em média.',
        sentido: 'Subir conta a favor.',
        porque: 'Quase todo mundo concorda que crescer é bom; o número não diz como essa renda foi dividida.',
        unidade: '% por ano: quanto a renda por pessoa cresceu, em média, a cada ano do mandato.',
        selos: [],
        casas: 2,
        frase: (v) => `a renda por pessoa ${sobeCai(v, 'cresceu', 'caiu')} ${numero(Math.abs(v))}% por ano, em média`,
    },
    inflacao_meta: {
        nome: 'Distância da inflação até a meta',
        oQueMede: 'Quanto a inflação de cada ano ficou longe da meta oficial, para cima ou para baixo, em média.',
        sentido: 'Menor distância conta a favor.',
        porque:
            'Desde 2021 o Banco Central é autônomo e decide os juros sozinho; a partir daí, a inflação depende menos do presidente. Ficar abaixo da meta também conta como distância.',
        unidade: 'pontos percentuais: se a meta era 4,5% e a inflação foi 6%, a distância foi de 1,5 ponto.',
        selos: ['escolha'],
        casas: 2,
        frase: (v) => `a inflação ficou, em média, ${pp(v)} longe da meta`,
    },
    divida_bruta: {
        nome: 'Dívida do governo',
        oQueMede: 'Quanto a dívida do governo, comparada ao tamanho da economia, subiu ou caiu por ano.',
        sentido: 'Cair conta a favor.',
        porque: 'A dívida pode subir para enfrentar uma crise; o número não separa isso.',
        unidade: 'pontos percentuais do PIB por ano: se a dívida vai de 60% para 62% do PIB em um ano, subiu 2 pontos.',
        selos: ['pesquisa'],
        quebra: 2007,
        casas: 2,
        frase: (v) => `a dívida do governo ${sobeCai(v, 'subiu', 'caiu')} ${pp(v)} do PIB por ano`,
    },
    primario: {
        nome: 'Sobra ou falta nas contas do governo antes dos juros',
        oQueMede:
            'Em média, quanto sobrou (ou faltou) no caixa do governo por ano, antes de pagar os juros da dívida, comparado ao tamanho da economia.',
        sentido: 'Sobrar mais conta a favor.',
        porque: 'Há quem defenda gastar mais em momentos de crise, mesmo que falte dinheiro no caixa.',
        unidade: '% do PIB: positivo quer dizer que sobrou; negativo, que faltou.',
        selos: ['escolha'],
        casas: 2,
        exibir: (v) => -v,
        frase: (v) => (v <= 0 ? `sobrou, em média, ${numero(-v)}% do PIB por ano antes dos juros` : `faltou, em média, ${numero(v)}% do PIB por ano antes dos juros`),
    },
    desemprego: {
        nome: 'Desemprego',
        oQueMede: 'Quanto a parte das pessoas que procuram trabalho e não encontram subiu ou caiu por ano.',
        sentido: 'Cair conta a favor.',
        porque:
            'Pouco controverso. A pesquisa do IBGE mudou em 2012; até Dilma I o número é uma estimativa da Organização Internacional do Trabalho.',
        unidade: 'pontos percentuais por ano: se o desemprego vai de 10% para 9%, caiu 1 ponto.',
        selos: ['pesquisa'],
        quebra: 2012,
        casas: 2,
        frase: (v) => `o desemprego ${sobeCai(v, 'subiu', 'caiu')} ${pp(v)} por ano`,
    },
    pobreza: {
        nome: 'Pobreza',
        oQueMede:
            'Quanto a parte da população que vive com menos de US$ 8,30 por dia (valor corrigido pelo custo de vida de cada país) subiu ou caiu por ano.',
        sentido: 'Cair conta a favor.',
        porque: 'Reduzir a pobreza é mais fácil quando ela está alta: o ponto de partida pesa.',
        unidade: 'pontos percentuais da população por ano.',
        selos: [],
        casas: 2,
        frase: (v) => `a pobreza ${sobeCai(v, 'subiu', 'caiu')} ${pp(v)} por ano`,
    },
    gini: {
        nome: 'Desigualdade de renda',
        oQueMede: 'O índice de Gini vai de 0 (todos ganham igual) a 100 (uma só pessoa fica com tudo). Aqui: quanto ele subiu ou caiu por ano.',
        sentido: 'Cair conta a favor.',
        porque: 'Dar prioridade à igualdade é uma posição de valor, compartilhada pela maioria das correntes, mas não por todas.',
        unidade: 'pontos do índice de Gini por ano.',
        selos: ['escolha'],
        casas: 2,
        frase: (v) => `a desigualdade ${sobeCai(v, 'subiu', 'caiu')} ${numero(Math.abs(v))} ${plural(v, 'ponto', 'pontos')} por ano no índice de Gini`,
    },
    corrupcao: {
        nome: 'Percepção de controle da corrupção',
        oQueMede:
            'Nota dada pelo Banco Mundial, a partir de pesquisas de opinião e de avaliações de especialistas, sobre o quanto a corrupção é controlada no país. Aqui: quanto mudou por ano.',
        sentido: 'Subir conta a favor.',
        porque: 'Mede percepção, não casos. A margem de erro é maior que as mudanças medidas, e investigar mais pode piorar a percepção.',
        unidade: 'pontos por ano, numa escala que vai de −2,5 a +2,5.',
        selos: ['fragil'],
        casas: 3,
        frase: (v) => `a nota de controle da corrupção ${sobeCai(v, 'subiu', 'caiu')} ${numero(Math.abs(v), 3)} por ano (escala de −2,5 a +2,5)`,
    },
    carga: {
        nome: 'Impostos',
        oQueMede: 'Quanto o total de impostos pagos pela sociedade, comparado ao tamanho da economia, subiu ou caiu por ano.',
        sentido: 'Cair conta a favor.',
        porque: 'Quem defende mais serviços públicos pode ver aumento de imposto como necessário. A forma de calcular muda em 2010.',
        unidade: 'pontos percentuais do PIB por ano.',
        selos: ['escolha', 'pesquisa'],
        quebra: 2010,
        casas: 2,
        frase: (v) => `os impostos ${sobeCai(v, 'subiram', 'caíram')} ${pp(v)} do PIB por ano`,
    },
    despesa: {
        nome: 'Gasto do governo federal',
        oQueMede: 'Quanto o gasto do governo federal, comparado ao tamanho da economia, subiu ou caiu por ano.',
        sentido: 'Cair conta a favor.',
        porque:
            'Mesmo argumento dos impostos. O valor foi digitado de uma publicação, com um ponto por mandato, e ainda falta conferir na fonte oficial do Tesouro.',
        unidade: 'pontos percentuais do PIB por ano.',
        selos: ['escolha'],
        casas: 2,
        frase: (v) => `o gasto federal ${sobeCai(v, 'subiu', 'caiu')} ${pp(v)} do PIB por ano`,
    },
    produtividade: {
        nome: 'Produtividade',
        oQueMede: 'Quanto cada pessoa que trabalha produz, em média, e quanto isso cresceu por ano.',
        sentido: 'Subir conta a favor.',
        porque: 'Pouco controverso; muda devagar e depende de décadas, não só de um mandato.',
        unidade: '% por ano.',
        selos: [],
        casas: 2,
        frase: (v) => `a produção por trabalhador ${sobeCai(v, 'cresceu', 'caiu')} ${numero(Math.abs(v))}% por ano`,
    },
    investimento: {
        nome: 'Investimento',
        oQueMede: 'Quanto do que o país produz vai para máquinas, prédios, estradas e obras, somando setor público e privado, na média do mandato.',
        sentido: 'Mais conta a favor.',
        porque: 'Aqui se usa o nível, não a mudança, diferente da maioria dos outros indicadores.',
        unidade: '% do PIB, média do mandato.',
        selos: [],
        casas: 2,
        frase: (v) => `o investimento foi, em média, ${numero(v)}% do PIB`,
    },
    gasto_educacao: {
        nome: 'Gasto público em educação por pessoa',
        oQueMede: 'Quanto o gasto público em educação, por habitante e já descontada a inflação, cresceu por ano.',
        sentido: 'Subir conta a favor.',
        porque:
            'Mede quanto se gasta, não quanto os alunos aprendem. E o índice conta gasto maior como ruim no tema "Peso e eficiência do Estado" e como bom aqui.',
        unidade: '% por ano, descontada a inflação.',
        selos: ['escolha'],
        casas: 2,
        frase: (v) => `o gasto público em educação por pessoa ${sobeCai(v, 'cresceu', 'caiu')} ${numero(Math.abs(v))}% por ano, descontada a inflação`,
    },
    gasto_saude: {
        nome: 'Gasto público em saúde por pessoa',
        oQueMede: 'Quanto o gasto público em saúde, por habitante e já descontada a inflação, cresceu por ano.',
        sentido: 'Subir conta a favor.',
        porque: 'Mesmas ressalvas da educação: mede gasto, não a saúde da população.',
        unidade: '% por ano, descontada a inflação.',
        selos: ['escolha'],
        casas: 2,
        frase: (v) => `o gasto público em saúde por pessoa ${sobeCai(v, 'cresceu', 'caiu')} ${numero(Math.abs(v))}% por ano, descontada a inflação`,
    },
    salario_minimo: {
        nome: 'Salário mínimo acima da inflação',
        oQueMede: 'Quanto o salário mínimo cresceu por ano além da inflação.',
        sentido: 'Subir conta a favor.',
        porque: 'É uma decisão do governo, não um resultado; tem custo para as contas públicas e pode afetar empregos, e esse custo não aparece aqui.',
        unidade: '% por ano, descontada a inflação (INPC).',
        selos: ['escolha'],
        casas: 2,
        frase: (v) => (v >= 0 ? `o salário mínimo subiu ${numero(v)}% por ano acima da inflação` : `o salário mínimo ficou ${numero(-v)}% por ano abaixo da inflação`),
    },
    homicidios: {
        nome: 'Homicídios',
        oQueMede: 'Quanto a taxa de assassinatos, por 100 mil habitantes, subiu ou caiu por ano.',
        sentido: 'Cair conta a favor.',
        porque:
            'Pouco controverso que menos homicídios é melhor. O contestável é a responsabilidade: as polícias são dos estados, e o governo federal influi só em parte.',
        unidade: 'homicídios por 100 mil habitantes, por ano: se a taxa vai de 30 para 28, caiu 2.',
        selos: ['dividida'],
        casas: 2,
        frase: (v) => `a taxa de homicídios ${sobeCai(v, 'subiu', 'caiu')} ${numero(Math.abs(v))} por 100 mil habitantes por ano`,
    },
};

export const SELOS: Record<Selo, { rotulo: string; texto: (extra?: string) => string }> = {
    escolha: {
        rotulo: 'Escolha de valor',
        texto: (sentido) =>
            `Este número depende de uma opinião sobre o que é desejável. Neste índice: ${(sentido ?? '').toLowerCase() || 'o sentido está indicado acima.'} Quem pensa diferente pode mudar o peso deste tema na aba "Teste você" e ver o que acontece.`,
    },
    fragil: {
        rotulo: 'Medida frágil',
        texto: () =>
            'Este número tem margem de erro maior que as diferenças entre os mandatos. Ele aparece por transparência, mas é bom não tirar conclusões só dele. Veja o resultado sem este tema na aba "Teste você".',
    },
    dividida: {
        rotulo: 'Responsabilidade dividida',
        texto: () =>
            'O governo federal não decide sozinho este número: as polícias Militar e Civil são dos estados (Constituição, art. 144). O presidente influi pela Polícia Federal e pela Polícia Rodoviária Federal, pelas leis e pelo dinheiro que repassa. O número mostra o que aconteceu no país durante o mandato, não só o que o governo federal fez. Veja o resultado sem este tema na aba "Teste você".',
    },
    pesquisa: {
        rotulo: 'Muda de pesquisa no período',
        texto: (ano) =>
            `A forma de medir mudou${ano ? ` em ${ano}` : ''}. Parte da diferença entre mandatos antes e depois dessa data pode ser da mudança de pesquisa, não do país.`,
    },
};

export interface Termo {
    titulo: string;
    texto: string;
    tecnico?: string;
}

export const GLOSSARIO: Record<string, Termo> = {
    mandato: {
        titulo: 'Mandato',
        texto: 'O período de um presidente no cargo. Reeleição conta como mandato novo (Lula I e Lula II). Dilma II teve 16 meses e Temer, 32: mandatos curtos tendem a ter números mais extremos, para cima ou para baixo, só por serem curtos.',
    },
    andamento: {
        titulo: 'Em andamento',
        texto: 'Lula III ainda não terminou e alguns dados ainda não foram publicados. Os números deste mandato vão mudar.',
    },
    media: {
        titulo: 'Média do período',
        texto: 'A média dos 7 mandatos. Ela é o "zero" da régua. Não é uma meta nem um padrão ideal: é só o meio do grupo.',
    },
    nota: {
        titulo: 'Nota',
        texto: 'Para comparar coisas com medidas diferentes (inflação em %, dívida em % do PIB), cada número vira uma nota na mesma régua. Zero é a média dos 7 mandatos. +1 é um mandato bem acima da média; −1, bem abaixo. A nota compara os mandatos entre si: se todos tivessem ido mal, algum ainda teria nota positiva.',
        tecnico: 'Tecnicamente é um escore z: (valor do mandato − média dos 7) ÷ desvio-padrão dos 7, com o sinal trocado quando cair conta a favor.',
    },
    tema: {
        titulo: 'Tema',
        texto: 'Um assunto, como emprego ou inflação. A nota do tema é a média das notas dos números que fazem parte dele.',
    },
    notaGeral: {
        titulo: 'Nota geral',
        texto: 'A média das notas dos 10 temas, cada tema com o mesmo peso. Dar o mesmo peso também é uma escolha: você pode mudar na aba "Teste você".',
    },
    pp: {
        titulo: 'Ponto percentual',
        texto: 'A diferença entre duas porcentagens. Se o desemprego vai de 10% para 9%, caiu 1 ponto percentual.',
    },
    pib: {
        titulo: '% do PIB',
        texto: 'O tamanho de algo comparado a tudo o que o país produz em um ano. Dívida de 70% do PIB quer dizer que a dívida equivale a 70% de um ano de produção.',
    },
    real: {
        titulo: 'Descontada a inflação',
        texto: 'O valor depois de tirar o efeito do aumento de preços. Mostra se dá para comprar mais ou menos coisas.',
    },
    cenario: {
        titulo: 'Cenário de teste',
        texto: 'O mesmo cálculo refeito com uma escolha diferente: um tema a mais ou a menos, um tema valendo o dobro, um ano de crise fora da conta, o ano de 2016 contado para um presidente ou outro, ou os efeitos contados com um ano de atraso. Serve para ver se o resultado depende dessas escolhas.',
    },
    robustez: {
        titulo: 'Resultado estável',
        texto: 'Um resultado é estável quando continua igual mesmo mudando as escolhas do cálculo. Se muda com qualquer ajuste, ele não é confiável.',
    },
    sorteio: {
        titulo: 'Sorteio de pesos',
        texto: 'O computador refaz a conta 20 mil vezes, cada vez com pesos diferentes e aleatórios para os 10 temas, e conta quantas vezes cada mandato ficou em cada posição.',
    },
    margem: {
        titulo: 'Margem de incerteza',
        texto: 'O quanto um número pode estar errado para cima ou para baixo por causa da forma de medir. Quando duas notas estão dentro da margem uma da outra, não dá para dizer qual é maior.',
    },
    grupoMeio: {
        titulo: 'Grupo do meio',
        texto: 'Mandatos cujas notas são tão próximas que a ordem entre eles muda conforme as escolhas do cálculo. Por isso aparecem juntos, em ordem de data, e não numa fila.',
    },
};

export const NAO_MEDE = [
    'Não separa o que foi decisão do governo do que veio de fora (crises mundiais, preço das exportações, juros no exterior).',
    'Não separa o efeito de decisões de governos anteriores. Uma decisão leva um a dois anos para aparecer nos números; há um teste com um ano de atraso em "Teste você".',
    'Não mede tudo: meio ambiente, educação aprendida, saúde da população, democracia e liberdades não estão aqui; de segurança, só os homicídios.',
    'Vários números medem quanto se gastou, não o resultado do gasto.',
    'Os números são oficiais e públicos. As escolhas de como juntá-los são do autor e estão em "Como foi feito".',
];

/**
 * A mesma lista de eventos para todos os mandatos: só fatos datados, sem adjetivo.
 * Regra de entrada (escrita em "Como foi feito"): choques vindos de fora do país, a favor ou contra,
 * e mudanças de lei que tiram uma decisão do presidente. Resultado do próprio país (uma recessão,
 * por exemplo) não entra: é o que os números medem, não contexto.
 */
export const REGRA_EVENTOS =
    'Entram só choques vindos de fora do país, a favor ou contra, e mudanças de lei que tiram uma decisão do presidente. Resultados do próprio país, como uma recessão, não entram: são o que os números medem.';

export const EVENTOS: { inicio: number; fim: number; texto: string }[] = [
    { inicio: 2003, fim: 2011, texto: 'Alta dos preços das matérias-primas que o Brasil exporta' },
    { inicio: 2008, fim: 2009, texto: 'Crise financeira mundial' },
    { inicio: 2014, fim: 2016, texto: 'Queda dos preços das matérias-primas que o Brasil exporta' },
    { inicio: 2020, fim: 2021, texto: 'Pandemia de covid-19' },
    { inicio: 2021, fim: 2021, texto: 'Banco Central passa a ter autonomia (Lei Complementar 179)' },
];

export interface Conjunto {
    id: string;
    nome: string;
    quem: string;
    pesos: Record<string, number>;
}

const iguais = { crescimento: 1, inflacao: 1, fiscal: 1, emprego: 1, social: 1, estado: 1, corrupcao: 1, saude_educacao: 1, poder_compra: 1, seguranca: 1 };

export const CONJUNTOS: Conjunto[] = [
    { id: 'iguais', nome: 'Pesos iguais', quem: 'O cálculo padrão: todos os temas valem o mesmo.', pesos: { ...iguais } },
    {
        id: 'resultados',
        nome: 'Sem os quatro temas mais discutíveis',
        quem: 'Tira Estado, corrupção, gasto em saúde e educação e salário mínimo. Outros temas ainda têm números com o selo "Escolha de valor".',
        pesos: { ...iguais, estado: 0, saude_educacao: 0, poder_compra: 0, corrupcao: 0 },
    },
];

export const GRUPOS_CENARIO: Record<string, { titulo: string; aviso?: string }> = {
    temas: { titulo: 'Mudando quais temas entram' },
    peso: { titulo: 'Mudando o peso de um tema' },
    '2016': { titulo: 'Mudando a quem se atribui 2016' },
    defasagem: {
        titulo: 'Contando os efeitos com um ano de atraso',
        aviso: 'Cada mandato passa a responder pelos 12 meses seguintes ao seu fim e deixa os seus primeiros 12 meses para o anterior. O atraso é o mesmo para todos os números, embora alguns (como o salário mínimo) mudem já no ano da decisão. Sem dado ano a ano, o gasto federal fica fora deste teste para todos, os impostos ficam fora para Lula I e Lula II, e o gasto em educação para Bolsonaro (a série ainda não chega a 2023).',
    },
    crises: {
        titulo: 'Descontando crises',
        aviso: 'Só a pandemia tem cenário de exclusão por enquanto. A crise mundial de 2008–2009, a alta dos preços das matérias-primas de 2003–2011 e a queda de 2014–2016 ainda não têm. Isso está na lista de melhorias do método.',
    },
    conta: { titulo: 'Mudando uma conta' },
};

/** Nome do cenário em português simples. */
export function nomeDoCenario(cenario: string, nomePilar: (nomeOriginal: string) => string): string {
    const fixos: Record<string, string> = {
        '10 pilares (base)': 'Cálculo padrão (10 temas, pesos iguais)',
        '8 pilares (sem saúde/educação e poder de compra)': 'Sem os temas de gasto em saúde e educação e de salário mínimo',
        '5 pilares originais': 'Só os 5 temas da primeira versão (sem Estado, corrupção, gasto social, salário mínimo e segurança)',
        '2016 inteiro para Dilma': 'O ano de 2016 todo contado para Dilma II',
        '2016 inteiro para Temer': 'O ano de 2016 todo contado para Temer',
        'Sem 2020 (pandemia, só o choque)': 'Sem 2020 (só o ano da queda da pandemia)',
        'Sem 2020 e 2021 (choque e recuperação)': 'Sem 2020 e 2021 (a queda e a recuperação)',
        'Sem precatórios de 2023': 'Sem as dívidas judiciais do governo pagas de uma vez em 2023 (precatórios)',
        'Efeitos com um ano de atraso': 'Cada mandato responde pelos 12 meses seguintes ao seu fim, e não pelos seus primeiros 12 meses',
    };
    if (fixos[cenario]) return fixos[cenario];
    const sem = cenario.match(/^Sem o pilar (.+)$/);
    if (sem?.[1]) return `Sem o tema "${nomePilar(sem[1])}"`;
    const dobro = cenario.match(/^(.+) com peso 2x$/);
    if (dobro?.[1]) return `"${nomePilar(dobro[1])}" valendo o dobro`;
    return cenario;
}

export const COMO_LER = [
    { titulo: 'O que é', texto: '16 números oficiais sobre economia, emprego, pobreza, segurança e contas do governo, calculados para cada mandato de 2003 a 2026.' },
    { titulo: 'Como ler a nota', texto: 'Zero é a média dos 7 mandatos. Acima de zero: acima da média deste período, pelo critério de cada número. Abaixo de zero: abaixo dela. Não é nota de 0 a 10.' },
    {
        titulo: 'O que isto não diz',
        texto: 'Os números mostram como o país andou durante o mandato. Crises mundiais, preços de exportação e decisões de governos anteriores também influenciam. O painel não diz quanto foi mérito ou culpa de cada presidente.',
    },
];


export interface SeloComExtra {
    selo: Selo;
    extra?: string;
}

/** Selos de um tema: os do próprio tema mais os dos seus números (com o ano da mudança de pesquisa). */
export function selosDoTema(tema: string, indicadores: string[]): SeloComExtra[] {
    const out: SeloComExtra[] = (PILARES[tema]?.selos ?? []).map((s) => ({ selo: s }));
    for (const id of indicadores) {
        const t = INDICADORES[id];
        if (!t) continue;
        for (const s of t.selos) {
            const extra = s === 'pesquisa' && t.quebra ? String(t.quebra) : undefined;
            const ja = out.find((x) => x.selo === s);
            if (!ja) out.push({ selo: s, extra });
            else if (extra && ja.extra !== extra) ja.extra = ja.extra ? `${ja.extra} e ${extra}` : extra;
        }
    }
    const ordem: Selo[] = ['escolha', 'fragil', 'dividida', 'pesquisa'];
    return out.sort((a, b) => ordem.indexOf(a.selo) - ordem.indexOf(b.selo));
}

/**
 * O que quer dizer cada lado do zero no gráfico "Por mandato" de cada número (para ler sem legenda).
 * Fica de fora o que não é variação: a distância até a meta e o investimento (nível médio).
 */
export const LADOS_DO_NUMERO: Record<string, { neg: string; pos: string }> = {
    pib_pc: { neg: 'encolheu', pos: 'cresceu' },
    divida_bruta: { neg: 'caiu', pos: 'subiu' },
    primario: { neg: 'faltou', pos: 'sobrou' },
    desemprego: { neg: 'caiu', pos: 'subiu' },
    pobreza: { neg: 'caiu', pos: 'subiu' },
    gini: { neg: 'caiu', pos: 'subiu' },
    corrupcao: { neg: 'piorou', pos: 'melhorou' },
    carga: { neg: 'caiu', pos: 'subiu' },
    despesa: { neg: 'caiu', pos: 'subiu' },
    produtividade: { neg: 'caiu', pos: 'subiu' },
    gasto_educacao: { neg: 'caiu', pos: 'subiu' },
    gasto_saude: { neg: 'caiu', pos: 'subiu' },
    salario_minimo: { neg: 'perdeu da inflação', pos: 'ganhou da inflação' },
    homicidios: { neg: 'caiu', pos: 'subiu' },
};

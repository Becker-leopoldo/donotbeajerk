// Textos dos dois modos do app.
// Modo simples (o padrão): uma história curta, com exemplo do dia a dia, que uma criança entende.
// Modo analista: a fórmula exata, com o nome da série e o que entra na conta.
// Mesmas regras de escrita: verbo neutro (subiu, caiu, ficou), nenhum adjetivo de juízo.
import { numero } from '@/lib/formato';

export interface Historia {
    /** A história do número, em 2 a 4 frases curtas. */
    historia: string;
    /** Como o valor de um momento se diz em palavras simples ("de cada 100 pessoas…"). */
    valorEmPalavras?: (v: number) => string;
    /** Fórmula para o modo analista. */
    formula: string;
}

const um = (v: number) => numero(v, 1);

export const HISTORIAS: Record<string, Historia> = {
    pib_pc: {
        historia:
            'Pense em tudo o que o Brasil produz em um ano: comida, carros, casas, aulas, consultas. Agora divida isso pelo número de pessoas do país. Esse pedaço de cada um é a "renda por pessoa". Aqui olhamos quanto esse pedaço cresceu, ou diminuiu, a cada ano do mandato.',
        formula:
            'Média geométrica do crescimento anual do PIB per capita (IBGE), cada ano pesado pela fração dele dentro do mandato: exp(Σ pᵢ·ln(1 + gᵢ) ÷ Σ pᵢ) − 1.',
    },
    inflacao_meta: {
        historia:
            'Inflação é quando as coisas ficam mais caras: o pão que custava R$ 1,00 passa a custar R$ 1,05. Todo ano o governo diz quanto acha certo os preços subirem: é a meta. Aqui medimos o quanto a inflação de verdade ficou longe dessa meta, para cima ou para baixo.',
        formula:
            'Média, pesada pelos meses do mandato em cada ano, de |IPCA do ano − meta do CMN|. Em ano incompleto, o IPCA dos meses do mandato é levado a 12 meses: (Π(1 + πₘ))^(12/n) − 1.',
    },
    divida_bruta: {
        historia:
            'O governo também pega dinheiro emprestado, como uma pessoa que usa o cartão de crédito. Para comparar épocas diferentes, olhamos o tamanho da dívida perto do tamanho da economia: dívida de 70% do PIB quer dizer que ela vale 70% de tudo o que o país produz em um ano. Aqui medimos quanto isso subiu ou caiu por ano.',
        valorEmPalavras: (v) => `a dívida do governo valia ${um(v)}% de tudo o que o país produz em um ano`,
        formula:
            'Dívida bruta do governo geral, % do PIB (Banco Central, SGS 13762; até 12/2006, SGS 4537 emendada pela diferença de nível nesse mês): (fim − começo) ÷ anos.',
    },
    primario: {
        historia:
            'É como olhar a conta de casa no fim do mês: entrou mais do que saiu, ou saiu mais do que entrou? Aqui é a conta do governo, sem contar os juros da dívida. Se sobrou, o número é positivo; se faltou, é negativo. Mostramos a média dos anos do mandato.',
        formula:
            'Resultado primário do setor público consolidado em 12 meses, % do PIB (Banco Central, SGS 5793), média dos fins de ano pesada pelos meses do mandato. Sinal trocado na tela: positivo = superávit.',
    },
    desemprego: {
        historia:
            'Imagine 100 pessoas que querem trabalhar. Algumas procuram emprego e não acham: essas são as desempregadas. Se são 10 de cada 100, o desemprego é de 10%. Aqui medimos quanto esse número subiu ou caiu por ano.',
        valorEmPalavras: (v) => `de cada 100 pessoas que queriam trabalhar, ${um(v)} não achavam emprego`,
        formula:
            'Taxa de desocupação: Lula I a Dilma I, estimativa anual da OIT (Banco Mundial, SL.UEM.TOTL.ZS); a partir de Dilma II, PNAD Contínua trimestral (IBGE, tabela 4099), trimestre fechado mais próximo. (fim − começo) ÷ anos.',
    },
    homicidios: {
        historia:
            'Imagine uma cidade com 100 mil pessoas. Contamos quantas foram assassinadas em um ano: se foram 30, a taxa é de 30 por 100 mil. O número vem das declarações de óbito, o papel que o médico preenche em toda morte, no país inteiro. Aqui medimos quanto essa taxa subiu ou caiu por ano.',
        valorEmPalavras: (v) => `de cada 100 mil pessoas, ${um(v)} foram assassinadas no ano`,
        formula:
            'Óbitos por agressão (CID-10 X85–Y09) e por intervenção legal (Y35–Y36), por local de residência (Ministério da Saúde, SIM, via TabNet do DATASUS), ÷ população (Banco Mundial, SP.POP.TOTL) × 100 mil. Usa até dois anos antes do ano mais recente do SIM (o mais recente é parcial; o anterior, preliminar). (fim − começo) ÷ anos.',
    },
    pobreza: {
        historia:
            'Aqui, pobre é quem vive com menos de 8 dólares e 30 centavos por dia, já ajustado ao que as coisas custam no Brasil. Contamos quantas pessoas, de cada 100, estão nessa situação, e quanto esse número subiu ou caiu por ano.',
        valorEmPalavras: (v) => `de cada 100 brasileiros, ${um(v)} viviam com menos de US$ 8,30 por dia`,
        formula:
            'Pobreza na linha de US$ 8,30/dia (PPC 2021), % da população (Banco Mundial, SI.POV.UMIC); 2010 = média de 2009 e 2011 (sem PNAD). (fim − começo) ÷ anos.',
    },
    gini: {
        historia:
            'Imagine um bolo dividido entre todas as pessoas do país. Se todo mundo recebe um pedaço igual, o índice é 0. Se uma pessoa só fica com o bolo inteiro, é 100. Quanto mais perto de 100, mais desigual. Aqui medimos quanto esse índice subiu ou caiu por ano.',
        valorEmPalavras: (v) => `o índice de desigualdade estava em ${um(v)} (0 é tudo igual; 100, uma pessoa com tudo)`,
        formula: 'Índice de Gini da renda domiciliar per capita, 0 a 100 (Banco Mundial, SI.POV.GINI); 2010 = média de 2009 e 2011. (fim − começo) ÷ anos.',
    },
    corrupcao: {
        historia:
            'O Banco Mundial pergunta a muitas pessoas e especialistas se acham que a corrupção é bem controlada no país, e transforma as respostas numa nota de −2,5 a +2,5. É uma opinião medida, não uma contagem de casos. Aqui olhamos quanto essa nota mudou por ano.',
        valorEmPalavras: (v) => `a nota de controle da corrupção estava em ${numero(v, 2)} (de −2,5 a +2,5)`,
        formula:
            'Control of Corruption, estimativa (Worldwide Governance Indicators, GOV_WGI_CC.EST), escala de −2,5 a +2,5. (fim − começo) ÷ anos. O erro-padrão da estimativa (0,1 a 0,2) é maior que as variações medidas.',
    },
    carga: {
        historia:
            'Os impostos são a parte do dinheiro de todos que vai para o governo. Comparamos com o tamanho da economia: se os impostos são 33% do PIB, de cada R$ 100 produzidos no país, R$ 33 viram imposto. Aqui medimos quanto isso subiu ou caiu por ano.',
        valorEmPalavras: (v) => `de cada R$ 100 produzidos no país, cerca de R$ ${um(v)} iam para impostos`,
        formula:
            'Carga tributária bruta, % do PIB: até 2010, Receita Federal/TCU (PIB antigo) emendada pela diferença de nível em 2010; desde 2010, Tesouro Nacional (série revisada). (fim − começo) ÷ anos.',
    },
    despesa: {
        historia:
            'É quanto o governo federal gasta, comparado a tudo o que o país produz. Se o gasto é 19% do PIB, de cada R$ 100 produzidos, R$ 19 são gastos pelo governo federal. Aqui medimos quanto isso subiu ou caiu por ano.',
        valorEmPalavras: (v) => `de cada R$ 100 produzidos no país, o governo federal gastava cerca de R$ ${um(v)}`,
        formula:
            'Despesa total do governo central em 12 meses, % do PIB (Tesouro, RTN 10.03.1; valores digitados de republicação, um ponto por mandato). (fim − começo) ÷ anos.',
    },
    produtividade: {
        historia:
            'Produtividade é quanto cada pessoa que trabalha consegue produzir. Se uma padaria faz mais pães com as mesmas pessoas, a produtividade subiu. Aqui medimos quanto isso cresceu por ano, no país inteiro.',
        valorEmPalavras: (v) => `cada pessoa que trabalhava produzia, em média, o equivalente a US$ ${numero(v, 0)} por ano`,
        formula: 'PIB por pessoa ocupada, dólares PPC de 2021 (OIT via Banco Mundial, SL.GDP.PCAP.EM.KD). (fim ÷ começo)^(1/anos) − 1.',
    },
    investimento: {
        historia:
            'Investir é gastar hoje com coisas que ajudam a produzir amanhã: máquinas, fábricas, estradas, prédios. Aqui olhamos que parte de tudo o que o país produz foi usada nisso, na média dos anos do mandato.',
        valorEmPalavras: (v) => `de cada R$ 100 produzidos no país, R$ ${um(v)} foram investidos`,
        formula: 'Formação bruta de capital fixo, % do PIB (Banco Mundial, NE.GDI.FTOT.ZS), média dos anos do mandato pesada pela fração de cada ano.',
    },
    gasto_educacao: {
        historia:
            'Quanto o governo gasta com escolas e universidades para cada brasileiro, já tirando o efeito da inflação. Se o país cresce e a parte gasta com educação continua a mesma, o gasto por pessoa também cresce. Aqui medimos quanto ele cresceu por ano.',
        formula:
            'Gasto público em educação, % do PIB (Banco Mundial, SE.XPD.TOTL.GD.ZS; ano sem dado = média dos vizinhos), multiplicado pelo crescimento real do PIB per capita no período: ((fim ÷ começo) × Π(1 + gᵢ))^(1/anos) − 1.',
    },
    gasto_saude: {
        historia:
            'Quanto o governo gasta com saúde (hospitais, postos, remédios, vacinas) para cada brasileiro, já tirando o efeito da inflação. Aqui medimos quanto esse gasto cresceu por ano. Ele mostra o quanto se gastou, não se as pessoas ficaram mais saudáveis.',
        formula:
            'Gasto público doméstico em saúde, % do PIB (Banco Mundial, SH.XPD.GHED.GD.ZS), multiplicado pelo crescimento real do PIB per capita: ((fim ÷ começo) × Π(1 + gᵢ))^(1/anos) − 1.',
    },
    salario_minimo: {
        historia:
            'O salário mínimo é o menor salário que a lei permite pagar. Mas o que importa é o que ele compra: se o salário sobe 10% e os preços também sobem 10%, dá para comprar a mesma coisa. Aqui medimos quanto o salário mínimo subiu além dos preços, por ano.',
        formula:
            'Salário mínimo vigente (Banco Central, SGS 1619, completado por leis e decretos) deflacionado pelo INPC acumulado entre as pontas (SGS 188): ((fim ÷ começo) ÷ (1 + INPC))^(1/anos) − 1.',
    },
};

/** A história de cada tema, no modo simples. */
export const HISTORIAS_TEMA: Record<string, string> = {
    crescimento: 'Se o país produziu mais coisas para cada pessoa, a nota deste tema sobe.',
    inflacao: 'Se os preços subiram perto do que o governo tinha combinado, a nota sobe. Se ficaram longe, para cima ou para baixo, a nota desce.',
    fiscal: 'É a conta do governo: se a dívida cresceu pouco e sobrou dinheiro no caixa, a nota sobe.',
    emprego: 'Se menos gente ficou procurando emprego sem achar, a nota sobe.',
    social: 'Se menos pessoas ficaram pobres e a renda ficou menos desigual, a nota sobe.',
    estado: 'Junta quatro números: impostos, gasto do governo federal, produtividade e investimento. Imposto e gasto subindo menos fazem a nota subir; produzir e investir mais também. Nem todo mundo concorda que gastar menos é melhor: por isso o selo "Escolha de valor".',
    corrupcao: 'É uma pesquisa de opinião sobre a corrupção. Se as pessoas acham que ela ficou mais controlada, a nota sobe. A medida tem margem de erro grande.',
    saude_educacao: 'Se o governo passou a gastar mais com saúde e escola para cada pessoa, a nota sobe. Mede o dinheiro gasto, não se o atendimento melhorou.',
    poder_compra: 'Se o salário mínimo passou a comprar mais coisas, a nota sobe.',
    seguranca: 'Se menos pessoas foram assassinadas, a nota sobe. A polícia é dos estados: o presidente responde só por uma parte.',
};

/** "Como foi feito", no modo simples. */
export const COMO_FIZEMOS_SIMPLES = [
    {
        titulo: '1. Juntamos números oficiais',
        texto: 'Pegamos 16 números de lugares públicos e oficiais, como o Banco Central, o IBGE e o Banco Mundial. Qualquer pessoa pode conferir.',
    },
    {
        titulo: '2. Calculamos cada número para cada mandato',
        texto: 'Por exemplo: quanto o desemprego subiu ou caiu, por ano, entre o começo e o fim de cada mandato.',
    },
    {
        titulo: '3. Colocamos tudo na mesma régua',
        texto: 'Desemprego é medido em %, dívida em % do PIB, salário em reais. Para comparar, cada número vira uma nota em que zero é a média dos 7 mandatos. É como comparar alunos da mesma turma: a nota diz quem ficou acima ou abaixo da média da turma.',
    },
    {
        titulo: '4. Juntamos as notas',
        texto: 'Os 16 números estão em 10 temas. A nota de cada tema é a média das notas dos seus números. A nota geral é a média dos 9 temas.',
    },
    {
        titulo: '5. Testamos de outros jeitos',
        texto: 'Refizemos a conta muitas vezes, mudando o que poderia ser diferente: o peso de cada tema, a quem conta o ano de 2016, tirando a pandemia, dando um ano de atraso. Só dizemos que um mandato ficou acima ou abaixo dos outros quando isso se repete em quase todos os testes.',
    },
];

const verbo = (v: number, sobe: string, cai: string) => (v >= 0 ? sobe : cai);
/** "2,4" de cada 1.000 (por 100 vezes 10): decimal de pessoa é difícil de imaginar em "de cada 100". */
const porMil = (v: number) => {
    const x = Math.abs(v) * 10;
    return x >= 9.95 ? numero(x, 0) : numero(x, 1);
};
const reais = (v: number) => `R$ ${numero(Math.abs(v), 2)}`;

/**
 * O resultado de cada mandato em uma frase, no modo simples: sem "ponto percentual" nem "% do PIB",
 * com a mesma unidade da história. Recebe o valor como o script calcula (primário: positivo = faltou).
 */
export const FRASE_SIMPLES: Record<string, (v: number) => string> = {
    pib_pc: (v) => `a renda por pessoa ${verbo(v, 'cresceu', 'caiu')} ${um(Math.abs(v))}% por ano, em média`,
    inflacao_meta: (v) => `a inflação ficou, em média, ${um(v)} longe da meta (por exemplo: meta de 4% e inflação de ${um(4 + v)}%)`,
    divida_bruta: (v) =>
        `a cada ano, a dívida do governo ${verbo(v, 'aumentou', 'diminuiu')} o equivalente a ${um(Math.abs(v))}% de tudo o que o país produz em um ano`,
    primario: (v) => `em média, de cada R$ 100 produzidos no país, ${v <= 0 ? 'sobraram' : 'faltaram'} ${reais(v)} nas contas do governo, por ano`,
    desemprego: (v) => `a cada ano, ${porMil(v)} ${verbo(v, 'pessoas a mais', 'pessoas a menos')} de cada 1.000 que queriam trabalhar ficaram sem emprego`,
    pobreza: (v) => `a cada ano, ${porMil(v)} ${verbo(v, 'pessoas a mais', 'pessoas a menos')} de cada 1.000 brasileiros viviam na pobreza`,
    gini: (v) => `a desigualdade ${verbo(v, 'subiu', 'caiu')} ${um(Math.abs(v))} por ano, numa régua de 0 (tudo igual) a 100 (uma pessoa com tudo)`,
    corrupcao: (v) => `a nota de controle da corrupção ${verbo(v, 'subiu', 'caiu')} ${numero(Math.abs(v), 2)} por ano, numa régua de −2,5 a +2,5`,
    carga: (v) => `a cada ano, de cada R$ 100 produzidos no país, os impostos passaram a levar ${reais(v)} ${verbo(v, 'a mais', 'a menos')}`,
    despesa: (v) => `a cada ano, de cada R$ 100 produzidos no país, o governo federal passou a gastar ${reais(v)} ${verbo(v, 'a mais', 'a menos')}`,
    produtividade: (v) => `o que cada pessoa que trabalha produz ${verbo(v, 'cresceu', 'caiu')} ${um(Math.abs(v))}% por ano`,
    investimento: (v) => `de cada R$ 100 produzidos no país, ${reais(v)} foram investidos, em média`,
    gasto_educacao: (v) => `o dinheiro público para educação, por pessoa, ${verbo(v, 'cresceu', 'caiu')} ${um(Math.abs(v))}% por ano, já sem a inflação`,
    gasto_saude: (v) => `o dinheiro público para saúde, por pessoa, ${verbo(v, 'cresceu', 'caiu')} ${um(Math.abs(v))}% por ano, já sem a inflação`,
    salario_minimo: (v) => `o salário mínimo passou a comprar ${um(Math.abs(v))}% ${verbo(v, 'a mais', 'a menos')} por ano`,
    homicidios: (v) => `a cada ano, ${um(Math.abs(v))} ${verbo(v, 'pessoas a mais', 'pessoas a menos')} de cada 100 mil foram assassinadas`,
};

/** Frase do resultado conforme o modo. */
export function fraseDoValor(id: string, v: number, simples: boolean, fraseAnalista: (v: number) => string): string {
    const f = FRASE_SIMPLES[id];
    return simples && f ? f(v) : fraseAnalista(v);
}

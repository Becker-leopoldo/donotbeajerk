// A base técnica de cada número: por que ele entra, por que subir ou cair conta a favor (e quem
// define isso) e quem mede. Objetivo: nenhuma escolha sem dono e sem referência pública.
// Só referências verificáveis (leis, órgãos oficiais, manuais internacionais). Onde a escolha é de
// valor, o texto diz isso, e o número leva o selo "Escolha de valor".

export interface Fundamento {
    /** Por que o número está no painel (simples). */
    porQueEntra: string;
    /** Por que subir ou cair conta a favor, e quem define o critério. */
    criterio: string;
    /** Chaves de ORGAOS: quem mede. */
    quemMede: string[];
    /** Referência formal, mostrada na base técnica. */
    referencia: string;
    /** Algo ainda a conferir na origem do número (fica escrito na tela até ser resolvido). */
    pendente?: string;
}

/** Quem são as fontes, em palavras simples. */
export const ORGAOS: Record<string, { nome: string; quem: string }> = {
    ibge: { nome: 'IBGE', quem: 'Órgão do governo federal que faz o Censo e mede a economia e o emprego do país. Publica seus números com a mesma regra para qualquer governo.' },
    bcb: { nome: 'Banco Central', quem: 'Órgão que cuida da moeda e da inflação. Publica as contas e a dívida do governo numa base aberta, a SGS.' },
    cmn: { nome: 'Conselho Monetário Nacional', quem: 'Conselho formado pelos titulares do Ministério da Fazenda, do Ministério do Planejamento e do Banco Central. Fixa a meta de inflação.' },
    bancoMundial: { nome: 'Banco Mundial', quem: 'Organização internacional formada por quase todos os países do mundo. Reúne os mesmos números para todos eles, com a mesma regra, para poder comparar.' },
    oit: { nome: 'OIT', quem: 'Organização Internacional do Trabalho, a agência da ONU para o trabalho. Define o que conta como "desempregado" no mundo todo.' },
    oms: { nome: 'OMS', quem: 'Organização Mundial da Saúde, da ONU. Junta quanto cada país gasta com saúde.' },
    unesco: { nome: 'UNESCO', quem: 'Agência da ONU para a educação. Junta quanto cada país gasta com educação, a partir dos dados do INEP no Brasil.' },
    tesouro: { nome: 'Tesouro Nacional', quem: 'Parte do Ministério da Fazenda que registra o que o governo federal arrecada e gasta.' },
    receita: { nome: 'Receita Federal', quem: 'Órgão que arrecada os impostos federais e publica a sua estimativa de quanto de imposto o país paga (o Tesouro publica outra, com método próprio).' },
    saude: { nome: 'Ministério da Saúde', quem: 'Registra todas as mortes do país a partir das declarações de óbito, preenchidas por médicos, no sistema SIM (DATASUS). É a mesma base usada pelo Atlas da Violência e pela ONU.' },
    leis: { nome: 'Leis e decretos', quem: 'O valor do salário mínimo de cada ano está escrito em lei ou decreto publicado no Diário Oficial.' },
};

export const FUNDAMENTOS: Record<string, Fundamento> = {
    pib_pc: {
        porQueEntra: 'É a medida mais usada no mundo para saber se o país está produzindo mais para cada pessoa.',
        criterio: 'Crescer conta a favor. É o critério das contas nacionais e da maioria das correntes; parte do ecologismo questiona o crescimento como objetivo principal.',
        quemMede: ['ibge'],
        referencia: 'IBGE, Sistema de Contas Nacionais (tabela SIDRA 6784), que segue o manual de contas nacionais da ONU (SNA 2008).',
    },
    inflacao_meta: {
        porQueEntra: 'Desde 1999 o Brasil tem regime de metas de inflação: o próprio governo diz quanto os preços devem subir no ano.',
        criterio: 'Ficar perto da meta conta a favor, tanto faz se acima ou abaixo. É o critério do próprio regime de metas: o Banco Central tem de explicar por carta quando a inflação sai do intervalo (até 2024, pelo ano fechado; desde 2025, quando fica 6 meses seguidos fora). Há duas escolhas de valor, marcadas pelo selo: contar ficar abaixo da meta como distância (há quem veja inflação baixa sempre como bom) e cobrar do presidente a inflação depois de 2021, quando o Banco Central passou a ser autônomo (Lei Complementar 179/2021).',
        quemMede: ['ibge', 'cmn', 'bcb'],
        referencia: 'IPCA (IBGE, via Banco Central, SGS 433); metas do Conselho Monetário Nacional (regime criado pelo Decreto 3.088/1999; meta contínua desde 2025, pelo Decreto 12.079/2024).',
    },
    divida_bruta: {
        porQueEntra: 'A dívida mostra se o governo está deixando conta para o futuro.',
        criterio: 'Subir menos (ou cair) conta a favor. É o indicador que o Tesouro, o FMI e as agências que dão nota ao país acompanham; o arcabouço fiscal (Lei Complementar 200/2023) tem como objetivo estabilizar a dívida. Uma crise pode justificar subir: o selo avisa.',
        quemMede: ['bcb'],
        referencia: 'Dívida bruta do governo geral, % do PIB (Banco Central, SGS 13762; até 2006, SGS 4537, metodologia anterior a 2008, emendada pela diferença de nível).',
    },
    primario: {
        porQueEntra: 'Mostra se, sem contar os juros, o governo gastou mais ou menos do que arrecadou.',
        criterio: 'Sobrar dinheiro conta a favor, como nas metas anuais de resultado primário da Lei de Diretrizes Orçamentárias. Há quem defenda gastar mais em crise: o selo avisa.',
        quemMede: ['bcb'],
        referencia: 'Necessidades de financiamento do setor público, resultado primário em 12 meses, % do PIB (Banco Central, SGS 5793; conceito "abaixo da linha").',
    },
    desemprego: {
        porQueEntra: 'Ter trabalho é a principal fonte de renda da maioria das famílias.',
        criterio: 'Cair conta a favor. A definição de desempregado é da OIT, igual no mundo todo: quem não trabalha, procurou trabalho e podia começar.',
        quemMede: ['ibge', 'oit', 'bancoMundial'],
        referencia: 'PNAD Contínua (IBGE, tabela 4099) a partir de Dilma II; antes, estimativa modelada da OIT (Banco Mundial, SL.UEM.TOTL.ZS). Conceito da 19ª Conferência Internacional de Estatísticos do Trabalho (OIT, 2013).',
    },
    pobreza: {
        porQueEntra: 'Mostra quantas pessoas vivem com muito pouco dinheiro.',
        criterio: 'Cair conta a favor. A linha de US$ 8,30 por dia é a que o Banco Mundial usa para países de renda média-alta, como o Brasil, ajustada ao custo de vida de cada país.',
        quemMede: ['bancoMundial', 'ibge'],
        referencia: 'Banco Mundial, SI.POV.UMIC: linha de US$ 8,30/dia em paridade de poder de compra de 2021, calculada com os microdados da PNAD e da PNAD Contínua (IBGE).',
    },
    gini: {
        porQueEntra: 'Mostra se a renda está mais concentrada ou mais dividida.',
        criterio: 'Cair conta a favor. O índice de Gini é a medida de desigualdade mais usada no mundo; dar prioridade à igualdade é escolha de valor, e o selo avisa.',
        quemMede: ['bancoMundial', 'ibge'],
        referencia: 'Banco Mundial, SI.POV.GINI, calculado com os microdados da PNAD e da PNAD Contínua (IBGE).',
    },
    corrupcao: {
        porQueEntra: 'Não existe contagem oficial de corrupção; esta é a medida internacional mais usada para comparar países e anos.',
        criterio: 'Subir conta a favor. É uma nota de percepção, de −2,5 a +2,5, que junta dezenas de pesquisas com empresas, especialistas e cidadãos. Tem margem de erro grande: o selo "Medida frágil" avisa.',
        quemMede: ['bancoMundial'],
        referencia: 'Worldwide Governance Indicators, Controle da Corrupção (Banco Mundial; Kaufmann, Kraay e Mastruzzi), série GOV_WGI_CC.EST (no catálogo WDI, CC.EST). O Banco Mundial revê a série inteira a cada edição; o app usa a que o script baixa.',
    },
    carga: {
        porQueEntra: 'Mostra quanto de tudo o que o país produz vai para impostos.',
        criterio: 'No cálculo padrão, subir menos conta a favor. É escolha de valor: quem defende mais serviços públicos pode ver mais imposto como necessário. Por isso o selo, e por isso os perfis de eleitor podem tirar este número da conta.',
        quemMede: ['tesouro', 'receita'],
        referencia: 'Carga tributária bruta do governo geral, % do PIB: Receita Federal até 2009 (via TCU, Contas do Governo 2010) e Tesouro Nacional a partir de 2010 (Boletim da Carga Tributária Bruta, série revisada).',
    },
    despesa: {
        porQueEntra: 'Mostra se o governo federal passou a gastar uma parte maior ou menor do que o país produz.',
        criterio: 'No cálculo padrão, subir menos conta a favor. É escolha de valor, e o gasto em % do PIB sobe também quando o PIB cai, sem ninguém gastar mais. Por isso o selo, e por isso os perfis de eleitor podem tirar este número da conta.',
        quemMede: ['tesouro'],
        referencia: 'Resultado do Tesouro Nacional, despesa total do governo central em 12 meses, % do PIB (série 10.03.1).',
        pendente:
            'Os valores deste número foram digitados de uma republicação do Resultado do Tesouro Nacional, não da planilha oficial. Falta conferir cada valor na planilha do Tesouro.',
    },
    produtividade: {
        porQueEntra: 'Mostra quanto cada pessoa que trabalha produz. No longo prazo, é o que permite salários maiores.',
        criterio: 'Crescer conta a favor; praticamente nenhuma corrente discorda. Cuidado: o número também sobe quando os trabalhadores menos produtivos perdem o emprego, sem ninguém produzir mais.',
        quemMede: ['oit', 'bancoMundial'],
        referencia: 'PIB por pessoa ocupada em paridade de poder de compra de 2021 (estimativa da OIT, Banco Mundial, SL.GDP.PCAP.EM.KD).',
    },
    investimento: {
        porQueEntra: 'Investimento é o que se gasta hoje com máquinas, prédios e estradas que vão produzir amanhã.',
        criterio: 'Mais investimento conta a favor. Há amplo acordo entre as correntes de que investir pouco limita o crescimento.',
        quemMede: ['ibge', 'bancoMundial'],
        referencia: 'Formação bruta de capital fixo, % do PIB (contas nacionais do IBGE, via Banco Mundial, NE.GDI.FTOT.ZS).',
    },
    gasto_educacao: {
        porQueEntra: 'Mostra quanto dinheiro público foi para escolas e universidades, por pessoa, já sem a inflação.',
        criterio: 'No cálculo padrão, crescer conta a favor. É escolha de valor: mede o dinheiro gasto, não se os alunos aprenderam mais. Por isso o selo.',
        quemMede: ['unesco', 'bancoMundial', 'ibge'],
        referencia: 'Gasto público em educação, % do PIB (UNESCO, com dados do INEP; Banco Mundial, SE.XPD.TOTL.GD.ZS), multiplicado pelo crescimento do PIB por pessoa (IBGE).',
    },
    gasto_saude: {
        porQueEntra: 'Mostra quanto dinheiro público foi para a saúde, por pessoa, já sem a inflação.',
        criterio: 'No cálculo padrão, crescer conta a favor. É escolha de valor: mede o dinheiro gasto, não se a população ficou mais saudável. Por isso o selo.',
        quemMede: ['oms', 'bancoMundial', 'ibge'],
        referencia: 'Gasto público doméstico em saúde, % do PIB (OMS, base de gastos em saúde; Banco Mundial, SH.XPD.GHED.GD.ZS), multiplicado pelo crescimento do PIB por pessoa (IBGE).',
    },
    salario_minimo: {
        porQueEntra: 'O salário mínimo é a base de salários, aposentadorias e benefícios de milhões de pessoas.',
        criterio: 'No cálculo padrão, subir acima da inflação conta a favor. É escolha de valor: aumento real tem custo para as contas públicas e pode afetar empregos. Por isso o selo.',
        quemMede: ['leis', 'bcb', 'ibge'],
        referencia: 'Salário mínimo nominal (Banco Central, SGS 1619, e as leis e decretos de cada ano) descontado pelo INPC (IBGE, via Banco Central, SGS 188), o índice usado na regra legal de reajuste.',
    },
    homicidios: {
        porQueEntra: 'Segurança é uma das maiores preocupações dos brasileiros, e o homicídio é o crime medido do mesmo jeito no país inteiro e em todo o período: toda morte gera uma declaração de óbito.',
        criterio:
            'Cair conta a favor; quase ninguém discorda. O selo "Responsabilidade dividida" avisa que as polícias são dos estados: o número mostra o que aconteceu no país durante o mandato, não só o que o governo federal fez. Roubos e furtos não entram porque cada estado registra de um jeito e não há série nacional comparável no período.',
        quemMede: ['saude', 'bancoMundial'],
        referencia:
            'Sistema de Informações sobre Mortalidade (SIM, Ministério da Saúde), óbitos por residência com causa básica X85–Y09 (agressões) e Y35–Y36 (intervenções legais), o critério do Atlas da Violência (Ipea e Fórum Brasileiro de Segurança Pública); população do Banco Mundial (SP.POP.TOTL).',
        pendente:
            'Os dois anos mais recentes do SIM ainda não são definitivos e ficam fora da conta. E as mortes violentas de causa indeterminada (quando não se sabe se foi homicídio, acidente ou suicídio) quase dobraram de 2017 a 2019 e seguem altas: parte da queda dos homicídios desde então pode ser só morte que deixou de ser classificada como homicídio. Um cenário que soma essas mortes está a caminho.',
    },
};

/** O método e de onde ele vem. */
export const BASE_DO_METODO = {
    simples: [
        'Juntar vários números numa nota só é um jeito conhecido de comparar. O IDH, da ONU, faz isso para comparar países.',
        'Seguimos o manual internacional de como montar esse tipo de índice, escrito pela OCDE (organização de países) com a Comissão Europeia: deixar cada número na mesma régua, dizer o peso de cada um e testar se o resultado muda quando as escolhas mudam.',
        'Toda escolha que é opinião (o peso de cada tema e se subir ou cair conta a favor) está escrita e marcada com o selo "Escolha de valor". Em "Teste você", você pode trocar essas escolhas.',
    ],
    analista: [
        'Referência de método: OCDE e Centro Comum de Investigação da Comissão Europeia (JRC), Handbook on Constructing Composite Indicators: Methodology and User Guide (2008).',
        'Normalização por escore z (média e desvio-padrão populacional dos 7 mandatos), agregação linear (média aritmética), pesos iguais por tema no cálculo padrão.',
        'Análise de incerteza e sensibilidade como pede o manual: 26 cenários com escolhas alternativas e 20.000 sorteios de pesos (Dirichlet com parâmetros iguais, semente 2026).',
        'Limites conhecidos da agregação linear (compensação entre temas) e da normalização com n = 7 estão em "Limitações".',
    ],
};

/** Como qualquer pessoa confere um número sem confiar no app. */
export const COMO_CONFERIR = [
    'Abra um número em "Temas" e toque num mandato em "De onde vem cada número": aparecem os valores de partida, com a data de cada um.',
    'Em "Fonte", no fim da mesma tela, o link leva à série oficial. Procure a mesma data: o valor tem de ser o mesmo.',
    'Refaça a conta mostrada em "De onde vem esse número?", com os valores de partida que ela traz. O resultado tem de bater com o do app.',
    'Para conferir tudo de uma vez, baixe o código em "Como foi feito" e rode: ele baixa os dados oficiais e refaz todas as contas.',
];

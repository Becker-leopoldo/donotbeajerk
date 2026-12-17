// "Direita e esquerda": o que as palavras querem dizer, com as nuances. Mesmo cuidado para todas as
// correntes: o que defende, um exemplo de medida típica, uma crítica comum que recebe das outras e,
// O texto técnico (autores de referência) aparece num bloco recolhido no fim da aba. Sem partidos, sem políticos de hoje, sem cor por lado.
// Posições no mapa são aproximadas: dentro de cada corrente há muita variação.

export interface Corrente {
    id: string;
    nome: string;
    /** Frase curta de identificação. */
    resumo: string;
    economia: string;
    costumes: string;
    exemplo: string;
    critica: string;
    /** Autores e marcos (bloco recolhido do fim da aba). */
    referencias: string;
    /** Posição aproximada: economia de −1 (mais Estado) a +1 (mais mercado); costumes de −1 (mais mudança) a +1 (mais tradição). */
    x: number;
    y: number;
    /** Perfil de "Teste você" que mais se aproxima, se houver. */
    perfil?: string;
}

export const ORIGEM = {
    simples:
        'As palavras nasceram na França, em 1789. Na assembleia que discutia o futuro do país, quem queria manter o poder do rei sentava do lado direito da sala; quem queria limitar esse poder sentava do lado esquerdo. O nome pegou, mas o que cada lado defende mudou muito com o tempo e muda de um país para outro.',
    analista:
        'A divisão vem da Assembleia Nacional francesa de 1789. Norberto Bobbio (Direita e Esquerda, 1994) propõe que o critério mais estável entre os dois lados é a atitude diante da igualdade: a esquerda tende a ver as desigualdades como sociais e corrigíveis pelo Estado; a direita tende a vê-las como naturais ou como resultado aceitável da liberdade. A ciência política hoje trata o espaço político com pelo menos duas dimensões: a econômica (Estado ↔ mercado) e a sociocultural (por exemplo, o eixo GAL-TAN de Hooghe, Marks e Wilson, 2002, medido no Chapel Hill Expert Survey: verde/alternativo/libertário ↔ tradicional/autoritário/nacionalista).',
};

export const EIXOS = {
    simples: [
        {
            titulo: 'Eixo 1: a economia',
            texto: 'Quem deve resolver mais coisas: o governo ou as pessoas e empresas, comprando e vendendo livremente? Quem acha que o governo deve fazer mais (escolas, saúde, empresas públicas, ajudar quem ganha pouco) fica mais à esquerda. Quem acha que o governo deve fazer menos e cobrar menos imposto fica mais à direita.',
        },
        {
            titulo: 'Eixo 2: os costumes',
            texto: 'Como as pessoas devem viver: mais perto das tradições (família, religião, ordem) ou com mais mudanças e liberdade para cada um escolher? Esse eixo é outro: dá para querer menos governo na economia e mais mudança nos costumes, ou o contrário.',
        },
        {
            titulo: 'Uma coisa que quase todos aceitam',
            texto: 'As correntes desta página aceitam a democracia: eleições livres, imprensa livre e respeito às leis. Defender ditadura é outra coisa, e existe tanto na ponta da direita quanto na da esquerda.',
        },
    ],
    analista: [
        {
            titulo: 'Dimensão econômica',
            texto: 'Grau de intervenção do Estado na alocação e na distribuição: propriedade pública, regulação, tributação progressiva, gasto social, política industrial. É o eixo que os 16 números do painel conseguem medir em parte.',
        },
        {
            titulo: 'Dimensão sociocultural',
            texto: 'Valores sobre autoridade, tradição, religião, nação, imigração, direitos civis e costumes. Em muitos países ela passou a organizar o voto tanto quanto a economia. O painel não tem números sobre ela.',
        },
        {
            titulo: 'Dimensão democrática',
            texto: 'Separada das duas anteriores: compromisso com eleições, alternância, freios e contrapesos e liberdades civis. Autoritarismo aparece nos extremos dos dois lados; as correntes descritas aqui são as que atuam dentro da democracia.',
        },
    ],
};

export const CORRENTES: Corrente[] = [
    {
        id: 'socialista',
        nome: 'Socialismo',
        resumo: 'O Estado deve dividir a riqueza e controlar setores importantes da economia.',
        economia: 'Estado grande, empresas públicas em setores estratégicos, impostos maiores para quem ganha mais, muitos direitos trabalhistas.',
        costumes: 'Em geral, a favor de mudanças nos costumes e de direitos para minorias.',
        exemplo: 'Reforma agrária, mais impostos sobre grandes fortunas, empresas públicas de energia.',
        critica: 'Críticos dizem que Estado grande demais gasta mal, desestimula quem investe e pode concentrar poder.',
        referencias: 'Karl Marx (crítica do capitalismo); socialismo democrático de Jean Jaurès e dos partidos trabalhistas do século XX.',
        x: -0.85,
        y: -0.55,
        perfil: 'esquerda',
    },
    {
        id: 'social-democrata',
        nome: 'Social-democracia',
        resumo: 'Economia de mercado, mas com o Estado protegendo quem precisa.',
        economia: 'Empresas privadas e mercado, com impostos para pagar saúde, educação e ajuda a quem ganha pouco.',
        costumes: 'Em geral, a favor de mudanças graduais nos costumes.',
        exemplo: 'Saúde e escola públicas para todos, transferência de renda, seguro-desemprego.',
        critica: 'Críticos dizem que o Estado de bem-estar fica caro, eleva a carga de impostos e é difícil de manter quando a economia cresce pouco.',
        referencias: 'Eduard Bernstein; Estados de bem-estar dos países nórdicos; influência de John Maynard Keynes no pós-guerra.',
        x: -0.45,
        y: -0.35,
        perfil: 'social',
    },
    {
        id: 'ecologista',
        nome: 'Ecologismo',
        resumo: 'Proteger o meio ambiente vem antes do crescimento econômico.',
        economia: 'Regras ambientais fortes, incentivo a energia limpa, imposto sobre quem polui; aceita crescer menos para preservar.',
        costumes: 'Em geral, a favor de mais liberdade individual e de direitos para minorias.',
        exemplo: 'Fim do desmatamento, energia solar e eólica, imposto sobre carbono.',
        critica: 'Críticos dizem que regras ambientais duras encarecem a produção, a comida e a energia, e custam empregos.',
        referencias: 'Movimento ambientalista dos anos 1970; partidos verdes europeus dos anos 1980; Relatório Brundtland (ONU, 1987), que definiu desenvolvimento sustentável.',
        x: -0.55,
        y: -0.8,
    },
    {
        id: 'desenvolvimentista',
        nome: 'Desenvolvimentismo',
        resumo: 'O governo deve puxar o crescimento e a indústria do país.',
        economia: 'Investimento público, bancos públicos emprestando barato, proteção e incentivo à indústria nacional.',
        costumes: 'Varia muito: já apareceu em governos de esquerda e de direita, inclusive militares.',
        exemplo: 'Grandes obras de infraestrutura, crédito de bancos públicos para a indústria, exigência de produtos nacionais.',
        critica: 'Críticos dizem que pode gerar inflação, dívida e empresas que dependem de ajuda do governo para sobreviver.',
        referencias: 'Raúl Prebisch e a CEPAL; Celso Furtado; no Brasil, o Plano de Metas (anos 1950) e o II PND (anos 1970); novo-desenvolvimentismo de Luiz Carlos Bresser-Pereira.',
        x: -0.55,
        y: 0.05,
        perfil: 'desenvolvimentista',
    },
    {
        id: 'democrata-cristao',
        nome: 'Democracia cristã',
        resumo: 'Proteção social e valores cristãos tradicionais, juntos.',
        economia: 'Economia de mercado com Estado que protege a família e o trabalhador, e apoio a entidades da sociedade, como igrejas e associações.',
        costumes: 'Valoriza a família, a religião e as tradições.',
        exemplo: 'Benefícios para famílias com filhos, proteção ao trabalhador, apoio a escolas e hospitais filantrópicos.',
        critica: 'Críticos dizem que misturar religião e lei pode impor a fé de uns a todos, e que o gasto social pesa nas contas.',
        referencias: 'Doutrina social da Igreja, a partir da encíclica Rerum Novarum (1891); partidos democrata-cristãos da Europa e da América Latina no pós-guerra.',
        x: -0.2,
        y: 0.55,
    },
    {
        id: 'centro',
        nome: 'Centro',
        resumo: 'Busca o meio-termo e decide caso a caso.',
        economia: 'Mercado com regras e um Estado que ajuda, sem ir para os extremos; dá valor a contas equilibradas e a programas sociais.',
        costumes: 'Prefere mudanças lentas e negociadas.',
        exemplo: 'Reformas feitas com acordo entre vários partidos.',
        critica: 'Críticos dizem que o meio-termo pode virar falta de rumo, ou só apoio a quem estiver no governo.',
        referencias: 'Tradição da moderação; a "terceira via" de Anthony Giddens (1998) é uma das versões de centro e centro-esquerda.',
        x: 0,
        y: 0,
        perfil: 'centro',
    },
    {
        id: 'libertario',
        nome: 'Libertarianismo',
        resumo: 'O mínimo de governo, tanto na economia quanto na vida pessoal.',
        economia: 'Estado muito pequeno, poucos impostos e pouca regulação.',
        costumes: 'Cada pessoa decide sobre a própria vida, sem o governo se meter.',
        exemplo: 'Privatizar quase tudo, acabar com impostos e regras que considera desnecessários, liberar escolhas pessoais.',
        critica: 'Críticos dizem que, com Estado mínimo, quem nasce pobre tem menos chances, e serviços como saúde e educação podem não chegar a todos.',
        referencias: 'Ludwig von Mises; Robert Nozick (Anarquia, Estado e Utopia, 1974).',
        x: 0.9,
        y: -0.6,
    },
    {
        id: 'liberal',
        nome: 'Liberalismo econômico',
        resumo: 'O mercado livre organiza a economia melhor que o governo.',
        economia: 'Contas públicas em dia, impostos e gastos menores, menos regras, abertura ao comércio com outros países, privatizações.',
        costumes: 'Varia: há liberais mais conservadores e mais progressistas nos costumes.',
        exemplo: 'Teto para os gastos, privatização de empresas públicas, simplificar impostos.',
        critica: 'Críticos dizem que o mercado sozinho não reduz a desigualdade e que cortar gasto pesa mais para quem depende de serviço público.',
        referencias: 'Adam Smith (A Riqueza das Nações, 1776); Friedrich Hayek; Milton Friedman.',
        x: 0.65,
        y: -0.05,
        perfil: 'contas',
    },
    {
        id: 'liberal-conservador',
        nome: 'Liberal-conservadorismo',
        resumo: 'Mercado livre na economia e tradição nos costumes.',
        economia: 'Estado menor, impostos menores, contas em dia, privatizações.',
        costumes: 'Defesa da família tradicional, da religião, da ordem e da segurança.',
        exemplo: 'Reduzir impostos e burocracia; leis penais mais duras.',
        critica: 'Críticos dizem que pedir Estado pequeno na economia e Estado forte nos costumes e na segurança é contraditório.',
        referencias: 'O "fusionismo" de Frank Meyer (Estados Unidos, anos 1960), que juntou liberais econômicos e conservadores.',
        x: 0.6,
        y: 0.6,
        perfil: 'liberal-conservador',
    },
    {
        id: 'conservador',
        nome: 'Conservadorismo',
        resumo: 'Mudar devagar e preservar o que já funciona.',
        economia: 'Varia: em geral, contas equilibradas e cautela com mudanças grandes.',
        costumes: 'Valoriza a família, a religião, a ordem e as instituições que vêm do passado.',
        exemplo: 'Preservar leis e instituições tradicionais, ensino de valores tradicionais, cautela com mudanças rápidas nas leis de costumes.',
        critica: 'Críticos dizem que preservar o passado pode manter injustiças antigas e atrasar direitos.',
        referencias: 'Edmund Burke (Reflexões sobre a Revolução na França, 1790).',
        x: 0.25,
        y: 0.8,
        perfil: 'conservador',
    },
];

/** O lado na economia, pela mesma regra para todas as correntes (e para o resultado do quiz). */
export function ladoNaEconomia(x: number): string {
    if (x <= -0.6) return 'esquerda';
    if (x <= -0.15) return 'centro-esquerda';
    if (x < 0.15) return 'centro';
    if (x < 0.6) return 'centro-direita';
    return 'direita';
}

/** Correntes da que quer mais Estado para a que quer mais mercado: ordem do mapa e dos cartões. */
export const CORRENTES_EM_ORDEM = [...CORRENTES].sort((a, b) => a.x - b.x);

export const CONFUSOES = {
    simples: [
        'Ser contra um político não diz em que lado você está: pessoas do mesmo lado discordam muito entre si.',
        'Uma pessoa pode ser "de direita" na economia e "de esquerda" nos costumes, ou o contrário. Por isso o mapa tem dois eixos.',
        'Partidos misturam ideias de várias correntes, e mudam com o tempo.',
        'Centro não é o mesmo que "não ter opinião": é uma posição, com ideias próprias.',
    ],
    analista: [
        'É comum alguém se dizer de um lado e concordar com propostas típicas do outro; por isso faz mais sentido olhar tema por tema do que só o rótulo.',
        'Partidos combinam posições das duas dimensões e mudam ao longo do tempo; no Brasil, o "centrão" designa partidos que apoiam governos de orientações diferentes e não equivale à corrente ideológica de centro.',
        'Os perfis de "Teste você" usam só o que os 16 números medem (parte da dimensão econômica e social); a dimensão sociocultural não entra no cálculo.',
    ],
};

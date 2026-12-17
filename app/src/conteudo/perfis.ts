// Perfis de eleitor para "Qual é o seu perfil?". Cada um diz o que prioriza (pesos dos temas, de 0 a 3)
// e, nos números de "Escolha de valor", em que sentido eles contam a favor. O título é a prioridade;
// o rótulo político vem embaixo, porque cada pessoa entende esses nomes de um jeito.
// Os perfis são simplificações de correntes de pensamento econômico e político, escritas com o mesmo
// cuidado para todas: o que cada uma valoriza e o que ela valoriza mas os dados não medem.
import type { Pesos } from '@/lib/calculo';
import type { Sentidos } from '@/lib/perfis';

export interface Perfil {
    id: string;
    titulo: string;
    rotulo: string;
    /** Por que estes pesos e sentidos, em linguagem simples. */
    porque: string;
    /** O que esta visão valoriza e os 16 números não medem. */
    foraDosDados: string;
    pesos: Pesos;
    sentidos: Sentidos;
}

const p = (crescimento: number, inflacao: number, fiscal: number, emprego: number, social: number, estado: number, corrupcao: number, saude_educacao: number, poder_compra: number, seguranca: number): Pesos => ({
    crescimento,
    inflacao,
    fiscal,
    emprego,
    social,
    estado,
    corrupcao,
    saude_educacao,
    poder_compra,
    seguranca,
});

// Revisão independente (12/2026): sete perfis, três de cada lado do centro; nenhum conta "mais imposto"
// ou "mais gasto em % do PIB" a favor (o gasto em % do PIB sobe também quando o PIB cai, e para a
// esquerda o que importa é quem paga o imposto, que os dados não mostram): esses números ficam de fora.
const FORA_IMPOSTO_E_GASTO: Sentidos = { carga: 'fora', despesa: 'fora' };

export const PERFIS: Perfil[] = [
    {
        id: 'contas',
        titulo: 'Contas em dia e Estado menor',
        rotulo: 'costuma ser chamado de liberal econômico',
        porque:
            'Para esta visão, dívida sob controle e inflação baixa são a base para o país crescer, e imposto e gasto público menores deixam mais espaço para empresas e famílias. Gastar mais com saúde e educação ou aumentar o salário mínimo não conta como resultado: o que importa é a eficiência, não o tamanho do gasto.',
        foraDosDados:
            'Privatizações, abertura ao comércio exterior e facilidade para abrir empresa não estão nos 16 números. Também não aparecem subsídios, crédito barato de bancos públicos, preços segurados pelo governo e manobras contábeis, que esta visão critica: por isso Dilma I fica bem colocado aqui, puxado pela queda de impostos e pelo investimento alto daqueles anos.',
        pesos: p(2, 2, 3, 1, 1, 3, 1, 0, 0, 1),
        sentidos: {},
    },
    {
        id: 'liberal-conservador',
        titulo: 'Estado menor, segurança e combate à corrupção',
        rotulo: 'costuma ser chamado de liberal-conservador ou direita',
        porque:
            'Junta a agenda econômica liberal (contas em dia, imposto e gasto menores) com segurança e combate à corrupção. Gastar mais com saúde e educação ou aumentar o salário mínimo não conta como resultado.',
        foraDosDados:
            'Costumes, privatizações e menos regulação, centrais para esta visão, não estão nos 16 números; da segurança pública, os dados medem só os homicídios. O número de corrupção é uma pesquisa de percepção, com margem de erro grande.',
        pesos: p(2, 2, 3, 1, 1, 3, 3, 0, 0, 3),
        sentidos: {},
    },
    {
        id: 'conservador',
        titulo: 'Segurança, contas em ordem e combate à corrupção',
        rotulo: 'costuma ser chamado de conservador',
        porque:
            'Valoriza a segurança, contas equilibradas, preços estáveis para as famílias, o trabalho como caminho para a renda e o combate à corrupção.',
        foraDosDados:
            'Costumes, família e religião, que costumam ser centrais para esta visão, não estão nos 16 números; da segurança pública, os dados medem só os homicídios. E o número de corrupção é uma pesquisa de percepção, com margem de erro grande.',
        pesos: p(2, 2, 3, 2, 1, 2, 2, 1, 1, 3),
        sentidos: {},
    },
    {
        id: 'centro',
        titulo: 'Estabilidade e equilíbrio',
        rotulo: 'costuma ser chamado de centro',
        porque:
            'Dá mais peso ao que quase todas as visões aceitam (crescer, inflação controlada, contas em ordem, emprego, menos pobreza) e menos peso aos temas em que elas discordam (tamanho do Estado, gasto, salário mínimo).',
        foraDosDados: 'Estabilidade política, capacidade de negociar com o Congresso e qualidade das instituições não estão nos 16 números.',
        pesos: p(2, 2, 2, 2, 2, 1, 1, 1, 1, 2),
        sentidos: {},
    },
    {
        id: 'social',
        titulo: 'Menos pobreza e menos desigualdade',
        rotulo: 'costuma ser chamado de social-democrata ou centro-esquerda',
        porque:
            'O foco é reduzir a pobreza e a desigualdade com emprego, salário e serviços públicos. Imposto e gasto do governo federal não contam nem a favor nem contra: o que importa é o resultado para as pessoas.',
        foraDosDados: 'A qualidade da escola e do atendimento de saúde não está nos 16 números: eles medem o dinheiro gasto, não o serviço que chegou às pessoas.',
        pesos: p(1, 1, 1, 2, 3, 1, 1, 2, 2, 2),
        sentidos: FORA_IMPOSTO_E_GASTO,
    },
    {
        id: 'desenvolvimentista',
        titulo: 'Crescer com o governo investindo',
        rotulo: 'costuma ser chamado de desenvolvimentista (já esteve em governos de esquerda e de direita)',
        porque:
            'O governo deve puxar o crescimento com investimento e crédito; produção e emprego vêm antes do equilíbrio das contas. Imposto e gasto do governo federal não contam nem a favor nem contra.',
        foraDosDados: 'Política industrial, crédito dos bancos públicos e obras de infraestrutura não estão nos 16 números.',
        pesos: p(3, 1, 1, 3, 1, 2, 1, 1, 2, 1),
        sentidos: FORA_IMPOSTO_E_GASTO,
    },
    {
        id: 'esquerda',
        titulo: 'Estado atuante e distribuição de renda',
        rotulo: 'costuma ser chamado de esquerda',
        porque:
            'Vê o Estado como o principal meio de diminuir a desigualdade, com serviços públicos e transferência de renda. Salário mínimo, saúde, educação e pobreza pesam mais. Sobre imposto, o que importa é quem paga, e os dados não mostram isso: por isso imposto e gasto ficam de fora.',
        foraDosDados: 'Direitos trabalhistas, reforma agrária, participação popular e quem paga mais imposto (ricos ou pobres) não estão nos 16 números.',
        pesos: p(1, 1, 1, 2, 3, 1, 1, 3, 3, 2),
        sentidos: FORA_IMPOSTO_E_GASTO,
    },
];

// Passo a passo de tela (o dono escolheu: abre sozinho na primeira visita ao Início e sempre pelo
// botão "Como funciona?"). Textos: título curto, o que a pessoa ganha, o que fazer.
import type { Passo } from './comum';

// v2: entrou o passo do modo de explicação (Simples ou Analista); quem já viu o v1 vê de novo, uma vez.
export const CHAVE_INICIO = 'mandatos:v2:tutorial:inicio:0';
// v2: entrou o passo dos perfis de eleitor; quem já viu o v1 vê de novo, uma vez.
export const CHAVE_TESTE = 'mandatos:v2:tutorial:teste:0';

export const PASSOS_INICIO: Passo[] = [
    {
        seletor: '[data-tutorial="como-ler"]',
        titulo: 'Comece por aqui',
        texto: 'Três cartões curtos explicam o que são estes números e o que eles não dizem. Dá para pular e voltar quando quiser.',
    },
    {
        seletor: '[data-tutorial="modo"]',
        titulo: 'Simples ou Analista',
        texto: 'No modo Simples, cada número vem com uma história e a conta contada em palavras. O modo Analista mostra as fórmulas, as notas padronizadas e todos os testes. Troque quando quiser; a escolha fica só neste aparelho.',
    },
    {
        seletor: '[data-tutorial="regua"]',
        titulo: 'A régua da nota',
        texto: 'Zero é a média dos 7 mandatos. Acima de zero quer dizer "acima da média deste período, pelo critério de cada número", não "bom". Não é nota de 0 a 10.',
    },
    {
        seletor: '[data-tutorial="faixas"]',
        titulo: 'Faixas, não fila',
        texto: 'Os mandatos aparecem em faixas, em ordem de data. Só fica numa faixa de cima ou de baixo quem ocupa a mesma posição em quase todos os testes. Toque num mandato para ver a ficha dele.',
    },
    {
        seletor: '[data-tutorial="nao-mede"]',
        titulo: 'O que o painel não mede',
        texto: 'Crises mundiais, decisões de governos anteriores e temas fora da lista também pesam. Leia antes de tirar conclusões.',
    },
    {
        seletor: '[data-tutorial="perfis-inicio"]',
        titulo: 'E com as suas prioridades?',
        texto: 'Cada pessoa dá mais valor a umas coisas do que a outras. Aqui você escolhe um perfil (liberal, conservador, de esquerda e outros) e vê os mesmos números com essas prioridades.',
    },
    {
        seletor: '[data-tutorial="aba-teste"]',
        titulo: 'Mude os pesos você mesmo',
        texto: 'Em "Teste você" dá para dar mais ou menos peso a cada tema e ver o que muda. A conta é feita no seu aparelho e nada é enviado.',
    },
];

export const PASSOS_TESTE: Passo[] = [
    {
        seletor: '[data-tutorial="perfil"]',
        titulo: 'Comece pelo seu perfil',
        texto: 'Escolha a visão que mais combina com você (liberal, conservador, de centro, de esquerda e outros). O app mostra os mesmos números com essas prioridades e diz o que essa visão valoriza e os dados não medem. Nada é gravado nem enviado.',
    },
    {
        seletor: '[data-tutorial="conjuntos"]',
        titulo: 'Atalhos',
        texto: 'Volte aos pesos iguais ou tire de uma vez os quatro temas mais discutíveis. Nenhum conjunto de pesos é neutro, nem o de pesos iguais.',
    },
    {
        seletor: '[data-tutorial="pesos"]',
        titulo: 'Tema por tema',
        texto: 'Escolha se cada tema não conta, conta normal, em dobro ou em triplo. Nada é gravado nem enviado: os pesos ficam só no endereço desta página.',
    },
    {
        seletor: '[data-tutorial="resultado"]',
        titulo: 'O resultado',
        texto: 'A nota geral é refeita na hora, com os mandatos em ordem de data. A frase de cima diz se as pontas mudaram em relação ao cálculo padrão.',
    },
];

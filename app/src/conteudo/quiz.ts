// Quiz "Onde você fica?": 6 perguntas, 3 de economia e 3 de costumes. Em cada uma, duas frases
// escritas de forma positiva, uma de cada lado, e duas opções a mais: concordar com as duas (conta como meio) e não saber (fica fora da conta). A ordem alterna: em metade das
// perguntas a frase da esquerda vem primeiro, na outra metade a da direita.
// Valor: −1 = mais Estado (economia) ou mais mudança (costumes); +1 = mais mercado ou mais tradição.

export interface Pergunta {
    id: string;
    eixo: 'economia' | 'costumes';
    /** As duas frases na ordem em que aparecem; valor é o lado de cada uma. */
    opcoes: [{ texto: string; valor: -1 | 1 }, { texto: string; valor: -1 | 1 }];
}

/** Concorda com as duas frases (conta como meio). */
export const AMBAS = 'Concordo com as duas';
/** Não sabe ou prefere não dizer (fica fora da conta). */
export const NAO_SEI = 'Não sei';

export const PERGUNTAS: Pergunta[] = [
    {
        id: 'servicos',
        eixo: 'economia',
        opcoes: [
            { texto: 'O governo deve oferecer mais serviços, como saúde e escola, mesmo que isso custe mais impostos.', valor: -1 },
            { texto: 'O governo deve cobrar menos impostos, mesmo que ofereça menos serviços.', valor: 1 },
        ],
    },
    {
        id: 'empresas',
        eixo: 'economia',
        opcoes: [
            { texto: 'Empresas de energia, petróleo e água devem ser privadas, para funcionar com mais eficiência.', valor: 1 },
            { texto: 'Empresas de energia, petróleo e água devem ser do governo, para atender ao interesse público.', valor: -1 },
        ],
    },
    {
        id: 'desigualdade',
        eixo: 'economia',
        opcoes: [
            { texto: 'Diminuir a diferença entre ricos e pobres é tarefa do governo.', valor: -1 },
            { texto: 'Cada um deve melhorar de vida com o próprio trabalho, e o governo deve interferir pouco.', valor: 1 },
        ],
    },
    {
        id: 'tradicao',
        eixo: 'costumes',
        opcoes: [
            { texto: 'As leis devem proteger os valores tradicionais da família e da religião.', valor: 1 },
            { texto: 'As leis devem deixar cada pessoa escolher como viver, mesmo fora das tradições.', valor: -1 },
        ],
    },
    {
        id: 'mudanca',
        eixo: 'costumes',
        opcoes: [
            { texto: 'A sociedade precisa mudar logo para corrigir injustiças antigas.', valor: -1 },
            { texto: 'A sociedade deve mudar devagar, para preservar o que funciona.', valor: 1 },
        ],
    },
    {
        id: 'crime',
        eixo: 'costumes',
        opcoes: [
            { texto: 'Para diminuir o crime, o mais importante são penas mais duras e mais policiamento.', valor: 1 },
            { texto: 'Para diminuir o crime, o mais importante é atacar as causas, como a pobreza e a falta de escola.', valor: -1 },
        ],
    },
];

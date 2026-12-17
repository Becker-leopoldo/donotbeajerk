// Aviso de novidade (padrão UP, skill padrao-tutorial-up): um balão no Início apontando os perfis de
// eleitor, com "Mostrar". Só para quem já usava o app (já viu o passo a passo do Início): para quem
// chega agora tudo é novo, e o passo a passo já mostra os perfis. Marcado como visto ao abrir.
// Validade: no máximo 14 dias depois de chegar à produção; depois disso não abre mais sozinho.
import { inicia, jaViu, marcaVisto, quandoLivre, type Passo } from './comum';
import { CHAVE_INICIO } from './passos';

// Último dia em que o aviso abre (AAAA-MM-DD, horário de Brasília). Entregue em 16/12/2026, ainda
// local (sem produção nem PR): se a ida para produção atrasar, corrija para a data da produção + 14 dias.
export const NOVIDADE_ATE = '2026-12-30';
export const CHAVE_NOVIDADE = 'mandatos:v1:novidade:perfis-2026-12:0';

export const NOVIDADE: Passo = {
    seletor: '[data-tutorial="perfis-inicio"]',
    titulo: 'Novo: os números com as suas prioridades',
    texto: 'Escolha o perfil que mais combina com você (liberal, conservador, de centro, de esquerda e outros) e veja o que muda. Agora os gráficos também têm cor (azul acima da média, laranja abaixo) e cada mandato tem a sua mandala dos temas. Nada é gravado nem enviado.',
};

/** Dia de hoje em Brasília, AAAA-MM-DD. */
export function diaEmBrasilia(agora: Date): string {
    return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(agora);
}

export function deveAbrirNovidade(agora: Date): boolean {
    if (diaEmBrasilia(agora) > NOVIDADE_ATE) return false;
    if (jaViu(CHAVE_NOVIDADE)) return false; // também cobre "Não mostrar mais"
    return jaViu(CHAVE_INICIO) && !jaViu('tutorialNuncaMais:v1:0');
}

/** Abre agora, se deve; devolve se abriu. "Mostrar" chama aoMostrar (leva aos perfis). */
export function abrirNovidade(agora: Date, aoMostrar: () => void): boolean {
    if (!deveAbrirNovidade(agora)) return false;
    const t = inicia([NOVIDADE], undefined, { texto: 'Mostrar', acao: aoMostrar });
    if (t) marcaVisto(CHAVE_NOVIDADE);
    return !!t;
}

/** Na tela Início: espera a tela livre (no máximo ~5 s), senão fica para a próxima visita. */
export function novidadeQuandoLivre(aoMostrar: () => void): void {
    if (!deveAbrirNovidade(new Date())) return;
    quandoLivre(() => abrirNovidade(new Date(), aoMostrar));
}

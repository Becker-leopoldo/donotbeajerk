/*
 * Comum a todos os tutoriais (padrão UP, skill padrao-tutorial-up), em TypeScript.
 * driver.js 1.3.1 vem do npm e é empacotado pelo Vite (sem CDN).
 *
 * - Um tutorial por vez: um segundo por cima tomava o estado do primeiro e o "Próximo" pulava.
 * - Sem animação: o clique durante a troca de passo era ignorado e a pessoa pulava dois.
 * - disableActiveInteraction: o elemento destacado não recebe clique.
 * - "Não mostrar mais" em todo balão; o "Como funciona?" continua mostrando quando pedido.
 * - Só passos cujo elemento está visível (passo sem elemento vira balão solto no meio da tela).
 * - Espera a tela livre no máximo ~5 s; ocupada, fica para a próxima vez.
 * - "Já viu" no localStorage. Não há login: o "usuário" é o navegador (id 0).
 */
import { driver, type Driver, type DriveStep } from 'driver.js';

const NUNCA_MAIS = 'tutorialNuncaMais:v1:0';
let ativo: Driver | null = null;

function ler(chave: string): boolean {
    try {
        return localStorage.getItem(chave) === '1';
    } catch {
        return false;
    }
}

export function marcaVisto(chave: string): void {
    try {
        localStorage.setItem(chave, '1');
    } catch {
        /* sem localStorage: aparece de novo, sem prejuízo */
    }
}

/** Já viu este tutorial, ou pediu para não ver mais nenhum. */
export function jaViu(chave: string): boolean {
    return ler(NUNCA_MAIS) || ler(chave);
}

// O driver.js desenha o balão no quadro seguinte (requestAnimationFrame); fechado antes disso,
// ele não chama onDestroyed. Por isso "ativo" também pergunta ao próprio tutorial se ainda está aberto.
export function tutorialAtivo(): boolean {
    if (ativo && !ativo.isActive()) ativo = null;
    return ativo !== null;
}

function telaOcupada(): boolean {
    return tutorialAtivo() || !!document.querySelector('[role="dialog"][aria-modal="true"]');
}

/** O primeiro elemento visível que casa com o seletor (as abas existem duas vezes: topo e barra inferior). */
export function visivel(seletor: string): Element | undefined {
    return Array.from(document.querySelectorAll(seletor)).find((e) => e.getClientRects().length > 0);
}

export interface Passo {
    seletor: string;
    titulo: string;
    texto: string;
}

export function presentes(passos: Passo[]): DriveStep[] {
    return passos
        .map((p) => ({ el: visivel(p.seletor), p }))
        .filter((x): x is { el: Element; p: Passo } => x.el !== undefined)
        .map(({ el, p }) => ({ element: el, popover: { title: p.titulo, description: p.texto } }));
}

export function quandoLivre(fazer: () => void, tentativas = 5): void {
    if (!telaOcupada()) fazer();
    else if (tentativas > 0) setTimeout(() => quandoLivre(fazer, tentativas - 1), 1000);
}

/** Botão do último balão: "Entendi" no passo a passo; "Mostrar" no aviso de novidade. */
export interface BotaoFinal {
    texto: string;
    acao: () => void;
}

/** Começa o tutorial, se nenhum outro estiver na tela. */
export function inicia(passos: Passo[], aoFechar?: () => void, final?: BotaoFinal): Driver | null {
    const steps = presentes(passos);
    const ultimo = steps.at(-1);
    if (final && ultimo?.popover) {
        ultimo.popover.doneBtnText = final.texto;
        ultimo.popover.onNextClick = () => {
            tour.destroy();
            final.acao();
        };
    }
    if (tutorialAtivo() || !steps.length) return null;
    const tour = driver({
        showProgress: steps.length > 1,
        progressText: '{{current}} de {{total}}',
        nextBtnText: 'Próximo',
        prevBtnText: 'Voltar',
        doneBtnText: 'Entendi',
        // aviso de novidade (um balão só): sem "Voltar"
        showButtons: steps.length > 1 ? ['next', 'previous', 'close'] : ['next', 'close'],
        allowClose: true,
        animate: false,
        disableActiveInteraction: true,
        popoverClass: 'up-tutorial',
        steps,
        onPopoverRender: (popover) => {
            // sem "driver-popover" na classe: o driver.js não intercepta o clique deste botão
            const botao = document.createElement('button');
            botao.type = 'button';
            botao.className = 'up-tutorial-nunca-mais';
            botao.textContent = 'Não mostrar mais';
            botao.addEventListener('click', () => {
                marcaVisto(NUNCA_MAIS);
                tour.destroy();
            });
            popover.footer.appendChild(botao);
        },
        onDestroyed: () => {
            ativo = null;
            aoFechar?.();
        },
    });
    ativo = tour;
    tour.drive();
    return tour;
}

/** Fecha o tutorial aberto (ao trocar de tela: os passos apontam para elementos que vão sumir). */
export function fecharTutorial(): void {
    const t = ativo;
    ativo = null;
    t?.destroy();
}

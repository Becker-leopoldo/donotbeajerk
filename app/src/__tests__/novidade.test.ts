// Aviso de novidade (padrão UP): só para quem já usava o app, uma vez, marcado como visto ao abrir,
// com validade de no máximo 14 dias depois de chegar à produção.
import { abrirNovidade, CHAVE_NOVIDADE, deveAbrirNovidade, diaEmBrasilia, NOVIDADE, NOVIDADE_ATE } from '@/tutorial/novidade';
import { CHAVE_INICIO, CHAVE_TESTE, PASSOS_INICIO, PASSOS_TESTE } from '@/tutorial/passos';
import { fecharTutorial, marcaVisto, tutorialAtivo } from '@/tutorial/comum';

function alvo(): void {
    const el = document.createElement('a');
    el.setAttribute('data-tutorial', 'perfis-inicio');
    el.getClientRects = () => [{}] as unknown as DOMRectList;
    document.body.appendChild(el);
}

const noPrazo = new Date(`${NOVIDADE_ATE}T12:00:00-03:00`);
const depois = new Date(new Date(`${NOVIDADE_ATE}T23:59:00-03:00`).getTime() + 2 * 60_000);

beforeEach(() => {
    fecharTutorial();
    document.body.innerHTML = '';
    localStorage.clear();
});

describe('aviso de novidade', () => {
    it('vale até o fim do último dia, no horário de Brasília', () => {
        expect(diaEmBrasilia(new Date('2026-12-31T02:00:00Z'))).toBe('2026-12-30'); // 23h em Brasília
        marcaVisto(CHAVE_INICIO);
        expect(deveAbrirNovidade(noPrazo)).toBe(true);
        expect(deveAbrirNovidade(depois)).toBe(false);
    });

    it('a validade é de no máximo 14 dias depois de 16/12/2026 (data de entrega)', () => {
        const dias = (new Date(`${NOVIDADE_ATE}T00:00:00Z`).getTime() - new Date('2026-12-16T00:00:00Z').getTime()) / 86_400_000;
        expect(dias).toBeLessThanOrEqual(14);
        expect(dias).toBeGreaterThan(0);
    });

    it('quem nunca usou o app (não viu o passo a passo do Início) não recebe o aviso: para ele tudo é novo', () => {
        expect(deveAbrirNovidade(noPrazo)).toBe(false);
    });

    it('"Não mostrar mais" também vale para o aviso', () => {
        marcaVisto(CHAVE_INICIO);
        marcaVisto('tutorialNuncaMais:v1:0');
        expect(deveAbrirNovidade(noPrazo)).toBe(false);
    });

    it('abre uma vez, marcado como visto ao abrir, com o botão "Mostrar"', async () => {
        marcaVisto(CHAVE_INICIO);
        alvo();
        let mostrou = false;
        expect(abrirNovidade(noPrazo, () => (mostrou = true))).toBe(true);
        expect(localStorage.getItem(CHAVE_NOVIDADE)).toBe('1');
        await new Promise((r) => requestAnimationFrame(r));
        const botao = document.querySelector<HTMLButtonElement>('.driver-popover-next-btn');
        expect(botao?.textContent).toBe('Mostrar');
        botao!.click();
        expect(mostrou).toBe(true);
        expect(tutorialAtivo()).toBe(false);
        expect(deveAbrirNovidade(noPrazo)).toBe(false);
    });

    it('o texto fala dos perfis, das cores e da mandala', () => {
        expect(NOVIDADE.texto).toMatch(/perfil|prioridades/i);
        expect(NOVIDADE.texto).toMatch(/cor/i);
        expect(NOVIDADE.texto).toMatch(/mandala/i);
    });
});

describe('passo a passo com os perfis', () => {
    it('o tour do Teste você começa pelos perfis e a chave subiu para v2', () => {
        expect(PASSOS_TESTE[0]!.seletor).toBe('[data-tutorial="perfil"]');
        expect(CHAVE_TESTE).toContain(':v2:');
    });
    it('o tour do Início aponta o cartão dos perfis', () => {
        expect(PASSOS_INICIO.some((p) => p.seletor === '[data-tutorial="perfis-inicio"]')).toBe(true);
    });
});

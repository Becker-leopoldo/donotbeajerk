// Regras do padrão de tutorial da UP: um por vez, só passos com elemento, "Não mostrar mais" vale para todos.
import { fecharTutorial, inicia, jaViu, marcaVisto, presentes, tutorialAtivo } from '@/tutorial/comum';

function elemento(attr: string): HTMLElement {
    const el = document.createElement('div');
    el.setAttribute('data-tutorial', attr);
    // o jsdom não faz layout: dizemos que o elemento está visível
    el.getClientRects = () => [{}] as unknown as DOMRectList;
    document.body.appendChild(el);
    return el;
}

beforeEach(() => {
    document.body.innerHTML = '';
    localStorage.clear();
});

describe('tutorial', () => {
    it('só entram os passos cujo elemento está na tela', () => {
        elemento('a');
        const passos = presentes([
            { seletor: '[data-tutorial="a"]', titulo: 'A', texto: '' },
            { seletor: '[data-tutorial="sumiu"]', titulo: 'B', texto: '' },
        ]);
        expect(passos).toHaveLength(1);
    });

    it('não abre um segundo tutorial por cima do primeiro', () => {
        elemento('a');
        const p = [{ seletor: '[data-tutorial="a"]', titulo: 'A', texto: 'x' }];
        const t = inicia(p);
        expect(t).not.toBeNull();
        expect(tutorialAtivo()).toBe(true);
        expect(inicia(p)).toBeNull();
        t!.destroy();
        expect(tutorialAtivo()).toBe(false);
    });

    it('sem nenhum elemento, não abre balão solto', () => {
        expect(inicia([{ seletor: '#nada', titulo: 'A', texto: '' }])).toBeNull();
    });

    it('"Não mostrar mais" fecha e vale para todos os tutoriais', async () => {
        elemento('a');
        const t = inicia([{ seletor: '[data-tutorial="a"]', titulo: 'A', texto: 'x' }]);
        await new Promise((r) => requestAnimationFrame(r));
        const botao = document.querySelector<HTMLButtonElement>('.up-tutorial-nunca-mais');
        expect(botao?.textContent).toBe('Não mostrar mais');
        botao!.click();
        expect(tutorialAtivo()).toBe(false);
        expect(jaViu('mandatos:v1:tutorial:qualquer:0')).toBe(true);
        t?.destroy();
    });

    it('fechar (troca de tela) tira o balão e libera o próximo', () => {
        elemento('a');
        const p = [{ seletor: '[data-tutorial="a"]', titulo: 'A', texto: 'x' }];
        inicia(p);
        fecharTutorial();
        expect(tutorialAtivo()).toBe(false);
        expect(inicia(p)).not.toBeNull();
        fecharTutorial();
    });

    it('"já viu" é por chave', () => {
        expect(jaViu('mandatos:v1:tutorial:inicio:0')).toBe(false);
        marcaVisto('mandatos:v1:tutorial:inicio:0');
        expect(jaViu('mandatos:v1:tutorial:inicio:0')).toBe(true);
        expect(jaViu('mandatos:v1:tutorial:teste:0')).toBe(false);
    });
});

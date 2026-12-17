// "Esse app tem lado?": a brincadeira responde com os dados, igual para quem acusa de um lado ou do outro.
import { mount, RouterLinkStub } from '@vue/test-utils';
import { DADOS } from './apoio';
import { ACUSACOES, respostaTemLado } from '@/lib/temLado';
import { PERFIS } from '@/conteudo/perfis';
import { cenarioBase } from '@/lib/calculo';
import TemLado from '@/components/painel/TemLado.vue';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { RAIZ_APP } from './apoio';

const ordem = cenarioBase(DADOS).ordem;

describe('respostaTemLado', () => {
    it('a quem diz "de esquerda", mostra os perfis que costumam ser chamados de direita e o ponto fraco do topo', () => {
        const r = respostaTemLado(DADOS, 'esquerda');
        expect(r.perfis.map((p) => p.id)).toEqual(['contas', 'liberal-conservador', 'conservador']);
        expect(r.mandato).toBe(ordem[0]);
        const temas = DADOS.pilares.map((p) => p.valores[r.mandato]).filter((v): v is number => v != null);
        expect(r.tema.nota).toBe(Math.min(...temas));
        for (const p of r.perfis) expect(p.mandato).toBeTruthy();
    });
    it('a quem diz "de direita", mostra os perfis que costumam ser chamados de esquerda e o ponto forte da base', () => {
        const r = respostaTemLado(DADOS, 'direita');
        expect(r.perfis.map((p) => p.id)).toEqual(['social', 'desenvolvimentista', 'esquerda']);
        expect(r.mandato).toBe(ordem[ordem.length - 1]);
        const temas = DADOS.pilares.map((p) => p.valores[r.mandato]).filter((v): v is number => v != null);
        expect(r.tema.nota).toBe(Math.max(...temas));
    });
    it('os perfis usados existem', () => {
        for (const l of ['esquerda', 'direita'] as const) for (const p of respostaTemLado(DADOS, l).perfis) expect(PERFIS.some((x) => x.id === p.id)).toBe(true);
    });
    it('as duas acusações com o mesmo formato', () => {
        expect(ACUSACOES.esquerda.replace('esquerda', '')).toBe(ACUSACOES.direita.replace('direita', ''));
    });
});

describe('TemLado', () => {
    const global = { stubs: { RouterLink: RouterLinkStub } };
    it('só responde depois da acusação e da escolha', async () => {
        const w = mount(TemLado, { props: { dados: DADOS }, global });
        expect(w.find('[data-resposta-lado]').exists()).toBe(false);
        await w.get('[data-acusacao="esquerda"]').trigger('click');
        expect(w.find('[data-escolha="lupa"]').exists()).toBe(true);
        expect(w.find('[data-resposta-lado]').exists()).toBe(false);
        await w.get('[data-escolha="lupa"]').trigger('click');
        expect(w.get('[data-resposta-lado]').text()).toContain(respostaTemLado(DADOS, 'esquerda').perfis[0]!.titulo);
    });
    it('o sofá respeita a escolha e deixa voltar para a lupa', async () => {
        const w = mount(TemLado, { props: { dados: DADOS }, global });
        await w.get('[data-acusacao="direita"]').trigger('click');
        await w.get('[data-escolha="sofa"]').trigger('click');
        expect(w.text()).toMatch(/Acreditar no que quiser é direito seu/);
        await w.get('[data-escolha="lupa"]').trigger('click');
        expect(w.find('[data-resposta-lado]').exists()).toBe(true);
    });
    it('os botões dizem se estão abertos e nada é gravado', async () => {
        localStorage.clear();
        const w = mount(TemLado, { props: { dados: DADOS }, global });
        await w.get('[data-acusacao="direita"]').trigger('click');
        expect(w.get('[data-acusacao="direita"]').attributes('aria-pressed')).toBe('true');
        expect(w.get('[data-acusacao="esquerda"]').attributes('aria-pressed')).toBe('false');
        expect(Object.keys(localStorage)).toEqual([]);
    });
    it('não usa personagem, fala nem objeto de filme', () => {
        const fonte = readFileSync(join(RAIZ_APP, 'src/components/painel/TemLado.vue'), 'utf8') + readFileSync(join(RAIZ_APP, 'src/lib/temLado.ts'), 'utf8');
        for (const p of ['Matrix', 'Morpheus', 'Morfeu', 'pílula', 'Dorothy', 'Neo']) expect(fonte).not.toMatch(new RegExp(`\\b${p}\\b`, 'i'));
    });
});

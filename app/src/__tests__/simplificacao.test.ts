// Simplificação pedida pelo dono (12/2026): o Início abre num quadro único (temas × mandatos, em palavras)
// e a barra de abas passa de 6 para 4, com "Mais" juntando Teste você, Direita e esquerda e Como foi feito.
import { mount, RouterLinkStub } from '@vue/test-utils';
import { createMemoryHistory, createRouter } from 'vue-router';
import { House, LayoutGrid } from '@lucide/vue';
import QuadroMandatos from '@/components/painel/QuadroMandatos.vue';
import UpTabBar from '@/components/up/UpTabBar.vue';
import { PILARES, selosDoTema } from '@/conteudo/textos';
import { ABAS, PAGINAS_DO_MAIS } from '@/conteudo/abas';
import { slug } from '@/lib/dados';
import { DADOS } from './apoio';

const global = { stubs: { RouterLink: RouterLinkStub } };
const destino = (l: { props: (k: string) => unknown }) => String(l.props('to'));

describe('QuadroMandatos (Início)', () => {
    it('todo tema tem nome curto para caber no quadro', () => {
        for (const p of DADOS.pilares) {
            const curto = PILARES[p.id]?.curto ?? '';
            expect(curto.length, p.id).toBeGreaterThan(0);
            expect(curto.length, p.id).toBeLessThanOrEqual(24);
        }
        // "acima" não pode ser lido ao contrário: onde cair é a favor, o nome diz "Queda"
        for (const id of ['social', 'seguranca']) {
            expect(PILARES[id]!.curto, id).toMatch(/^Queda/);
        }
    });

    it('uma linha por tema e a linha "No geral"; cada quadradinho leva ao tema e diz em palavras', () => {
        const w = mount(QuadroMandatos, { props: { dados: DADOS }, global });
        // duas versões do mesmo quadro (celular e tela larga), com o mesmo conteúdo
        for (const versao of ['celular', 'largo']) {
            const t = w.find(`[data-quadro="${versao}"]`);
            expect(t.findAll('[data-quadro-linha]'), versao).toHaveLength(DADOS.pilares.length + 1);
            expect(t.findAll('[data-quadro-celula]'), versao).toHaveLength((DADOS.pilares.length + 1) * DADOS.mandatos.length);
        }
        const celulas = w.findAll('[data-quadro="largo"] [data-quadro-celula]');
        const primeira = celulas[0]!;
        const m = DADOS.mandatos[0]!.mandato;
        const p = DADOS.pilares[0]!;
        expect(primeira.attributes('aria-label')).toContain(m);
        expect(primeira.attributes('aria-label')).toContain(PILARES[p.id]!.nome);
        expect(primeira.attributes('aria-label')).toMatch(/média do período/);
        const links = w.findAllComponents(RouterLinkStub).map(destino);
        expect(links).toContain(`/temas/${p.id}`);
        for (const mand of DADOS.mandatos) expect(links).toContain(`/mandatos/${slug(mand.mandato)}`);
    });

    it('o quadradinho mostra palavra, sem número', () => {
        const w = mount(QuadroMandatos, { props: { dados: DADOS }, global });
        const texto = w.find('[data-quadro-celula]').text();
        expect(texto).toMatch(/acima|abaixo|média/);
        expect(texto).not.toMatch(/\d/);
    });

    it('a legenda explica as três cores com símbolo, não só cor', () => {
        const w = mount(QuadroMandatos, { props: { dados: DADOS }, global });
        const legenda = w.find('[data-quadro-legenda]').text();
        for (const s of ['▲', '●', '▼']) expect(legenda).toContain(s);
        expect(legenda).toMatch(/média dos 7/);
        expect(legenda).not.toMatch(/outros 6/);
    });
});

describe('Abas: 4 na barra, o resto em "Mais"', () => {
    it('Início, Mandatos, Temas e Mais', () => {
        expect(ABAS.map((a) => a.rotulo)).toEqual(['Início', 'Mandatos', 'Temas', 'Mais']);
    });

    it('"Mais" leva às três páginas que saíram da barra', () => {
        expect(PAGINAS_DO_MAIS.map((p) => p.para)).toEqual(['/teste', '/visoes', '/como-foi-feito']);
    });

    it('a aba "Mais" fica marcada em qualquer uma das três páginas', async () => {
        const router = createRouter({ history: createMemoryHistory(), routes: [{ path: '/:p(.*)*', component: { template: '<div />' } }] });
        const mais = ABAS.find((a) => a.rotulo === 'Mais')!;
        for (const atual of ['/mais', '/teste', '/visoes', '/como-foi-feito']) {
            const w = mount(UpTabBar, {
                props: { atual, abas: [{ para: '/', rotulo: 'Início', icone: House, prefixo: '/' }, { ...mais, icone: LayoutGrid }] },
                global: { plugins: [router] },
            });
            expect(w.findAll('a')[1]!.attributes('aria-current'), atual).toBe('page');
        }
    });
});

describe('Moldura preta em volta da página (defeito visto em 12/2026)', () => {
    it('o foco que o app põe no conteúdo ao trocar de tela não desenha contorno', async () => {
        const { readFileSync } = await import('node:fs');
        const { resolve } = await import('node:path');
        const css = readFileSync(resolve(process.cwd(), 'src/estilo.css'), 'utf8');
        expect(css).toMatch(/#conteudo:focus-visible\s*\{[^}]*outline:\s*none/);
    });
});

describe('Barras dizem para que lado é cada coisa', () => {
    const itens = [
        { chave: 'a', rotulo: 'A', valor: -1, texto: '−1' },
        { chave: 'b', rotulo: 'B', valor: 2, texto: '+2' },
    ];
    it('com lados, escreve o lado de cada ponta embaixo das barras', async () => {
        const { default: BarrasHorizontais } = await import('@/components/painel/BarrasHorizontais.vue');
        const w = mount(BarrasHorizontais, { props: { titulo: 't', itens, lados: { neg: 'caiu', pos: 'subiu' } } });
        const l = w.find('[data-lados]').text();
        expect(l).toContain('caiu');
        expect(l).toContain('subiu');
    });
    it('nota (simétrico) já vem com "abaixo da média" e "acima da média"', async () => {
        const { default: BarrasHorizontais } = await import('@/components/painel/BarrasHorizontais.vue');
        const w = mount(BarrasHorizontais, { props: { titulo: 't', itens, simetrico: true } });
        expect(w.find('[data-lados]').text()).toMatch(/abaixo da média.*acima da média/);
    });
    it('só escreve o lado que existe no gráfico', async () => {
        const { default: BarrasHorizontais } = await import('@/components/painel/BarrasHorizontais.vue');
        const w = mount(BarrasHorizontais, { props: { titulo: 't', itens: [itens[1]!], lados: { neg: 'caiu', pos: 'subiu' } } });
        expect(w.find('[data-lados]').text()).not.toContain('caiu');
    });
});

describe('Lados do gráfico de cada número', () => {
    it('todo número que varia (sobe ou cai) diz o que é cada lado; os que são nível ou distância, não', async () => {
        const { LADOS_DO_NUMERO } = await import('@/conteudo/textos');
        const semLado = ['inflacao_meta', 'investimento'];
        for (const ind of DADOS.indicadores) {
            if (semLado.includes(ind.id)) expect(LADOS_DO_NUMERO[ind.id], ind.id).toBeUndefined();
            else expect(LADOS_DO_NUMERO[ind.id], ind.id).toBeDefined();
        }
        expect(LADOS_DO_NUMERO.primario).toEqual({ neg: 'faltou', pos: 'sobrou' });
    });
});

describe('Revisão de UX da simplificação (12/2026)', () => {
    it('achado 1: o gráfico tem uma linha só, o zero; a média fica só na tabela', async () => {
        const { default: BarrasHorizontais } = await import('@/components/painel/BarrasHorizontais.vue');
        const itens = [{ chave: 'a', rotulo: 'A', valor: -0.3, texto: '−0,3' }, { chave: 'b', rotulo: 'B', valor: -1.5, texto: '−1,5' }];
        const w = mount(BarrasHorizontais, { props: { titulo: 't', itens, referencia: { valor: -0.9, rotulo: 'média' }, lados: { neg: 'caiu', pos: 'subiu' } } });
        expect(w.find('[data-referencia]').exists()).toBe(false);
        expect(w.text()).not.toMatch(/tracejada/);
    });

    it('achado 5: mandato curto ou em andamento leva * no quadro, explicado na legenda', () => {
        const w = mount(QuadroMandatos, { props: { dados: DADOS }, global });
        const largo = w.find('[data-quadro="largo"] thead').text();
        expect(largo).toMatch(/Dilma II\s*\*/);
        expect(largo).toMatch(/Lula III\s*\*/);
        expect(largo).not.toMatch(/Lula I\s*\*/);
        expect(w.find('[data-quadro-notas]').text()).toMatch(/16 meses/);
        expect(w.find('[data-quadro-notas]').text()).toMatch(/em andamento/);
    });

    it('achado 8: tema de escolha de valor leva ◆ no quadro, explicado na legenda', () => {
        const w = mount(QuadroMandatos, { props: { dados: DADOS }, global });
        const nomes = w.findAll('[data-quadro="largo"] tbody th').map((t) => t.text());
        for (const p of DADOS.pilares) {
            const marcado = nomes.find((n) => n.startsWith(PILARES[p.id]!.curto))!.includes('◆');
            // o mesmo critério da aba Temas: selo do tema ou de qualquer número dele (revisão de 12/2026)
            expect(marcado, p.id).toBe(selosDoTema(p.id, p.indicadores).some((x) => x.selo === 'escolha'));
        }
        expect(w.find('[data-quadro-notas]').text()).toMatch(/◆/);
    });

    it('achado 6: o mesmo símbolo em todas as telas, dobrado quando está bem longe da média', async () => {
        const { simbolo } = await import('@/lib/formato');
        expect(simbolo(2)).toBe('▲▲');
        expect(simbolo(-2)).toBe('▼▼');
        expect(simbolo(0.5)).toBe('▲');
    });
});

describe('Visual de criança: um desenho para cada tema', () => {
    it('todo tema tem desenho e cor de fundo suave próprios', async () => {
        const { ICONE_DO_TEMA } = await import('@/conteudo/icones');
        for (const p of DADOS.pilares) {
            expect(ICONE_DO_TEMA[p.id]?.icone, p.id).toBeTruthy();
            expect(ICONE_DO_TEMA[p.id]?.fundo, p.id).toMatch(/^bg-/);
        }
    });
    it('o quadro mostra o desenho ao lado do nome de cada tema', () => {
        const w = mount(QuadroMandatos, { props: { dados: DADOS }, global });
        const linhas = w.findAll('[data-quadro="largo"] tbody th');
        expect(linhas.filter((l) => l.find('[data-icone-tema]').exists())).toHaveLength(DADOS.pilares.length);
    });
    it('as barras têm ponta redonda (pílula)', async () => {
        const { default: BarrasHorizontais } = await import('@/components/painel/BarrasHorizontais.vue');
        const w = mount(BarrasHorizontais, { props: { titulo: 't', itens: [{ chave: 'a', rotulo: 'A', valor: 1, texto: '1' }] } });
        // só a ponta de fora é redonda; a que encosta no zero fica reta, para valor pequeno não virar bolinha
        expect(w.find('[data-barra]').classes()).toContain('rounded-r-full');
        expect(w.find('[data-barra]').classes()).not.toContain('rounded-full');
        const neg = mount(BarrasHorizontais, { props: { titulo: 't', itens: [{ chave: 'a', rotulo: 'A', valor: -1, texto: '-1' }] } });
        expect(neg.find('[data-barra]').classes()).toContain('rounded-l-full');
    });
});

describe('Revisão de UX da versão de criança (12/2026)', () => {
    it('a legenda do quadro mostra os cinco tons, cada um com símbolo', () => {
        const w = mount(QuadroMandatos, { props: { dados: DADOS }, global });
        const itens = w.findAll('[data-quadro-legenda] [data-tom]');
        expect(itens.map((i) => i.text().split(' ')[0])).toEqual(['▲▲', '▲', '●', '▼', '▼▼']);
    });
    it('os desenhos de pobreza e de contas não sugerem posição (sem mão com coração nem cofrinho)', async () => {
        const { ICONE_DO_TEMA } = await import('@/conteudo/icones');
        const { HandHeart, PiggyBank } = await import('@lucide/vue');
        expect(ICONE_DO_TEMA.social!.icone).not.toBe(HandHeart);
        expect(ICONE_DO_TEMA.fiscal!.icone).not.toBe(PiggyBank);
    });
});

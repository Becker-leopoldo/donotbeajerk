<script setup lang="ts">
/** Como foi feito (camada 3): método, regras, limitações, fontes, arquivos para baixar e o código. */
import { RouterLink } from 'vue-router';
import { ChevronRight } from '@lucide/vue';
import EstadoDados from '@/components/painel/EstadoDados.vue';
import TermoGlossario from '@/components/painel/TermoGlossario.vue';
import { CORTES, data, linkSeguro, numero } from '@/lib/formato';
import { EVENTOS, INDICADORES, NAO_MEDE, PILARES } from '@/conteudo/textos';
import { COMO_FIZEMOS_SIMPLES } from '@/conteudo/historias';
import { BASE_DO_METODO, COMO_CONFERIR, FUNDAMENTOS, ORGAOS } from '@/conteudo/fundamentos';
import ListaCenarios from '@/components/painel/ListaCenarios.vue';
import DistribuicaoPosicoes from '@/components/painel/DistribuicaoPosicoes.vue';

const ARQUIVOS = [
    { href: '/dados/indicadores.csv', nome: 'indicadores.csv', texto: 'os 16 números de cada mandato e as notas' },
    { href: '/dados/pilares.csv', nome: 'pilares.csv', texto: 'a nota de cada tema por mandato' },
    { href: '/dados/cenarios.csv', nome: 'cenarios.csv', texto: 'a ordem completa em cada cenário de teste' },
    { href: '/dados.json', nome: 'dados.json', texto: 'tudo o que este app mostra, num arquivo só' },
    { href: '/dados/relatorio.md', nome: 'relatorio.md', texto: 'o relatório gerado pelo script' },
    { href: '/dados/ranking_mandatos.py', nome: 'ranking_mandatos.py', texto: 'o código que baixa os dados e faz todas as contas' },
];

</script>

<template>
    <EstadoDados v-slot="{ dados }">
        <article class="max-w-3xl space-y-8 text-[15px] leading-relaxed">
            <header>
                <h1 class="text-2xl font-semibold">Como foi feito</h1>
                <p class="mt-1">
                    Tudo o que aparece no painel sai de um script público, que baixa os dados oficiais e faz as contas. Qualquer pessoa pode rodar
                    de novo e chegar aos mesmos números. Dados gerados em {{ data(dados.gerado_em) }}.
                </p>
            </header>

            <section aria-labelledby="t-passos-simples">
                <h2 id="t-passos-simples" class="text-lg font-semibold">Como fizemos, em 5 passos</h2>
                <ol class="mt-2 space-y-3">
                    <li v-for="p in COMO_FIZEMOS_SIMPLES" :key="p.titulo" class="rounded-2xl border border-linha bg-cartao p-4">
                        <h3 class="font-semibold">{{ p.titulo }}</h3>
                        <p class="mt-1">{{ p.texto }}</p>
                    </li>
                </ol>
            </section>

            <section aria-labelledby="t-passos">
                <h2 id="t-passos" class="text-lg font-semibold">A mesma conta, em linguagem técnica</h2>
                <ol class="mt-2 list-decimal space-y-2 pl-5">
                    <li>Para cada um dos 16 números, calcula-se o valor de cada mandato: quase sempre a mudança por ano entre o começo e o fim.</li>
                    <li>
                        Cada valor vira uma <TermoGlossario termo="nota">nota</TermoGlossario>: quantos desvios-padrão o mandato ficou acima ou abaixo
                        da média dos 7. O sinal é trocado quando cair conta a favor, para que nota alta sempre queira dizer "acima da média, pelo
                        critério deste índice".
                    </li>
                    <li>A nota de cada <TermoGlossario termo="tema">tema</TermoGlossario> é a média das notas dos seus números.</li>
                    <li>
                        A <TermoGlossario termo="notaGeral">nota geral</TermoGlossario> é a média dos 10 temas, todos com o mesmo peso. Tema sem dado
                        num mandato fica de fora da média desse mandato.
                    </li>
                    <li>
                        A conta é refeita em {{ dados.cenarios.length - 1 }} cenários de teste e com
                        {{ numero(dados.sorteio_pesos.n, 0) }} sorteios de pesos (semente {{ dados.sorteio_pesos.semente }}, para dar sempre o mesmo
                        resultado), para ver o que depende das escolhas.
                    </li>
                </ol>
            </section>

            <section aria-labelledby="t-base">
                <h2 id="t-base" class="text-lg font-semibold">Em que se baseia o método</h2>
                <ul class="mt-2 list-disc space-y-2 pl-5">
                    <li v-for="t in [...BASE_DO_METODO.simples, ...BASE_DO_METODO.analista]" :key="t">{{ t }}</li>
                </ul>
            </section>

            <section aria-labelledby="t-conferir" class="rounded-2xl border border-linha bg-cartao p-4">
                <h2 id="t-conferir" class="text-lg font-semibold">Como conferir você mesmo, sem confiar no app</h2>
                <ol class="mt-2 list-decimal space-y-2 pl-5">
                    <li v-for="t in COMO_CONFERIR" :key="t">{{ t }}</li>
                </ol>
                <p v-for="(f, id) in FUNDAMENTOS" v-show="f.pendente" :key="id" class="mt-3 border-l-4 border-laranja-2 pl-3">
                    <span class="font-semibold">Ainda a conferir ({{ INDICADORES[id]?.nome }}).</span> {{ f.pendente }}
                </p>
            </section>

            <section aria-labelledby="t-orgaos">
                <h2 id="t-orgaos" class="text-lg font-semibold">Quem são as fontes</h2>
                <p class="mt-1">
                    Todos os valores de partida vêm destes órgãos públicos e internacionais. O script só faz duas estimativas, sempre com aviso:
                    quando falta um ano numa série, usa a média dos anos vizinhos; e quando um mandato começa no meio do ano (como em abril de
                    2016), estima o valor entre os dois fins de ano mais próximos. Cada caso aparece marcado na conta do número.
                </p>
                <dl class="mt-2 space-y-2">
                    <div v-for="(o, k) in ORGAOS" :key="k">
                        <dt class="inline font-semibold">{{ o.nome }}:</dt>
                        <dd class="inline">{{ o.quem }}</dd>
                    </div>
                </dl>
            </section>

            <section aria-labelledby="t-cortes">
                <h2 id="t-cortes" class="text-lg font-semibold">Regras escritas (também são escolhas)</h2>
                <ul class="mt-2 list-disc space-y-2 pl-5">
                    <li>
                        Nota em palavras: até −{{ numero(CORTES.bem) }}, "bem abaixo da média"; de −{{ numero(CORTES.bem) }} a −{{ numero(CORTES.perto) }},
                        "abaixo"; de −{{ numero(CORTES.perto) }} a +{{ numero(CORTES.perto) }}, "perto da média"; de +{{ numero(CORTES.perto) }} a
                        +{{ numero(CORTES.bem) }}, "acima"; a partir de +{{ numero(CORTES.bem) }}, "bem acima".
                    </li>
                    <li>
                        Faixas: um mandato fica na faixa de cima ou de baixo quando ocupa a mesma posição em pelo menos {{ dados.faixas.limiar }}% dos
                        sorteios de pesos e em todos os cenários menos {{ dados.faixas.folga }}, no máximo, contando a partir da ponta. Os demais formam
                        o grupo do meio, em ordem de data.
                    </li>
                    <li>
                        O ano de 2016 é dividido entre Dilma II (até abril) e Temer (de maio em diante). Há cenários com o ano todo para um e para o
                        outro.
                    </li>
                    <li>
                        Perfis de "Qual é o seu jeito de ver a economia?": cada perfil tem pesos de 0 a 3 por tema e, só nos números com o selo
                        "Escolha de valor", pode trocar o sentido (gasto federal e impostos) ou deixar o número de fora. Os perfis simplificam correntes
                        de pensamento e são escritos com o mesmo cuidado para todas, inclusive o que cada uma valoriza e os números não medem. A
                        robustez do resultado é testada com {{ numero(2000, 0) }} variações dos pesos de cada perfil.
                    </li>
                    <li>Lula III está em andamento: entram os dados publicados até agora, e os números vão mudar.</li>
                    <li>
                        No cálculo padrão, cada ano conta para quem estava no cargo. Há um teste em que tudo anda um ano: cada mandato responde
                        pelos 12 meses seguintes ao seu fim. Quando falta o dado exato de que esse teste precisa, o número fica de fora daquele
                        mandato, sem estimativa; um mês isolado entre dois pontos a até 12 meses de distância é ligado por uma reta, com aviso.
                    </li>
                </ul>
            </section>

            <section aria-labelledby="t-testes">
                <h2 id="t-testes" class="text-lg font-semibold">Os testes da conta</h2>
                <p class="mt-1">
                    Para ver o que depende das escolhas, a conta foi refeita de {{ dados.cenarios.length - 1 }} outros jeitos e com
                    {{ numero(dados.sorteio_pesos.n, 0) }} sorteios de pesos. É como jogar dados para decidir quanto vale cada tema, muitas vezes: se
                    um mandato fica no mesmo lugar quase sempre, o resultado dele não depende de quem escolheu os pesos.
                </p>
                <details class="group mt-3 rounded-2xl border border-linha bg-cartao">
                    <summary class="flex min-h-11 cursor-pointer list-none items-center gap-2 p-3 font-medium">
                        <ChevronRight class="size-5 shrink-0 transition-transform group-open:rotate-90" aria-hidden="true" />
                        Ver os {{ dados.cenarios.length - 1 }} jeitos de refazer a conta
                    </summary>
                    <div class="border-t border-linha p-3"><ListaCenarios :dados="dados" /></div>
                </details>
                <details class="group mt-3 rounded-2xl border border-linha bg-cartao">
                    <summary class="flex min-h-11 cursor-pointer list-none items-center gap-2 p-3 font-medium">
                        <ChevronRight class="size-5 shrink-0 transition-transform group-open:rotate-90" aria-hidden="true" />
                        Ver em que posição cada mandato ficou nos sorteios
                    </summary>
                    <div class="border-t border-linha p-3"><DistribuicaoPosicoes :dados="dados" /></div>
                </details>
            </section>

            <section aria-labelledby="t-numeros">
                <details class="group">
                    <summary class="flex min-h-11 cursor-pointer list-none items-center gap-2">
                        <ChevronRight class="size-5 shrink-0 transition-transform group-open:rotate-90" aria-hidden="true" />
                        <h2 id="t-numeros" class="text-lg font-semibold">Os 16 números, por tema</h2>
                    </summary>
                <div v-for="p in dados.pilares" :key="p.id" class="mt-3">
                    <h3 class="font-semibold">{{ PILARES[p.id]?.nome ?? p.pilar }}</h3>
                    <ul class="mt-1 list-disc pl-5">
                        <li v-for="i in p.indicadores" :key="i">
                            <RouterLink :to="`/indicadores/${i}`" class="underline underline-offset-2">{{ INDICADORES[i]?.nome ?? i }}</RouterLink>:
                            {{ INDICADORES[i]?.unidade }} {{ INDICADORES[i]?.sentido }}
                        </li>
                    </ul>
                </div>
                </details>
            </section>

            <section aria-labelledby="t-limites">
                <h2 id="t-limites" class="text-lg font-semibold">Limitações</h2>
                <ul class="mt-2 list-disc space-y-2 pl-5">
                    <li v-for="t in NAO_MEDE" :key="t">{{ t }}</li>
                    <li>Com só 7 mandatos, um mandato muito diferente dos outros muda a média de todos (e o desvio-padrão).</li>
                    <li>Mandatos curtos (Dilma II, 16 meses; Temer, 32) têm números mais extremos, para cima ou para baixo, só por serem curtos.</li>
                    <li>Três números mudam de forma de medir no meio do período (dívida, desemprego e impostos); isso está marcado em cada um.</li>
                    <li>Só a pandemia tem cenário de exclusão; as crises de 2008–2009 e de 2015–2016 ainda não têm.</li>
                </ul>
            </section>

            <section aria-labelledby="t-eventos">
                <h2 id="t-eventos" class="text-lg font-semibold">Eventos marcados nos gráficos</h2>
                <p class="mt-1">A mesma lista para todos os mandatos, só com fatos datados:</p>
                <ul class="mt-1 list-disc pl-5">
                    <li v-for="e in EVENTOS" :key="e.texto">{{ e.inicio === e.fim ? e.inicio : `${e.inicio}–${e.fim}` }}: {{ e.texto }}</li>
                </ul>
            </section>

            <section v-if="dados.avisos.length" aria-labelledby="t-aprox">
                <h2 id="t-aprox" class="text-lg font-semibold">Aproximações feitas pelo script</h2>
                <ul class="mt-2 list-disc space-y-1 pl-5 text-sm">
                    <li v-for="a in dados.avisos" :key="a">{{ a }}</li>
                </ul>
            </section>

            <section aria-labelledby="t-fontes">
                <details class="group">
                    <summary class="flex min-h-11 cursor-pointer list-none items-center gap-2">
                        <ChevronRight class="size-5 shrink-0 transition-transform group-open:rotate-90" aria-hidden="true" />
                        <h2 id="t-fontes" class="text-lg font-semibold">Fontes</h2>
                    </summary>
                <ul class="mt-2 space-y-1 text-sm">
                    <li v-for="f in dados.fontes" :key="f.serie">
                        <a v-if="linkSeguro(f.link)" :href="linkSeguro(f.link)!" target="_blank" rel="noopener noreferrer" class="underline underline-offset-2">{{ f.descricao }}</a>
                        <span v-else>{{ f.descricao }}</span>
                        <span v-if="f.extraida_em" class="text-suave"> · {{ f.extraida_em }}</span>
                    </li>
                </ul>
                <h3 class="mt-3 font-semibold">Valores digitados de publicações oficiais</h3>
                <ul class="mt-1 list-disc space-y-1 pl-5 text-sm">
                    <li v-for="m in dados.manuais" :key="m.serie">{{ m.fonte }}</li>
                </ul>
                </details>
            </section>

            <section aria-labelledby="t-baixar">
                <h2 id="t-baixar" class="text-lg font-semibold">Baixar os dados e o código</h2>
                <ul class="mt-2 space-y-1">
                    <li v-for="a in ARQUIVOS" :key="a.nome">
                        <a :href="a.href" download class="inline-flex min-h-11 items-center font-medium underline underline-offset-2">{{ a.nome }}</a>
                        <span class="text-suave"> — {{ a.texto }}</span>
                    </li>
                </ul>
                <p class="mt-2">Para rodar: <code class="rounded bg-g1 px-1">python3 ranking_mandatos.py</code> (Python 3 com numpy).</p>
            </section>

            <section aria-labelledby="t-citar">
                <h2 id="t-citar" class="text-lg font-semibold">Como citar</h2>
                <p class="mt-1">
                    "Mandatos em Números 2003–2026", dados gerados em {{ data(dados.gerado_em) }}, a partir de séries do Banco Central, IBGE, Banco
                    Mundial, Tesouro Nacional e Receita Federal. Cite também que a nota é relativa aos 7 mandatos e depende dos pesos escolhidos.
                </p>
            </section>

            <section aria-labelledby="t-privacidade">
                <h2 id="t-privacidade" class="text-lg font-semibold">Privacidade</h2>
                <p class="mt-1">
                    O app não tem cadastro, não usa ferramentas de análise de visitas e não envia nada do que você faz. Os pesos e o perfil escolhidos em "Teste você"
                    ficam só no endereço da página, depois do "#", parte que o navegador não envia a nenhum servidor; mas ficam no histórico do navegador e vão junto se você compartilhar o link. As respostas do teste "Onde você fica?", na aba Visões, não ficam em lugar nenhum: somem quando você sai da tela. No aparelho ficam apenas os avisos de "já vi" do passo a passo.
                </p>
            </section>

            <section aria-labelledby="t-instalar">
                <h2 id="t-instalar" class="text-lg font-semibold">Instalar no celular</h2>
                <p class="mt-1">
                    No Android, use o botão "Instalar o app" no topo, quando aparecer, ou o menu do navegador. No iPhone, no Safari, toque em
                    Compartilhar e depois em "Adicionar à Tela de Início". Mesmo instalado, o app busca os dados a cada abertura e precisa de
                    internet.
                </p>
            </section>
        </article>
    </EstadoDados>
</template>

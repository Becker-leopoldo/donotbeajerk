<script setup lang="ts">
/**
 * Teste você (camadas 2 → 3): "Monte o seu índice". A conta é a mesma do script, feita no aparelho.
 * Os pesos ficam só na memória e no endereço; o resultado sai em ordem de data, nunca em fila por nota.
 */
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue';
import { RouterLink, useRoute, useRouter } from 'vue-router';
import EstadoDados from '@/components/painel/EstadoDados.vue';
import BarrasHorizontais from '@/components/painel/BarrasHorizontais.vue';
import ControlePesos from '@/components/painel/ControlePesos.vue';
import SeuPerfil from '@/components/painel/SeuPerfil.vue';
import { PERFIS } from '@/conteudo/perfis';
import ListaCenarios from '@/components/painel/ListaCenarios.vue';
import DistribuicaoPosicoes from '@/components/painel/DistribuicaoPosicoes.vue';
import TermoGlossario from '@/components/painel/TermoGlossario.vue';
import { estado, nomesDosMandatos } from '@/lib/dados';
import { cenarioBase, fraseDasMudancas, ordemPorNota, pontasMantidas, totalComPesos, type Pesos } from '@/lib/calculo';
import { escreverPesos, lerPesos } from '@/lib/pesosNaUrl';
import { barrasDeNota } from '@/lib/vistas';
import { CHAVE_TESTE, PASSOS_TESTE } from '@/tutorial/passos';
import { abrirNaPrimeiraVez } from '@/tutorial/useTutorial';

const route = useRoute();
const router = useRouter();

const temas = computed(() => estado.dados?.pilares.map((p) => p.id) ?? []);
const iguais = computed<Pesos>(() => Object.fromEntries(temas.value.map((t) => [t, 1])));
const pesos = computed<Pesos>(() => lerPesos(route.query.p, temas.value) ?? iguais.value);
const pesosInvalidos = computed(() => route.query.p != null && lerPesos(route.query.p, temas.value) === null);
const todosZero = computed(() => temas.value.every((t) => (pesos.value[t] ?? 1) === 0));

function mudar(novo: Pesos): void {
    const p = escreverPesos(novo, temas.value);
    const resto = { ...route.query };
    delete resto.p;
    router.replace({ query: p === escreverPesos(iguais.value, temas.value) ? resto : { ...resto, p } });
}

/** Perfil escolhido: só no endereço (depois do #, não vai ao servidor); id fora da lista é ignorado. */
const perfil = computed(() => {
    const q = route.query.perfil;
    return typeof q === 'string' && PERFIS.some((p) => p.id === q) ? q : null;
});
/** "Ajustar estes pesos à mão": leva os pesos do perfil para os controles e o foco até eles. */
async function ajustar(novos: Pesos): Promise<void> {
    mudar(novos);
    await nextTick();
    const h = document.getElementById('titulo-pesos');
    h?.scrollIntoView?.({ block: 'start' });
    h?.focus();
}

// A barra fixa do celular resume os pesos escolhidos à mão: só aparece com esses controles na tela.
const secaoPesos = ref<HTMLElement | null>(null);
const pesosNaTela = ref(false);
let observador: IntersectionObserver | null = null;
watch(secaoPesos, (el) => {
    observador?.disconnect();
    if (!el || typeof IntersectionObserver === 'undefined') return;
    observador = new IntersectionObserver(([e]) => (pesosNaTela.value = !!e?.isIntersecting));
    observador.observe(el);
});
onBeforeUnmount(() => observador?.disconnect());

function escolherPerfil(id: string | null): void {
    const resto = { ...route.query };
    delete resto.perfil;
    router.replace({ query: id ? { ...resto, perfil: id } : resto });
}

const resultado = computed(() => {
    const d = estado.dados;
    if (!d || todosZero.value) return null;
    const totais = totalComPesos(d, pesos.value);
    const ordem = ordemPorNota(totais);
    const base = cenarioBase(d).ordem;
    const pontas = pontasMantidas(d, ordem);
    return { totais, frase: fraseDasMudancas(base, ordem, nomesDosMandatos(d)), pontas };
});

function verResultado(): void {
    document.getElementById('titulo-resultado')?.scrollIntoView({ block: 'start' });
}

watch(
    () => estado.status,
    (s) => {
        if (s === 'ok') abrirNaPrimeiraVez(CHAVE_TESTE, PASSOS_TESTE);
    },
    { immediate: true },
);
import { leitura, mudarModo } from '@/lib/modo';

/** Depois de dois-pontos, a frase segue em minúscula (nomes de mandato continuam com maiúscula). */
function minuscula(f: string): string {
    return f.replace(/^(Nenhuma|Mudam)/, (x) => x.toLowerCase());
}

/** Liga o modo Analista (vale para todas as telas) e leva o foco ao conteúdo que apareceu. */
async function paraAnalista(alvo: string): Promise<void> {
    mudarModo('analista');
    await nextTick();
    const el = document.getElementById(alvo);
    if (el) {
        el.setAttribute('tabindex', '-1');
        el.focus();
    }
}
</script>

<template>
    <EstadoDados v-slot="{ dados }">
        <div class="space-y-8 pb-20 lg:pb-0">
            <header>
                <h1 class="text-2xl font-semibold">Teste você</h1>
                <p class="mt-1 max-w-prose text-[15px]">
                    Quanto cada tema deve pesar é uma opinião. Escolha um perfil pronto ou o peso de cada tema e veja o que muda na
                    <TermoGlossario termo="notaGeral">nota geral</TermoGlossario>. A conta é feita no seu aparelho; nada é gravado nem enviado.
                </p>
            </header>

            <SeuPerfil :dados="dados" :escolhido="perfil" @escolher="escolherPerfil" @ajustar="ajustar" />

            <p v-if="pesosInvalidos" role="status" class="border-l-2 border-texto pl-3 text-[15px]">
                O link tinha pesos que não existem neste painel; usamos pesos iguais.
            </p>

            <div class="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-start">
                <section ref="secaoPesos" class="rounded-xl border border-linha bg-cartao p-4" aria-labelledby="titulo-pesos">
                    <h2 id="titulo-pesos" tabindex="-1" class="mb-3 text-lg font-semibold outline-none">Ou escolha você mesmo o peso de cada tema</h2>
                    <ControlePesos :pesos="pesos" :temas="temas" :indicadores-do-tema="Object.fromEntries(dados.pilares.map((p) => [p.id, p.indicadores]))" @mudar="mudar" />
                </section>

                <section class="rounded-xl border border-linha bg-cartao p-4 lg:sticky lg:top-4" aria-labelledby="titulo-resultado" data-tutorial="resultado">
                    <h2 id="titulo-resultado" class="font-semibold">Resultado com os seus pesos</h2>
                    <div aria-live="polite">
                        <p v-if="!resultado" class="mt-2 text-[15px]">Com todos os temas em "Não conta" não há nota. Escolha ao menos um tema.</p>
                        <template v-else>
                            <p class="mt-2 text-[15px] font-medium">
                                <template v-if="resultado.pontas.mantidas && leitura.modo === 'simples'">Quem estava em cima e quem estava embaixo continua no mesmo lugar.</template>
                                <template v-else-if="resultado.pontas.mantidas">As pontas não mudam: os mandatos das faixas de cima e de baixo ficam nas mesmas posições.</template>
                                <template v-else>
                                    {{ leitura.modo === 'simples' ? 'Com estes pesos, muda quem estava em cima ou embaixo:' : 'As pontas mudam com estes pesos:' }}
                                    {{ resultado.pontas.quais.map((q) => `${q.mandato} (${q.de}ª → ${q.para}ª)`).join(', ') }}.
                                </template>
                            </p>
                            <p class="text-[15px]">
                                {{ leitura.modo === 'simples' ? 'Comparado com pesos iguais' : 'Em relação ao cálculo padrão' }}:
                                {{ minuscula(resultado.frase) }}
                            </p>
                        </template>
                    </div>
                    <div v-if="resultado" class="mt-3">
                        <BarrasHorizontais titulo="Nota geral com os seus pesos, por mandato" :itens="barrasDeNota(dados, resultado.totais)" simetrico cabecalho-valor="Nota" />
                    </div>
                    <p class="mt-2 text-sm text-suave">Mandatos em ordem de data. Para compartilhar estes pesos, copie o endereço da página.</p>
                </section>
            </div>

            <section aria-labelledby="titulo-cenarios">
                <h2 id="titulo-cenarios" class="text-lg font-semibold">
                    {{ leitura.modo === 'simples' ? `A conta refeita de ${dados.cenarios.length - 1} outros jeitos` : `Os ${dados.cenarios.length - 1} testes já feitos` }}
                </h2>
                <p class="mb-3 mt-1 max-w-prose text-[15px]">
                    Cada <TermoGlossario termo="cenario">cenário de teste</TermoGlossario> refaz a conta com uma escolha diferente. Aqui aparece só o
                    que muda na ordem em relação ao cálculo padrão.
                </p>
                <ListaCenarios v-if="leitura.modo === 'analista'" :dados="dados" />
                <details v-else class="group rounded-xl border border-linha bg-cartao">
                    <summary class="flex min-h-11 cursor-pointer list-none items-center gap-2 p-3 font-medium">
                        <span class="inline-block transition-transform group-open:rotate-90" aria-hidden="true">›</span>
                        Ver os {{ dados.cenarios.length - 1 }} testes, um por um
                    </summary>
                    <div class="border-t border-linha p-3">
                        <ListaCenarios :dados="dados" />
                    </div>
                </details>
            </section>

            <section aria-labelledby="titulo-sorteio" class="rounded-xl border border-linha bg-cartao p-4">
                <h2 id="titulo-sorteio" class="text-lg font-semibold">
                    {{ dados.sorteio_pesos.n.toLocaleString('pt-BR') }} <TermoGlossario termo="sorteio">sorteios de pesos</TermoGlossario>
                </h2>
                <p class="mb-3 mt-1 max-w-prose text-[15px]">
                    Em vez de escolher os pesos, o computador sorteou pesos aleatórios para os 10 temas e contou em que posição cada mandato ficou.
                </p>
                <DistribuicaoPosicoes v-if="leitura.modo === 'analista'" :dados="dados" />
                <template v-else>
                    <p class="max-w-prose text-[15px]">
                        É como jogar dados para decidir quanto vale cada tema, e repetir isso muitas vezes. Se um mandato fica no mesmo lugar quase
                        sempre, o resultado dele não depende de quem escolheu os pesos. O resumo está em "Como cada mandato ficou, comparado aos outros", no Início.
                    </p>
                    <button
                        type="button"
                        class="mt-3 inline-flex min-h-11 items-center rounded-lg border border-texto px-4 text-sm font-medium"
                        @click="paraAnalista('titulo-sorteio')"
                    >
                        Ver a tabela completa (liga o modo Analista em todas as telas)
                    </button>
                </template>
            </section>

            <RouterLink to="/como-foi-feito" class="inline-flex min-h-11 items-center text-sm font-medium underline underline-offset-2">
                Como foi calculado
            </RouterLink>

            <!-- celular e tablet: o efeito do peso fica à vista enquanto a pessoa mexe nos controles -->
            <div
                v-show="pesosNaTela"
                class="fixed inset-x-0 bottom-[calc(3.5rem+env(safe-area-inset-bottom))] z-20 flex items-center gap-3 border-t border-linha bg-cartao px-4 py-2 md:bottom-0 lg:hidden"
                aria-hidden="true"
            >
                <p class="min-w-0 flex-1 text-sm leading-snug">
                    <template v-if="!resultado">Escolha ao menos um tema.</template>
                    <template v-else-if="resultado.pontas.mantidas">As pontas não mudam. {{ resultado.frase }}</template>
                    <template v-else>As pontas mudam. {{ resultado.frase }}</template>
                </p>
                <button type="button" tabindex="-1" class="min-h-11 shrink-0 rounded-lg border border-texto px-3 text-sm font-medium" @click="verResultado">
                    Ver resultado
                </button>
            </div>
        </div>
    </EstadoDados>
</template>

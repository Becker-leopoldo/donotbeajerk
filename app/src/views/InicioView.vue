<script setup lang="ts">
/**
 * Aba Início: uma olhada só. O quadro dos 10 temas × 7 mandatos vem primeiro; a régua, as faixas e o
 * que o painel não mede ficam em "Entenda melhor", para quem quiser ir além (simplificação de 12/2026).
 */
import { nextTick, watch } from 'vue';
import { RouterLink, useRouter } from 'vue-router';
import { ChevronRight } from '@lucide/vue';
import EstadoDados from '@/components/painel/EstadoDados.vue';
import QuadroMandatos from '@/components/painel/QuadroMandatos.vue';
import ReguaNota from '@/components/painel/ReguaNota.vue';
import FaixasResultado from '@/components/painel/FaixasResultado.vue';
import TemLado from '@/components/painel/TemLado.vue';
import CartaoNaoMede from '@/components/painel/CartaoNaoMede.vue';
import TermoGlossario from '@/components/painel/TermoGlossario.vue';
import { estado } from '@/lib/dados';
import { data } from '@/lib/formato';
import { CHAVE_INICIO, PASSOS_INICIO } from '@/tutorial/passos';
import { abrirNaPrimeiraVez } from '@/tutorial/useTutorial';
import { jaViu } from '@/tutorial/comum';
import { novidadeQuandoLivre } from '@/tutorial/novidade';

// Quem já usava o app (já viu o passo a passo) recebe o aviso de novidade; quem chega agora vê o
// passo a passo. Nunca os dois na mesma visita. Pelo "Como funciona?" o passo a passo abre a qualquer hora.
const router = useRouter();
watch(
    () => estado.status,
    (s) => {
        if (s !== 'ok') return;
        if (jaViu(CHAVE_INICIO)) void nextTick(() => novidadeQuandoLivre(() => void router.push('/teste')));
        else abrirNaPrimeiraVez(CHAVE_INICIO, PASSOS_INICIO);
    },
    { immediate: true },
);
</script>

<template>
    <EstadoDados v-slot="{ dados }">
        <div class="space-y-6">
            <header>
                <h1 class="text-2xl font-semibold leading-tight md:text-3xl">Como o Brasil andou em cada mandato, de 2003 a 2026</h1>
                <p class="mt-2 max-w-prose text-[17px] leading-relaxed">
                    Cada linha é um tema; cada coluna, um <TermoGlossario termo="mandato">mandato</TermoGlossario>. A cor diz se, naquele tema, o
                    mandato ficou acima ou abaixo da média dos 7, pelos números oficiais. Toque num quadradinho para ver os números.
                </p>
            </header>

            <section aria-label="Quadro dos temas por mandato" class="rounded-2xl border border-linha bg-cartao p-3 md:p-4">
                <QuadroMandatos :dados="dados" />
            </section>

            <p class="max-w-prose text-[15px]">
                Os números mostram o que aconteceu durante cada mandato, não quanto foi mérito ou culpa de cada governo: crises de fora e
                decisões de governos anteriores também pesam.
            </p>

            <RouterLink
                to="/teste"
                data-tutorial="perfis-inicio"
                class="flex min-h-12 items-center justify-between gap-3 rounded-2xl border border-texto bg-cartao px-4 py-3 font-semibold hover:bg-fundo"
            >
                <span>Veja o quadro com as prioridades de quem pensa como você</span>
                <ChevronRight class="size-5 shrink-0" aria-hidden="true" />
            </RouterLink>


            <details class="group rounded-2xl border border-linha bg-cartao" data-entenda-melhor>
                <summary class="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 p-4 font-semibold">
                    <span>Entenda melhor: a régua da nota, quem fica no topo e o que este painel não mede</span>
                    <ChevronRight class="size-5 shrink-0 transition-transform group-open:rotate-90" aria-hidden="true" />
                </summary>
                <div class="space-y-6 border-t border-linha p-4">
                    <section aria-labelledby="titulo-regua">
                        <h2 id="titulo-regua" class="font-semibold">A régua da <TermoGlossario termo="nota">nota</TermoGlossario></h2>
                        <p class="mt-1 text-[15px]">
                            Zero é a <TermoGlossario termo="media">média do período</TermoGlossario>. A nota compara os mandatos entre si; não é de 0 a 10.
                        </p>
                        <ReguaNota class="mt-3" />
                    </section>
                    <FaixasResultado :dados="dados" />
                    <CartaoNaoMede />
                </div>
            </details>

            <TemLado :dados="dados" />

            <footer class="border-t border-linha pt-4 text-sm text-suave">
                Dados atualizados em {{ data(dados.gerado_em) }} · Fontes: Banco Central, IBGE, Banco Mundial, DATASUS, Tesouro Nacional e
                Receita Federal.
                <RouterLink to="/como-foi-feito" class="underline underline-offset-2">Ver todas as fontes</RouterLink>
            </footer>
        </div>
    </EstadoDados>
</template>

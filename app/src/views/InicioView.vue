<script setup lang="ts">
/** Aba Início (camada 1): entender. Cartões de leitura, régua, faixas e o que o painel não mede. */
import { nextTick, watch } from 'vue';
import { RouterLink, useRouter } from 'vue-router';
import { ChevronRight } from '@lucide/vue';
import EstadoDados from '@/components/painel/EstadoDados.vue';
import CartoesComoLer from '@/components/painel/CartoesComoLer.vue';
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

const CARTOES = 'mandatos:v1:cartoes-vistos';

function cartoesVistos(): boolean {
    try {
        return localStorage.getItem(CARTOES) === '1';
    } catch {
        return true;
    }
}

// O passo a passo abre sozinho uma vez, numa visita em que os cartões da primeira visita já foram
// vistos: cartões e passo a passo juntos seriam demais. Pelo "Como funciona?" abre a qualquer hora.
// Quem já usava o app (já viu o passo a passo) recebe o aviso de novidade; quem chega agora vê o
// passo a passo, que já mostra os perfis. Nunca os dois na mesma visita.
const router = useRouter();
watch(
    () => estado.status,
    (s) => {
        if (s !== 'ok' || !cartoesVistos()) return;
        if (jaViu(CHAVE_INICIO)) void nextTick(() => novidadeQuandoLivre(() => void router.push('/teste')));
        else abrirNaPrimeiraVez(CHAVE_INICIO, PASSOS_INICIO);
    },
    { immediate: true },
);
</script>

<template>
    <EstadoDados v-slot="{ dados }">
        <div class="space-y-8">
            <header>
                <h1 class="text-2xl font-semibold leading-tight md:text-3xl">Como o Brasil andou em cada mandato, de 2003 a 2026</h1>
                <p class="mt-2 max-w-prose text-[17px] leading-relaxed">
                    16 números oficiais, de fontes públicas, comparados entre os 7
                    <TermoGlossario termo="mandato">mandatos</TermoGlossario> do período. Os números mostram o que aconteceu; o que causou cada
                    resultado é outra discussão.
                </p>
            </header>

            <CartoesComoLer />

            <section aria-labelledby="titulo-regua" class="rounded-xl border border-linha bg-cartao p-4">
                <h2 id="titulo-regua" class="font-semibold">A régua da <TermoGlossario termo="nota">nota</TermoGlossario></h2>
                <p class="mt-1 text-[15px]">
                    Zero é a <TermoGlossario termo="media">média do período</TermoGlossario>. A nota compara os mandatos entre si; não é de 0 a 10.
                </p>
                <ReguaNota class="mt-3" />
            </section>

            <FaixasResultado :dados="dados" />
            <TemLado :dados="dados" />

            <RouterLink
                to="/teste"
                data-tutorial="perfis-inicio"
                class="flex min-h-11 items-center justify-between gap-3 rounded-xl border border-texto bg-cartao p-4 hover:bg-fundo"
            >
                <span>
                    <span class="block font-semibold">E com as suas prioridades?</span>
                    <span class="block text-[15px]">Escolha o perfil que mais combina com você (liberal, conservador, de centro, de esquerda e outros) e veja os mesmos números com essas prioridades.</span>
                </span>
                <ChevronRight class="size-5 shrink-0" aria-hidden="true" />
            </RouterLink>

            <CartaoNaoMede />

            <nav aria-label="Para ir mais fundo" class="grid gap-3 sm:grid-cols-3">
                <RouterLink to="/mandatos" class="min-h-11 rounded-xl border border-linha bg-cartao p-4 hover:border-texto">
                    <span class="block font-semibold">Ver mandato por mandato</span>
                    <span class="block text-sm text-suave">Começo e fim de cada número, tema por tema.</span>
                </RouterLink>
                <RouterLink to="/temas" class="min-h-11 rounded-xl border border-linha bg-cartao p-4 hover:border-texto">
                    <span class="block font-semibold">Ver os números por tema</span>
                    <span class="block text-sm text-suave">Emprego, inflação, contas, pobreza e os demais, ano a ano.</span>
                </RouterLink>
                <RouterLink to="/como-foi-feito" class="min-h-11 rounded-xl border border-linha bg-cartao p-4 hover:border-texto">
                    <span class="block font-semibold">Como foi calculado</span>
                    <span class="block text-sm text-suave">Método, fontes, limitações e os dados para baixar.</span>
                </RouterLink>
            </nav>

            <footer class="border-t border-linha pt-4 text-sm text-suave">
                Dados atualizados em {{ data(dados.gerado_em) }} · Fontes: Banco Central, IBGE, Banco Mundial, Tesouro Nacional e Receita
                Federal.
                <RouterLink to="/como-foi-feito" class="underline underline-offset-2">Ver todas as fontes</RouterLink>
            </footer>
        </div>
    </EstadoDados>
</template>

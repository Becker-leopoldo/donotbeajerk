<script setup lang="ts">
/** Um tema: a nota por mandato (ordem de data) e os números que o compõem. */
import IconeTema from '@/components/painel/IconeTema.vue';
import { ArrowLeft, ChevronRight } from '@lucide/vue';
import { computed, watchEffect } from 'vue';
import { titulo } from '@/lib/titulo';
import { RouterLink } from 'vue-router';
import EstadoDados from '@/components/painel/EstadoDados.vue';
import BarrasHorizontais from '@/components/painel/BarrasHorizontais.vue';
import SeloIndicador from '@/components/painel/SeloIndicador.vue';
import TermoGlossario from '@/components/painel/TermoGlossario.vue';
import { estado } from '@/lib/dados';
import { INDICADORES, PILARES, selosDoTema } from '@/conteudo/textos';
import { barrasDeNota } from '@/lib/vistas';

const props = defineProps<{ id: string }>();
const pilar = computed(() => estado.dados?.pilares.find((p) => p.id === props.id));
const texto = computed(() => PILARES[props.id]);
watchEffect(() => texto.value && titulo(texto.value.nome));
import { HISTORIAS_TEMA } from '@/conteudo/historias';
</script>

<template>
    <EstadoDados v-slot="{ dados }">
        <RouterLink to="/temas" class="-ml-1 inline-flex min-h-11 items-center gap-1 px-1 text-sm font-medium">
            <ArrowLeft class="size-4" aria-hidden="true" /> Todos os temas
        </RouterLink>
        <section v-if="!pilar" class="mt-3 rounded-2xl border border-linha bg-cartao p-5">
            <h1 class="text-xl font-semibold">Tema não encontrado</h1>
            <p class="mt-1">O endereço pode estar incompleto. Escolha um tema na lista.</p>
        </section>
        <article v-else class="mt-2 space-y-6">
            <header>
                <h1 class="flex items-center gap-3 text-2xl font-semibold"><IconeTema :tema="pilar.id" tamanho="g" />{{ texto?.nome ?? pilar.pilar }}</h1>
                <p v-if="HISTORIAS_TEMA[id]" class="mt-1 text-base leading-relaxed">{{ HISTORIAS_TEMA[id] }}</p>
                <p v-else class="mt-1 text-[15px]">{{ texto?.frase }}</p>
                <div v-if="selosDoTema(pilar.id, pilar.indicadores).length" class="mt-2 flex flex-wrap gap-2">
                    <SeloIndicador v-for="s in selosDoTema(pilar.id, pilar.indicadores)" :key="s.selo" :selo="s.selo" :extra="s.extra" />
                </div>
            </header>

            <section class="rounded-2xl border border-linha bg-cartao p-4" aria-labelledby="titulo-nota-tema">
                <h2 id="titulo-nota-tema" class="font-semibold"><TermoGlossario termo="nota">Nota</TermoGlossario> do tema, por mandato</h2>
                <p class="mb-3 text-sm text-suave">Zero é a média do período. Mandatos em ordem de data.</p>
                <BarrasHorizontais :titulo="`Nota do tema ${texto?.nome ?? pilar.pilar} por mandato`" :itens="barrasDeNota(dados, pilar.valores)" simetrico cabecalho-valor="Nota" />
            </section>

            <section aria-labelledby="titulo-numeros-tema">
                <h2 id="titulo-numeros-tema" class="font-semibold">Os números deste tema</h2>
                <ul class="mt-2 space-y-2">
                    <li v-for="i in pilar.indicadores" :key="i">
                        <RouterLink :to="`/indicadores/${i}`" class="flex min-h-14 items-start gap-2 rounded-2xl border border-linha bg-cartao p-4 hover:border-texto">
                            <div class="min-w-0 flex-1">
                                <p class="font-semibold">{{ INDICADORES[i]?.nome ?? i }}</p>
                                <p class="text-sm">{{ INDICADORES[i]?.oQueMede }}</p>
                                <p class="mt-1 text-sm font-medium">{{ INDICADORES[i]?.sentido }}</p>
                            </div>
                            <ChevronRight class="mt-1 size-5 shrink-0 text-suave" aria-hidden="true" />
                        </RouterLink>
                    </li>
                </ul>
            </section>
            <RouterLink to="/como-foi-feito" class="inline-flex min-h-11 items-center text-sm font-medium underline underline-offset-2">
                Como foi calculado
            </RouterLink>
        </article>
    </EstadoDados>
</template>

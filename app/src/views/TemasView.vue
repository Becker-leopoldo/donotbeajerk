<script setup lang="ts">
/** Aba Temas (camada 2): os 10 temas com o nome do que sobe quando a nota sobe. */
import IconeTema from '@/components/painel/IconeTema.vue';
import { ChevronRight } from '@lucide/vue';
import { RouterLink } from 'vue-router';
import EstadoDados from '@/components/painel/EstadoDados.vue';
import SeloIndicador from '@/components/painel/SeloIndicador.vue';
import TermoGlossario from '@/components/painel/TermoGlossario.vue';
import { INDICADORES, PILARES, selosDoTema } from '@/conteudo/textos';
import { HISTORIAS_TEMA } from '@/conteudo/historias';
</script>

<template>
    <EstadoDados v-slot="{ dados }">
        <div class="space-y-5">
            <header>
                <h1 class="text-2xl font-semibold">Temas</h1>
                <p class="mt-1 max-w-prose text-[15px]">
                    Os 16 números estão divididos em 10 <TermoGlossario termo="tema">temas</TermoGlossario>. A nota de cada tema é a média das notas
                    dos seus números. Toque em um tema para ver cada número por mandato e ano a ano.
                </p>
            </header>
            <ul class="grid gap-3 md:grid-cols-2">
                <li v-for="p in dados.pilares" :key="p.id" class="rounded-2xl border border-linha bg-cartao">
                    <RouterLink :to="`/temas/${p.id}`" class="flex min-h-14 items-start gap-3 rounded-2xl p-4 hover:bg-fundo">
                        <IconeTema :tema="p.id" tamanho="g" />
                        <div class="min-w-0 flex-1">
                            <h2 class="font-semibold">{{ PILARES[p.id]?.nome ?? p.pilar }}</h2>
                            <p class="mt-0.5 text-sm">{{ HISTORIAS_TEMA[p.id] ?? PILARES[p.id]?.frase }}</p>
                            <p class="mt-1 text-xs text-suave">
                                {{ p.indicadores.length }} {{ p.indicadores.length === 1 ? 'número' : 'números' }}:
                                {{ p.indicadores.map((i) => INDICADORES[i]?.nome ?? i).join('; ') }}
                            </p>
                        </div>
                        <ChevronRight class="mt-1 size-5 shrink-0 text-suave" aria-hidden="true" />
                    </RouterLink>
                    <div v-if="selosDoTema(p.id, p.indicadores).length" class="flex flex-wrap gap-2 px-4 pb-3">
                        <SeloIndicador v-for="s in selosDoTema(p.id, p.indicadores)" :key="s.selo" :selo="s.selo" :extra="s.extra" />
                    </div>
                </li>
            </ul>
        </div>
    </EstadoDados>
</template>

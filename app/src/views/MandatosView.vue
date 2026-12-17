<script setup lang="ts">
/**
 * Aba Mandatos: linha do tempo com os 7 mandatos (datas, duração, em andamento), em ordem de data.
 * No desktop, também o mapa dos temas; no celular, cada mandato abre a sua ficha.
 */
import { ChevronRight } from '@lucide/vue';
import { RouterLink } from 'vue-router';
import EstadoDados from '@/components/painel/EstadoDados.vue';
import MapaTemas from '@/components/painel/MapaTemas.vue';
import TermoGlossario from '@/components/painel/TermoGlossario.vue';
import { slug } from '@/lib/dados';
import { faixaDoMandato, TEXTO_FAIXA } from '@/lib/vistas';
import { comSinal, mesAno, notaEmPalavras, simbolo } from '@/lib/formato';
import { leitura } from '@/lib/modo';
</script>

<template>
    <EstadoDados v-slot="{ dados }">
        <div class="space-y-6">
            <header>
                <h1 class="text-2xl font-semibold">Mandatos</h1>
                <p class="mt-1 max-w-prose text-[15px]">
                    Os 7 <TermoGlossario termo="mandato">mandatos</TermoGlossario> de 2003 a 2026, em ordem de data. Toque em um para ver a ficha:
                    como cada número estava no começo e no fim, e a nota de cada tema.
                </p>
            </header>

            <ol class="space-y-2" aria-label="Linha do tempo dos mandatos">
                <li v-for="m in dados.mandatos" :key="m.mandato">
                    <RouterLink
                        :to="`/mandatos/${slug(m.mandato)}`"
                        class="flex min-h-14 items-center gap-3 rounded-xl border border-linha bg-cartao p-3 hover:border-texto"
                    >
                        <div class="min-w-0 flex-1">
                            <p class="font-semibold">{{ m.mandato }}</p>
                            <p class="text-sm text-suave">
                                <template v-if="m.em_andamento">{{ mesAno(m.inicio) }} a {{ mesAno(m.fim) }} (previsto) · em andamento</template>
                                <template v-else>{{ mesAno(m.inicio) }} a {{ mesAno(m.fim) }} · {{ m.meses }} meses</template>
                            </p>
                        </div>
                        <div class="max-w-[50%] text-right text-sm">
                            <p class="font-medium leading-tight" :aria-label="`No geral, ${notaEmPalavras(dados.total[m.mandato] ?? null)}`">
                                <span aria-hidden="true">{{ simbolo(dados.total[m.mandato] ?? null) }} No geral: {{ notaEmPalavras(dados.total[m.mandato] ?? null).replace(' do período', '') }}</span>
                            </p>
                            <p v-if="leitura.modo === 'analista'" class="text-xs text-suave">
                                nota {{ comSinal(dados.total[m.mandato]) }} · {{ TEXTO_FAIXA[faixaDoMandato(dados, m.mandato)] }}
                            </p>
                        </div>
                        <ChevronRight class="size-5 shrink-0 text-suave" aria-hidden="true" />
                    </RouterLink>
                </li>
            </ol>
            <p class="text-sm text-suave">
                "No geral" é a <TermoGlossario termo="notaGeral">média dos 10 temas</TermoGlossario>, comparada com a média dos 7 mandatos. As
                diferenças pequenas mudam conforme o peso de cada tema: veja "Teste você", em Mais.
            </p>

            <section v-if="leitura.modo === 'analista'" class="rounded-xl border border-linha bg-cartao p-4" aria-labelledby="titulo-mapa">
                <h2 id="titulo-mapa" class="mb-2 font-semibold">Todos os temas, mandato por mandato</h2>
                <MapaTemas :dados="dados" />
            </section>
        </div>
    </EstadoDados>
</template>

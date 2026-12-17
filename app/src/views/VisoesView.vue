<script setup lang="ts">
/**
 * Direita e esquerda: de onde vêm as palavras, os eixos (economia e costumes), o mapa das correntes,
 * cada corrente com o mesmo formato, as confusões comuns e o quiz. Nos dois modos de explicação.
 */
import { ChevronRight } from '@lucide/vue';
import { RouterLink } from 'vue-router';
import MapaVisoes from '@/components/painel/MapaVisoes.vue';
import QuizVisoes from '@/components/painel/QuizVisoes.vue';
import UpIrPara from '@/components/up/UpIrPara.vue';
import { CONFUSOES, CORRENTES, CORRENTES_EM_ORDEM, EIXOS, ORIGEM, ladoNaEconomia } from '@/conteudo/visoes';
import { PERFIS } from '@/conteudo/perfis';

const tituloPerfil = (id?: string) => PERFIS.find((p) => p.id === id)?.titulo;
const costumes = (y: number) => (y > 0.2 ? 'mais perto da tradição' : y < -0.2 ? 'mais perto da mudança' : 'no meio');
</script>

<template>
    <article class="max-w-3xl space-y-8 text-[15px] leading-relaxed">
        <header>
            <h1 class="text-2xl font-semibold">Direita, esquerda e o que fica no meio</h1>
            <p class="mt-1">
                Muita gente se diz de direita ou de esquerda sem saber direito o que as palavras querem dizer. Aqui está o que cada corrente defende,
                com o mesmo cuidado para todas, e um teste rápido para você ver onde fica.
            </p>
            <UpIrPara alvo="titulo-quiz" class="mt-2 inline-flex min-h-11 items-center font-medium underline underline-offset-2">Ir direto para o teste</UpIrPara>
        </header>

        <section aria-labelledby="t-origem">
            <h2 id="t-origem" class="text-lg font-semibold">De onde vêm as palavras</h2>
            <p class="mt-1">{{ ORIGEM.simples }}</p>
        </section>

        <section aria-labelledby="t-eixos">
            <h2 id="t-eixos" class="text-lg font-semibold">Não é uma linha só: são dois eixos</h2>
            <div class="mt-2 grid gap-3 lg:grid-cols-3">
                <div v-for="e in EIXOS.simples" :key="e.titulo" class="rounded-2xl border border-linha bg-cartao p-4">
                    <h3 class="font-semibold">{{ e.titulo }}</h3>
                    <p class="mt-1">{{ e.texto }}</p>
                </div>
            </div>
        </section>

        <section aria-labelledby="t-mapa" class="rounded-2xl border border-linha bg-cartao p-4">
            <h2 id="t-mapa" class="text-lg font-semibold">O mapa das correntes</h2>
            <MapaVisoes class="mt-2" />
        </section>

        <section aria-labelledby="t-correntes">
            <h2 id="t-correntes" class="text-lg font-semibold">Cada corrente, do mesmo jeito</h2>
            <p class="mt-1 text-sm text-suave">
                Na ordem do mapa, da que quer mais Estado para a que quer mais mercado. Toque para ver o que defende, um exemplo e a crítica que
                costuma receber.
            </p>
            <ul class="mt-3 space-y-2">
                <li v-for="(c, i) in CORRENTES_EM_ORDEM" :key="c.id" data-corrente>
                    <details class="group rounded-2xl border border-linha bg-cartao">
                        <summary class="flex min-h-11 cursor-pointer list-none items-start gap-3 p-4 [&::-webkit-details-marker]:hidden">
                            <ChevronRight class="mt-1 size-4 shrink-0 transition-transform group-open:rotate-90" aria-hidden="true" />
                            <span>
                                <span class="block font-semibold">{{ i + 1 }}. {{ c.nome }}</span>
                                <span class="block">{{ c.resumo }}</span>
                                <span class="block text-sm text-suave">
                                    Economia: {{ ladoNaEconomia(c.x) }} · costumes: {{ costumes(c.y) }}
                                </span>
                            </span>
                        </summary>
                        <div class="border-t border-linha px-4 pb-4 pt-3">
                            <dl class="space-y-1.5">
                                <div><dt class="inline font-medium">Na economia: </dt><dd class="inline">{{ c.economia }}</dd></div>
                                <div><dt class="inline font-medium">Nos costumes: </dt><dd class="inline">{{ c.costumes }}</dd></div>
                                <div><dt class="inline font-medium">Exemplo de medida: </dt><dd class="inline">{{ c.exemplo }}</dd></div>
                                <div><dt class="inline font-medium">Crítica comum: </dt><dd class="inline">{{ c.critica }}</dd></div>
                            </dl>
                            <RouterLink
                                v-if="c.perfil"
                                :to="`/teste?perfil=${c.perfil}`"
                                class="mt-2 inline-flex min-h-11 items-center text-sm font-medium underline underline-offset-2"
                            >
                                Ver os números com as prioridades desta visão ({{ tituloPerfil(c.perfil) }})
                            </RouterLink>
                            <p v-else class="mt-2 text-sm text-suave">
                                Em "Teste você" não há perfil pronto para esta visão: as prioridades dela não cabem bem nos 16 números do painel. Lá você
                                pode escolher os pesos à mão.
                            </p>
                        </div>
                    </details>
                </li>
            </ul>
        </section>

        <section aria-labelledby="t-confusoes">
            <h2 id="t-confusoes" class="text-lg font-semibold">Por que tanta gente se confunde</h2>
            <ul class="mt-2 list-disc space-y-2 pl-5">
                <li v-for="t in CONFUSOES.simples" :key="t">{{ t }}</li>
            </ul>
        </section>

        <QuizVisoes />

        <details class="group rounded-2xl border border-linha bg-cartao" data-referencias>
            <summary class="flex min-h-12 cursor-pointer list-none items-center gap-2 p-4 font-semibold">
                <span class="inline-block transition-transform group-open:rotate-90" aria-hidden="true">›</span>
                De onde vêm estas explicações (autores e estudos)
            </summary>
            <div class="space-y-3 border-t border-linha p-4 text-[15px]">
                <p>{{ ORIGEM.analista }}</p>
                <p v-for="e in EIXOS.analista" :key="e.titulo"><span class="font-semibold">{{ e.titulo }}.</span> {{ e.texto }}</p>
                <ul class="list-disc space-y-1 pl-5">
                    <li v-for="t in CONFUSOES.analista" :key="t">{{ t }}</li>
                </ul>
                <dl class="space-y-1">
                    <div v-for="c in CORRENTES" :key="c.id">
                        <dt class="inline font-semibold">{{ c.nome }}: </dt><dd class="inline">{{ c.referencias }}</dd>
                    </div>
                </dl>
            </div>
        </details>
    </article>
</template>

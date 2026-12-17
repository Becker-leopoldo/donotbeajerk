<script setup lang="ts">
/**
 * Um número: o que mede, o sentido do índice, por que é discutível, a unidade em palavras,
 * os selos, o valor por mandato (com a média do período) e a série ano a ano. A fonte fica embaixo.
 */
import { ArrowLeft } from '@lucide/vue';
import { computed, ref, watchEffect } from 'vue';
import { titulo } from '@/lib/titulo';
import { RouterLink } from 'vue-router';
import EstadoDados from '@/components/painel/EstadoDados.vue';
import BarrasHorizontais from '@/components/painel/BarrasHorizontais.vue';
import GraficoAnoAno from '@/components/painel/GraficoAnoAno.vue';
import SeloIndicador from '@/components/painel/SeloIndicador.vue';
import { estado } from '@/lib/dados';
import { comSinal, linkSeguro, mesAno } from '@/lib/formato';
import { INDICADORES, LADOS_DO_NUMERO, PILARES } from '@/conteudo/textos';
import { barrasDeValor, mediaDoIndicador, notasDoIndicador, valorExibido } from '@/lib/vistas';
import ContaExplicada from '@/components/painel/ContaExplicada.vue';
import BaseDoNumero from '@/components/painel/BaseDoNumero.vue';
import { FRASE_SIMPLES, HISTORIAS } from '@/conteudo/historias';
import { ChevronRight } from '@lucide/vue';
import { leitura } from '@/lib/modo';
import { numero } from '@/lib/formato';

const props = defineProps<{ id: string }>();
const ind = computed(() => estado.dados?.indicadores.find((i) => i.id === props.id));
const t = computed(() => INDICADORES[props.id]);
watchEffect(() => t.value && titulo(t.value.nome));
const vista = ref<'mandato' | 'ano'>('mandato');
const series = computed(() => estado.dados?.series[props.id]?.series ?? []);

const historia = computed(() => HISTORIAS[props.id]);

/** Uma linha por mandato com o número, a conta de onde ele vem e (no analista) a nota padronizada. */
const origens = computed(() => {
    const d = estado.dados;
    if (!d || !ind.value) return [];
    const z = notasDoIndicador(d, ind.value);
    return d.mandatos.map((m) => {
        const bruto = ind.value!.valores[m.mandato] ?? null;
        const v = valorExibido(ind.value!, bruto);
        return { mandato: m.mandato, valor: v, z: z[m.mandato] ?? null, conta: d.contas?.[props.id]?.[m.mandato] };
    });
});

/** Média e desvio-padrão (populacional) do valor como a conta usa, para o modo analista. */
const resumo = computed(() => {
    const vs = origens.value.map((o) => (ind.value ? ind.value.valores[o.mandato] : null)).filter((v): v is number => v != null);
    if (!vs.length) return null;
    const media = vs.reduce((a, b) => a + b, 0) / vs.length;
    const dp = Math.sqrt(vs.reduce((a, b) => a + (b - media) ** 2, 0) / vs.length);
    return { media, dp, n: vs.length };
});

function ate(v: string | null): string {
    if (!v) return 'sem data';
    return v.length > 4 ? mesAno(v) : v;
}
</script>

<template>
    <EstadoDados v-slot="{ dados }">
        <RouterLink :to="ind ? `/temas/${ind.pilar}` : '/temas'" class="-ml-1 inline-flex min-h-11 items-center gap-1 px-1 text-sm font-medium">
            <ArrowLeft class="size-4" aria-hidden="true" /> {{ ind ? PILARES[ind.pilar]?.nome ?? 'Tema' : 'Todos os temas' }}
        </RouterLink>
        <section v-if="!ind || !t" class="mt-3 rounded-xl border border-linha bg-cartao p-5">
            <h1 class="text-xl font-semibold">Número não encontrado</h1>
            <p class="mt-1">O endereço pode estar incompleto. Escolha um tema e depois o número.</p>
        </section>
        <article v-else class="mt-2 space-y-5">
            <header>
                <h1 class="text-2xl font-semibold">{{ t.nome }}</h1>
                <p v-if="leitura.modo === 'simples' && historia" class="mt-2 text-base leading-relaxed">{{ historia.historia }}</p>
                <template v-else>
                    <p class="mt-1 text-[15px]">{{ t.oQueMede }}</p>
                    <p v-if="historia" class="mt-2 rounded-lg bg-fundo p-3 text-sm"><span class="font-semibold">Fórmula.</span> {{ historia.formula }}</p>
                </template>
                <p class="mt-2 font-medium">{{ t.sentido }}</p>
                <p class="mt-1 text-[15px] text-suave">{{ t.porque }}</p>
                <div v-if="t.selos.length" class="mt-2 flex flex-wrap gap-2">
                    <SeloIndicador
                        v-for="s in t.selos"
                        :key="s"
                        :selo="s"
                        :extra="s === 'pesquisa' ? (t.quebra ? String(t.quebra) : undefined) : s === 'escolha' ? t.sentido : undefined"
                    />
                </div>
            </header>


            <div role="group" aria-label="Forma de ver" class="inline-grid grid-cols-2 overflow-hidden rounded-lg border border-linha">
                <button
                    type="button"
                    class="min-h-11 px-4 text-sm"
                    :class="vista === 'mandato' ? 'bg-marca font-semibold text-marca-texto' : 'bg-cartao'"
                    :aria-pressed="vista === 'mandato'"
                    @click="vista = 'mandato'"
                >
                    Por mandato
                </button>
                <button
                    type="button"
                    class="min-h-11 border-l border-linha px-4 text-sm"
                    :class="vista === 'ano' ? 'bg-marca font-semibold text-marca-texto' : 'bg-cartao'"
                    :aria-pressed="vista === 'ano'"
                    @click="vista = 'ano'"
                >
                    Ano a ano
                </button>
            </div>

            <section v-if="vista === 'mandato'" class="rounded-xl border border-linha bg-cartao p-4" aria-labelledby="titulo-por-mandato">
                <h2 id="titulo-por-mandato" class="font-semibold">Por mandato</h2>
                <p class="mb-1 text-sm">
                    <strong class="font-semibold">Como ler:</strong> o tamanho da barra é o número de cada mandato. A cor compara com a média dos
                    7, pelo critério deste número: azul, acima da média; laranja, abaixo; cinza, na média.
                </p>
                <p class="mb-3 text-sm text-suave">
                    Unidade: {{ t.unidade }}<template v-if="leitura.modo === 'simples'"> Em "De onde vem cada número", logo abaixo, cada valor é explicado em palavras.</template>
                </p>
                <BarrasHorizontais
                    :titulo="`${t.nome} por mandato`"
                    :itens="barrasDeValor(dados, ind)"
                    :referencia="{ valor: mediaDoIndicador(dados, ind), rotulo: leitura.modo === 'simples' ? 'média dos 7 mandatos' : `média do período (${comSinal(mediaDoIndicador(dados, ind), t.casas)})` }"
                    cabecalho-valor="Valor"
                    :lados="LADOS_DO_NUMERO[ind.id]"
                />
            </section>

            <section v-else class="rounded-xl border border-linha bg-cartao p-4" aria-labelledby="titulo-ano-a-ano">
                <h2 id="titulo-ano-a-ano" class="font-semibold">Ano a ano</h2>
                <p class="mb-3 text-sm text-suave">O dado oficial, antes de qualquer conta, com os mandatos ao fundo.</p>
                <GraficoAnoAno v-if="series.length" :dados="dados" :series="series" :quebra="t.quebra" :titulo="`${t.nome}, ano a ano`" />
                <p v-else class="text-[15px]">
                    Este número não tem série anual no painel: ele é calculado a partir de valores mensais e de decretos. Os valores por mandato
                    estão em "Por mandato".
                </p>
            </section>

            <section v-if="origens.some((o) => o.conta)" class="rounded-xl border border-linha bg-cartao p-4" aria-labelledby="titulo-origem">
                <h2 id="titulo-origem" class="font-semibold">De onde vem cada número</h2>
                <p v-if="leitura.modo === 'simples'" class="mb-2 text-sm text-suave">Toque num mandato para ver a conta, passo a passo.</p>
                <p v-else-if="resumo" class="mb-2 text-sm text-suave">
                    Média {{ numero(resumo.media, 3) }}, desvio-padrão {{ numero(resumo.dp, 3) }} (populacional, {{ resumo.n }} mandatos).
                    Nota z = (valor − média) ÷ desvio-padrão{{ ind.maior_melhor ? '' : ', com o sinal trocado (cair conta a favor)' }}.
                </p>
                <ul class="divide-y divide-linha">
                    <li v-for="o in origens" :key="o.mandato">
                        <details v-if="o.conta" class="group">
                            <summary class="flex min-h-11 cursor-pointer list-none items-center gap-3 py-2">
                                <span class="shrink-0 whitespace-nowrap font-medium">{{ o.mandato }}</span>
                                <span class="min-w-0 flex-1 text-right text-sm">
                                    <template v-if="leitura.modo === 'simples'">{{ o.valor == null ? 'sem dado' : (FRASE_SIMPLES[id] ?? t.frase)(ind.valores[o.mandato]!) }}</template>
                                    <template v-else>{{ comSinal(o.valor, t.casas) }} · z {{ comSinal(o.z, 2) }}</template>
                                </span>
                                <ChevronRight class="size-5 shrink-0 transition-transform group-open:rotate-90" aria-hidden="true" />
                            </summary>
                            <div class="pb-3">
                                <ContaExplicada :id="id" :conta="o.conta" />
                            </div>
                        </details>
                        <p v-else class="flex min-h-11 items-center justify-between gap-3 py-2">
                            <span class="shrink-0 whitespace-nowrap font-medium">{{ o.mandato }}</span>
                            <span class="text-sm text-suave">fica de fora: falta dado oficial</span>
                        </p>
                    </li>
                </ul>
            </section>

            <BaseDoNumero :id="id" />

            <section aria-labelledby="titulo-fonte" class="text-sm">
                <h2 id="titulo-fonte" class="font-semibold">Fonte</h2>
                <ul class="mt-1 space-y-1">
                    <li v-for="f in ind.fontes" :key="f.serie">
                        <a v-if="linkSeguro(f.link)" :href="linkSeguro(f.link)!" rel="noopener noreferrer" target="_blank" class="underline underline-offset-2">{{ f.descricao }}</a>
                        <span v-else>{{ f.descricao }} (valor digitado de publicação oficial)</span>
                    </li>
                </ul>
                <p v-if="t.exibir" class="mt-1" data-sinal-invertido>
                    A fonte conta o que faltou como número positivo; aqui o sinal foi invertido para ler mais fácil: positivo quer dizer que sobrou.
                </p>
                <p class="mt-1 text-suave">Dados até {{ ate(ind.dados_ate) }}.</p>
                <RouterLink to="/como-foi-feito" class="mt-1 inline-flex min-h-11 items-center font-medium underline underline-offset-2">
                    Como foi calculado
                </RouterLink>
            </section>
        </article>
    </EstadoDados>
</template>

<script setup lang="ts">
/**
 * Ficha do mandato (camadas 1 → 2). Mesmo formato para todos: contexto com a mesma lista de
 * eventos, começo e fim dos números de nível, e o mesmo número de notas altas e baixas.
 */
import { ArrowLeft } from '@lucide/vue';
import { computed, ref, watch, watchEffect } from 'vue';
import { titulo } from '@/lib/titulo';
import { RouterLink } from 'vue-router';
import EstadoDados from '@/components/painel/EstadoDados.vue';
import BarrasHorizontais, { type ItemBarra } from '@/components/painel/BarrasHorizontais.vue';
import TermoGlossario from '@/components/painel/TermoGlossario.vue';
import type { Dados } from '@/types';
import { estado, slug as slugDe } from '@/lib/dados';
import { comSinal, falado, faixaDaNota, mesAno, notaEmPalavras, numero, periodo, simbolo } from '@/lib/formato';
import { EVENTOS, INDICADORES, PILARES } from '@/conteudo/textos';
import { COM_INICIO_FIM, dadosAte, eventosNoMandato, faixaDoMandato, faltando, inicioFim, notasDoIndicador, TEXTO_FAIXA, textoDaNota } from '@/lib/vistas';
import { FRASE_SIMPLES } from '@/conteudo/historias';
import { ChevronRight } from '@lucide/vue';
import ContaExplicada from '@/components/painel/ContaExplicada.vue';
import MandalaTemas from '@/components/painel/MandalaTemas.vue';
import { leitura } from '@/lib/modo';

const props = defineProps<{ slug: string }>();

const mandato = computed(() => estado.dados?.mandatos.find((m) => slugDe(m.mandato) === props.slug));
watchEffect(() => mandato.value && titulo(`${mandato.value.mandato} (${periodo(mandato.value.inicio, mandato.value.fim)})`));

const UNIDADE: Record<string, { sufixo: string; casas: number; nome: string }> = {
    desemprego: { sufixo: '%', casas: 1, nome: 'Desemprego' },
    pobreza: { sufixo: '%', casas: 1, nome: 'Pobreza (% da população)' },
    gini: { sufixo: '', casas: 1, nome: 'Desigualdade (Gini, de 0 a 100)' },
    divida_bruta: { sufixo: '%', casas: 1, nome: 'Dívida do governo (% do PIB)' },
    carga: { sufixo: '%', casas: 1, nome: 'Impostos (% do PIB)' },
    corrupcao: { sufixo: '', casas: 2, nome: 'Controle da corrupção (−2,5 a +2,5)' },
};

/** Mandato para comparar na mandala; volta a "nenhum" ao trocar de ficha. */
const comparar = ref('');
watch(() => props.slug, () => (comparar.value = ''));

function notasDosTemas(d: Dados, m: string): Record<string, number | null> {
    return Object.fromEntries(d.pilares.map((p) => [p.id, p.valores[m] ?? null]));
}

function temas(d: Dados, m: string): ItemBarra[] {
    return d.pilares.map((p) => {
        const v = p.valores[m] ?? null;
        return {
            chave: p.id,
            rotulo: PILARES[p.id]?.nome ?? p.pilar,
            valor: v,
            ...textoDaNota(v),
            faixa: v == null ? undefined : faixaDaNota(v),
        };
    });
}

/** Os 2 temas de nota mais alta e os 2 de nota mais baixa: o mesmo número dos dois lados. */
function pontas(d: Dados, m: string) {
    const lista = d.pilares
        .map((p) => ({ id: p.id, nome: PILARES[p.id]?.nome ?? p.pilar, v: p.valores[m] }))
        .filter((x): x is { id: string; nome: string; v: number } => x.v != null)
        .sort((a, b) => b.v - a.v);
    return { altas: lista.slice(0, 2), baixas: lista.slice(-2).reverse() };
}

/** Unidade colada ao número ("6,6%"), como se escreve em pt-BR; o "do PIB" fica no nome. */
function sufixo(id: string): string {
    return UNIDADE[id]?.sufixo ?? '';
}

/** "subiu" ou "caiu" escrito: ▲/▼ ficam reservados para a nota (acima/abaixo da média). */
function sentido(a: number, b: number): string {
    if (Math.abs(b - a) < 1e-9) return 'ficou igual';
    return b > a ? 'subiu' : 'caiu';
}
</script>

<template>
    <EstadoDados v-slot="{ dados }">
        <RouterLink to="/mandatos" class="-ml-1 inline-flex min-h-11 items-center gap-1 px-1 text-sm font-medium">
            <ArrowLeft class="size-4" aria-hidden="true" /> Todos os mandatos
        </RouterLink>

        <section v-if="!mandato" class="mt-3 rounded-xl border border-linha bg-cartao p-5">
            <h1 class="text-xl font-semibold">Mandato não encontrado</h1>
            <p class="mt-1">O endereço pode estar incompleto. Escolha um mandato na lista.</p>
        </section>

        <article v-else class="mt-2 space-y-6">
            <header>
                <h1 class="text-2xl font-semibold">{{ mandato.mandato }}</h1>
                <p class="text-suave">{{ mesAno(mandato.inicio) }} a {{ mesAno(mandato.fim) }}<template v-if="mandato.em_andamento"> (previsto)</template><template v-else> · {{ mandato.meses }} meses</template></p>
                <p v-if="mandato.em_andamento" class="mt-2 border-l-2 border-texto pl-3 text-sm">
                    <TermoGlossario termo="andamento">Em andamento</TermoGlossario>: os números vão mudar. Dados publicados até agora:
                    {{ dadosAte(dados).map((x) => `${x.nome.toLowerCase()} até ${x.ate}`).join('; ') }}.
                </p>
                <p v-else-if="mandato.meses < 48" class="mt-2 border-l-2 border-texto pl-3 text-sm">
                    Mandato de {{ mandato.meses }} meses. Em mandatos curtos, um único ano pesa mais, e os números tendem a ser mais extremos, para
                    cima ou para baixo.
                </p>
            </header>

            <section class="rounded-xl border border-linha bg-cartao p-4" aria-labelledby="titulo-nota-geral">
                <h2 id="titulo-nota-geral" class="font-semibold">Comparado aos outros mandatos</h2>
                <p class="mt-1 text-lg font-semibold leading-snug">{{ TEXTO_FAIXA[faixaDoMandato(dados, mandato.mandato)] }}.</p>
                <p v-if="leitura.modo === 'simples'" class="mt-1">
                    Somando todos os temas, este mandato ficou {{ notaEmPalavras(dados.total[mandato.mandato] ?? null) }}.
                </p>
                <p v-else class="mt-1">
                    <TermoGlossario termo="notaGeral">Nota geral</TermoGlossario>:
                    <span class="tabular-nums" :aria-label="falado(dados.total[mandato.mandato])"
                        ><span aria-hidden="true">{{ simbolo(dados.total[mandato.mandato] ?? null) }} {{ comSinal(dados.total[mandato.mandato]) }}</span></span
                    >, {{ notaEmPalavras(dados.total[mandato.mandato] ?? null) }}.
                </p>
                <p class="mt-1 text-sm text-suave">Compara com os outros 6 mandatos deste período; não é nota de 0 a 10.</p>
            </section>

            <section aria-labelledby="titulo-contexto">
                <h2 id="titulo-contexto" class="font-semibold">Contexto do período</h2>
                <ul v-if="eventosNoMandato(mandato, EVENTOS).length" class="mt-1 list-disc pl-5 text-[15px]">
                    <li v-for="e in eventosNoMandato(mandato, EVENTOS)" :key="e.texto">
                        {{ e.inicio === e.fim ? e.inicio : `${e.inicio}–${e.fim}` }}: {{ e.texto }}
                    </li>
                </ul>
                <p v-else class="mt-1 text-[15px] text-suave">Nenhum dos eventos da lista caiu neste mandato.</p>
                <p class="mt-1 text-xs text-suave">A lista de eventos é a mesma para todos os mandatos e está em "Como foi feito".</p>
            </section>

            <section aria-labelledby="titulo-inicio-fim">
                <h2 id="titulo-inicio-fim" class="font-semibold">Começo e fim do mandato</h2>
                <p class="text-sm text-suave">Subir ou cair não é bom nem ruim por si: depende do número.</p>
                <ul class="mt-2 grid gap-2 sm:grid-cols-2">
                    <template v-for="id in COM_INICIO_FIM" :key="id">
                        <li v-if="inicioFim(dados, mandato, id)" class="rounded-xl border border-linha bg-cartao p-3">
                            <p class="text-sm">{{ UNIDADE[id]?.nome }}</p>
                            <p class="text-lg font-semibold tabular-nums">
                                {{ numero(inicioFim(dados, mandato, id)!.valorInicio, UNIDADE[id]?.casas) }}{{ sufixo(id) }}
                                <span aria-hidden="true">→</span>
                                <span class="sr-only">para</span>
                                {{ numero(inicioFim(dados, mandato, id)!.valorFim, UNIDADE[id]?.casas) }}{{ sufixo(id) }}
                            </p>
                            <p class="text-sm">{{ sentido(inicioFim(dados, mandato, id)!.valorInicio, inicioFim(dados, mandato, id)!.valorFim) }}</p>
                            <p class="text-xs text-suave">
                                fim de {{ inicioFim(dados, mandato, id)!.anoInicio }} → fim de {{ inicioFim(dados, mandato, id)!.anoFim
                                }}<template v-if="inicioFim(dados, mandato, id)!.ultimoDado"> (último dado publicado)</template>
                            </p>
                        </li>
                    </template>
                </ul>
            </section>

            <section aria-labelledby="titulo-pontas" class="grid gap-3 sm:grid-cols-2">
                <h2 id="titulo-pontas" class="sr-only">Temas mais perto do topo e da base, neste mandato</h2>
                <div class="rounded-xl border border-linha bg-cartao p-4">
                    <h3 class="font-semibold">Temas em que este mandato ficou mais perto do topo</h3>
                    <ul class="mt-1 space-y-1">
                        <li v-for="t in pontas(dados, mandato.mandato).altas" :key="t.id" class="flex items-center justify-between gap-2 text-[15px]">
                            <RouterLink :to="`/temas/${t.id}`" class="inline-flex min-h-10 items-center underline-offset-2 hover:underline">{{ t.nome }}</RouterLink>
                            <span class="text-right text-sm"><span v-if="leitura.modo === 'analista'" class="tabular-nums" :aria-label="falado(t.v)"><span aria-hidden="true">{{ comSinal(t.v) }}</span></span><span class="block text-xs text-suave">{{ notaEmPalavras(t.v) }}</span></span>
                        </li>
                    </ul>
                </div>
                <div class="rounded-xl border border-linha bg-cartao p-4">
                    <h3 class="font-semibold">Temas em que este mandato ficou mais perto da base</h3>
                    <ul class="mt-1 space-y-1">
                        <li v-for="t in pontas(dados, mandato.mandato).baixas" :key="t.id" class="flex items-center justify-between gap-2 text-[15px]">
                            <RouterLink :to="`/temas/${t.id}`" class="inline-flex min-h-10 items-center underline-offset-2 hover:underline">{{ t.nome }}</RouterLink>
                            <span class="text-right text-sm"><span v-if="leitura.modo === 'analista'" class="tabular-nums" :aria-label="falado(t.v)"><span aria-hidden="true">{{ comSinal(t.v) }}</span></span><span class="block text-xs text-suave">{{ notaEmPalavras(t.v) }}</span></span>
                        </li>
                    </ul>
                </div>
            </section>

            <section class="rounded-xl border border-linha bg-cartao p-4" aria-labelledby="titulo-mandala">
                <h2 id="titulo-mandala" class="font-semibold">A mandala dos temas</h2>
                <p class="mt-1 text-sm text-suave">
                    Cada ponta é um tema. Quanto mais para fora, mais acima da média do período; o círculo escuro é a média. Ponto azul: acima da
                    média; laranja: abaixo.
                </p>
                <label class="mt-3 flex flex-wrap items-center gap-2 text-sm">
                    Comparar com
                    <select v-model="comparar" class="min-h-11 rounded-lg border border-linha bg-cartao px-3">
                        <option value="">nenhum</option>
                        <option v-for="m in dados.mandatos.filter((x) => x.mandato !== mandato!.mandato)" :key="m.mandato" :value="m.mandato">
                            {{ m.mandato }}
                        </option>
                    </select>
                </label>
                <MandalaTemas
                    class="mt-2"
                    :dados="dados"
                    :nome="mandato.mandato"
                    :valores="notasDosTemas(dados, mandato.mandato)"
                    :comparar="comparar ? { nome: comparar, valores: notasDosTemas(dados, comparar) } : null"
                />
            </section>

            <section class="rounded-xl border border-linha bg-cartao p-4" aria-labelledby="titulo-temas-mandato">
                <h2 id="titulo-temas-mandato" class="mb-2 font-semibold">Nota de cada <TermoGlossario termo="tema">tema</TermoGlossario></h2>
                <BarrasHorizontais :titulo="`Nota de cada tema em ${mandato.mandato}`" :itens="temas(dados, mandato.mandato)" simetrico cabecalho-valor="Nota" />
            </section>

            <section aria-labelledby="titulo-numeros">
                <h2 id="titulo-numeros" class="font-semibold">{{ leitura.modo === 'simples' ? 'Cada número, em palavras' : 'Cada número, com a conta' }}</h2>
                <p v-if="leitura.modo === 'simples'" class="text-sm text-suave">Toque em "De onde vem esse número?" para ver a conta feita com os dados oficiais.</p>
                <ul class="mt-2 divide-y divide-linha rounded-xl border border-linha bg-cartao">
                    <li v-for="ind in dados.indicadores" :key="ind.id" class="p-3">
                        <RouterLink :to="`/indicadores/${ind.id}`" class="inline-flex min-h-10 items-center text-sm font-medium underline-offset-2 hover:underline">
                            {{ INDICADORES[ind.id]?.nome ?? ind.indicador }}
                        </RouterLink>
                        <template v-if="ind.valores[mandato.mandato] != null">
                            <p class="text-[15px]">
                                Neste mandato,
                                {{ (leitura.modo === 'simples' && FRASE_SIMPLES[ind.id] ? FRASE_SIMPLES[ind.id]! : INDICADORES[ind.id]!.frase)(ind.valores[mandato.mandato]!) }}.
                                <span v-if="leitura.modo === 'analista'" class="whitespace-nowrap text-sm text-suave">
                                    (z {{ comSinal(notasDoIndicador(dados, ind)[mandato.mandato] ?? null, 2) }})
                                </span>
                            </p>
                            <details v-if="dados.contas?.[ind.id]?.[mandato.mandato]" class="group mt-1">
                                <summary class="inline-flex min-h-10 cursor-pointer list-none items-center gap-1 text-sm font-medium underline-offset-2 hover:underline">
                                    <ChevronRight class="size-4 shrink-0 transition-transform group-open:rotate-90" aria-hidden="true" />
                                    {{ leitura.modo === 'simples' ? 'De onde vem esse número?' : 'Conta com os dados' }}
                                </summary>
                                <div class="mt-1">
                                    <ContaExplicada :id="ind.id" :conta="dados.contas[ind.id]![mandato.mandato]!" />
                                </div>
                            </details>
                        </template>
                        <p v-else class="text-[15px] text-suave">Sem dado para este mandato.</p>
                    </li>
                </ul>
                <p v-if="faltando(dados, mandato.mandato).length" class="mt-2 text-sm text-suave">
                    Sem dado neste mandato: {{ faltando(dados, mandato.mandato).map((i) => INDICADORES[i.id]?.nome ?? i.indicador).join(', ') }}. A nota
                    do tema usa só os números que existem.
                </p>
            </section>

            <RouterLink to="/como-foi-feito" class="inline-flex min-h-11 items-center text-sm font-medium underline underline-offset-2">
                Como foi calculado
            </RouterLink>
        </article>
    </EstadoDados>
</template>

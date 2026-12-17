<script setup lang="ts">
/**
 * Quiz "Onde você fica?": 6 perguntas de duas frases, uma de cada lado, mais "Concordo com as duas"
 * (conta como meio) e "Não sei" (fica fora da conta). As respostas ficam só na memória desta página:
 * nada vai para o endereço, o aparelho ou a rede (opinião política é dado sensível, LGPD art. 11).
 */
import { computed, nextTick, reactive, ref } from 'vue';
import { RouterLink } from 'vue-router';
import { AMBAS, NAO_SEI, PERGUNTAS } from '@/conteudo/quiz';
import { PERFIS } from '@/conteudo/perfis';
import { CORRENTES_EM_ORDEM, ladoNaEconomia } from '@/conteudo/visoes';
import { completo, resultadoDoQuiz, type Respostas } from '@/lib/quiz';
import MapaVisoes from './MapaVisoes.vue';

type Valor = -1 | 0 | 1 | null;

const respostas = reactive<Respostas>({});
const pronto = computed(() => completo(respostas));
const resultado = computed(() => (pronto.value ? resultadoDoQuiz(respostas) : null));
const faltam = computed(() => PERGUNTAS.filter((p) => !(p.id in respostas)).length);
const perfil = computed(() => PERFIS.find((p) => p.id === resultado.value?.perfil));
const numero = computed(() => CORRENTES_EM_ORDEM.findIndex((c) => c.id === resultado.value?.principal?.id) + 1);
const titulo = ref<HTMLElement | null>(null);

const opcoes = (p: (typeof PERGUNTAS)[number]): { texto: string; valor: Valor; extra: boolean }[] => [
    ...p.opcoes.map((o) => ({ texto: o.texto, valor: o.valor as Valor, extra: false })),
    { texto: AMBAS, valor: 0, extra: true },
    { texto: NAO_SEI, valor: null, extra: true },
];
const marcada = (id: string, v: Valor) => id in respostas && respostas[id] === v;

const costumes = (y: number) => (y > 0.2 ? 'mais perto da tradição' : y < -0.2 ? 'mais perto da mudança' : 'no meio');

/** Frase anunciada aos leitores de tela, numa região viva que existe desde o início. */
const anuncio = computed(() => {
    const r = resultado.value;
    if (!r) return '';
    if (!r.principal) return 'Resultado: com tantos "não sei", o teste não consegue indicar uma corrente.';
    return `Resultado: você ficou mais perto de ${r.principal.nome}.`;
});

async function responder(id: string, v: Valor): Promise<void> {
    const antes = pronto.value;
    respostas[id] = v;
    if (!antes && pronto.value) {
        await nextTick();
        titulo.value?.scrollIntoView?.({ block: 'start' });
        titulo.value?.focus({ preventScroll: true });
    }
}

function recomecar(): void {
    for (const k of Object.keys(respostas)) delete respostas[k];
}
</script>

<template>
    <section aria-labelledby="titulo-quiz" class="rounded-2xl border border-linha bg-cartao p-4">
        <h2 id="titulo-quiz" tabindex="-1" class="scroll-mt-4 text-lg font-semibold outline-none">Onde você fica? Um teste de 6 perguntas</h2>
        <p class="mt-1 max-w-prose text-[15px]">
            Em cada pergunta, escolha a frase que combina mais com você. Não há resposta certa. Suas respostas não são gravadas nem enviadas: somem
            quando você sai desta tela.
        </p>
        <ol class="mt-4 space-y-5">
            <li v-for="(p, i) in PERGUNTAS" :key="p.id">
                <fieldset>
                    <legend class="mb-2 text-[15px] font-semibold">
                        Pergunta {{ i + 1 }} de {{ PERGUNTAS.length }} ({{ p.eixo }}): qual frase combina mais com você?
                    </legend>
                    <div class="grid gap-2">
                        <label
                            v-for="(o, k) in opcoes(p)"
                            :key="k"
                            class="flex min-h-11 cursor-pointer items-start gap-3 rounded-lg border p-3 text-[15px] has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-texto"
                            :class="[marcada(p.id, o.valor) ? 'border-texto bg-fundo font-medium' : 'border-linha', o.extra ? 'py-2' : '']"
                        >
                            <input
                                type="radio"
                                :name="`quiz-${p.id}`"
                                :value="k"
                                :checked="marcada(p.id, o.valor)"
                                class="mt-1 size-4 shrink-0 accent-[var(--texto)]"
                                @change="responder(p.id, o.valor)"
                            />
                            <span :class="o.extra ? 'text-suave' : ''">{{ o.texto }}</span>
                        </label>
                    </div>
                </fieldset>
            </li>
        </ol>

        <p class="sr-only" aria-live="polite">{{ anuncio }}</p>

        <p v-if="!pronto" class="mt-4 text-sm text-suave">
            {{ faltam === PERGUNTAS.length ? 'Responda as 6 perguntas para ver o resultado.' : `Faltam ${faltam} ${faltam === 1 ? 'pergunta' : 'perguntas'}.` }}
        </p>

        <div v-else-if="resultado" data-resultado-quiz class="mt-5 space-y-3 border-t border-linha pt-4">
            <template v-if="resultado.principal">
                <h3 ref="titulo" tabindex="-1" class="scroll-mt-4 text-lg font-semibold outline-none">
                    Você ficou mais perto de: {{ resultado.principal.nome }} (número {{ numero }} no mapa)<template v-if="resultado.tambem">, e também perto de {{ resultado.tambem.nome }}</template>.
                </h3>
                <p class="text-[15px]">{{ resultado.principal.resumo }}</p>
                <MapaVisoes :voce="{ x: resultado.x, y: resultado.y }" />
                <p class="text-[15px]">
                    Na economia, você ficou na posição que costuma ser chamada de <strong>{{ ladoNaEconomia(resultado.x) }}</strong>; nos costumes,
                    {{ costumes(resultado.y) }}.
                </p>
                <p class="text-sm text-suave">
                    Seis perguntas são pouco: o resultado é uma aproximação, não um rótulo. Muita gente concorda com partes de várias correntes.
                    <template v-if="resultado.naoSei"> As perguntas em que você marcou "não sei" ficaram fora da conta.</template>
                </p>
            </template>
            <template v-else>
                <h3 ref="titulo" tabindex="-1" class="scroll-mt-4 text-lg font-semibold outline-none">O teste não consegue indicar uma corrente</h3>
                <p class="text-[15px]">
                    Você marcou "não sei" em {{ resultado.naoSei }} das {{ PERGUNTAS.length }} perguntas; com tão poucas respostas, o teste não consegue indicar
                    uma corrente. Não saber também é uma resposta honesta. Leia as correntes acima e, se quiser, responda de novo.
                </p>
            </template>
            <div class="flex flex-wrap items-start gap-2">
                <div v-if="perfil && resultado.principal">
                    <RouterLink
                        :to="`/teste?perfil=${perfil.id}`"
                        class="inline-flex min-h-11 items-center rounded-lg bg-marca px-4 text-sm font-medium text-marca-texto"
                    >
                        Ver os números com as prioridades de “{{ perfil.titulo }}”
                    </RouterLink>
                    <p class="mt-1 max-w-prose text-xs text-suave">
                        Ao abrir, o perfil escolhido aparece no endereço da página (depois do “#”); as respostas deste teste, não.
                    </p>
                </div>
                <button type="button" class="inline-flex min-h-11 items-center rounded-lg border border-texto px-4 text-sm font-medium" @click="recomecar">
                    Responder de novo
                </button>
            </div>
        </div>
    </section>
</template>

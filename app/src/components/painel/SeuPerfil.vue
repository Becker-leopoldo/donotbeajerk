<script setup lang="ts">
/**
 * "Qual é o seu jeito de ver a economia?": a pessoa escolhe um perfil e vê os mesmos números com as
 * prioridades dele (pesos dos temas e, nos números de "Escolha de valor", o sentido de cada visão).
 * O perfil fica só no endereço da página (depois do #, que o navegador não envia ao servidor):
 * opinião política é dado sensível, e nada é gravado no aparelho nem enviado.
 */
import { computed, nextTick, ref, watch } from 'vue';
import type { Dados } from '@/types';
import BarrasHorizontais from './BarrasHorizontais.vue';
import { PERFIS, type Perfil } from '@/conteudo/perfis';
import { INDICADORES, PILARES } from '@/conteudo/textos';
import { notasPorPerfil, resultadoDoPerfil, VARIACOES } from '@/lib/perfis';
import SeloIndicador from './SeloIndicador.vue';
import { cenarioBase, fraseDasMudancas, ordemPorNota } from '@/lib/calculo';
import { infoMandato, nomesDosMandatos } from '@/lib/dados';
import { barrasDeNota } from '@/lib/vistas';
import { leitura } from '@/lib/modo';

const props = defineProps<{ dados: Dados; escolhido: string | null }>();
const emit = defineEmits<{ escolher: [string | null]; ajustar: [Record<string, number>] }>();

const perfil = computed<Perfil | undefined>(() => PERFIS.find((p) => p.id === props.escolhido));
const resultado = computed(() => (perfil.value ? resultadoDoPerfil(props.dados, perfil.value.pesos, perfil.value.sentidos) : null));

const base = computed(() => cenarioBase(props.dados).ordem);
const mudancas = computed(() => {
    const r = resultado.value;
    if (!r) return '';
    return fraseDasMudancas(base.value, ordemPorNota(r.total), nomesDosMandatos(props.dados)).replace(/^(Nenhuma|Mudam)/, (x) => x.toLowerCase());
});

/** Os temas agrupados por peso: "Triplo: …", "Dobro: …", "Normal: …", "Não conta: …". */
const NIVEIS = [
    { v: 3, rotulo: 'Triplo' },
    { v: 2, rotulo: 'Dobro' },
    { v: 1, rotulo: 'Normal' },
    { v: 0, rotulo: 'Não conta' },
];
const pesosPorNivel = computed(() =>
    NIVEIS.map((n) => ({
        ...n,
        temas: props.dados.pilares.filter((t) => (perfil.value?.pesos[t.id] ?? -1) === n.v).map((t) => PILARES[t.id]?.nome ?? t.pilar),
    })).filter((n) => n.temas.length),
);

/** Topo e base de cada perfil (sem as variações): se forem os mesmos em todos, a tela diz isso. */
const pontasDeTodos = computed(() => {
    const pares = PERFIS.map((p) => {
        const o = ordemPorNota(notasPorPerfil(props.dados, p.pesos, p.sentidos).total);
        return `${o[0]}|${o[o.length - 1]}`;
    });
    return new Set(pares).size === 1 ? pares[0]!.split('|') : null;
});

function sentidoEmPalavras(id: string, s: string): string {
    const nome = INDICADORES[id]?.nome ?? id;
    const padrao = props.dados.indicadores.find((i) => i.id === id)?.maior_melhor ? 'maior' : 'menor';
    const noPadrao = `no cálculo padrão, ${nome.toLowerCase()} ${padrao} melhora a nota`;
    if (s === 'fora') return `${nome}: neste perfil, não entra na conta (${noPadrao}).`;
    return `${nome}: neste perfil, ${s === 'sobe' ? 'maior' : 'menor'} melhora a nota (${noPadrao}).`;
}

function curto(m: string): boolean {
    const i = infoMandato(props.dados, m);
    return !!i && !i.em_andamento && i.meses < 48;
}

const titulo = ref<HTMLElement | null>(null);
// No celular o resultado fica abaixo dos cartões: depois de um toque ou clique (não das setas,
// para a página não pular enquanto a pessoa percorre a lista), a tela desce até ele.
let rolar = false;
function escolher(id: string): void {
    if (props.escolhido === id) return;
    rolar = true;
    emit('escolher', id);
}
watch(
    () => props.escolhido,
    async (id) => {
        if (!id || !rolar) return;
        rolar = false;
        await nextTick();
        titulo.value?.scrollIntoView?.({ block: 'nearest' });
    },
);

/** Setas movem a escolha entre os perfis, como num grupo de rádio. */
function teclado(e: KeyboardEvent, i: number): void {
    const n = PERFIS.length;
    const destino: Record<string, number> = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1, Home: 0, End: n - 1 };
    if (!(e.key in destino)) return;
    e.preventDefault();
    const j = (destino[e.key]! + n) % n;
    emit('escolher', PERFIS[j]!.id);
    const grupo = (e.currentTarget as HTMLElement).closest('[role="radiogroup"]');
    void nextTick(() => (grupo?.querySelectorAll<HTMLElement>('[role="radio"]')[j])?.focus());
}
</script>

<template>
    <section aria-labelledby="titulo-perfil" data-tutorial="perfil">
        <h2 id="titulo-perfil" class="text-lg font-semibold">Qual destas prioridades combina mais com você?</h2>
        <p class="mt-1 max-w-prose text-[15px]">
            Cada pessoa dá mais valor a umas coisas do que a outras. Escolha o que mais combina com você e veja os mesmos números com essas
            prioridades. Nada é gravado nem enviado.
        </p>

        <div role="radiogroup" aria-labelledby="titulo-perfil" class="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            <button
                v-for="(p, i) in PERFIS"
                :key="p.id"
                type="button"
                role="radio"
                :aria-checked="escolhido === p.id"
                :tabindex="escolhido === p.id || (!escolhido && i === 0) ? 0 : -1"
                class="min-h-14 rounded-xl border p-3 text-left outline-none focus-visible:ring-2 focus-visible:ring-texto focus-visible:ring-offset-2"
                :class="escolhido === p.id ? 'border-texto bg-marca text-marca-texto' : 'border-linha bg-cartao hover:border-texto'"
                @click="escolher(p.id)"
                @keydown="teclado($event, i)"
            >
                <span class="block font-semibold leading-snug">{{ p.titulo }}</span>
                <span class="block text-sm" :class="escolhido === p.id ? '' : 'text-suave'">{{ p.rotulo }}</span>
            </button>
        </div>
        <button v-if="perfil" type="button" class="mt-2 inline-flex min-h-11 items-center text-sm font-medium underline underline-offset-2" @click="emit('escolher', null)">
            Limpar escolha
        </button>

        <!-- só a frase principal é anunciada: o resto o leitor de tela percorre quando quiser -->
        <p class="sr-only" aria-live="polite">
            <template v-if="perfil && resultado">
                {{ perfil.titulo }}: o mandato com resultados mais altos foi {{ resultado.topo }}; o de resultados mais baixos, {{ resultado.base }}.
            </template>
        </p>

        <div>
            <article v-if="perfil && resultado" class="mt-4 space-y-4 rounded-xl border border-linha bg-cartao p-4">
                <h3 ref="titulo" class="font-semibold">Com as prioridades de “{{ perfil.titulo }}”</h3>

                <p class="text-base leading-relaxed">
                    O mandato com resultados mais altos foi <strong>{{ resultado.topo }}</strong>; o de resultados mais baixos,
                    <strong>{{ resultado.base }}</strong>.
                </p>
                <p class="text-[15px]">
                    Os números mostram o que aconteceu durante cada mandato, incluindo crises e preços lá fora, não quanto foi mérito ou culpa de
                    cada governo. Não é recomendação de voto.
                </p>
                <p v-if="pontasDeTodos" class="border-l-2 border-texto pl-3 text-[15px]">
                    Com qualquer um dos {{ PERFIS.length }} perfis, o topo e a base são os mesmos: {{ pontasDeTodos[0] }} e {{ pontasDeTodos[1] }}. O
                    que muda de uma visão para outra é a ordem no meio.
                </p>
                <p class="text-[15px]">
                    <template v-if="resultado.seMantemTopo >= 90">
                        Isso se mantém em {{ resultado.seMantemTopo }} de cada 100 vezes que mudamos um pouco os pesos deste perfil.
                    </template>
                    <template v-else>
                        Isso depende dos detalhes: mudando um pouco os pesos deste perfil, {{ resultado.topo }} fica com os resultados mais altos em
                        {{ resultado.seMantemTopo }} de cada 100 vezes<template v-for="a in resultado.alternativasTopo" :key="a.mandato">, {{ a.mandato }} em {{ a.vezes }}</template>.
                    </template>
                </p>
                <p class="text-[15px]">Comparado com pesos iguais: {{ mudancas }}</p>
                <p v-if="curto(resultado.topo) || curto(resultado.base)" class="text-sm text-suave">
                    {{ [resultado.topo, resultado.base].filter(curto).join(' e ') }}: mandato curto. Em mandatos curtos, um único ano pesa mais, e os
                    números tendem a ficar nas pontas.
                </p>

                <BarrasHorizontais
                    :titulo="`Nota geral com as prioridades de ${perfil.titulo}, por mandato`"
                    :itens="barrasDeNota(dados, resultado.total)"
                    simetrico
                    cabecalho-valor="Nota"
                />

                <div>
                    <h4 class="font-semibold">Por que estes pesos</h4>
                    <p class="mt-1 text-[15px]">{{ perfil.porque }}</p>
                    <dl class="mt-2 space-y-1 text-sm">
                        <div v-for="n in pesosPorNivel" :key="n.v">
                            <dt class="inline font-semibold">{{ n.rotulo }}:</dt>
                            <dd class="inline">{{ n.temas.join(', ') }}.</dd>
                        </div>
                    </dl>
                    <p v-if="perfil.pesos.corrupcao === 3" class="mt-2 text-sm">
                        O peso triplo vai para a corrupção, número que vem de uma pesquisa de opinião de especialistas, com margem de erro grande.
                    </p>
                    <button
                        type="button"
                        class="mt-3 inline-flex min-h-11 items-center rounded-lg border border-texto px-4 text-sm font-medium"
                        @click="emit('ajustar', { ...perfil.pesos })"
                    >
                        Ajustar estes pesos à mão
                    </button>
                    <p v-if="Object.keys(perfil.sentidos).length" class="mt-1 text-xs text-suave">
                        Na escolha à mão, os números que ficam de fora neste perfil voltam a contar como no cálculo padrão.
                    </p>
                </div>

                <div v-if="Object.keys(perfil.sentidos).length">
                    <h4 class="font-semibold">Números que contam de outro jeito neste perfil</h4>
                    <ul class="mt-1 space-y-1 text-[15px]">
                        <li v-for="(s, id) in perfil.sentidos" :key="id">
                            {{ sentidoEmPalavras(String(id), s) }} <SeloIndicador selo="escolha" />
                        </li>
                    </ul>
                </div>

                <div>
                    <h4 class="font-semibold">O que esta visão valoriza e os números não medem</h4>
                    <p class="mt-1 text-[15px]">{{ perfil.foraDosDados }}</p>
                </div>

                <p v-if="leitura.modo === 'analista'" class="text-sm text-suave">
                    Conta: notas z de cada número (com o sentido do perfil), média por tema, média ponderada pelos pesos. Robustez:
                    {{ VARIACOES.toLocaleString('pt-BR') }} variações, cada peso multiplicado por um sorteio entre 0,5 e 1,5 (semente 2026).
                </p>
                <p class="border-t border-linha pt-3 text-sm text-suave">
                    Os perfis são simplificações de correntes de pensamento, escritos com o mesmo cuidado para todas. Cada pessoa pode concordar com
                    partes de vários.
                </p>
            </article>
        </div>
    </section>
</template>

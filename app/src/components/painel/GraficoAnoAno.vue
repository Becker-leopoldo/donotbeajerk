<script setup lang="ts">
/**
 * Ano a ano, com os mandatos ao fundo (revisão de UX, 6): mostra o dado antes de qualquer conta,
 * e deixa ver herança, atraso e choques. Eventos externos são a mesma lista para todos os mandatos.
 * Duas séries (mudança de pesquisa) se distinguem por traço (cheio/tracejado) e legenda, não por cor.
 */
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import type { Dados, Serie } from '@/types';
import { numero, periodo } from '@/lib/formato';
import { EVENTOS } from '@/conteudo/textos';

const props = defineProps<{ dados: Dados; series: Serie[]; quebra?: number; titulo: string; casas?: number }>();

const caixa = ref<HTMLElement | null>(null);
const largura = ref(640);
const emTabela = ref(false);
let ro: ResizeObserver | undefined;

onMounted(() => {
    if (!caixa.value) return;
    largura.value = caixa.value.clientWidth || 640;
    ro = new ResizeObserver(() => {
        if (caixa.value) largura.value = caixa.value.clientWidth || largura.value;
    });
    ro.observe(caixa.value);
});
onBeforeUnmount(() => ro?.disconnect());

const ALTURA = 260;
const M = { topo: 28, base: 26, esq: 44, dir: 12 };

const anoDe = (aaaamm: string, fim = false) => Number(aaaamm.slice(0, 4)) + (Number(aaaamm.slice(5, 7)) - (fim ? 0 : 1)) / 12;

const x0 = computed(() => Math.min(2002, ...props.series.flatMap((s) => s.pontos.map((p) => p[0]))));
const x1 = computed(() => Math.max(2027, ...props.series.flatMap((s) => s.pontos.map((p) => p[0] + 1))));
const valores = computed(() => props.series.flatMap((s) => s.pontos.map((p) => p[1])));
// o zero fica sempre visível: cortar o eixo aumentaria as diferenças (revisão de UX, 5.3)
const y0 = computed(() => {
    const min = Math.min(...valores.value);
    const max = Math.max(...valores.value);
    return Math.min(0, min - ((max - min) * 0.1 || 1) * (min < 0 ? 1 : 0));
});
const y1 = computed(() => {
    const min = Math.min(...valores.value);
    const max = Math.max(...valores.value);
    return Math.max(0, max + ((max - min) * 0.1 || 1));
});

const sx = (ano: number) => M.esq + ((ano - x0.value) / (x1.value - x0.value)) * (largura.value - M.esq - M.dir);
// o ponto de um ano fica no meio do ano
const px = (ano: number) => sx(ano + 0.5);
const sy = (v: number) => M.topo + ((y1.value - v) / (y1.value - y0.value)) * (ALTURA - M.topo - M.base);

const ticksY = computed(() => {
    const passo = (y1.value - y0.value) / 4;
    const mag = Math.pow(10, Math.floor(Math.log10(passo)));
    const bonito = [1, 2, 2.5, 5, 10].map((k) => k * mag).find((k) => k >= passo) ?? passo;
    const ini = Math.ceil(y0.value / bonito) * bonito;
    const out: number[] = [];
    for (let v = ini; v <= y1.value + 1e-9; v += bonito) out.push(Number(v.toFixed(6)));
    return out;
});

const ticksX = computed(() => {
    const passo = largura.value < 480 ? 8 : 4;
    const out: number[] = [];
    for (let a = Math.ceil(x0.value / passo) * passo; a < x1.value; a += passo) out.push(a);
    return out;
});

const faixas = computed(() =>
    props.dados.mandatos.map((m, i) => {
        const a = sx(anoDe(m.inicio));
        const b = sx(anoDe(m.fim, true));
        return { m: m.mandato, i: i + 1, a, b, sombra: i % 2 === 0, cabeNome: b - a > m.mandato.length * 7.5 + 6 };
    }),
);
const usaNumeros = computed(() => faixas.value.some((f) => !f.cabeNome));
const numerados = computed(() => faixas.value.filter((f) => !f.cabeNome));

const linha = (pts: [number, number][]) => pts.map((p, i) => `${i ? 'L' : 'M'}${px(p[0]).toFixed(1)},${sy(p[1]).toFixed(1)}`).join(' ');

// Com duas pesquisas, a antiga segue depois da mudança só para comparar: em cinza claro, para
// não parecer que há dois números oficiais ao mesmo tempo.
const caminhos = computed(() =>
    props.series.map((s, k) => {
        const corta = k === 0 && props.series.length > 1 && props.quebra != null;
        const antes = corta ? s.pontos.filter((p) => p[0] <= props.quebra!) : s.pontos;
        const depois = corta ? s.pontos.filter((p) => p[0] >= props.quebra! - 1) : [];
        return { nome: s.nome, tracejado: k > 0, d: linha(antes), dDepois: depois.length > 1 ? linha(depois) : '', pontos: antes };
    }),
);
const temSobra = computed(() => caminhos.value.some((c) => c.dDepois));

const eventos = computed(() => EVENTOS.map((e, i) => ({ ...e, letra: String.fromCharCode(65 + i), x: sx(e.inicio) })));

const anosTabela = computed(() => [...new Set(props.series.flatMap((s) => s.pontos.map((p) => p[0])))].sort((a, b) => a - b));
function valorEm(s: Serie, ano: number): string {
    const p = s.pontos.find((q) => q[0] === ano);
    return p ? numero(p[1], props.casas ?? 2) : '–';
}
function anoTexto(a: number): string {
    return Number.isInteger(a) ? String(a) : `${Math.floor(a)} (mês ${Math.round((a % 1) * 12) + 1})`;
}

const resumo = computed(
    () =>
        `${props.titulo}. ` +
        props.series
            .map((s) => {
                const p0 = s.pontos[0];
                const p1 = s.pontos[s.pontos.length - 1];
                return p0 && p1 ? `${s.nome}: ${numero(p0[1])} em ${Math.floor(p0[0])} e ${numero(p1[1])} em ${Math.floor(p1[0])}` : s.nome;
            })
            .join('. '),
);
</script>

<template>
    <figure ref="caixa" class="m-0">
        <template v-if="!emTabela">
            <svg :width="largura" :height="ALTURA" role="img" :aria-label="resumo" class="block max-w-full">
                <!-- mandatos ao fundo -->
                <g>
                    <rect
                        v-for="f in faixas"
                        :key="f.m"
                        :x="f.a"
                        :y="M.topo - 14"
                        :width="Math.max(0, f.b - f.a)"
                        :height="ALTURA - M.topo - M.base + 14"
                        :style="{ fill: f.sombra ? 'var(--grade)' : 'transparent' }"
                    />
                    <text v-for="f in faixas" :key="'t' + f.m" :x="(f.a + f.b) / 2" :y="M.topo - 4" text-anchor="middle" font-size="12">
                        {{ f.cabeNome ? f.m : f.i }}
                    </text>
                </g>
                <!-- grade e eixo y -->
                <g>
                    <template v-for="t in ticksY" :key="'y' + t">
                        <line :x1="M.esq" :x2="largura - M.dir" :y1="sy(t)" :y2="sy(t)" style="stroke: var(--linha)" stroke-width="1" />
                        <text :x="M.esq - 6" :y="sy(t)" dy="0.35em" text-anchor="end" font-size="12">{{ numero(t, Math.abs(t) < 10 && !Number.isInteger(t) ? 1 : 0) }}</text>
                    </template>
                    <line v-if="y0 < 0 && y1 > 0" :x1="M.esq" :x2="largura - M.dir" :y1="sy(0)" :y2="sy(0)" style="stroke: var(--eixo)" stroke-width="1.5" />
                    <text v-for="a in ticksX" :key="'x' + a" :x="sx(a)" :y="ALTURA - 8" text-anchor="middle" font-size="12">{{ a }}</text>
                </g>
                <!-- eventos (mesma lista para todos) -->
                <g>
                    <template v-for="e in eventos" :key="e.letra">
                        <line :x1="e.x" :x2="e.x" :y1="M.topo" :y2="ALTURA - M.base" style="stroke: var(--eixo)" stroke-dasharray="1 3" />
                        <text :x="e.x + 3" :y="ALTURA - M.base - 4" font-size="12">{{ e.letra }}</text>
                    </template>
                    <template v-if="quebra">
                        <line :x1="sx(quebra)" :x2="sx(quebra)" :y1="M.topo" :y2="ALTURA - M.base" style="stroke: var(--texto)" stroke-dasharray="5 3" stroke-width="1.5" />
                        <text :x="sx(quebra) + 4" :y="M.topo + 10" font-size="12" class="forte">mudou a pesquisa</text>
                    </template>
                </g>
                <!-- séries -->
                <g>
                    <template v-for="c in caminhos" :key="c.nome">
                        <path v-if="c.dDepois" :d="c.dDepois" fill="none" style="stroke: var(--g2)" stroke-width="1.5" />
                        <path :d="c.d" fill="none" style="stroke: var(--linha-dado)" stroke-width="2" :stroke-dasharray="c.tracejado ? '6 4' : undefined" />
                        <circle
                            v-for="p in c.pontos"
                            :key="p[0]"
                            :cx="px(p[0])"
                            :cy="sy(p[1])"
                            r="3"
                            :style="{ fill: c.tracejado ? 'var(--cartao)' : 'var(--linha-dado)', stroke: 'var(--linha-dado)' }"
                            stroke-width="1.5"
                        />
                    </template>
                </g>
            </svg>
            <ul class="mt-2 space-y-1 text-xs text-suave">
                <li v-for="c in caminhos" :key="c.nome" class="flex items-center gap-2">
                    <svg width="28" height="8" aria-hidden="true"><line x1="0" x2="28" y1="4" y2="4" style="stroke: var(--linha-dado)" stroke-width="2" :stroke-dasharray="c.tracejado ? '6 4' : undefined" /></svg>
                    {{ c.nome }}
                </li>
                <li v-if="temSobra" class="flex items-center gap-2">
                    <svg width="28" height="8" aria-hidden="true"><line x1="0" x2="28" y1="4" y2="4" style="stroke: var(--g2)" stroke-width="1.5" /></svg>
                    Linha cinza clara: a pesquisa antiga depois da mudança, para comparar com a nova. Qual pesquisa entra em cada mandato está descrito acima.
                </li>
                <li>Faixas cinza alternadas: mandatos<template v-if="usaNumeros">
                        ({{ numerados.map((f) => `${f.i} = ${f.m}`).join(', ') }})</template
                    >.</li>
                <li>Linhas pontilhadas: {{ eventos.map((e) => `${e.letra} = ${e.texto} (${periodo(String(e.inicio), String(e.fim))})`).join('; ') }}.</li>
            </ul>
        </template>
        <div v-else class="overflow-x-auto">
            <table class="w-full text-sm tabular-nums">
                <caption class="pb-2 text-left text-suave">{{ titulo }}</caption>
                <thead>
                    <tr class="border-b border-linha">
                        <th scope="col" class="py-2 text-left font-medium">Ano</th>
                        <th v-for="s in series" :key="s.nome" scope="col" class="py-2 text-right font-medium">{{ s.nome }}</th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="a in anosTabela" :key="a" class="border-b border-linha">
                        <th scope="row" class="py-1.5 text-left font-normal">{{ anoTexto(a) }}</th>
                        <td v-for="s in series" :key="s.nome" class="py-1.5 text-right">{{ valorEm(s, a) }}</td>
                    </tr>
                </tbody>
            </table>
        </div>
        <button type="button" class="mt-2 min-h-10 rounded-lg px-2 text-sm text-suave underline underline-offset-2 hover:text-texto" :aria-pressed="emTabela" @click="emTabela = !emTabela">
            {{ emTabela ? 'Ver como gráfico' : 'Ver como tabela' }}
        </button>
    </figure>
</template>

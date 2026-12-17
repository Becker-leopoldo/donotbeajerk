<script setup lang="ts">
/**
 * Mandala dos 10 temas de um mandato (gráfico em teia). Cada ponta é um tema; quanto mais para fora,
 * mais acima da média do período. O círculo escuro é a média (zero). Opcional: outro mandato por cima,
 * tracejado, para comparar. As notas estão também nas barras e na tabela da mesma tela.
 */
import { computed } from 'vue';
import type { Dados } from '@/types';
import { CENTRO, LIMITE_MANDALA, pontoDaMandala, RAIO, rotuloDaMandala } from '@/lib/mandala';
import { faixaDaNota, notaEmPalavras, type Faixa } from '@/lib/formato';

const props = defineProps<{
    dados: Dados;
    nome: string;
    valores: Record<string, number | null>;
    comparar?: { nome: string; valores: Record<string, number | null> } | null;
}>();

/** Nome curto de cada tema, em até duas linhas, para caber em volta da mandala no celular. */
const CURTO: Record<string, string[]> = {
    crescimento: ['Crescimento'],
    inflacao: ['Inflação'],
    fiscal: ['Contas do', 'governo'],
    emprego: ['Emprego'],
    social: ['Pobreza e', 'desigualdade'],
    estado: ['Peso do', 'Estado'],
    corrupcao: ['Corrupção'],
    saude_educacao: ['Saúde e', 'educação'],
    poder_compra: ['Salário', 'mínimo'],
    seguranca: ['Homicídios'],
};

// Na mandala a distância do centro já diz o quanto; a cor do ponto diz só o lado (tons fortes,
// para o ponto aparecer também no modo escuro).
const COR: Record<Faixa, string> = {
    'bem-abaixo': 'var(--laranja-2)',
    abaixo: 'var(--laranja-2)',
    perto: 'var(--eixo)',
    acima: 'var(--azul-2)',
    'bem-acima': 'var(--azul-2)',
};

const temas = computed(() => props.dados.pilares.map((p) => p.id));
const n = computed(() => temas.value.length);

const poligono = (vs: Record<string, number | null>) =>
    temas.value
        .map((t, i) => {
            const p = pontoDaMandala(vs[t] ?? 0, i, n.value);
            return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
        })
        .join(' ');

const pontos = computed(() =>
    temas.value.map((t, i) => {
        const v = props.valores[t] ?? null;
        return { t, v, ...pontoDaMandala(v ?? 0, i, n.value), cor: v == null ? 'var(--eixo)' : COR[faixaDaNota(v)] };
    }),
);

const aneis = [-2, -1, 1, 2].map((z) => ({ z, r: ((z + LIMITE_MANDALA) / (2 * LIMITE_MANDALA)) * RAIO }));
const rMedia = RAIO / 2;

const descricao = computed(
    () =>
        `Mandala dos temas de ${props.nome}: ` +
        props.dados.pilares.map((p) => `${CURTO[p.id]?.join(' ') ?? p.pilar}, ${notaEmPalavras(props.valores[p.id] ?? null)}`).join('; ') +
        '.',
);
</script>

<template>
    <figure class="m-0">
        <svg viewBox="-55 -10 510 420" class="mx-auto block w-full max-w-[30rem]" role="img" :aria-label="descricao">
            <!-- anéis de referência e o círculo da média -->
            <circle v-for="a in aneis" :key="a.z" :cx="CENTRO" :cy="CENTRO" :r="a.r" fill="none" style="stroke: var(--grade)" stroke-width="1" />
            <circle data-media :cx="CENTRO" :cy="CENTRO" :r="rMedia" fill="none" style="stroke: var(--texto)" stroke-width="1.5" />
            <!-- eixos e nomes dos temas -->
            <g v-for="(t, i) in temas" :key="t" data-eixo>
                <line
                    :x1="CENTRO"
                    :y1="CENTRO"
                    :x2="pontoDaMandala(LIMITE_MANDALA, i, n).x"
                    :y2="pontoDaMandala(LIMITE_MANDALA, i, n).y"
                    style="stroke: var(--grade)"
                    stroke-width="1"
                />
                <text
                    :x="rotuloDaMandala(i, n).x"
                    :y="rotuloDaMandala(i, n).y - ((CURTO[t]?.length ?? 1) - 1) * 6"
                    :text-anchor="rotuloDaMandala(i, n).ancora"
                    dominant-baseline="middle"
                    class="text-[13px]"
                    style="fill: var(--texto)"
                >
                    <tspan v-for="(l, k) in CURTO[t] ?? [t]" :key="k" :x="rotuloDaMandala(i, n).x" :dy="k === 0 ? 0 : 13">{{ l }}</tspan>
                </text>
            </g>
            <!-- mandato comparado: tracejado, sem preenchimento -->
            <polygon
                v-if="comparar"
                data-comparado
                :points="poligono(comparar.valores)"
                fill="none"
                style="stroke: var(--texto)"
                stroke-width="1.5"
                stroke-dasharray="5 4"
            />
            <!-- este mandato -->
            <polygon :points="poligono(valores)" style="fill: var(--azul-2); fill-opacity: 0.12; stroke: var(--azul-2)" stroke-width="2" />
            <circle
                v-for="p in pontos"
                :key="p.t"
                data-ponto
                :cx="p.x"
                :cy="p.y"
                r="5.5"
                :style="{ fill: p.cor, stroke: 'var(--cartao)' }"
                stroke-width="2"
            />
        </svg>
        <figcaption class="mt-1 flex flex-wrap justify-center gap-x-4 gap-y-1 text-sm">
            <span class="inline-flex items-center gap-1.5">
                <svg width="22" height="10" aria-hidden="true"><line x1="0" x2="22" y1="5" y2="5" style="stroke: var(--azul-2)" stroke-width="2" /></svg>
                {{ nome }}
            </span>
            <span v-if="comparar" class="inline-flex items-center gap-1.5">
                <svg width="22" height="10" aria-hidden="true"><line x1="0" x2="22" y1="5" y2="5" style="stroke: var(--texto)" stroke-width="1.5" stroke-dasharray="5 4" /></svg>
                {{ comparar.nome }}
            </span>
            <span class="inline-flex items-center gap-1.5">
                <svg width="14" height="14" aria-hidden="true"><circle cx="7" cy="7" r="6" fill="none" style="stroke: var(--texto)" stroke-width="1.5" /></svg>
                média do período
            </span>
            <span class="inline-flex items-center gap-1.5">
                <svg width="12" height="12" aria-hidden="true"><circle cx="6" cy="6" r="5" style="fill: var(--azul-2)" /></svg> acima
                <svg width="12" height="12" aria-hidden="true"><circle cx="6" cy="6" r="5" style="fill: var(--laranja-2)" /></svg> abaixo
                <svg width="12" height="12" aria-hidden="true"><circle cx="6" cy="6" r="5" style="fill: var(--eixo)" /></svg> perto
            </span>
        </figcaption>
    </figure>
</template>

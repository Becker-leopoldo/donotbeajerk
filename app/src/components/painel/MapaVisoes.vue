<script setup lang="ts">
/**
 * Mapa das correntes em dois eixos: economia (mais Estado ← → mais mercado) e costumes
 * (mais mudança embaixo, mais tradição em cima). Pontos numerados, todos da mesma cor (nenhum
 * lado ganha cor própria); os nomes ficam na legenda, em texto do tamanho normal, na mesma ordem
 * dos cartões. "Você" (resultado do quiz) tem marca e nome próprios.
 */
import { CORRENTES_EM_ORDEM } from '@/conteudo/visoes';

withDefaults(defineProps<{ voce?: { x: number; y: number } | null; legenda?: boolean }>(), { voce: null, legenda: true });

const CX = 180;
const CY = 150;
const RX = 150;
const RY = 125;
const px = (x: number) => CX + x * RX;
const py = (y: number) => CY - y * RY;
</script>

<template>
    <figure class="m-0">
        <svg
            data-mapa-visoes
            viewBox="0 0 360 340"
            class="mx-auto block w-full max-w-[28rem]"
            role="img"
            :aria-label="`Mapa das correntes em dois eixos. Da esquerda para a direita: mais Estado ou mais mercado na economia. De baixo para cima: mais mudança ou mais tradição nos costumes. Os números correspondem à lista abaixo do mapa.${voce ? ' O círculo azul marca o seu resultado.' : ''}`"
        >
            <rect :x="CX - RX" :y="CY - RY" :width="2 * RX" :height="2 * RY" fill="none" style="stroke: var(--grade)" />
            <line :x1="CX - RX" :x2="CX + RX" :y1="CY" :y2="CY" style="stroke: var(--eixo)" stroke-width="1.5" />
            <line :x1="CX" :x2="CX" :y1="CY - RY" :y2="CY + RY" style="stroke: var(--eixo)" stroke-width="1.5" />
            <text :x="CX" :y="CY - RY - 8" text-anchor="middle" class="text-[14px]" style="fill: var(--suave)">↑ mais tradição</text>
            <text :x="CX - RX" :y="CY + RY + 40" class="text-[14px]" style="fill: var(--suave)">
                <tspan>← mais Estado</tspan><tspan :x="CX - RX" dy="16">(esquerda)</tspan>
            </text>
            <text :x="CX + RX" :y="CY + RY + 40" text-anchor="end" class="text-[14px]" style="fill: var(--suave)">
                <tspan>mais mercado →</tspan><tspan :x="CX + RX" dy="16">(direita)</tspan>
            </text>
            <text :x="CX" :y="CY + RY + 18" text-anchor="middle" class="text-[14px]" style="fill: var(--suave)">↓ mais mudança</text>
            <g v-for="(c, i) in CORRENTES_EM_ORDEM" :key="c.id">
                <circle data-ponto-corrente :cx="px(c.x)" :cy="py(c.y)" r="11" style="fill: var(--texto)" />
                <text :x="px(c.x)" :y="py(c.y)" text-anchor="middle" dominant-baseline="central" class="text-[14px] font-semibold" style="fill: var(--cartao)">
                    {{ i + 1 }}
                </text>
            </g>
            <g v-if="voce" data-voce>
                <circle :cx="px(voce.x)" :cy="py(voce.y)" r="16" fill="none" style="stroke: var(--azul-2)" stroke-width="3.5" />
                <text
                    :x="px(voce.x)"
                    :y="py(voce.y) + (voce.y > 0.6 ? 30 : -24)"
                    text-anchor="middle"
                    paint-order="stroke"
                    stroke-width="5"
                    stroke-linejoin="round"
                    class="text-[15px] font-semibold"
                    style="fill: var(--azul-2); stroke: var(--cartao)"
                >
                    Você
                </text>
            </g>
        </svg>
        <figcaption class="mt-2">
            <ol v-if="legenda" data-legenda-mapa class="grid grid-cols-1 gap-x-4 gap-y-1 text-[15px] min-[400px]:grid-cols-2 sm:grid-cols-3">
                <li v-for="(c, i) in CORRENTES_EM_ORDEM" :key="c.id" class="flex items-center gap-2">
                    <span aria-hidden="true" class="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-texto text-xs font-semibold text-cartao">{{ i + 1 }}</span>
                    <span>{{ c.nome }}</span>
                </li>
            </ol>
            <p class="mt-2 text-sm text-suave">Posições aproximadas: dentro de cada corrente há muita variação.</p>
        </figcaption>
    </figure>
</template>

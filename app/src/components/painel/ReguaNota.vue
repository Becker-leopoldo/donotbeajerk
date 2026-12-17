<script setup lang="ts">
/** Régua da nota: zero no meio ("média do período") e as cinco zonas com os cortes declarados. */
import { CORTES } from '@/lib/formato';
import { leitura } from '@/lib/modo';

const zonas = [
    { de: -2, ate: -CORTES.bem, rotulo: 'bem abaixo', cor: 'bg-laranja-2' },
    { de: -CORTES.bem, ate: -CORTES.perto, rotulo: 'abaixo', cor: 'bg-laranja-1' },
    { de: -CORTES.perto, ate: CORTES.perto, rotulo: 'perto da média', cor: 'bg-perto' },
    { de: CORTES.perto, ate: CORTES.bem, rotulo: 'acima', cor: 'bg-azul-1' },
    { de: CORTES.bem, ate: 2, rotulo: 'bem acima', cor: 'bg-azul-2' },
];
const pos = (v: number) => ((v + 2) / 4) * 100;
</script>

<template>
    <figure class="m-0" data-tutorial="regua">
        <div class="relative mb-1 h-4 text-[11px] leading-none text-suave sm:text-xs" aria-hidden="true">
            <span class="absolute -translate-x-1/2" :style="{ left: `${pos(-0.5)}%` }">abaixo</span>
            <span class="absolute left-1/2 -translate-x-1/2">perto</span>
            <span class="absolute -translate-x-1/2" :style="{ left: `${pos(0.5)}%` }">acima</span>
        </div>
        <div
            class="relative h-5 overflow-hidden rounded border border-borda-dado"
            role="img"
            aria-label="Régua da nota, de menos 2 a mais 2. Zero é a média do período. De menos 0,25 a mais 0,25: perto da média. Até 0,75 para cima ou para baixo: acima ou abaixo. Além disso: bem acima ou bem abaixo."
        >
            <div v-for="z in zonas" :key="z.rotulo" class="absolute inset-y-0" :class="z.cor" :style="{ left: `${pos(z.de)}%`, width: `${pos(z.ate) - pos(z.de)}%` }"></div>
            <div class="absolute inset-y-0 left-1/2 border-l-2 border-texto"></div>
        </div>
        <div class="relative mt-1 h-10 text-[11px] leading-tight text-suave sm:text-xs" aria-hidden="true">
            <span class="absolute left-0">▼ bem abaixo</span>
            <span class="absolute left-1/2 -translate-x-1/2 text-center font-medium text-texto">0 = média<br />do período</span>
            <span class="absolute right-0 text-right">bem acima ▲</span>
        </div>
        <figcaption class="text-sm text-suave">
            Azul: acima da média; laranja: abaixo; cinza: perto. Nota acima de zero quer dizer "acima da média deste período, pelo critério de cada número", não "bom". Abaixo de zero quer dizer
            "abaixo da média deste período", não "ruim".<template v-if="leitura.modo === 'analista'"> Os cortes (0,25 e 0,75) também são uma escolha.</template>
        </figcaption>
    </figure>
</template>

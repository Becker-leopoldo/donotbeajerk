<script setup lang="ts">
/**
 * Em quantos % dos sorteios de pesos cada mandato ficou em cada posição. É uma tabela de verdade
 * (lê bem no leitor de tela); o tom de azul da célula só reforça o número escrito.
 */
import { computed } from 'vue';
import type { Dados } from '@/types';
import { numero } from '@/lib/formato';
import { rotuloMandato } from '@/lib/dados';

const props = defineProps<{ dados: Dados }>();
const pos = [1, 2, 3, 4, 5, 6, 7];
const linhas = computed(() => props.dados.mandatos.map((m) => ({ m: m.mandato, f: props.dados.sorteio_pesos.frequencia[m.mandato] ?? [] })));

function tom(v: number): string {
    if (v >= 50) return 'bg-azul-2 text-sobre-forte';
    if (v >= 10) return 'bg-azul-1';
    if (v >= 1) return 'bg-perto';
    return '';
}
</script>

<template>
    <!-- celular: uma linha por mandato, só as posições com 1% ou mais (a tabela larga não cabe em 390 px) -->
    <div class="md:hidden">
        <p class="pb-2 text-sm text-suave">
            Em quantos % dos {{ numero(dados.sorteio_pesos.n, 0) }} sorteios de pesos cada mandato ficou em cada posição (1ª = nota geral mais
            alta). Posições com menos de 1% não aparecem.
        </p>
        <ul class="divide-y divide-linha">
            <li v-for="l in linhas" :key="l.m" class="py-2">
                <p class="text-[15px] font-medium">{{ rotuloMandato(dados, l.m) }}</p>
                <p class="text-sm tabular-nums">
                    {{
                        l.f
                            .map((v, i) => ({ v, p: i + 1 }))
                            .filter((x) => x.v >= 1)
                            .map((x) => `${x.p}ª: ${numero(x.v, 0)}%`)
                            .join(' · ')
                    }}
                </p>
            </li>
        </ul>
    </div>
    <div class="hidden overflow-x-auto md:block">
        <table class="w-full min-w-[34rem] border-collapse text-sm tabular-nums">
            <caption class="pb-2 text-left text-suave">
                Em quantos % dos {{ numero(dados.sorteio_pesos.n, 0) }} sorteios de pesos cada mandato ficou em cada posição (1ª = nota geral
                mais alta). Mandatos em ordem de data.
            </caption>
            <thead>
                <tr>
                    <th scope="col" class="py-2 pr-2 text-left font-medium">Mandato</th>
                    <th v-for="p in pos" :key="p" scope="col" class="w-14 py-2 text-center font-medium">{{ p }}ª</th>
                </tr>
            </thead>
            <tbody>
                <tr v-for="l in linhas" :key="l.m" class="border-t border-linha">
                    <th scope="row" class="py-2 pr-2 text-left font-normal">{{ rotuloMandato(dados, l.m) }}</th>
                    <td v-for="(v, i) in l.f" :key="i" class="border border-cartao text-center" :class="tom(v)">
                        {{ v < 0.5 ? '–' : `${numero(v, 0)}%` }}
                    </td>
                </tr>
            </tbody>
        </table>
    </div>
</template>

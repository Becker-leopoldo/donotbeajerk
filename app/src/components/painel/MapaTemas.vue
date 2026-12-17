<script setup lang="ts">
/**
 * Mapa dos 10 temas × 7 mandatos. Tabela real: a cor diz a faixa (azul acima da média, laranja abaixo), o símbolo
 * e o número dizem o sentido. No celular, o nome do tema ocupa uma linha e as 7 notas vêm logo
 * abaixo, com os mandatos escritos na vertical no cabeçalho: cabe em 390 px sem rolar de lado.
 */
import { RouterLink } from 'vue-router';
import type { Dados } from '@/types';
import { comSinal, falado, faixaDaNota, periodo, simbolo, type Faixa } from '@/lib/formato';
import { PILARES } from '@/conteudo/textos';

defineProps<{ dados: Dados }>();

const TOM: Record<Faixa, string> = {
    'bem-abaixo': 'bg-laranja-2 text-sobre-forte',
    abaixo: 'bg-laranja-1',
    perto: 'bg-perto',
    acima: 'bg-azul-1',
    'bem-acima': 'bg-azul-2 text-sobre-forte',
};
const linhas = (d: Dados) => [
    ...d.pilares.map((p) => ({ id: p.id, nome: PILARES[p.id]?.nome ?? p.pilar, valores: p.valores, link: `/temas/${p.id}` })),
    { id: 'geral', nome: 'Nota geral', valores: d.total, link: '' },
];
const idCol = (i: number) => `mapa-cel-m${i}`;
const tom = (v: number | null | undefined) => (v == null ? '' : TOM[faixaDaNota(v)]);
</script>

<template>
    <!-- celular -->
    <div class="md:hidden" data-mapa="celular">
        <table class="w-full table-fixed border-collapse text-xs tabular-nums">
            <caption class="pb-2 text-left text-sm text-suave">
                Nota de cada tema por mandato. Zero é a média do período; azul é acima da média, laranja abaixo, e quanto mais forte, mais longe.
            </caption>
            <thead>
                <tr>
                    <th
                        v-for="(m, i) in dados.mandatos"
                        :id="idCol(i)"
                        :key="m.mandato"
                        scope="col"
                        class="h-24 px-0.5 pb-1 align-bottom font-medium"
                    >
                        <span class="inline-block rotate-180 whitespace-nowrap text-left [writing-mode:vertical-rl]">{{ m.mandato }}</span>
                    </th>
                </tr>
            </thead>
            <tbody v-for="l in linhas(dados)" :key="l.id" :class="l.id === 'geral' ? 'border-t-2 border-texto' : 'border-t border-linha'">
                <tr>
                    <th :id="`mapa-cel-t-${l.id}`" scope="rowgroup" :colspan="dados.mandatos.length" class="pt-2 pb-1 text-left text-sm" :class="l.id === 'geral' ? 'font-semibold' : 'font-normal'">
                        <RouterLink v-if="l.link" :to="l.link" class="inline-flex min-h-10 items-center underline-offset-2 hover:underline">{{ l.nome }}</RouterLink>
                        <template v-else>{{ l.nome }}</template>
                    </th>
                </tr>
                <tr data-notas>
                    <td
                        v-for="(m, i) in dados.mandatos"
                        :key="m.mandato"
                        :headers="`${idCol(i)} mapa-cel-t-${l.id}`"
                        class="h-10 border-2 border-cartao text-center"
                        :class="[tom(l.valores[m.mandato]), l.id === 'geral' ? 'font-semibold' : '']"
                        :aria-label="`${m.mandato}: ${falado(l.valores[m.mandato])}`"
                    >
                        <span aria-hidden="true">{{ comSinal(l.valores[m.mandato], 1) }}</span>
                    </td>
                </tr>
            </tbody>
        </table>
        <p class="mt-2 text-xs text-suave">Toque no nome de um tema para ver os números dele.</p>
    </div>
    <!-- tablet e desktop -->
    <div class="hidden overflow-x-auto md:block">
        <table class="w-full border-collapse text-sm tabular-nums">
            <caption class="pb-2 text-left text-suave">
                Nota de cada tema por mandato. Zero é a média do período; ▲ azul acima, ▼ laranja abaixo, ● cinza perto da média.
            </caption>
            <thead>
                <tr>
                    <th scope="col" class="py-2 pr-2 text-left font-medium">Tema</th>
                    <th v-for="m in dados.mandatos" :key="m.mandato" scope="col" class="px-1 py-2 text-center font-medium leading-tight">
                        {{ m.mandato }}<br /><span class="text-xs font-normal text-suave">{{ periodo(m.inicio, m.fim) }}</span>
                    </th>
                </tr>
            </thead>
            <tbody>
                <tr v-for="p in dados.pilares" :key="p.id" class="border-t border-linha">
                    <th scope="row" class="py-1.5 pr-2 text-left font-normal">
                        <RouterLink :to="`/temas/${p.id}`" class="hover:underline">{{ PILARES[p.id]?.nome ?? p.pilar }}</RouterLink>
                    </th>
                    <td
                        v-for="m in dados.mandatos"
                        :key="m.mandato"
                        class="border border-cartao px-1 py-1.5 text-center"
                        :class="tom(p.valores[m.mandato])"
                        :aria-label="`${m.mandato}: ${falado(p.valores[m.mandato])}`"
                    >
                        <span aria-hidden="true">{{ simbolo(p.valores[m.mandato] ?? null) }} {{ comSinal(p.valores[m.mandato]) }}</span>
                    </td>
                </tr>
                <tr class="border-t-2 border-texto font-semibold">
                    <th scope="row" class="py-1.5 pr-2 text-left">Nota geral</th>
                    <td
                        v-for="m in dados.mandatos"
                        :key="m.mandato"
                        class="border border-cartao px-1 py-1.5 text-center"
                        :class="tom(dados.total[m.mandato])"
                        :aria-label="`${m.mandato}: ${falado(dados.total[m.mandato])}`"
                    >
                        <span aria-hidden="true">{{ simbolo(dados.total[m.mandato] ?? null) }} {{ comSinal(dados.total[m.mandato]) }}</span>
                    </td>
                </tr>
            </tbody>
        </table>
    </div>
</template>

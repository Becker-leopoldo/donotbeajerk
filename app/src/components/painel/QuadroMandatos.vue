<script setup lang="ts">
/**
 * Quadro do Início: os 10 temas × os 7 mandatos numa olhada só. Cada quadradinho compara o mandato
 * com a média dos 7 naquele tema e diz isso em palavras; a cor e o
 * símbolo repetem a mesma informação, para ninguém depender só da cor. Tocar leva ao tema.
 * Mandato curto ou em andamento leva *; tema em que "a favor" é escolha de valor leva ◆.
 * No celular, o nome do tema fica numa linha e os 7 quadradinhos logo abaixo, com os nomes dos
 * mandatos fixos no alto ao rolar: cabe em 360 px.
 */
import { RouterLink } from 'vue-router';
import IconeTema from './IconeTema.vue';
import type { Dados, Mandato } from '@/types';
import { PILARES, selosDoTema } from '@/conteudo/textos';
import { slug } from '@/lib/dados';
import { faixaDaNota, notaEmPalavras, periodo, simbolo, type Faixa } from '@/lib/formato';

const props = defineProps<{ dados: Dados }>();

const TOM: Record<Faixa, string> = {
    'bem-abaixo': 'bg-laranja-2 text-sobre-forte',
    abaixo: 'bg-laranja-1',
    perto: 'bg-perto',
    acima: 'bg-azul-1',
    'bem-acima': 'bg-azul-2 text-sobre-forte',
};
const PALAVRA: Record<Faixa, string> = { 'bem-abaixo': 'abaixo', abaixo: 'abaixo', perto: 'média', acima: 'acima', 'bem-acima': 'acima' };

const LEGENDA = [
    { simbolo: '▲▲', texto: 'bem acima', tom: TOM['bem-acima'] },
    { simbolo: '▲', texto: 'acima', tom: TOM.acima },
    { simbolo: '●', texto: 'na média', tom: TOM.perto },
    { simbolo: '▼', texto: 'abaixo', tom: TOM.abaixo },
    { simbolo: '▼▼', texto: 'bem abaixo', tom: TOM['bem-abaixo'] },
];

interface Linha {
    id: string;
    curto: string;
    nome: string;
    link: string;
    escolha: boolean;
    valores: Record<string, number | null>;
}
const linhas = (d: Dados): Linha[] => [
    ...d.pilares.map((p) => ({
        id: p.id,
        curto: PILARES[p.id]?.curto ?? p.pilar,
        nome: PILARES[p.id]?.nome ?? p.pilar,
        link: `/temas/${p.id}`,
        escolha: selosDoTema(p.id, p.indicadores).some((x) => x.selo === 'escolha'),
        valores: p.valores,
    })),
    { id: 'geral', curto: 'No geral', nome: 'Nota geral (média dos 10 temas)', link: '/mandatos', escolha: false, valores: d.total },
];

/** Mandato curto (menos de 48 meses) ou ainda em andamento: compara com menos tempo. */
const curto = (m: Mandato) => m.em_andamento || m.meses < 48;
const notaCurto = (m: Mandato) => (m.em_andamento ? `${m.mandato}, em andamento` : `${m.mandato}, ${m.meses} meses`);
const mandatosCurtos = () => props.dados.mandatos.filter(curto);

const faixa = (v: number | null | undefined): Faixa | null => (v == null || Number.isNaN(v) ? null : faixaDaNota(v));
const tom = (v: number | null | undefined) => {
    const f = faixa(v);
    return f ? TOM[f] : 'bg-cartao';
};
const conteudo = (v: number | null | undefined) => {
    const f = faixa(v);
    if (!f) return { simbolo: '–', texto: 'sem dado' };
    return { simbolo: simbolo(v ?? null), texto: PALAVRA[f] };
};
const rotulo = (m: Mandato, l: Linha) =>
    `${m.mandato}${curto(m) ? ` (${m.em_andamento ? 'em andamento' : `${m.meses} meses`})` : ''}, ${l.nome}: ${notaEmPalavras(l.valores[m.mandato] ?? null)}. Abrir o tema.`;
</script>

<template>
    <figure class="m-0" data-tutorial="quadro">
        <ul class="mb-3 flex flex-wrap gap-x-4 gap-y-1 text-sm" data-quadro-legenda aria-label="Como ler as cores">
            <li v-for="t in LEGENDA" :key="t.texto" data-tom class="flex items-center gap-1.5 rounded-xl px-2 py-1" :class="t.tom">
                {{ t.simbolo }} {{ t.texto }}
            </li>
            <li class="w-full text-suave">Comparado com a média dos 7 mandatos. O nome do tema diz o que conta a favor.</li>
        </ul>

        <!-- celular: tema numa linha, 7 quadradinhos embaixo; nomes dos mandatos fixos no alto -->
        <table class="w-full table-fixed border-collapse md:hidden" data-quadro="celular">
            <caption class="sr-only">Os 10 temas por mandato, comparados com a média dos 7 mandatos</caption>
            <thead class="sticky top-0 z-10 bg-cartao">
                <tr>
                    <th v-for="m in dados.mandatos" :id="`q-cel-m-${slug(m.mandato)}`" :key="m.mandato" scope="col" class="p-0 align-bottom">
                        <RouterLink
                            :to="`/mandatos/${slug(m.mandato)}`"
                            class="flex min-h-11 items-end justify-center pb-1 text-center text-[10px] font-semibold leading-tight tracking-tight"
                            :aria-label="`Ficha de ${m.mandato}`"
                        >
                            <span>{{ m.mandato }}<span v-if="curto(m)" aria-hidden="true">*</span></span>
                        </RouterLink>
                    </th>
                </tr>
            </thead>
            <tbody v-for="l in linhas(dados)" :key="l.id" data-quadro-linha :class="l.id === 'geral' ? 'border-t-2 border-texto' : ''">
                <tr>
                    <th :id="`q-cel-t-${l.id}`" scope="rowgroup" :colspan="dados.mandatos.length" class="pt-3 pb-1 text-left text-sm font-semibold">
                        <span class="inline-flex items-center gap-2"><IconeTema :tema="l.id" tamanho="p" />{{ l.curto }}</span><span v-if="l.escolha" class="ml-1 font-normal text-suave" title="escolha de valor">◆</span>
                    </th>
                </tr>
                <tr>
                    <td
                        v-for="m in dados.mandatos"
                        :key="m.mandato"
                        :headers="`q-cel-m-${slug(m.mandato)} q-cel-t-${l.id}`"
                        class="border-2 border-cartao p-0"
                    >
                        <RouterLink
                            :to="l.link"
                            data-quadro-celula
                            :aria-label="rotulo(m, l)"
                            class="flex h-11 flex-col items-center justify-center rounded-xl leading-none"
                            :class="tom(l.valores[m.mandato])"
                        >
                            <span aria-hidden="true" class="text-xs">{{ conteudo(l.valores[m.mandato]).simbolo }}</span>
                            <span aria-hidden="true" class="mt-0.5 text-xs font-medium">{{ conteudo(l.valores[m.mandato]).texto }}</span>
                        </RouterLink>
                    </td>
                </tr>
            </tbody>
        </table>

        <!-- tablet e desktop: tema na coluna da esquerda -->
        <table class="hidden w-full table-fixed border-collapse text-sm md:table" data-quadro="largo">
            <caption class="sr-only">Os 10 temas por mandato, comparados com a média dos 7 mandatos</caption>
            <colgroup>
                <col class="w-56" />
            </colgroup>
            <thead>
                <tr>
                    <th scope="col" class="pb-2 text-left font-medium text-suave">Tema</th>
                    <th v-for="m in dados.mandatos" :key="m.mandato" scope="col" class="px-0.5 pb-2 text-center font-semibold leading-tight">
                        <RouterLink :to="`/mandatos/${slug(m.mandato)}`" class="inline-block min-h-10 underline-offset-2 hover:underline">
                            {{ m.mandato }}<span v-if="curto(m)" aria-hidden="true">*</span><br /><span class="text-xs font-normal text-suave">{{
                                periodo(m.inicio, m.fim)
                            }}</span>
                        </RouterLink>
                    </th>
                </tr>
            </thead>
            <tbody>
                <tr v-for="l in linhas(dados)" :key="l.id" data-quadro-linha :class="l.id === 'geral' ? 'border-t-2 border-texto' : ''">
                    <th scope="row" class="py-0.5 pr-2 text-left" :class="l.id === 'geral' ? 'font-semibold' : 'font-normal'">
                        <RouterLink :to="l.link" class="inline-flex items-center gap-2 hover:underline" :title="l.nome"><IconeTema :tema="l.id" tamanho="p" />{{ l.curto }}</RouterLink>
                        <span v-if="l.escolha" class="ml-1 text-suave" title="escolha de valor">◆</span>
                    </th>
                    <td v-for="m in dados.mandatos" :key="m.mandato" class="border-2 border-cartao p-0">
                        <RouterLink
                            :to="l.link"
                            data-quadro-celula
                            :aria-label="rotulo(m, l)"
                            class="flex h-10 items-center justify-center gap-1.5 rounded-xl hover:outline-2 hover:outline-texto"
                            :class="tom(l.valores[m.mandato])"
                        >
                            <span aria-hidden="true" class="text-xs">{{ conteudo(l.valores[m.mandato]).simbolo }}</span>
                            <span aria-hidden="true" class="font-medium">{{ conteudo(l.valores[m.mandato]).texto }}</span>
                        </RouterLink>
                    </td>
                </tr>
            </tbody>
        </table>

        <ul class="mt-3 space-y-1 text-xs text-suave" data-quadro-notas>
            <li>* Período mais curto: {{ mandatosCurtos().map(notaCurto).join('; ') }}. Período curto tende a ficar nas pontas.</li>
            <li>◆ Escolha de valor: nem todo mundo concorda sobre o que conta a favor neste tema. Toque no tema para ver os dois lados.</li>
        </ul>
    </figure>
</template>

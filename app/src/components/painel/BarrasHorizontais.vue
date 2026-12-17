<script setup lang="ts">
/**
 * Barras horizontais a partir do zero, uma linha por mandato, em ordem de data (nunca por nota).
 * A cor diz a faixa: azul acima da média, laranja abaixo, cinza perto; mais forte, mais longe.
 * Valor sempre escrito ao lado (nada só no mouse). "Ver como tabela" troca por uma <table> real.
 */
import { computed, ref, useId } from 'vue';
import type { Faixa } from '@/lib/formato';
import { leitura } from '@/lib/modo';

export interface ItemBarra {
    chave: string;
    rotulo: string;
    sub?: string;
    valor: number | null;
    /** Texto do valor como aparece ao lado da barra ("+0,90", "2,34%"). */
    texto: string;
    /** Texto para leitor de tela e tabela ("mais 0,90"). */
    falado?: string;
    faixa?: Faixa;
    /** Selo curto ao lado do nome ("em andamento"). */
    selo?: string;
}

const props = defineProps<{
    titulo: string;
    itens: ItemBarra[];
    /** Linha de referência (média do período). */
    referencia?: { valor: number; rotulo: string };
    /** Domínio simétrico em volta do zero (notas). */
    simetrico?: boolean;
    cabecalhoValor?: string;
    /** O que quer dizer cada lado do zero ("caiu" / "subiu"). Nas notas (simétrico) já vem preenchido. */
    lados?: { neg: string; pos: string };
}>();

const ladosEfetivos = computed(() => props.lados ?? (props.simetrico ? { neg: 'abaixo da média', pos: 'acima da média' } : undefined));
const temNeg = computed(() => props.itens.some((i) => i.valor != null && i.valor < 0));
const temPos = computed(() => props.itens.some((i) => i.valor != null && i.valor > 0));

// No Simples, uma linha só: o zero, de onde a barra parte. A linha da média, junto, fazia barra de
// "caiu" parecer "subiu" (revisão de UX de 12/2026); ela fica no Analista.
const mostraReferencia = computed(() => !!props.referencia && leitura.modo === 'analista');

const emTabela = ref(false);
const idTabela = useId();

const dominio = computed(() => {
    const vs = props.itens.map((i) => i.valor).filter((v): v is number => v != null);
    if (props.referencia) vs.push(props.referencia.valor);
    const max = Math.max(0, ...vs);
    const min = Math.min(0, ...vs);
    if (props.simetrico) {
        const e = Math.max(1, Math.abs(max), Math.abs(min));
        return [-e, e] as const;
    }
    return [min, max === min ? min + 1 : max] as const;
});

function pct(v: number): number {
    const [a, b] = dominio.value;
    return ((v - a) / (b - a)) * 100;
}

const zero = computed(() => pct(0));

function estiloBarra(v: number) {
    const x = pct(v);
    return { left: `${Math.min(zero.value, x)}%`, width: `${Math.max(0.6, Math.abs(x - zero.value))}%` };
}

const COR: Record<Faixa, string> = {
    'bem-abaixo': 'bg-laranja-2',
    abaixo: 'bg-laranja-1',
    perto: 'bg-perto',
    acima: 'bg-azul-1',
    'bem-acima': 'bg-azul-2',
};
</script>

<template>
    <figure class="m-0">
        <figcaption class="sr-only">{{ titulo }}</figcaption>
        <div v-if="!emTabela" role="img" :aria-label="titulo + ': ' + itens.map((i) => `${i.rotulo} ${i.falado ?? i.texto}`).join('; ')">
            <div class="relative">
                <div
                    v-if="referencia && mostraReferencia"
                    data-referencia
                    class="pointer-events-none absolute inset-y-0 z-10 border-l border-dashed border-texto"
                    :style="{ left: `calc(8.5rem + (100% - 8rem - 5.5rem - 1rem) * ${pct(referencia.valor) / 100})` }"
                    aria-hidden="true"
                ></div>
                <div v-for="item in itens" :key="item.chave" class="grid grid-cols-[8rem_1fr_5.5rem] items-center gap-x-2 py-1.5">
                    <div class="min-w-0 text-sm leading-tight">
                        <div class="font-medium">{{ item.rotulo }}</div>
                        <div v-if="item.sub || item.selo" class="text-xs text-suave">
                            {{ item.sub }}<template v-if="item.selo"> · {{ item.selo }}</template>
                        </div>
                    </div>
                    <div class="relative h-6" aria-hidden="true">
                        <div
                            class="absolute -inset-y-1.5 border-l"
                            :class="mostraReferencia ? '' : 'border-l-2 border-texto'"
                            :style="{ left: `${zero}%`, borderColor: mostraReferencia ? 'var(--eixo)' : undefined }"
                        ></div>
                        <div
                            v-if="item.valor != null"
                            class="absolute inset-y-0.5 rounded-sm border border-borda-dado"
                            :class="COR[item.faixa ?? 'acima']"
                            :style="estiloBarra(item.valor)"
                        ></div>
                    </div>
                    <div class="text-right text-sm font-medium tabular-nums" aria-hidden="true">{{ item.texto }}</div>
                </div>
            </div>
            <div v-if="ladosEfetivos" class="grid grid-cols-[8rem_1fr_5.5rem] gap-x-2 text-xs text-suave" data-lados aria-hidden="true">
                <span></span>
                <div class="relative h-4">
                    <span v-if="temNeg" class="absolute top-0 whitespace-nowrap" :style="{ right: `${100 - zero}%` }">← {{ ladosEfetivos.neg }}&nbsp;</span>
                    <span v-if="temPos" class="absolute top-0 whitespace-nowrap" :style="{ left: `${zero}%` }">&nbsp;{{ ladosEfetivos.pos }} →</span>
                </div>
                <span></span>
            </div>
            <p v-if="mostraReferencia && referencia" class="mt-1 text-xs text-suave">
                <span aria-hidden="true">┆</span> Linha tracejada: {{ referencia.rotulo }}
            </p>
        </div>
        <table v-else :id="idTabela" class="w-full text-sm">
            <caption class="pb-2 text-left text-suave">{{ titulo }}</caption>
            <thead>
                <tr class="border-b border-linha">
                    <th scope="col" class="py-2 text-left font-medium">Mandato</th>
                    <th scope="col" class="py-2 text-right font-medium">{{ cabecalhoValor ?? 'Valor' }}</th>
                </tr>
            </thead>
            <tbody>
                <tr v-for="item in itens" :key="item.chave" class="border-b border-linha">
                    <th scope="row" class="py-2 text-left font-normal">
                        {{ item.rotulo }}<span v-if="item.sub" class="text-suave"> ({{ item.sub }})</span>
                    </th>
                    <td class="py-2 text-right tabular-nums" :aria-label="item.falado ?? item.texto">{{ item.texto }}</td>
                </tr>
                <tr v-if="referencia">
                    <th scope="row" class="py-2 text-left font-normal text-suave">{{ referencia.rotulo }}</th>
                    <td class="py-2 text-right tabular-nums text-suave"></td>
                </tr>
            </tbody>
        </table>
        <button
            type="button"
            class="mt-2 min-h-10 rounded-lg px-2 text-sm text-suave underline underline-offset-2 hover:text-texto"
            :aria-pressed="emTabela"
            @click="emTabela = !emTabela"
        >
            {{ emTabela ? 'Ver como gráfico' : 'Ver como tabela' }}
        </button>
    </figure>
</template>

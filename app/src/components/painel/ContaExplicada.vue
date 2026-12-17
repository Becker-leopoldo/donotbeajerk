<script setup lang="ts">
/**
 * De onde vem um número: no modo simples, a conta contada em frases curtas;
 * no analista, a fórmula com os valores de partida e o nome da série.
 */
import { computed } from 'vue';
import type { Conta } from '@/types';
import { contaAnalista, contaSimples } from '@/lib/contas';
import { leitura } from '@/lib/modo';

const props = defineProps<{ id: string; conta: Conta }>();
const frases = computed(() => contaSimples(props.id, props.conta));
const formula = computed(() => contaAnalista(props.conta));
</script>

<template>
    <div class="text-[15px]">
        <ol v-if="leitura.modo === 'simples'" class="space-y-1">
            <li
                v-for="(f, i) in frases"
                :key="i"
                class="pl-3"
                :class="i === frases.length - 1 ? 'mt-2 border-l-2 border-marca font-medium' : 'border-l-2 border-linha'"
            >
                {{ f }}
            </li>
        </ol>
        <div v-else class="space-y-1">
            <p class="text-sm text-suave">Série: {{ conta.serie }}</p>
            <p class="break-words font-mono text-[13px] leading-relaxed">{{ formula }}</p>
            <p v-if="id === 'primario'" class="text-sm text-suave">Valores como publicados (positivo = déficit); na tela o sinal é trocado.</p>
        </div>
    </div>
</template>

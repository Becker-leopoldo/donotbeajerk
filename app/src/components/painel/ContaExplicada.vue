<script setup lang="ts">
/**
 * De onde vem um número: no modo simples, a conta contada em frases curtas;
 * com os valores de partida, em frases que uma criança acompanha.
 */
import { computed } from 'vue';
import type { Conta } from '@/types';
import { contaSimples } from '@/lib/contas';

const props = defineProps<{ id: string; conta: Conta }>();
const frases = computed(() => contaSimples(props.id, props.conta));
</script>

<template>
    <div class="text-[15px]">
        <ol class="space-y-1">
            <li
                v-for="(f, i) in frases"
                :key="i"
                class="pl-3"
                :class="i === frases.length - 1 ? 'mt-2 border-l-2 border-marca font-medium' : 'border-l-2 border-linha'"
            >
                {{ f }}
            </li>
        </ol>
    </div>
</template>

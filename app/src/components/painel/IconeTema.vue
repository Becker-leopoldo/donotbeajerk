<script setup lang="ts">
/** Bolinha com o desenho do tema. Enfeite: o nome do tema sempre vem escrito ao lado. */
import { ICONE_DO_TEMA } from '@/conteudo/icones';

withDefaults(defineProps<{ tema: string; tamanho?: 'p' | 'm' | 'g' }>(), { tamanho: 'm' });
const CAIXA = { p: 'size-6', m: 'size-8', g: 'size-12' };
const DESENHO = { p: 'size-3.5', m: 'size-4.5', g: 'size-7' };
</script>

<template>
    <span
        v-if="ICONE_DO_TEMA[tema]"
        data-icone-tema
        class="inline-flex shrink-0 items-center justify-center rounded-full text-texto"
        :class="[ICONE_DO_TEMA[tema]!.fundo, CAIXA[tamanho]]"
        aria-hidden="true"
    >
        <component :is="ICONE_DO_TEMA[tema]!.icone" :class="DESENHO[tamanho]" :stroke-width="2" />
    </span>
</template>

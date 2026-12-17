<script setup lang="ts">
/**
 * Abas do app: barra inferior fixa no celular (56 px, alvo ≥ 44 px, rótulo sempre visível)
 * e barra no topo a partir de md. Ícone + texto, nunca só ícone.
 */
import type { Component } from 'vue';
import { RouterLink } from 'vue-router';

export interface Aba {
    para: string;
    rotulo: string;
    /** Rótulo da barra do celular, quando o completo não cabe (abas longas em 320 px). */
    curto?: string;
    icone: Component;
    /** O que conta como "estar nesta aba" (as fichas de mandato ficam na aba Mandatos). */
    prefixo: string;
    /** Outras páginas que também contam como esta aba (as páginas reunidas em "Mais"). */
    outros?: string[];
    tutorial?: string;
}

defineProps<{ abas: Aba[]; atual: string }>();

function ativa(atual: string, aba: Aba): boolean {
    if (aba.prefixo === '/') return atual === '/';
    return [aba.prefixo, ...(aba.outros ?? [])].some((p) => atual.startsWith(p));
}
</script>

<template>
    <nav aria-label="Seções do app">
        <ul class="flex justify-around gap-1 md:justify-start">
            <li v-for="aba in abas" :key="aba.para" class="flex-1 md:flex-none">
                <RouterLink
                    :to="aba.para"
                    :data-tutorial="aba.tutorial"
                    :aria-current="ativa(atual, aba) ? 'page' : undefined"
                    class="flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-lg px-1 text-xs leading-tight text-suave md:min-h-10 md:flex-row md:gap-2 md:px-3 md:text-sm"
                    :class="ativa(atual, aba) ? 'font-semibold text-texto md:bg-fundo' : 'hover:text-texto'"
                >
                    <component :is="aba.icone" class="size-5 md:size-4" aria-hidden="true" />
                    <template v-if="aba.curto">
                        <span class="text-center md:hidden">{{ aba.curto }}</span>
                        <span class="hidden md:inline">{{ aba.rotulo }}</span>
                    </template>
                    <span v-else class="text-center">{{ aba.rotulo }}</span>
                </RouterLink>
            </li>
        </ul>
    </nav>
</template>

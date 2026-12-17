<script setup lang="ts">
/** Esqueleto enquanto carrega (com a altura final, para a tela não pular) e erro em língua de gente. */
import { carregar, estado } from '@/lib/dados';
</script>

<template>
    <div v-if="estado.status === 'carregando'" aria-busy="true" aria-live="polite" class="space-y-4">
        <span class="sr-only">Carregando os dados…</span>
        <div class="h-8 w-2/3 animate-pulse rounded bg-g1"></div>
        <div class="h-40 animate-pulse rounded-xl bg-g1"></div>
        <div class="h-64 animate-pulse rounded-xl bg-g1"></div>
    </div>
    <div v-else-if="estado.status === 'erro'" role="alert" class="rounded-2xl border border-linha bg-cartao p-5">
        <h2 class="font-semibold">Não conseguimos carregar os dados agora</h2>
        <p class="mt-1 text-[15px]">Verifique a conexão e tente de novo.</p>
        <button type="button" class="mt-3 min-h-11 rounded-lg bg-marca px-4 text-sm font-medium text-marca-texto" @click="carregar()">
            Tentar de novo
        </button>
    </div>
    <slot v-else-if="estado.dados" :dados="estado.dados" />
</template>

<script setup lang="ts">
/** Aba "Mais": as páginas que saíram da barra de abas, a um toque. */
import { ChevronRight } from '@lucide/vue';
import { RouterLink } from 'vue-router';
import { PAGINAS_DO_MAIS } from '@/conteudo/abas';
</script>

<template>
    <div class="space-y-4">
        <h1 class="text-2xl font-semibold">Mais</h1>
        <ul class="space-y-2">
            <li v-for="p in PAGINAS_DO_MAIS" :key="p.para">
                <RouterLink :to="p.para" class="flex min-h-16 items-center gap-3 rounded-2xl border border-linha bg-cartao p-4 hover:border-texto">
                    <component :is="p.icone" class="size-6 shrink-0" aria-hidden="true" />
                    <span class="min-w-0 flex-1">
                        <span class="block font-semibold">{{ p.titulo }}</span>
                        <span class="block text-[15px] text-suave">{{ p.texto }}</span>
                    </span>
                    <ChevronRight class="size-5 shrink-0 text-suave" aria-hidden="true" />
                </RouterLink>
            </li>
        </ul>
    </div>
</template>

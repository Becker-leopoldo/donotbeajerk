<script setup lang="ts">
import { NAO_MEDE } from '@/conteudo/textos';
</script>

<template>
    <section class="rounded-2xl border-2 border-texto bg-cartao p-4" aria-labelledby="titulo-nao-mede" data-tutorial="nao-mede">
        <h2 id="titulo-nao-mede" class="font-semibold">O que este painel não mede</h2>
        <ul class="mt-2 list-disc space-y-1.5 pl-5 text-[15px] leading-relaxed">
            <li v-for="t in NAO_MEDE" :key="t">{{ t }}</li>
        </ul>
    </section>
</template>

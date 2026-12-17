<script setup lang="ts">
import { RouterLink } from 'vue-router';
</script>

<template>
    <section class="rounded-2xl border border-linha bg-cartao p-5">
        <h1 class="text-xl font-semibold">Página não encontrada</h1>
        <p class="mt-1">O endereço pode estar incompleto ou ter mudado.</p>
        <RouterLink to="/" class="mt-3 inline-flex min-h-11 items-center font-medium underline underline-offset-2">Voltar ao início</RouterLink>
    </section>
</template>

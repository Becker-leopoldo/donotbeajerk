<script setup lang="ts">
/**
 * Link para um trecho da mesma página. Com o roteador em "#", um <a href="#id"> comum vira a rota
 * "/id" e abre "Página não encontrada"; aqui o clique leva até o alvo e passa o foco para ele,
 * sem mudar o endereço. O alvo precisa de tabindex="-1" para receber o foco.
 */
const props = defineProps<{ alvo: string }>();

function ir(): void {
    const el = document.getElementById(props.alvo);
    if (!el) return;
    el.scrollIntoView?.({ block: 'start' });
    el.focus({ preventScroll: true });
}
</script>

<template>
    <a :href="`#${alvo}`" @click.prevent="ir"><slot /></a>
</template>

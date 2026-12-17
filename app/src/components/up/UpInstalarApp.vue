<script setup lang="ts">
/**
 * Botão "Instalar o app" (PWA, kit da UP): só aparece quando o navegador oferece a instalação
 * (beforeinstallprompt) e some depois de instalado. Aqui, por pedido da revisão de UX, ele também
 * espera 30 s de uso: nunca na primeira tela.
 */
import { Smartphone } from '@lucide/vue';
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';

type EventoDeInstalacao = Event & {
    prompt: () => Promise<void>;
    userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
};

const props = withDefaults(defineProps<{ esperaMs?: number }>(), { esperaMs: 30_000 });

const pedido = ref<EventoDeInstalacao | null>(null);
const tempoCumprido = ref(props.esperaMs === 0);
let relogio: ReturnType<typeof setTimeout> | undefined;

const visivel = computed(() => pedido.value !== null && tempoCumprido.value);

function guardar(evento: Event): void {
    evento.preventDefault();
    pedido.value = evento as EventoDeInstalacao;
}

function instalado(): void {
    pedido.value = null;
}

async function instalar(): Promise<void> {
    if (!pedido.value) return;
    await pedido.value.prompt();
    await pedido.value.userChoice;
    pedido.value = null;
}

onMounted(() => {
    window.addEventListener('beforeinstallprompt', guardar);
    window.addEventListener('appinstalled', instalado);
    if (!tempoCumprido.value) relogio = setTimeout(() => (tempoCumprido.value = true), props.esperaMs);
});
onBeforeUnmount(() => {
    window.removeEventListener('beforeinstallprompt', guardar);
    window.removeEventListener('appinstalled', instalado);
    clearTimeout(relogio);
});
</script>

<template>
    <button
        v-if="visivel"
        type="button"
        class="inline-flex min-h-11 items-center gap-2 rounded-full border border-linha px-3 text-sm hover:bg-fundo"
        @click="instalar"
    >
        <Smartphone class="size-4" aria-hidden="true" />
        <span class="sr-only sm:not-sr-only">Instalar o app</span>
    </button>
</template>

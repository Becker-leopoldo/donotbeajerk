<script setup lang="ts">
/**
 * Folha inferior (bottom sheet): detalhe curto que abre por toque, no lugar do balão de mouse.
 * Prende o foco, fecha com Esc, com o botão "Fechar" (44 px) ou tocando fora.
 */
import { X } from '@lucide/vue';
import { nextTick, onBeforeUnmount, ref, useId, watch } from 'vue';

const props = defineProps<{ aberto: boolean; titulo: string }>();
const emit = defineEmits<{ fechar: [] }>();

const painel = ref<HTMLElement | null>(null);
const idTitulo = useId();
let voltarPara: HTMLElement | null = null;

function focaveis(): HTMLElement[] {
    return Array.from(
        painel.value?.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])') ?? [],
    );
}

function teclado(e: KeyboardEvent): void {
    if (e.key === 'Escape') {
        e.preventDefault();
        emit('fechar');
        return;
    }
    if (e.key !== 'Tab') return;
    const f = focaveis();
    if (!f.length) return;
    const primeiro = f[0]!;
    const ultimo = f[f.length - 1]!;
    if (e.shiftKey && document.activeElement === primeiro) {
        e.preventDefault();
        ultimo.focus();
    } else if (!e.shiftKey && document.activeElement === ultimo) {
        e.preventDefault();
        primeiro.focus();
    }
}

watch(
    () => props.aberto,
    async (aberto) => {
        if (aberto) {
            voltarPara = document.activeElement as HTMLElement | null;
            document.addEventListener('keydown', teclado);
            await nextTick();
            focaveis()[0]?.focus();
        } else {
            document.removeEventListener('keydown', teclado);
            voltarPara?.focus();
        }
    },
    { immediate: true },
);

onBeforeUnmount(() => document.removeEventListener('keydown', teclado));
</script>

<template>
    <Teleport to="body">
        <div v-if="aberto" class="fixed inset-0 z-50 flex items-end justify-center sm:items-center" @click.self="emit('fechar')">
            <div class="absolute inset-0 bg-black/40" aria-hidden="true" @click="emit('fechar')"></div>
            <div
                ref="painel"
                role="dialog"
                aria-modal="true"
                :aria-labelledby="idTitulo"
                class="relative max-h-[85vh] w-full overflow-y-auto rounded-t-2xl border border-linha bg-cartao p-5 pb-8 shadow-xl sm:max-w-lg sm:rounded-2xl sm:pb-5"
            >
                <div class="mb-3 flex items-start justify-between gap-3">
                    <h2 :id="idTitulo" class="text-lg font-semibold">{{ titulo }}</h2>
                    <button
                        type="button"
                        class="-mr-2 -mt-2 inline-flex min-h-11 min-w-11 items-center justify-center gap-1 rounded-lg px-2 text-sm text-suave hover:bg-fundo"
                        @click="emit('fechar')"
                    >
                        <X class="size-5" aria-hidden="true" />
                        <span>Fechar</span>
                    </button>
                </div>
                <div class="space-y-3 text-[15px] leading-relaxed">
                    <slot />
                </div>
            </div>
        </div>
    </Teleport>
</template>

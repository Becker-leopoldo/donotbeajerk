<script setup lang="ts">
/**
 * Um controle segmentado (0 a 3) por tema, como radiogroup: fácil de tocar e de ler em voz alta.
 * Conjuntos prontos e declarados no topo. Nada sai do aparelho.
 */
import { nextTick } from 'vue';
import type { Pesos } from '@/lib/calculo';
import { CONJUNTOS, PILARES, selosDoTema } from '@/conteudo/textos';
import SeloIndicador from './SeloIndicador.vue';

const props = defineProps<{ pesos: Pesos; temas: string[]; indicadoresDoTema?: Record<string, string[]> }>();
const emit = defineEmits<{ mudar: [Pesos] }>();

const NIVEIS = [
    { v: 0, rotulo: 'Não conta' },
    { v: 1, rotulo: 'Normal' },
    { v: 2, rotulo: 'Dobro' },
    { v: 3, rotulo: 'Triplo' },
];

function definir(tema: string, v: number): void {
    emit('mudar', { ...props.pesos, [tema]: v });
}

// a seta muda o valor e o foco vai junto para a opção nova (o leitor de tela a anuncia)
function focarMarcado(grupo: Element | null): void {
    nextTick(() => grupo?.querySelector<HTMLElement>('[aria-checked="true"]')?.focus());
}

function teclado(e: KeyboardEvent, tema: string): void {
    const grupo = (e.currentTarget as HTMLElement | null)?.closest('[role="radiogroup"]') ?? null;
    const atual = props.pesos[tema] ?? 1;
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
        e.preventDefault();
        definir(tema, Math.min(3, atual + 1));
        focarMarcado(grupo);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
        e.preventDefault();
        definir(tema, Math.max(0, atual - 1));
        focarMarcado(grupo);
    }
}

function conjuntoAtivo(): string | undefined {
    return CONJUNTOS.find((c) => props.temas.every((t) => (c.pesos[t] ?? 1) === (props.pesos[t] ?? 1)))?.id;
}
</script>

<template>
    <div>
        <fieldset data-tutorial="conjuntos">
            <legend class="font-semibold">Comece por um conjunto pronto</legend>
            <div class="mt-2 grid gap-2 sm:grid-cols-2">
                <button
                    v-for="c in CONJUNTOS"
                    :key="c.id"
                    type="button"
                    class="min-h-11 rounded-2xl border p-3 text-left"
                    :class="conjuntoAtivo() === c.id ? 'border-texto border-2' : 'border-linha'"
                    :aria-pressed="conjuntoAtivo() === c.id"
                    @click="emit('mudar', { ...c.pesos })"
                >
                    <span class="block text-sm font-semibold">{{ c.nome }}</span>
                    <span class="block text-xs text-suave">{{ c.quem }}</span>
                </button>
            </div>
        </fieldset>

        <div class="mt-5 space-y-4" data-tutorial="pesos">
            <p class="font-semibold">Ou ajuste tema por tema</p>
            <div v-for="t in temas" :key="t">
                <div :id="`rotulo-peso-${t}`" class="flex flex-wrap items-center gap-2 text-sm font-medium">
                    {{ PILARES[t]?.nome ?? t }}
                    <SeloIndicador v-for="s in selosDoTema(t, indicadoresDoTema?.[t] ?? [])" :key="s.selo" :selo="s.selo" :extra="s.extra" />
                </div>
                <div role="radiogroup" :aria-labelledby="`rotulo-peso-${t}`" class="mt-1.5 grid grid-cols-4 overflow-hidden rounded-lg border border-linha">
                    <button
                        v-for="n in NIVEIS"
                        :key="n.v"
                        type="button"
                        role="radio"
                        :aria-checked="(pesos[t] ?? 1) === n.v"
                        :tabindex="(pesos[t] ?? 1) === n.v ? 0 : -1"
                        class="min-h-11 border-l border-linha px-1 text-xs first:border-l-0 sm:text-sm"
                        :class="(pesos[t] ?? 1) === n.v ? 'bg-marca font-semibold text-marca-texto' : 'hover:bg-fundo'"
                        @click="definir(t, n.v)"
                        @keydown="teclado($event, t)"
                    >
                        {{ n.rotulo }}
                    </button>
                </div>
            </div>
        </div>
        <p class="mt-4 text-sm text-suave">Não existe conjunto de pesos neutro. Pesos iguais também são uma escolha.</p>
    </div>
</template>

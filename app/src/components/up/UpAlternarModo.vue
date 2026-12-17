<script setup lang="ts">
/** Chave "Simples | Analista" do topo. O simples é o padrão e explica tudo; o analista mostra fórmulas e testes. */
import { leitura, mudarModo, type Modo } from '@/lib/modo';

/** id do texto visível que dá nome ao grupo ("Explicação:"). */
defineProps<{ rotulo: string }>();

const opcoes: { modo: Modo; rotulo: string; dica: string }[] = [
    { modo: 'simples', rotulo: 'Simples', dica: 'Explica cada número com exemplos do dia a dia' },
    { modo: 'analista', rotulo: 'Analista', dica: 'Mostra as fórmulas, as notas padronizadas e todos os testes' },
];
</script>

<template>
    <div role="group" :aria-labelledby="rotulo" data-tutorial="modo" class="inline-grid grid-cols-2 overflow-hidden rounded-lg border border-linha text-sm">
        <button
            v-for="(o, i) in opcoes"
            :key="o.modo"
            type="button"
            class="min-h-10 px-3"
            :class="[leitura.modo === o.modo ? 'bg-marca font-semibold text-marca-texto' : 'bg-cartao hover:bg-fundo', i > 0 ? 'border-l border-linha' : '']"
            :aria-pressed="leitura.modo === o.modo"
            :title="o.dica"
            :aria-describedby="`dica-modo-${o.modo}`"
            @click="mudarModo(o.modo)"
        >
            {{ o.rotulo }}
        </button>
        <span v-for="o in opcoes" :id="`dica-modo-${o.modo}`" :key="o.modo" class="sr-only">{{ o.dica }}</span>
    </div>
</template>

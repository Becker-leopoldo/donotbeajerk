<script setup lang="ts">
/**
 * "Como ler este painel": 3 cartões na primeira visita, sem modal, com "Pular".
 * Depois recolhem para um link. Guarda só um booleano no aparelho (revisão de UX, 7.3).
 */
import { ref } from 'vue';
import { COMO_LER } from '@/conteudo/textos';

const CHAVE = 'mandatos:v1:cartoes-vistos';

function jaViu(): boolean {
    try {
        return localStorage.getItem(CHAVE) === '1';
    } catch {
        return false;
    }
}

const emit = defineEmits<{ fechou: [] }>();
const aberto = ref(!jaViu());

function fechar(): void {
    aberto.value = false;
    emit('fechou');
    try {
        localStorage.setItem(CHAVE, '1');
    } catch {
        /* sem localStorage: aparece de novo, sem prejuízo */
    }
}
</script>

<template>
    <section aria-labelledby="titulo-como-ler" data-tutorial="como-ler">
        <div v-if="aberto">
            <div class="flex items-center justify-between gap-2">
                <h2 id="titulo-como-ler" class="text-lg font-semibold">Como ler este painel</h2>
                <button type="button" class="min-h-11 rounded-lg px-3 text-sm font-medium underline underline-offset-2" @click="fechar">
                    Pular
                </button>
            </div>
            <ol class="mt-3 flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2 md:grid md:grid-cols-3 md:overflow-visible">
                <li
                    v-for="(c, i) in COMO_LER"
                    :key="c.titulo"
                    class="min-w-[80%] snap-start rounded-xl border border-linha bg-cartao p-4 sm:min-w-[60%] md:min-w-0"
                >
                    <p class="text-xs font-medium text-suave">{{ i + 1 }} de {{ COMO_LER.length }}</p>
                    <h3 class="mt-1 font-semibold">{{ c.titulo }}</h3>
                    <p class="mt-1 text-[15px] leading-relaxed">{{ c.texto }}</p>
                </li>
            </ol>
            <button type="button" class="mt-1 min-h-11 rounded-lg bg-marca px-4 text-sm font-medium text-marca-texto" @click="fechar">
                Entendi
            </button>
        </div>
        <button v-else id="titulo-como-ler" type="button" class="min-h-11 text-sm font-medium underline underline-offset-2" @click="aberto = true">
            Como ler este painel
        </button>
    </section>
</template>

<script setup lang="ts">
/** Termo técnico com sublinhado pontilhado: tocar abre a definição numa folha inferior. */
import { ref } from 'vue';
import UpBottomSheet from '@/components/up/UpBottomSheet.vue';
import { GLOSSARIO } from '@/conteudo/textos';
import { leitura } from '@/lib/modo';

const props = defineProps<{ termo: keyof typeof GLOSSARIO }>();
const aberto = ref(false);
const def = GLOSSARIO[props.termo];
</script>

<template>
    <button type="button" aria-haspopup="dialog" class="termo inline p-0 text-left font-[inherit] text-[inherit]" @click="aberto = true">
        <slot>{{ def?.titulo }}</slot>
    </button>
    <UpBottomSheet v-if="def" :aberto="aberto" :titulo="def.titulo" @fechar="aberto = false">
        <p>{{ def.texto }}</p>
        <p v-if="def.tecnico && leitura.modo === 'analista'" class="text-sm text-suave">{{ def.tecnico }}</p>
    </UpBottomSheet>
</template>

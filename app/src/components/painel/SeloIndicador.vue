<script setup lang="ts">
/** Selos "Escolha de valor", "Medida frágil", "Muda de pesquisa": tocar explica. */
import { ref } from 'vue';
import UpBottomSheet from '@/components/up/UpBottomSheet.vue';
import { SELOS, type Selo } from '@/conteudo/textos';

const props = defineProps<{ selo: Selo; extra?: string }>();
const aberto = ref(false);
const s = SELOS[props.selo];
</script>

<template>
    <button
        type="button"
        class="relative inline-flex min-h-8 items-center rounded-full before:absolute before:inset-x-0 before:-inset-y-1.5 before:content-[''] border border-texto px-2.5 text-xs font-medium hover:bg-fundo"
        :aria-label="`${s.rotulo}: o que quer dizer`"
        @click="aberto = true"
    >
        {{ s.rotulo }}<template v-if="selo === 'pesquisa' && extra">: {{ extra }}</template>
    </button>
    <UpBottomSheet :aberto="aberto" :titulo="s.rotulo" @fechar="aberto = false">
        <p>{{ s.texto(extra) }}</p>
    </UpBottomSheet>
</template>

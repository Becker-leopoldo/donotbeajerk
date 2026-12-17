<script setup lang="ts">
/**
 * Cenários agrupados por tipo de teste, cada um mostrando só o que muda em relação ao cálculo
 * padrão. Funciona em 390 px (a tabela 26 × 8 sumia no celular). A tabela completa vai no CSV.
 */
import { computed } from 'vue';
import type { Dados } from '@/types';
import { cenarioBase, fraseDasMudancas } from '@/lib/calculo';
import { nomeDoTema, nomesDosMandatos } from '@/lib/dados';
import { GRUPOS_CENARIO, nomeDoCenario } from '@/conteudo/textos';

const props = defineProps<{ dados: Dados }>();
const ORDEM_GRUPOS = ['temas', 'peso', '2016', 'defasagem', 'crises', 'conta'];

const grupos = computed(() => {
    const base = cenarioBase(props.dados).ordem;
    const crono = nomesDosMandatos(props.dados);
    // ordem fixa: as chaves de objeto que parecem número ("2016") viriam primeiro
    return ORDEM_GRUPOS.map((id) => {
        const g = GRUPOS_CENARIO[id]!;
        const itens = props.dados.cenarios
            .filter((c) => c.grupo === id)
            .map((c) => ({
                nome: nomeDoCenario(c.cenario, (n) => nomeDoTema(props.dados, n)),
                frase: fraseDasMudancas(base, c.ordem, crono),
            }));
        return { id, ...g, itens, mudam: itens.filter((i) => !i.frase.startsWith('Nenhuma')).length };
    });
});
</script>

<template>
    <div class="space-y-4">
        <section v-for="g in grupos" :key="g.id" class="rounded-2xl border border-linha bg-cartao p-4" :aria-labelledby="`grupo-${g.id}`">
            <h3 :id="`grupo-${g.id}`" class="font-semibold">{{ g.titulo }}</h3>
            <p class="text-sm text-suave">{{ g.itens.length }} {{ g.itens.length === 1 ? 'teste' : 'testes' }}; a ordem muda em {{ g.mudam }}.</p>
            <p v-if="g.aviso" class="mt-2 border-l-2 border-texto pl-3 text-sm">{{ g.aviso }}</p>
            <ul class="mt-2 divide-y divide-linha">
                <li v-for="i in g.itens" :key="i.nome" class="py-2">
                    <p class="text-[15px]">{{ i.nome }}</p>
                    <p class="text-sm" :class="i.frase.startsWith('Nenhuma') ? 'text-suave' : 'font-medium'">{{ i.frase }}</p>
                </li>
            </ul>
        </section>
    </div>
</template>

<script setup lang="ts">
/**
 * "Por que este número está aqui": por que entra, por que subir ou cair conta a favor (e quem define)
 * e quem mede. No analista, também a referência formal. O que falta conferir na origem fica escrito.
 */
import { ChevronRight } from '@lucide/vue';
import { computed } from 'vue';
import { FUNDAMENTOS, ORGAOS } from '@/conteudo/fundamentos';
import { leitura } from '@/lib/modo';

const props = defineProps<{ id: string }>();
const f = computed(() => FUNDAMENTOS[props.id]);
</script>

<template>
    <section v-if="f" class="rounded-xl border border-linha bg-cartao p-4" aria-labelledby="titulo-base">
        <h2 id="titulo-base" class="font-semibold">Por que este número está aqui</h2>
        <p v-if="f.pendente" role="note" class="mt-2 border-l-4 border-laranja-2 pl-3 text-[15px]">
            <span class="font-semibold">Ainda a conferir.</span> {{ f.pendente }}
        </p>
        <details class="group mt-2">
            <summary
                class="flex min-h-11 cursor-pointer list-none items-center gap-2 font-medium underline underline-offset-2 [&::-webkit-details-marker]:hidden"
            >
                <ChevronRight class="size-4 shrink-0 transition-transform group-open:rotate-90" aria-hidden="true" />
                Por que ele entra, por que subir ou cair conta a favor e quem mede (base técnica)
            </summary>
            <dl class="mt-2 space-y-3 text-[15px]">
                <div>
                    <dt class="font-medium">Por que ele entra</dt>
                    <dd>{{ f.porQueEntra }}</dd>
                </div>
                <div>
                    <dt class="font-medium">Por que subir ou cair conta a favor</dt>
                    <dd>{{ f.criterio }}</dd>
                </div>
                <div>
                    <dt class="font-medium">Quem mede</dt>
                    <dd>
                        <ul class="mt-1 space-y-1">
                            <li v-for="o in f.quemMede" :key="o">
                                <span class="font-medium">{{ ORGAOS[o]?.nome }}</span
                                >: {{ ORGAOS[o]?.quem }}
                            </li>
                        </ul>
                    </dd>
                </div>
                <div v-if="leitura.modo === 'analista'">
                    <dt class="font-medium">Referência</dt>
                    <dd class="text-sm">{{ f.referencia }}</dd>
                </div>
            </dl>
            <p class="mt-3 text-sm text-suave">Os links para cada série oficial estão em "Fonte", logo abaixo.</p>
        </details>
    </section>
</template>

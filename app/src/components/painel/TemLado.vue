<script setup lang="ts">
/**
 * "Esse app tem lado?": brincadeira para quem vê o resultado e já decide que o app é de um lado.
 * A pessoa escolhe a acusação; depois escolhe entre a lupa (ver os dados) e o sofá (ficar com o que
 * já acha). A resposta é calculada dos dados e tem o mesmo formato para os dois lados. Nada é gravado.
 */
import { Search, Sofa } from '@lucide/vue';
import { computed, ref } from 'vue';
import { RouterLink } from 'vue-router';
import type { Dados } from '@/types';
import { ACUSACOES, respostaTemLado, type Lado } from '@/lib/temLado';
import { nomeDoTema, rotuloMandato } from '@/lib/dados';
import { textoDaNota } from '@/lib/vistas';

const props = defineProps<{ dados: Dados }>();

const lado = ref<Lado | null>(null);
const escolha = ref<'lupa' | 'sofa' | null>(null);
const resposta = computed(() => (lado.value ? respostaTemLado(props.dados, lado.value) : null));
const todosMesmo = computed(() => resposta.value?.perfis.every((p) => p.mesmo) ?? false);
const outroLado = computed(() => (lado.value === 'esquerda' ? 'direita' : 'esquerda'));
const ponta = computed(() => (lado.value === 'esquerda' ? 'no topo' : 'na base'));

function acusar(l: Lado): void {
    lado.value = l;
    escolha.value = null;
}
</script>

<template>
    <section aria-labelledby="titulo-tem-lado" class="rounded-2xl border border-linha bg-cartao p-4">
        <h2 id="titulo-tem-lado" class="text-lg font-semibold">Esse app tem lado?</h2>
        <p class="mt-1 max-w-prose text-[15px]">Tem gente que vê o resultado e já decide. Qual destas frases você ouviu (ou pensou)?</p>
        <div class="mt-3 grid gap-2 sm:grid-cols-2">
            <button
                v-for="l in ['esquerda', 'direita'] as const"
                :key="l"
                type="button"
                :data-acusacao="l"
                :aria-pressed="lado === l ? 'true' : 'false'"
                class="min-h-11 rounded-lg border px-4 py-2 text-left text-[15px] font-medium"
                :class="lado === l ? 'border-texto bg-fundo' : 'border-linha hover:border-texto'"
                @click="acusar(l)"
            >
                {{ ACUSACOES[l] }}
            </button>
        </div>

        <div v-if="resposta" aria-live="polite" class="mt-4 space-y-3 border-t border-linha pt-4">
            <p class="text-[15px]">Antes de responder, uma escolha. Daqui não tem volta (tem, sim: é só tocar no outro).</p>
            <div class="grid grid-cols-2 gap-2">
                <button
                    type="button"
                    data-escolha="lupa"
                    :aria-pressed="escolha === 'lupa' ? 'true' : 'false'"
                    class="flex min-h-20 flex-col items-center justify-center gap-1 rounded-lg border p-3 text-center text-sm font-medium"
                    :class="escolha === 'lupa' ? 'border-texto bg-fundo' : 'border-linha hover:border-texto'"
                    @click="escolha = 'lupa'"
                >
                    <Search class="size-7" aria-hidden="true" />
                    Pegar a lupa e olhar os dados
                </button>
                <button
                    type="button"
                    data-escolha="sofa"
                    :aria-pressed="escolha === 'sofa' ? 'true' : 'false'"
                    class="flex min-h-20 flex-col items-center justify-center gap-1 rounded-lg border p-3 text-center text-sm font-medium"
                    :class="escolha === 'sofa' ? 'border-texto bg-fundo' : 'border-linha hover:border-texto'"
                    @click="escolha = 'sofa'"
                >
                    <Sofa class="size-7" aria-hidden="true" />
                    Ficar no sofá com o que eu já acho
                </button>
            </div>

            <p v-if="escolha === 'sofa'" class="text-[15px]">
                Tudo bem. Acreditar no que quiser é direito seu, e este app não vai ficar insistindo. Os dados continuam aqui, se um dia der vontade de
                pegar a lupa.
            </p>

            <div v-else-if="escolha === 'lupa'" data-resposta-lado class="space-y-2 text-[15px]">
                <p class="font-semibold">Então vamos aos dados:</p>
                <ol class="list-decimal space-y-2 pl-5">
                    <li>
                        Os números não são do app: vêm do IBGE, do Banco Central, do Banco Mundial e de outros órgãos, os mesmos para todo governo. A régua
                        é uma só: cada mandato comparado com a média do período.
                    </li>
                    <li>
                        Com as prioridades que costumam ser chamadas de {{ outroLado }}, quem fica {{ ponta }}?
                        <ul class="mt-1 list-disc space-y-1 pl-5">
                            <li v-for="p in resposta.perfis" :key="p.id">
                                “{{ p.titulo }}”: {{ rotuloMandato(dados, p.mandato) }}<template v-if="!p.mesmo"> (aqui a ponta muda)</template>.
                            </li>
                        </ul>
                        <span v-if="todosMesmo" class="mt-1 block">
                            O mesmo de sempre: {{ rotuloMandato(dados, resposta.mandato) }}. Trocar as prioridades de lado não muda a ponta.
                        </span>
                    </li>
                    <li>
                        <template v-if="lado === 'esquerda'">
                            Nem o mandato do topo é poupado: {{ rotuloMandato(dados, resposta.mandato) }} fica
                            <strong>{{ textoDaNota(resposta.tema.nota).texto }}</strong> em {{ nomeDoTema(dados, resposta.tema.pilar) }}.
                        </template>
                        <template v-else>
                            Nem o mandato da base fica sem mérito: {{ rotuloMandato(dados, resposta.mandato) }} fica
                            <strong>{{ textoDaNota(resposta.tema.nota).texto }}</strong> em {{ nomeDoTema(dados, resposta.tema.pilar) }}.
                        </template>
                    </li>
                    <li>
                        Não concorda com os pesos? Em
                        <RouterLink to="/teste" class="font-medium underline underline-offset-2">Teste você</RouterLink>
                        você escolhe os seus e refaz a conta. O passo a passo está em
                        <RouterLink to="/como-foi-feito" class="font-medium underline underline-offset-2">Como foi feito</RouterLink>.
                    </li>
                </ol>
                <p>Pronto, a lupa fez a parte dela. Agora é com você: acredite no que quiser, os dados continuam aqui para qualquer um conferir.</p>
            </div>
        </div>
    </section>
</template>

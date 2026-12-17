<script setup lang="ts">
/**
 * O resultado em faixas, não em fila (revisão de UX, 5.1). A regra é calculada pelo script e
 * escrita aqui; dentro de cada faixa os mandatos vêm em ordem de data. Nenhum nome é fixo.
 */
import { computed } from 'vue';
import { RouterLink } from 'vue-router';
import type { Dados } from '@/types';
import { infoMandato, slug } from '@/lib/dados';
import { data, numero, periodo } from '@/lib/formato';
import TermoGlossario from './TermoGlossario.vue';
import { leitura } from '@/lib/modo';

const props = defineProps<{ dados: Dados }>();

const f = computed(() => props.dados.faixas);
const nCen = computed(() => props.dados.cenarios.length);

const blocos = computed(() => [
    { id: 'topo', titulo: 'Acima dos demais em quase todos os testes', mandatos: f.value.topo },
    { id: 'meio', titulo: 'Grupo do meio: a ordem entre estes muda conforme o cálculo', mandatos: f.value.meio },
    { id: 'base', titulo: 'Abaixo dos demais em quase todos os testes', mandatos: f.value.base },
]);

function periodoDe(m: string): string {
    const i = infoMandato(props.dados, m);
    return i ? periodo(i.inicio, i.fim) : '';
}

/** Mandatos curtos numa faixa de ponta: o aviso vale igual para a de cima e a de baixo. */
function curtos(ms: string[]): string[] {
    return ms.filter((m) => {
        const i = infoMandato(props.dados, m);
        return i && !i.em_andamento && i.meses < 48;
    });
}

function prova(m: string): string {
    const e = f.value.estavel[m];
    if (!e) return '';
    if (leitura.modo === 'simples') {
        return `Ficou no mesmo lugar em ${numero(Math.round(e.pct_sorteio), 0)} de cada 100 vezes que a conta foi refeita com pesos sorteados, e em ${e.cenarios} dos ${e.de} jeitos de fazer a conta.`;
    }
    return `Ficou na mesma posição em ${numero(e.pct_sorteio, 0)}% dos ${numero(props.dados.sorteio_pesos.n, 0)} sorteios de pesos e em ${e.cenarios} de ${e.de} cálculos (o padrão e ${e.de - 1} testes).`;
}
</script>

<template>
    <section aria-labelledby="titulo-faixas" data-tutorial="faixas">
        <h2 id="titulo-faixas" class="text-lg font-semibold">Como cada mandato ficou, comparado aos outros</h2>
        <p class="mt-1 text-sm text-suave">
            Em faixas, não numa fila: uma fila sugeriria uma precisão que os números não têm.
            <TermoGlossario termo="grupoMeio">O que é o grupo do meio?</TermoGlossario>
        </p>
        <div class="mt-4 space-y-3">
            <div
                v-for="b in blocos"
                :key="b.id"
                class="rounded-xl border border-linha bg-cartao p-4"
                :class="b.id === 'topo' ? 'border-l-8 border-l-azul-2' : b.id === 'base' ? 'border-l-8 border-l-laranja-2' : 'border-l-8 border-l-perto'"
            >
                <h3 class="font-semibold">{{ b.titulo }}</h3>
                <p v-if="!b.mandatos.length" class="mt-2 text-sm text-suave">Nenhum mandato nesta faixa.</p>
                <ul class="mt-2 divide-y divide-linha">
                    <li v-for="m in b.mandatos" :key="m" class="py-2">
                        <RouterLink :to="`/mandatos/${slug(m)}`" class="flex min-h-11 flex-wrap items-baseline gap-x-2 hover:underline">
                            <span class="font-medium">{{ m }}</span>
                            <span class="text-sm text-suave">{{ periodoDe(m) }}</span>
                            <span v-if="infoMandato(dados, m)?.em_andamento" class="text-xs text-suave">· em andamento, os números vão mudar</span>
                            <span v-if="(infoMandato(dados, m)?.meses ?? 48) < 48 && !infoMandato(dados, m)?.em_andamento" class="text-xs text-suave"
                                >· {{ infoMandato(dados, m)?.meses }} meses</span
                            >
                        </RouterLink>
                        <p v-if="b.id !== 'meio'" class="text-sm text-suave">{{ prova(m) }}</p>
                    </li>
                </ul>
                <p v-if="b.id !== 'meio' && curtos(b.mandatos).length" class="mt-2 border-l-2 border-texto pl-3 text-sm">
                    {{ curtos(b.mandatos).join(' e ') }} {{ curtos(b.mandatos).length > 1 ? 'tiveram mandatos curtos' : 'teve mandato curto' }}. Mandatos
                    curtos tendem a ficar nas pontas, de cima ou de baixo, só por serem curtos: um único ano pesa mais.
                </p>
            </div>
        </div>
        <p class="mt-3 text-sm">
            Os números mostram o que aconteceu durante cada mandato, não quanto foi mérito ou culpa de cada governo. Dados de
            {{ data(dados.gerado_em) }}.
        </p>
        <p v-if="leitura.modo === 'simples'" class="mt-3 text-xs text-suave">
            Regra: um mandato só aparece na faixa de cima ou na de baixo quando fica no mesmo lugar em quase todos os jeitos de fazer a conta.
            Quem muda de lugar conforme a conta fica no grupo do meio.
        </p>
        <p v-else class="mt-3 text-xs text-suave">
            Regra: um mandato fica numa faixa de cima ou de baixo quando ocupa a mesma posição em pelo menos {{ f.limiar }}% dos
            <TermoGlossario termo="sorteio">sorteios de pesos</TermoGlossario> e em todos os {{ nCen }} cálculos: o padrão e os {{ nCen - 1 }}
            <TermoGlossario termo="cenario">testes de cenário</TermoGlossario> (ou em todos menos {{ f.folga }}). Os demais formam o grupo do
            meio, em ordem de data.
        </p>
        <RouterLink to="/teste" class="mt-2 inline-flex min-h-11 items-center text-sm font-medium underline underline-offset-2">
            Ver os números e mudar os pesos
        </RouterLink>
    </section>
</template>

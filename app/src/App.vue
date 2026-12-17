<script setup lang="ts">
import { BookOpen, CalendarRange, CircleHelp, Compass, House, LayoutGrid, SlidersHorizontal } from '@lucide/vue';
import { computed, ref, watch } from 'vue';
import { RouterLink, RouterView, useRoute, useRouter } from 'vue-router';
import UpIrPara from '@/components/up/UpIrPara.vue';
import UpTabBar, { type Aba } from '@/components/up/UpTabBar.vue';
import UpInstalarApp from '@/components/up/UpInstalarApp.vue';
import UpBottomSheet from '@/components/up/UpBottomSheet.vue';
import UpAlternarModo from '@/components/up/UpAlternarModo.vue';
import { COMO_LER } from '@/conteudo/textos';
import { PASSOS_INICIO, PASSOS_TESTE } from '@/tutorial/passos';
import { abrirAgora } from '@/tutorial/useTutorial';
import { estado } from '@/lib/dados';
import { leitura } from '@/lib/modo';

// Quem usa leitor de tela fica sabendo que o conteúdo mudou, em todas as telas.
const avisoModo = ref('');
watch(
    () => leitura.modo,
    (m) => {
        avisoModo.value =
            m === 'simples'
                ? 'Modo Simples ligado em todas as telas: explicações com exemplos do dia a dia.'
                : 'Modo Analista ligado em todas as telas: fórmulas, notas e todos os testes. Para voltar, use a chave Explicação no topo.';
    },
);

const route = useRoute();
const router = useRouter();

const abas: Aba[] = [
    { para: '/', rotulo: 'Início', icone: House, prefixo: '/' },
    { para: '/mandatos', rotulo: 'Mandatos', icone: CalendarRange, prefixo: '/mandatos' },
    { para: '/temas', rotulo: 'Temas', icone: LayoutGrid, prefixo: '/temas' },
    { para: '/teste', rotulo: 'Teste você', icone: SlidersHorizontal, prefixo: '/teste', tutorial: 'aba-teste' },
    { para: '/visoes', rotulo: 'Visões', icone: Compass, prefixo: '/visoes' },
    { para: '/como-foi-feito', rotulo: 'Como foi feito', curto: 'Método', icone: BookOpen, prefixo: '/como-foi-feito' },
];

// o detalhe de um número pertence à aba Temas
const atual = computed(() => (route.path.startsWith('/indicadores') ? '/temas' : route.path));

const ajudaAberta = ref(false);

// Início e Teste você têm passo a passo; nas outras telas, o botão abre "Como ler este painel"
// sem tirar a pessoa de onde ela está.
async function comoFunciona(): Promise<void> {
    if (route.path === '/teste') return abrirAgora(PASSOS_TESTE);
    if (route.path === '/' && estado.status === 'ok') return abrirAgora(PASSOS_INICIO);
    ajudaAberta.value = true;
}

async function passoAPassoDoInicio(): Promise<void> {
    ajudaAberta.value = false;
    await router.push('/');
    for (let i = 0; i < 50 && estado.status === 'carregando'; i++) await new Promise((r) => setTimeout(r, 100));
    await abrirAgora(PASSOS_INICIO);
}
</script>

<template>
    <UpIrPara alvo="conteudo" class="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:bg-cartao focus:p-2">
        Pular para o conteúdo
    </UpIrPara>
    <header class="border-b border-linha bg-cartao">
        <div class="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-2 gap-y-1 px-4 py-2">
            <RouterLink to="/" class="flex min-h-11 items-center gap-2 font-semibold">
                <img src="/favicon.svg" alt="" class="size-6" />
                <span>Mandatos em Números <span class="font-normal text-suave">2003–2026</span></span>
            </RouterLink>
            <div class="order-last flex w-full items-center gap-2 md:order-none md:ml-auto md:w-auto">
                <span id="rotulo-modo" class="text-sm text-suave">Explicação:</span>
                <UpAlternarModo rotulo="rotulo-modo" />
            </div>
            <div class="flex items-center gap-1">
                <UpInstalarApp />
                <button
                    type="button"
                    class="flex min-h-11 items-center gap-1.5 rounded-lg px-2 text-sm font-medium hover:bg-fundo"
                    @click="comoFunciona"
                >
                    <CircleHelp class="size-5" aria-hidden="true" />
                    <span class="sr-only sm:not-sr-only">Como funciona?</span>
                </button>
            </div>
        </div>
    </header>
    <div
        class="fixed inset-x-0 bottom-0 z-30 border-t border-linha bg-cartao pb-[env(safe-area-inset-bottom)] md:static md:border-t-0 md:border-b md:pb-0"
    >
        <div class="mx-auto max-w-5xl px-1 md:px-4 md:py-1">
            <UpTabBar :abas="abas" :atual="atual" />
        </div>
    </div>
    <p class="sr-only" role="status" aria-live="polite">{{ avisoModo }}</p>
    <main id="conteudo" tabindex="-1" class="mx-auto max-w-5xl px-4 pb-28 pt-5 outline-none md:pb-12">
        <RouterView />
    </main>
    <UpBottomSheet :aberto="ajudaAberta" titulo="Como ler este painel" @fechar="ajudaAberta = false">
        <div v-for="c in COMO_LER" :key="c.titulo">
            <h3 class="font-semibold">{{ c.titulo }}</h3>
            <p>{{ c.texto }}</p>
        </div>
        <button type="button" class="min-h-11 rounded-lg bg-marca px-4 text-sm font-medium text-marca-texto" @click="passoAPassoDoInicio">
            Ver o passo a passo no Início
        </button>
    </UpBottomSheet>
</template>

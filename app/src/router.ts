// Rotas com histórico por "#": o app é estático e qualquer servidor o serve sem configuração.
// O endereço guarda o estado (aba, mandato, tema, indicador e pesos) para o link abrir o que a pessoa viu.
import { nextTick } from 'vue';
import { createRouter, createWebHashHistory } from 'vue-router';
import InicioView from './views/InicioView.vue';
import { titulo } from './lib/titulo';
import { fecharTutorial } from './tutorial/comum';

export const router = createRouter({
    history: createWebHashHistory(),
    routes: [
        { path: '/', name: 'inicio', component: InicioView, meta: { titulo: 'Início' } },
        { path: '/mandatos', name: 'mandatos', component: () => import('./views/MandatosView.vue'), meta: { titulo: 'Mandatos' } },
        { path: '/mandatos/:slug', name: 'mandato', component: () => import('./views/MandatoDetalheView.vue'), props: true, meta: { titulo: 'Mandato' } },
        { path: '/temas', name: 'temas', component: () => import('./views/TemasView.vue'), meta: { titulo: 'Temas' } },
        { path: '/temas/:id', name: 'tema', component: () => import('./views/TemaDetalheView.vue'), props: true, meta: { titulo: 'Tema' } },
        { path: '/indicadores/:id', name: 'indicador', component: () => import('./views/IndicadorDetalheView.vue'), props: true, meta: { titulo: 'Número' } },
        { path: '/teste', name: 'teste', component: () => import('./views/TesteVoceView.vue'), meta: { titulo: 'Teste você' } },
        { path: '/visoes', name: 'visoes', component: () => import('./views/VisoesView.vue'), meta: { titulo: 'Direita e esquerda' } },
        { path: '/mais', name: 'mais', component: () => import('./views/MaisView.vue'), meta: { titulo: 'Mais' } },
        { path: '/como-foi-feito', name: 'como', component: () => import('./views/ComoFoiFeitoView.vue'), meta: { titulo: 'Como foi feito' } },
        { path: '/:resto(.*)*', name: 'nao-encontrado', component: () => import('./views/NaoEncontradoView.vue'), meta: { titulo: 'Página não encontrada' } },
    ],
    // mudar só o "?" (pesos, perfil) não é trocar de tela: a página fica onde está
    scrollBehavior(para, de, salvo) {
        if (salvo) return salvo;
        if (para.path === de.path) return false;
        return { top: 0 };
    },
});


// o passo a passo é de uma tela: trocar de tela (inclusive pelo voltar) o fecha
router.beforeEach((para, de) => {
    if (para.path !== de.path) fecharTutorial();
});

router.afterEach((para, de) => {
    const t = para.meta.titulo as string | undefined;
    titulo(para.name === 'inicio' ? undefined : t);
    // troca de tela (não a primeira carga nem só a troca de pesos): o foco vai para o conteúdo,
    // para o leitor de tela perceber a página nova
    if (de.matched.length && para.path !== de.path) nextTick(() => document.getElementById('conteudo')?.focus({ preventScroll: true }));
});

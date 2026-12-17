// Barra de abas: 4 no máximo, para caber com folga no celular e não pesar na leitura.
// O que saiu da barra continua a um toque, na página "Mais".
import { BookOpen, CalendarRange, Compass, Ellipsis, House, LayoutGrid, SlidersHorizontal } from '@lucide/vue';
import type { Component } from 'vue';
import type { Aba } from '@/components/up/UpTabBar.vue';

export interface PaginaDoMais {
    para: string;
    titulo: string;
    texto: string;
    icone: Component;
}

export const PAGINAS_DO_MAIS: PaginaDoMais[] = [
    {
        para: '/teste',
        titulo: 'Teste você',
        texto: 'Escolha o seu perfil ou dê mais peso aos temas que importam para você e veja o que muda.',
        icone: SlidersHorizontal,
    },
    {
        para: '/visoes',
        titulo: 'Direita e esquerda',
        texto: 'O que cada visão política defende, explicado sem torcida, e um teste de 6 perguntas.',
        icone: Compass,
    },
    {
        para: '/como-foi-feito',
        titulo: 'Como foi feito',
        texto: 'De onde vem cada número, como a conta é feita, o que fica de fora e os dados para baixar.',
        icone: BookOpen,
    },
];

export const ABAS: Aba[] = [
    { para: '/', rotulo: 'Início', icone: House, prefixo: '/' },
    { para: '/mandatos', rotulo: 'Mandatos', icone: CalendarRange, prefixo: '/mandatos' },
    { para: '/temas', rotulo: 'Temas', icone: LayoutGrid, prefixo: '/temas' },
    {
        para: '/mais',
        rotulo: 'Mais',
        icone: Ellipsis,
        prefixo: '/mais',
        outros: PAGINAS_DO_MAIS.map((p) => p.para),
        tutorial: 'aba-mais',
    },
];

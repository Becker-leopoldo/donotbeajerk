// Um desenho e uma cor de fundo suave para cada tema (pedido do dono, 12/2026: "gráficos bonitinhos,
// fofos", para uma criança entender). Desenhos neutros: nada de cofrinho (poupar é sempre bom?) nem
// mão com coração (caridade?), que sugeririam posição (revisão de UX de 12/2026). As cores de fundo são só enfeite do tema: nunca dizem se foi
// acima ou abaixo da média (isso é o azul e o laranja dos dados). Nenhuma é cor de partido.
import { BriefcaseBusiness, Calculator, HeartPulse, House, Landmark, Scale, Shield, ShoppingCart, Sprout, Wallet } from '@lucide/vue';
import type { Component } from 'vue';

export interface IconeTema {
    icone: Component;
    /** Classe de fundo da bolinha do desenho. */
    fundo: string;
}

export const ICONE_DO_TEMA: Record<string, IconeTema> = {
    crescimento: { icone: Sprout, fundo: 'bg-tema-menta' },
    inflacao: { icone: ShoppingCart, fundo: 'bg-tema-creme' },
    fiscal: { icone: Calculator, fundo: 'bg-tema-rosa' },
    emprego: { icone: BriefcaseBusiness, fundo: 'bg-tema-lilas' },
    social: { icone: House, fundo: 'bg-tema-areia' },
    estado: { icone: Landmark, fundo: 'bg-tema-lilas' },
    corrupcao: { icone: Scale, fundo: 'bg-tema-areia' },
    saude_educacao: { icone: HeartPulse, fundo: 'bg-tema-rosa' },
    poder_compra: { icone: Wallet, fundo: 'bg-tema-creme' },
    seguranca: { icone: Shield, fundo: 'bg-tema-menta' },
};

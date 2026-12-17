// Liga o passo a passo às telas: abre sozinho uma vez por tela (marcado como visto ao abrir,
// para não reaparecer a quem sai sem fechar) e sempre que a pessoa pede pelo "Como funciona?".
import { nextTick } from 'vue';
import { inicia, jaViu, marcaVisto, quandoLivre, type Passo } from './comum';

/** Abre sozinho se a pessoa ainda não viu este tutorial nem pediu "Não mostrar mais". */
export async function abrirNaPrimeiraVez(chave: string, passos: Passo[]): Promise<void> {
    if (jaViu(chave)) return;
    await nextTick();
    quandoLivre(() => {
        if (jaViu(chave)) return;
        if (inicia(passos)) marcaVisto(chave);
    });
}

/** Pedido pelo botão: abre mesmo que já tenha visto (nunca bloqueado). */
export async function abrirAgora(passos: Passo[]): Promise<void> {
    await nextTick();
    inicia(passos);
}

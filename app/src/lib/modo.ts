// Dois modos de leitura. O simples é o padrão: tudo explicado para quem nunca ouviu falar de PIB.
// O analista mostra fórmulas, notas padronizadas, todos os cenários e os sorteios.
// A escolha fica no aparelho (é preferência de leitura, como o tema; não diz nada sobre opinião).
import { reactive } from 'vue';

export type Modo = 'simples' | 'analista';

const CHAVE = 'mandatos:v1:modo';

function lerModo(): Modo {
    try {
        return localStorage.getItem(CHAVE) === 'analista' ? 'analista' : 'simples';
    } catch {
        return 'simples';
    }
}

export const leitura = reactive<{ modo: Modo }>({ modo: lerModo() });

export function mudarModo(m: Modo): void {
    leitura.modo = m;
    try {
        localStorage.setItem(CHAVE, m);
    } catch {
        /* sem localStorage: vale só nesta visita */
    }
}

export const ehAnalista = (): boolean => leitura.modo === 'analista';

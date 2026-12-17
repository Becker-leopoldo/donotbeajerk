// Pesos no endereço da página ("?p=112101111", um dígito de 0 a 3 por tema, na ordem dos temas).
// Nada é gravado no aparelho nem enviado: quem compartilha o link escolhe compartilhar os pesos.
import type { Pesos } from './calculo';

export function lerPesos(valor: unknown, temas: string[]): Pesos | null {
    if (typeof valor !== 'string' || valor.length !== temas.length || !/^[0-3]+$/.test(valor)) return null;
    return Object.fromEntries(temas.map((t, i) => [t, Number(valor[i])]));
}

export function escreverPesos(pesos: Pesos, temas: string[]): string {
    return temas.map((t) => String(Math.max(0, Math.min(3, Math.round(pesos[t] ?? 1))))).join('');
}

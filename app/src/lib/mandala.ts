// Geometria da mandala dos temas (gráfico em teia): centro em (200, 200), nota de −LIMITE a +LIMITE
// do centro até a borda; zero (a média do período) fica no meio do caminho, no círculo escuro.
export const CENTRO = 200;
export const RAIO = 145;
export const LIMITE_MANDALA = 2.5;

/** Ponto da nota z no eixo i de n (o primeiro eixo aponta para cima, sentido horário). */
export function pontoDaMandala(z: number, i: number, n: number, raio = RAIO): { x: number; y: number } {
    const zz = Math.max(-LIMITE_MANDALA, Math.min(LIMITE_MANDALA, z));
    const r = ((zz + LIMITE_MANDALA) / (2 * LIMITE_MANDALA)) * raio;
    const a = -Math.PI / 2 + (2 * Math.PI * i) / n;
    return { x: CENTRO + r * Math.cos(a), y: CENTRO + r * Math.sin(a) };
}

/** Ponto do rótulo do eixo i, um pouco fora da borda. */
export function rotuloDaMandala(i: number, n: number): { x: number; y: number; ancora: 'start' | 'middle' | 'end' } {
    const a = -Math.PI / 2 + (2 * Math.PI * i) / n;
    const r = RAIO + 14;
    const c = Math.cos(a);
    return { x: CENTRO + r * c, y: CENTRO + r * Math.sin(a), ancora: Math.abs(c) < 0.25 ? 'middle' : c > 0 ? 'start' : 'end' };
}

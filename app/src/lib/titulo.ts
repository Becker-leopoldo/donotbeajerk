/** Título da aba do navegador (o leitor de tela também o anuncia). */
export function titulo(t?: string): void {
    document.title = t ? `${t} · Mandatos em Números` : 'Mandatos em Números 2003–2026';
}

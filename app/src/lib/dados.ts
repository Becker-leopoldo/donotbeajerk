// Carrega o dados.json uma vez e expõe ajudantes. O arquivo vai sempre à rede (o service worker
// não o guarda), para o app nunca mostrar número velho como atual.
import { reactive } from 'vue';
import type { Dados, Mandato } from '@/types';
import { periodo } from '@/lib/formato';
import { PILARES } from '@/conteudo/textos';

interface Estado {
    status: 'carregando' | 'ok' | 'erro';
    dados: Dados | null;
}

export const estado = reactive<Estado>({ status: 'carregando', dados: null });

export async function carregar(fetcher: typeof fetch = fetch): Promise<void> {
    estado.status = 'carregando';
    try {
        const r = await fetcher('/dados.json', { cache: 'no-store' });
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        const d = (await r.json()) as Dados;
        if (d.versao !== 2) throw new Error(`dados.json versão ${d.versao}; o app espera a 2`);
        estado.dados = d;
        estado.status = 'ok';
    } catch (e) {
        // a instrução técnica vai para o console; a pessoa vê uma mensagem de usuário
        console.error('Falha ao carregar dados.json. Rode ranking_mandatos.py para gerar saida/dados.json.', e);
        estado.status = 'erro';
    }
}

export function nomesDosMandatos(d: Dados): string[] {
    return d.mandatos.map((m) => m.mandato);
}

export function infoMandato(d: Dados, nome: string): Mandato | undefined {
    return d.mandatos.find((m) => m.mandato === nome);
}

/** "Lula I (2003–2006)" */
export function rotuloMandato(d: Dados, nome: string): string {
    const m = infoMandato(d, nome);
    return m ? `${nome} (${periodo(m.inicio, m.fim)})` : nome;
}

/** Nome novo do tema a partir do nome original do script ("Inflação" → "Inflação perto da meta"). */
export function nomeDoTema(d: Dados, nomeOriginal: string): string {
    const p = d.pilares.find((x) => x.pilar.toLowerCase() === nomeOriginal.toLowerCase());
    return (p && PILARES[p.id]?.nome) || nomeOriginal;
}

/** Id do mandato para o endereço da página: "Lula III" → "lula-iii". */
export function slug(nome: string): string {
    return nome
        .normalize('NFD')
        .replace(/[̀-ͯ]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
}

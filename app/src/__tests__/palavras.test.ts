// Neutralidade (revisão de UX, 5.3): nenhum texto do app usa palavra de placar ou de juízo.
// A lista mora só aqui, para não aparecer no próprio app. "ranking" não entra: é o nome do script
// (ranking_mandatos.py), que o app oferece para baixar.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { RAIZ_APP } from './apoio';

const PROIBIDAS = [
    'lidera', 'liderou', 'vence', 'venceu', 'vencedor', 'perdedor', 'campeão', 'pódio', 'fracasso', 'fracassou',
    'desastre', 'desastroso', 'sucesso', 'herança maldita', 'melhor mandato', 'pior mandato', 'melhor governo',
    'pior governo', 'fica por último', 'ficou em último', 'em primeiro lugar', 'o melhor', 'o pior', 'catástrofe',
];

function arquivos(dir: string): string[] {
    return readdirSync(dir).flatMap((n) => {
        const p = join(dir, n);
        if (statSync(p).isDirectory()) return n === '__tests__' ? [] : arquivos(p);
        return /\.(ts|vue|html|webmanifest)$/.test(n) ? [p] : [];
    });
}

describe('palavras proibidas', () => {
    const alvos = [...arquivos(join(RAIZ_APP, 'src')), join(RAIZ_APP, 'index.html'), join(RAIZ_APP, 'public/offline.html'), join(RAIZ_APP, 'public/manifest.webmanifest')];

    it('acha os arquivos do app', () => {
        expect(alvos.length).toBeGreaterThan(30);
    });

    it.each(PROIBIDAS)('ninguém usa "%s"', (palavra) => {
        const re = new RegExp(`(^|[^\\p{L}])${palavra}($|[^\\p{L}])`, 'iu');
        const achados = alvos.filter((a) => re.test(readFileSync(a, 'utf8')));
        expect(achados).toEqual([]);
    });
});

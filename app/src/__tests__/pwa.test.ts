// PWA (padrão UP, regra 15): instalável, e o service worker não guarda página nem dado.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { RAIZ_APP } from './apoio';

const pub = (p: string) => join(RAIZ_APP, 'public', p);
const manifesto = JSON.parse(readFileSync(pub('manifest.webmanifest'), 'utf8'));
const sw = readFileSync(pub('sw.js'), 'utf8');

describe('manifesto', () => {
    it('tem o nome do produto, não o do modelo', () => {
        expect(manifesto.name).toBe('Mandatos em Números 2003–2026');
        expect(manifesto.short_name.length).toBeLessThanOrEqual(12);
        expect(manifesto.lang).toBe('pt-BR');
    });
    it('abre em "/" e como app', () => {
        expect(manifesto.start_url).toBe('/');
        expect(manifesto.display).toBe('standalone');
    });
    it('tem ícones 192 e 512, comuns e maskable, e eles existem', () => {
        const tamanhos = manifesto.icons.map((i: { sizes: string; purpose: string }) => `${i.sizes}:${i.purpose}`);
        expect(tamanhos).toEqual(expect.arrayContaining(['192x192:any', '512x512:any', '192x192:maskable', '512x512:maskable']));
        for (const i of manifesto.icons) expect(existsSync(pub(i.src.slice(1)))).toBe(true);
    });
    it('o index.html aponta para o manifesto', () => {
        expect(readFileSync(join(RAIZ_APP, 'index.html'), 'utf8')).toContain('rel="manifest" href="/manifest.webmanifest"');
    });
});

describe('service worker', () => {
    it('tem versão', () => {
        expect(sw).toMatch(/const VERSAO = '[^']+'/);
    });
    it('a navegação vai à rede (offline.html só sem rede)', () => {
        expect(sw).toMatch(/req\.mode === 'navigate'[\s\S]*?fetch\(req\)\.catch/);
    });
    it('não guarda dados.json nem /dados/', () => {
        const casco = sw.match(/const CASCO = \[([^\]]*)\]/)?.[1] ?? '';
        expect(casco).not.toContain('dados');
        const ehCasco = sw.match(/function ehCasco[\s\S]*?\n\}/)?.[0] ?? '';
        expect(ehCasco).not.toContain('dados');
        expect(ehCasco).toContain('/build/assets/');
    });
    it('a página offline existe e não tem script embutido (a CSP bloquearia)', () => {
        const html = readFileSync(pub('offline.html'), 'utf8');
        expect(html).toContain('Tentar de novo');
        expect(html).not.toMatch(/onclick=|<script>(?!<)/);
    });
});

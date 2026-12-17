/*
 * Service worker (padrão UP, regra 15): guarda SÓ o casco estático.
 * - /build/assets (JS e CSS com hash), ícones, manifesto e offline.html: cache primeiro.
 * - Navegação (a página) vai sempre à rede; sem rede, mostra offline.html.
 * - dados.json e os arquivos de /dados/ NUNCA são guardados: um painel com números velhos
 *   apresentados como atuais é pior que nenhum (revisão de UX, 7.4). Para leitura sem internet,
 *   isso precisa virar decisão do dono, com aviso visível de "dados salvos no aparelho".
 * Mudou este arquivo ou o manifesto? Suba VERSAO.
 */
const VERSAO = 'mandatos-v1';
const CASCO = ['/offline.html', '/offline.js', '/manifest.webmanifest', '/favicon.svg', '/icones/icone-192.png', '/icones/icone-512.png'];

self.addEventListener('install', (e) => {
    e.waitUntil(caches.open(VERSAO).then((c) => c.addAll(CASCO)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
    e.waitUntil(
        caches
            .keys()
            .then((chaves) => Promise.all(chaves.filter((k) => k !== VERSAO).map((k) => caches.delete(k))))
            .then(() => self.clients.claim()),
    );
});

function ehCasco(url) {
    return url.pathname.startsWith('/build/assets/') || url.pathname.startsWith('/icones/') || CASCO.includes(url.pathname);
}

self.addEventListener('fetch', (e) => {
    const req = e.request;
    if (req.method !== 'GET') return;
    const url = new URL(req.url);
    if (url.origin !== self.location.origin) return;

    if (req.mode === 'navigate') {
        e.respondWith(fetch(req).catch(() => caches.match('/offline.html')));
        return;
    }
    if (ehCasco(url)) {
        e.respondWith(
            caches.match(req).then(
                (salvo) =>
                    salvo ||
                    fetch(req).then((resp) => {
                        if (resp.ok) {
                            const copia = resp.clone();
                            caches.open(VERSAO).then((c) => c.put(req, copia));
                        }
                        return resp;
                    }),
            ),
        );
    }
    // o resto (dados.json, /dados/*) segue direto para a rede, sem cache
});

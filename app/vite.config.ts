/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import tailwindcss from '@tailwindcss/vite';
import { fileURLToPath, URL } from 'node:url';
import { readFileSync } from 'node:fs';
import type { Plugin } from 'vite';

// No `npm run dev`, /dados.json vem direto de ../saida (no Docker, quem serve é o nginx).
const dadosDoCalculo = (): Plugin => ({
    name: 'dados-do-calculo',
    apply: 'serve',
    configureServer(server) {
        server.middlewares.use('/dados.json', (_req, res) => {
            res.setHeader('Content-Type', 'application/json');
            res.end(readFileSync(new URL('../saida/dados.json', import.meta.url)));
        });
    },
});

export default defineConfig({
    plugins: [vue(), tailwindcss(), dadosDoCalculo()],
    resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
    // os arquivos montados vão para /build/assets, que o service worker guarda (padrão UP, regra 15)
    build: { outDir: 'dist', assetsDir: 'build/assets' },
    test: { globals: true, environment: 'jsdom', include: ['src/**/__tests__/**/*.test.ts'] },
});

import { createApp } from 'vue';
import App from './App.vue';
import { router } from './router';
import { carregar } from './lib/dados';
import './estilo.css';

createApp(App).use(router).mount('#app');
carregar();

// Service worker só em produção e em origem segura (https ou a máquina local).
const local = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
if (import.meta.env.PROD && 'serviceWorker' in navigator && (location.protocol === 'https:' || local)) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js').catch((e) => console.error('Service worker não registrado', e));
    });
}

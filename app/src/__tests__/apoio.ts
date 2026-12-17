// Lê o dados.json gerado pelo script Python (saida/dados.json), para os testes conferirem o app contra ele.
// O Vitest roda da pasta app/ (no jsdom, import.meta.url não é caminho de arquivo).
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { Dados } from '@/types';

export const RAIZ_APP = process.cwd();
export const DADOS: Dados = JSON.parse(readFileSync(resolve(RAIZ_APP, '../saida/dados.json'), 'utf8'));

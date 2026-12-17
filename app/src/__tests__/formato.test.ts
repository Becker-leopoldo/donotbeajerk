import { comSinal, data, falado, faixaDaNota, mesAno, notaEmPalavras, numero, periodo, simbolo } from '@/lib/formato';

describe('formato pt-BR', () => {
    it('usa vírgula decimal e ponto de milhar', () => {
        expect(numero(1234.5)).toBe('1.234,50');
        expect(numero(0.125, 1)).toBe('0,1');
    });
    it('escreve o sinal de menos tipográfico e nunca "−0"', () => {
        expect(comSinal(-1.387)).toBe('−1,39');
        expect(comSinal(0.896)).toBe('+0,90');
        expect(comSinal(-0.001)).toBe('0,00');
        expect(numero(-0.004)).toBe('0,00');
    });
    it('fala o número para o leitor de tela', () => {
        expect(falado(-0.52)).toBe('menos 0,52');
        expect(falado(0.9)).toBe('mais 0,90');
        expect(falado(null)).toBe('sem dado');
    });
    it('formata datas e períodos', () => {
        expect(mesAno('2016-04')).toBe('abr/2016');
        expect(data('2026-12-16T19:56:58')).toBe('16/12/2026');
        expect(periodo('2003-01', '2006-12')).toBe('2003–2006');
    });
    it('põe a nota em palavras com os cortes declarados (0,25 e 0,75), simétricos', () => {
        expect(faixaDaNota(0.8)).toBe('bem-acima');
        expect(faixaDaNota(-0.8)).toBe('bem-abaixo');
        expect(faixaDaNota(0.25)).toBe('perto');
        expect(faixaDaNota(-0.25)).toBe('perto');
        expect(faixaDaNota(0.5)).toBe('acima');
        expect(notaEmPalavras(-0.5)).toBe('abaixo da média do período');
        expect(simbolo(0.1)).toBe('●');
        expect(simbolo(-0.5)).toBe('▼');
        expect(simbolo(-1)).toBe('▼▼'); // bem abaixo: símbolo dobrado, igual ao quadro do Início
        expect(simbolo(null)).toBe('–');
    });
});

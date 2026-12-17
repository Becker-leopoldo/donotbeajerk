// Olhar de atacante: o dados.json é texto de fora do código. Se fosse adulterado, nada dele pode virar script.
import { linkSeguro } from '@/lib/formato';

describe('links das fontes', () => {
    it.each(['https://api.bcb.gov.br/dados/serie/bcdata.sgs.433/dados?formato=json', 'http://exemplo.gov.br/x'])('aceita %s', (u) => {
        expect(linkSeguro(u)).toBe(u);
    });
    it.each(['javascript:alert(1)', ' JavaScript:alert(1)', 'data:text/html,<script>alert(1)</script>', 'vbscript:x', '//outro.site', '/relativo', '', null, undefined])(
        'recusa %s',
        (u) => {
            expect(linkSeguro(u as string | null)).toBeNull();
        },
    );
});

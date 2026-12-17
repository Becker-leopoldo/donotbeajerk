"""Testes do cálculo, com os dados do cache_referencia.json (sem internet).

Rodar:  python -m unittest -v test_ranking.py
"""
import json
import math
import os
import unittest

import numpy as np

import ranking_mandatos as rm

AQUI = os.path.dirname(os.path.abspath(__file__))
CACHE = json.load(open(os.path.join(AQUI, "cache_referencia.json"), encoding="utf-8"))
S = CACHE["series"]

SM = "Salário mínimo real (%/ano)"
DESP = "Despesa do governo central (p.p./ano)"
INV = "Investimento médio (% PIB)"


def inpc_ano(ano):
    m = rm.mensal(S, "bcb_188")
    return np.prod([1 + m[(ano, mm)] / 100 for mm in range(1, 13)])


class CenarioBase(unittest.TestCase):
    def test_ordem_bate_com_a_analise_original(self):
        # as correções de 16/12/2026 (corrupção por ano, desemprego de Dilma I numa série só)
        # mexem nas notas em até 0,09, mas não na ordem
        # a análise original tinha 9 temas: o tema Segurança (16/12/2026) fica de fora desta conferência
        _, tot = rm.pontuar(rm.indicadores(S), tirar=("Segurança",))
        ref = CACHE["referencia"]["tot9"]
        self.assertEqual(rm.ordem(tot), sorted(rm.MANDATOS, key=lambda m: -ref[m]))
        for i, m in enumerate(rm.MANDATOS):
            self.assertAlmostEqual(tot[i], ref[m], delta=0.1, msg=m)


HOM = "Homicídios por 100 mil (variação por ano)"


class Seguranca(unittest.TestCase):
    """Tema Segurança: taxa de homicídios do SIM (Ministério da Saúde), como variação por ano."""

    def test_taxa_e_obitos_sobre_populacao(self):
        t = rm.taxa_homicidios(S)
        self.assertAlmostEqual(t[2017], S["sim_homicidios"]["2017"] / S["wb_SP.POP.TOTL"]["2017"] * 1e5, places=9)

    def test_usa_ate_dois_anos_antes_do_mais_recente(self):
        # o ano mais recente do SIM é parcial e o anterior, preliminar
        t = rm.taxa_homicidios(S)
        self.assertEqual(max(t), max(int(a) for a in S["sim_homicidios"]) - 2)
        self.assertEqual(min(t), 2002)

    def test_variacao_por_ano_no_mandato(self):
        t = rm.taxa_homicidios(S)
        R = rm.indicadores(S)
        self.assertAlmostEqual(R[HOM]["Lula III"], (t[max(t)] - t[2022]) / (max(t) - 2022), places=9)
        self.assertAlmostEqual(R[HOM]["Bolsonaro"], (t[2022] - t[2018]) / 4, places=9)

    def test_tema_e_indicador(self):
        self.assertEqual(rm.PILARES["Segurança"], [(HOM, False)])
        self.assertEqual(rm.PILAR_ID["Segurança"], "seguranca")
        self.assertEqual(rm.INDICADORES[HOM]["id"], "homicidios")
        self.assertEqual(len(rm.PILARES), 10)

    def test_sem_a_serie_de_indeterminadas_o_calculo_nao_quebra(self):
        S2 = {k: v for k, v in S.items() if k != "sim_indeterminadas"}
        cen = [c["cenario"] for c in rm.cenarios(S2, rm.indicadores(S2))]
        self.assertNotIn("Homicídios somando as mortes de causa indeterminada", cen)
        self.assertIn("10 pilares (base)", cen)

    def test_janela_sem_defasagem_reproduz(self):
        z = rm.indicadores_janelas(S, defasagem=0)
        b = rm.indicadores(S)
        for m in rm.MANDATOS:
            self.assertAlmostEqual(z[HOM][m], b[HOM][m], places=9, msg=m)

    @unittest.skipUnless("sim_indeterminadas" in S, "PENDENTE: série Y10–Y34 do SIM ainda não está no cache (TabNet fora do ar em 16/12/2026)")
    def test_cenario_com_mortes_de_causa_indeterminada(self):
        # Y10–Y34 quase dobrou de 2017 a 2019: parte da queda de homicídios pode ser só classificação
        t = rm.taxa_homicidios(S, com_indeterminadas=True)
        obitos = S["sim_homicidios"]["2019"] + S["sim_indeterminadas"]["2019"]
        self.assertAlmostEqual(t[2019], obitos / S["wb_SP.POP.TOTL"]["2019"] * 1e5, places=9)
        R = rm.indicadores(S, com_indeterminadas=True)
        self.assertAlmostEqual(R[HOM]["Bolsonaro"], (t[2022] - t[2018]) / 4, places=9)
        cen = [c["cenario"] for c in rm.cenarios(S, rm.indicadores(S))]
        self.assertIn("Homicídios somando as mortes de causa indeterminada", cen)

    def test_sem_2020_tira_o_ano_de_bolsonaro(self):
        t = rm.taxa_homicidios(S)
        v = rm.bolsonaro_por_ano(S, {2020})[HOM]
        self.assertAlmostEqual(v, np.mean([t[y] - t[y - 1] for y in (2019, 2021, 2022)]), places=9)


class Escalas(unittest.TestCase):
    """Defeitos 2 e 3: corrupção em outra escala; desemprego de Dilma I juntando duas pesquisas."""

    def test_corrupcao_e_variacao_por_ano(self):
        R = rm.indicadores(S)
        w = rm.anual(S, "wb_GOV_WGI_CC.EST")
        f = rm.F16
        corr = R["Controle da corrupção (variação por ano)"]
        self.assertAlmostEqual(corr["Lula I"], (w[2006] - w[2002]) / 4, places=9)
        self.assertAlmostEqual(corr["Dilma II"], (w[2015] + f * (w[2016] - w[2015]) - w[2014]) / (1 + f), places=9)

    def test_desemprego_de_dilma_i_usa_uma_serie_so(self):
        R = rm.indicadores(S)
        des = rm.anual(S, "wb_SL.UEM.TOTL.ZS")
        self.assertAlmostEqual(R["Desemprego (p.p./ano)"]["Dilma I"], (des[2014] - des[2010]) / 4, places=9)


class Avisos(unittest.TestCase):
    """Defeitos 4 e 5: valor faltante e pilar vazio passavam em silêncio."""

    def setUp(self):
        rm.AVISOS.clear()

    def test_em_avisa_quando_usa_mes_anterior(self):
        m = rm.mensal(S, "bcb_13762")
        self.assertEqual(rm.em(m, 2016, 6), m[(2016, 4)])
        self.assertTrue(any("bcb_13762" in a and "06/2016" in a for a in rm.AVISOS), rm.AVISOS)

    def test_em_nao_avisa_quando_o_mes_existe(self):
        rm.em(rm.mensal(S, "bcb_13762"), 2016, 4)
        self.assertEqual(rm.AVISOS, set())

    def test_pilar_vazio_nao_derruba_o_total(self):
        R = rm.indicadores(S)
        R["Gasto em saúde, real por habitante (%/ano)"]["Lula III"] = float("nan")  # educação já é vazia
        _, tot = rm.pontuar(R)
        self.assertTrue(np.all(np.isfinite(tot)))
        self.assertTrue(any("Lula III" in a and "Saúde e educação" in a for a in rm.AVISOS), rm.AVISOS)


class Corte2016(unittest.TestCase):
    """Defeito 1: salário mínimo e despesa ignoravam o cenário de 2016."""

    def test_salario_minimo_com_2016_inteiro_para_temer(self):
        R = rm.indicadores(S, "temer")
        # Dilma II = só 2015: R$ 724 (dez/2014) -> R$ 788 (dez/2015), descontado o INPC de 2015
        esperado = (788 / 724 / inpc_ano(2015) - 1) * 100
        self.assertAlmostEqual(R[SM]["Dilma II"], esperado, places=6)

    def test_salario_minimo_com_2016_inteiro_para_dilma(self):
        R = rm.indicadores(S, "dilma")
        # Temer = 2017 e 2018: R$ 880 (dez/2016) -> R$ 954 (dez/2018)
        esperado = ((954 / 880 / (inpc_ano(2017) * inpc_ano(2018))) ** (1 / 2) - 1) * 100
        self.assertAlmostEqual(R[SM]["Temer"], esperado, places=6)

    def test_despesa_com_2016_inteiro_para_dilma(self):
        R = rm.indicadores(S, "dilma")
        # sem ponto de dez/2016 na série digitada: interpolado entre abr/2016 (19,9) e dez/2018 (19,3)
        dez16 = 19.9 + (8 / 32) * (19.3 - 19.9)
        self.assertAlmostEqual(R[DESP]["Dilma II"], (dez16 - 18.1) / 2, places=6)
        self.assertAlmostEqual(R[DESP]["Temer"], (19.3 - dez16) / 2, places=6)

    def test_cenario_dividido_nao_muda(self):
        R = rm.indicadores(S)
        self.assertAlmostEqual(R[DESP]["Dilma II"], (19.9 - 18.1) / (16 / 12), places=6)


class Pandemia(unittest.TestCase):
    """Defeito 3: tirar 2020 só mudava PIB e primário."""

    def test_sem_2020_vale_para_investimento(self):
        R = rm.indicadores(S, excluir={2020})
        fbcf = rm.anual(S, "wb_NE.GDI.FTOT.ZS")
        self.assertAlmostEqual(R[INV]["Bolsonaro"], np.mean([fbcf[y] for y in (2019, 2021, 2022)]), places=6)

    def test_sem_2020_vale_para_desemprego(self):
        R = rm.indicadores(S, excluir={2020})
        q = {(int(k[:4]), int(k[-1])): v for k, v in S["ibge_4099"].items()}
        esperado = np.mean([q[(y, 4)] - q[(y - 1, 4)] for y in (2019, 2021, 2022)])
        self.assertAlmostEqual(R["Desemprego (p.p./ano)"]["Bolsonaro"], esperado, places=6)

    def test_sem_excluir_nada_o_calculo_ano_a_ano_reproduz_a_base(self):
        base = rm.indicadores(S)
        ano_a_ano = rm.bolsonaro_por_ano(S, excluir=set())
        for ind, v in ano_a_ano.items():
            if v is None or (isinstance(v, float) and math.isnan(v)):
                continue
            self.assertAlmostEqual(v, base[ind]["Bolsonaro"], places=6, msg=ind)

    def test_outros_mandatos_nao_mudam(self):
        base, sem = rm.indicadores(S), rm.indicadores(S, excluir={2020, 2021})
        for ind in base:
            for m in rm.MANDATOS:
                if m == "Bolsonaro":
                    continue
                a, b = base[ind][m], sem[ind][m]
                if isinstance(a, float) and math.isnan(a):
                    continue
                self.assertAlmostEqual(a, b, places=9, msg=f"{ind} / {m}")


class DadosDoApp(unittest.TestCase):
    """O que a tela lê: sorteio de pesos, faixas pela regra declarada, mandatos, indicadores e séries."""

    @classmethod
    def setUpClass(cls):
        cls.R = rm.indicadores(S)
        cls.P, cls.tot = rm.pontuar(cls.R)
        cls.cen = rm.cenarios(S, cls.R)

    def test_sorteio_tem_semente_fixa_e_soma_100(self):
        a = rm.sorteio_pesos(self.P, n=2000)
        b = rm.sorteio_pesos(self.P, n=2000)
        self.assertEqual(a, b)
        for m in rm.MANDATOS:
            self.assertAlmostEqual(sum(a[m]), 100, delta=0.05)

    def test_dados_ate_de_serie_emendada_e_o_fim_da_mais_nova(self):
        # séries que se emendam (forma antiga e atual) valem até o fim da mais nova, não da antiga
        info = {i["id"]: i for i in rm.info_indicadores(S, self.R)}
        self.assertGreaterEqual(info["divida_bruta"]["dados_ate"], "2025")
        self.assertGreaterEqual(info["carga"]["dados_ate"], "2023")
        self.assertGreaterEqual(info["salario_minimo"]["dados_ate"], "2025")

    def test_hora_de_brasilia(self):
        self.assertEqual(rm.agora_brasilia().utcoffset(), rm.dt.timedelta(hours=-3))

    def test_faixas_pela_regra(self):
        # estável = mesma posição em >= 90% dos sorteios e em todos os cenários menos um, no máximo
        sorteio = {m: [0.0] * 7 for m in rm.MANDATOS}
        ordem = list(rm.MANDATOS)
        for i, m in enumerate(ordem):
            sorteio[m][i] = 100.0
        cen = [{"ordem": ordem} for _ in range(10)]
        f = rm.faixas(sorteio, cen)
        self.assertEqual(f["topo"], [ordem[0], ordem[1], ordem[2], ordem[3], ordem[4], ordem[5], ordem[6]][:len(f["topo"])])
        self.assertEqual(len(f["topo"]) + len(f["meio"]) + len(f["base"]), 7)

        # o 2º e o 3º trocam metade das vezes: viram meio, e o resto da fila também
        sorteio2 = {m: list(v) for m, v in sorteio.items()}
        sorteio2[ordem[1]] = [0, 50, 50, 0, 0, 0, 0]
        sorteio2[ordem[2]] = [0, 50, 50, 0, 0, 0, 0]
        f2 = rm.faixas(sorteio2, cen)
        self.assertEqual(f2["topo"], [ordem[0]])
        self.assertIn(ordem[1], f2["meio"])
        self.assertIn(ordem[2], f2["meio"])

        # cenários: dois cenários fora da posição tiram a estabilidade
        cen3 = [{"ordem": ordem}] * 8 + [{"ordem": [ordem[1], ordem[0]] + ordem[2:]}] * 2
        f3 = rm.faixas(sorteio, cen3)
        self.assertNotIn(ordem[0], f3["topo"])

    def test_faixas_em_ordem_cronologica_dentro_do_grupo(self):
        sorteio = rm.sorteio_pesos(self.P, n=4000)
        f = rm.faixas(sorteio, self.cen)
        for g in ("topo", "meio", "base"):
            self.assertEqual(f[g], [m for m in rm.MANDATOS if m in f[g]])

    def test_cenarios_tem_grupo_e_total(self):
        grupos = {c["grupo"] for c in self.cen}
        self.assertTrue({"base", "temas", "peso", "2016", "crises", "conta"} <= grupos)
        base = self.cen[0]
        self.assertEqual(base["grupo"], "base")
        for i, m in enumerate(rm.MANDATOS):
            self.assertAlmostEqual(base["totais"][m], float(self.tot[i]), places=9)

    def test_pesos_dos_cenarios_reproduzem_o_total(self):
        # o app recalcula com pesos: o mesmo cálculo tem de bater com o Python
        for c in self.cen:
            if c["pesos"] is None:
                continue
            for i, m in enumerate(rm.MANDATOS):
                w = [c["pesos"][rm.PILAR_ID[p]] for p in self.P]
                v = [self.P[p][i] for p in self.P]
                tot = sum(a * b for a, b in zip(w, v)) / sum(w)
                self.assertAlmostEqual(tot, c["totais"][m], places=9, msg=c["cenario"])

    def test_mandatos_e_indicadores_tem_o_que_a_tela_explica(self):
        mand = rm.info_mandatos()
        self.assertEqual([x["mandato"] for x in mand], rm.MANDATOS)
        self.assertEqual(next(x for x in mand if x["mandato"] == "Dilma II")["meses"], 16)
        self.assertTrue(next(x for x in mand if x["mandato"] == "Lula III")["em_andamento"])
        ids = [i["id"] for i in rm.INDICADORES.values()]
        self.assertEqual(len(ids), len(set(ids)))
        self.assertEqual(set(rm.INDICADORES), set(self.R))

    def test_series_ano_a_ano(self):
        ser = rm.series_anuais(S)
        pib = ser["pib_pc"]["series"][0]["pontos"]
        self.assertEqual(pib[0][0], 2003)
        # resultado primário aparece com o sinal de quem lê: positivo = sobrou
        prim = dict(ser["primario"]["series"][0]["pontos"])
        self.assertAlmostEqual(prim[2005], 3.74)




class Defasagem(unittest.TestCase):
    """Cenário "efeitos com um ano de atraso": cada mandato passa a responder pelos 12 meses
    seguintes ao seu fim, e deixa os primeiros 12 meses para o anterior."""

    @classmethod
    def setUpClass(cls):
        cls.base = rm.indicadores(S)
        cls.zero = rm.indicadores_janelas(S, defasagem=0)
        cls.um = rm.indicadores_janelas(S, defasagem=1)

    def test_janelas_andam_um_ano(self):
        j0, j1 = rm.janelas_tempo(0), rm.janelas_tempo(1)
        self.assertEqual(j1["Lula I"], (2003, 2007))
        self.assertAlmostEqual(j1["Dilma II"][1], 2016 + rm.F16)
        self.assertEqual(j1["Temer"][0], j1["Dilma II"][1])
        for m in rm.MANDATOS[:-1]:
            self.assertAlmostEqual(j1[m][0], j0[m][0] + 1)

    def test_sem_defasagem_reproduz_o_calculo_padrao(self):
        # o cálculo por janela, com defasagem 0, chega exatamente aos números da base: é dele que
        # saem os valores de partida que o app mostra
        for ind, por_m in self.base.items():
            for m, v in por_m.items():
                w = self.zero[ind][m]
                if isinstance(v, float) and math.isnan(v):
                    self.assertTrue(w is None or math.isnan(w), (ind, m))
                    continue
                self.assertAlmostEqual(v, w, places=6, msg=(ind, m))
        P0, t0 = rm.pontuar(self.base)
        P1, t1 = rm.pontuar(self.zero)
        self.assertEqual(rm.ordem(t0), rm.ordem(t1))

    def test_pib_de_lula_i_com_defasagem_e_2004_a_2007(self):
        pib = rm.anual(S, "ibge_pibpc")
        esperado = (np.prod([1 + pib[y] / 100 for y in range(2004, 2008)]) ** (1 / 4) - 1) * 100
        self.assertAlmostEqual(self.um["PIB per capita (%/ano)"]["Lula I"], esperado, places=6)

    def test_desemprego_de_bolsonaro_com_defasagem_e_2019_a_2023(self):
        q = {(int(k[:4]), int(k[-1])): v for k, v in S["ibge_4099"].items()}
        self.assertAlmostEqual(self.um["Desemprego (p.p./ano)"]["Bolsonaro"], (q[(2023, 4)] - q[(2019, 4)]) / 4, places=6)

    def test_sem_ponto_exato_fica_de_fora_em_vez_de_inventar(self):
        # o gasto federal tem um ponto por mandato: com a janela deslocada, não há dado
        for m in rm.MANDATOS:
            v = self.um[DESP][m]
            self.assertTrue(v is None or math.isnan(v), m)

    def test_mes_que_falta_entre_vizinhos_proximos_e_interpolado(self):
        # abril de 2017 (fronteira Dilma II/Temer com defasagem) falta no cache mensal da dívida:
        # entre dez/2016 e dez/2017 a reta é aceitável e vira aviso; o tema fiscal não pode sumir
        for ind in ("Dívida bruta (p.p./ano)", "Déficit primário médio (% PIB)"):
            for m in ("Dilma II", "Temer"):
                self.assertFalse(math.isnan(self.um[ind][m]), (ind, m))

    def test_valores_de_partida_refazem_cada_numero(self):
        # o que o app mostra ("era X, ficou Y em N anos") tem de dar exatamente o número usado
        contas = {}
        R = rm.indicadores_janelas(S, 0, contas)
        n = 0
        for ind, por_m in R.items():
            for m, v in por_m.items():
                if math.isnan(v):
                    continue
                self.assertIn(m, contas[ind], (ind, m))
                self.assertAlmostEqual(rm.refaz(contas[ind][m]), self.base[ind][m], places=6, msg=(ind, m))
                n += 1
        self.assertGreater(n, 95)

    def test_contas_vao_para_o_app(self):
        d = rm.dados_do_app_contas(S)
        self.assertEqual(set(d), {i["id"] for i in rm.info_indicadores(S, self.base)})
        c = d["desemprego"]["Bolsonaro"]
        self.assertEqual((c["inicio"]["quando"], c["fim"]["quando"]), ("4º tri/2018", "4º tri/2022"))
        self.assertEqual(d["pib_pc"]["Lula I"]["itens"][0]["quando"], "2003")

    def test_cenario_existe_e_todos_tem_total(self):
        cen = [c for c in rm.cenarios(S, self.base) if c["grupo"] == "defasagem"]
        self.assertEqual(len(cen), 1)
        self.assertTrue(all(not math.isnan(v) for v in cen[0]["totais"].values()))

#!/usr/bin/env python3
"""
Ranking dos mandatos presidenciais brasileiros (2003–2026), versão reproduzível.

O que faz:
  1. Baixa as séries direto das APIs oficiais (Banco Central/SGS, IBGE/SIDRA, Banco Mundial).
  2. Salva os dados brutos em ./dados_brutos/ com data e hora de extração.
  3. Calcula os indicadores por mandato, os 10 pilares, o ranking geral e os testes de robustez.
  4. Compara o resultado com os números usados na análise original (cache_referencia.json).

Uso:
  pip install requests numpy
  python ranking_mandatos.py            # baixa tudo das fontes oficiais
  python ranking_mandatos.py --offline  # usa só cache_referencia.json (para conferir o cálculo)

Saídas em ./saida/: indicadores.csv, pilares.csv, cenarios.csv, relatorio.md
"""
import argparse, csv, datetime as dt, json, math, os, sys
import numpy as np

AQUI = os.path.dirname(os.path.abspath(__file__))
BRUTOS = os.path.join(AQUI, "dados_brutos")
SAIDA = os.path.join(AQUI, "saida")

# ---------------------------------------------------------------- fontes
SGS = {  # Banco Central, Sistema Gerenciador de Séries Temporais
    "bcb_433": ("IPCA, variação mensal (%)", 433),
    "bcb_188": ("INPC, variação mensal (%)", 188),
    "bcb_1619": ("Salário mínimo nominal (R$)", 1619),
    "bcb_13762": ("Dívida bruta do governo geral (% PIB), metodologia atual", 13762),
    "bcb_4537": ("Dívida bruta do governo geral (% PIB), metodologia até 2007", 4537),
    "bcb_4513": ("Dívida líquida do setor público (% PIB)", 4513),
    "bcb_5793": ("NFSP primário, 12 meses (% PIB; positivo = déficit)", 5793),
}
WB = {  # Banco Mundial (dados brasileiros compilados/estimados por organismos internacionais)
    "wb_SL.UEM.TOTL.ZS": ("Desemprego, estimativa OIT (%) — usada de Lula I a Dilma I (até 2014)", "SL.UEM.TOTL.ZS", None),
    "wb_SI.POV.GINI": ("Gini (Banco Mundial, microdados PNAD/PNADC)", "SI.POV.GINI", None),
    "wb_SI.POV.UMIC": ("Pobreza a US$ 8,30/dia PPC 2021 (%)", "SI.POV.UMIC", None),
    "wb_SL.GDP.PCAP.EM.KD": ("PIB por pessoa ocupada (OIT, PPC 2021)", "SL.GDP.PCAP.EM.KD", None),
    "wb_NE.GDI.FTOT.ZS": ("Formação bruta de capital fixo (% PIB)", "NE.GDI.FTOT.ZS", None),
    "wb_SE.XPD.TOTL.GD.ZS": ("Gasto público em educação (% PIB), INEP/UNESCO", "SE.XPD.TOTL.GD.ZS", None),
    "wb_SH.XPD.GHED.GD.ZS": ("Gasto público em saúde (% PIB), OMS", "SH.XPD.GHED.GD.ZS", None),
    "wb_GOV_WGI_CC.EST": ("Controle da Corrupção (WGI, estimativa)", "GOV_WGI_CC.EST", 3),
    "wb_SP.POP.TOTL": ("População (Banco Mundial, a partir das estimativas do IBGE e da ONU)", "SP.POP.TOTL", None),
}
# Ministério da Saúde, Sistema de Informações sobre Mortalidade (SIM), pelo TabNet do DATASUS.
# Homicídio = agressões (CID-10 X85–Y09) + intervenções legais (Y35–Y36), por residência: o critério
# do Atlas da Violência (Ipea/FBSP). O ano mais recente é parcial e o anterior, preliminar.
SIM_URL = "http://tabnet.datasus.gov.br/cgi/tabcgi.exe?sim/cnv/ext10uf.def"
SIM = {  # (descrição, grandes grupos da CID-10 no formulário do TabNet)
    "sim_homicidios": ("Óbitos por homicídio, X85–Y09 + Y35–Y36 (SIM/DATASUS)", ("4", "6")),
    # Mortes violentas de intenção indeterminada: quase dobraram de 2017 a 2019; parte pode ser homicídio
    # não classificado ("homicídios ocultos", Atlas da Violência). Usadas num cenário, não no padrão.
    "sim_indeterminadas": ("Óbitos violentos de intenção indeterminada, Y10–Y34 (SIM/DATASUS)", ("5",)),
}
SIDRA = {  # IBGE
    "ibge_pibpc": ("PIB per capita, variação em volume (%) — tabela 6784", "/t/6784/n1/all/v/all/p/all"),
    "ibge_4099": ("Taxa de desocupação trimestral, PNAD Contínua (%) — tabela 4099", "/t/4099/n1/all/v/4099/p/all"),
    "ibge_7435": ("Gini do rendimento domiciliar per capita — tabela 7435", "/t/7435/n1/all/v/all/p/all"),
}
# Séries sem API estável: digitadas da publicação oficial (conferir na fonte indicada)
MANUAL = {
    "metas_cmn": {"fonte": "Conselho Monetário Nacional / Banco Central, histórico de metas",
                  "dados": {2003: 4.0, 2004: 5.5, **{y: 4.5 for y in range(2005, 2019)}, 2019: 4.25, 2020: 4.0,
                            2021: 3.75, 2022: 3.5, 2023: 3.25, 2024: 3.0, 2025: 3.0, 2026: 3.0}},
    "carga_antiga": {"fonte": "Receita Federal, via TCU (Contas do Governo 2010, ficha 3.1) — PIB antigo",
                     "dados": {2002: 32.06, 2006: 34.25, 2010: 34.13}},
    "carga_tesouro": {"fonte": "Tesouro Nacional, Boletim da Carga Tributária Bruta do Governo Geral 2025 (série revisada)",
                      "dados": {2010: 30.3, 2011: 31.0, 2012: 30.6, 2013: 30.3, 2014: 29.5, 2015: 29.7, 2016: 29.8,
                                2017: 29.9, 2018: 30.4, 2019: 30.4, 2020: 29.2, 2021: 30.9, 2022: 31.2, 2023: 30.3,
                                2024: 32.2, 2025: 32.4}},
    "despesa_gc": {"fonte": "Tesouro, Resultado do Tesouro Nacional, série 10.03.1 (12 meses/PIB). "
                            "ATENÇÃO: lido de republicação (ValorFinal); conferir na planilha oficial do RTN",
                   "dados": {"2002-12": 15.9, "2006-12": 16.8, "2010-12": 18.2, "2014-12": 18.1, "2016-04": 19.9,
                             "2018-12": 19.3, "2022-12": 18.0, "2026-10": 19.2}},
    "pibpc_trimestral": {"fonte": "IBGE, Contas Nacionais Trimestrais (03/03/2026): PIB per capita 2025 +1,9%. "
                                  "Usado só se a tabela anual 6784 ainda não tiver o ano",
                         "dados": {2025: 1.9}},
    "salario_minimo_decretos": {"fonte": "Leis e decretos do salário mínimo (valor vigente em dezembro). "
                                         "Só completam a série SGS 1619 quando falta o mês (o cache tem poucos pontos)",
                                "dados": {"2003-12": 240, "2004-12": 260, "2005-12": 300, "2007-12": 380,
                                          "2008-12": 415, "2009-12": 465, "2011-12": 545, "2012-12": 622,
                                          "2013-12": 678, "2015-12": 788, "2016-12": 880, "2017-04": 937,
                                          "2017-12": 937, "2019-12": 998, "2020-12": 1045, "2021-12": 1100,
                                          "2023-12": 1320, "2024-12": 1412, "2025-12": 1518}},
    "precatorios_2023": {"fonte": "Banco Central, nota de estatísticas fiscais de fev/2024: R$ 92,4 bi ≈ 0,85% do PIB",
                         "dados": 0.85},
}

AVISOS = set()  # aproximações feitas durante o cálculo; vão para o relatório

MANDATOS = ["Lula I", "Lula II", "Dilma I", "Dilma II", "Temer", "Bolsonaro", "Lula III"]
F16 = 4 / 12  # fração de 2016 atribuída a Dilma (jan–abr); o resto vai para Temer


# ---------------------------------------------------------------- extração
def _get(url, params=None):
    import requests
    r = requests.get(url, params=params, timeout=60, headers={"Accept": "application/json"})
    r.raise_for_status()
    return r.json()


def baixar_sgs(cod):
    out = {}
    for ini, fim in [("01/01/2002", "31/12/2011"), ("01/01/2012", "31/12/2021"), ("01/01/2022", dt.date.today().strftime("%d/%m/%Y"))]:
        js = _get(f"https://api.bcb.gov.br/dados/serie/bcdata.sgs.{cod}/dados",
                  {"formato": "json", "dataInicial": ini, "dataFinal": fim})
        for row in js:
            dd, mm, yy = row["data"].split("/")
            out[f"{yy}-{mm}"] = float(row["valor"])
    return out


def baixar_wb(code, source):
    p = {"format": "json", "per_page": 200}
    if source:
        p["source"] = source
    js = _get(f"https://api.worldbank.org/v2/country/BRA/indicator/{code}", p)
    return {str(r["date"]): float(r["value"]) for r in js[1] if r["value"] is not None}


def baixar_sim(grupos, primeiro=2002):
    """Óbitos por ano (Brasil) dos grandes grupos de causa externa pedidos, pelo formulário do TabNet."""
    import re
    import requests
    campos = [("Linha", "Ano_do_Óbito"), ("Coluna", "--Não-Ativa--"), ("Incremento", "Óbitos_p/Residênc")]
    campos += [("Arquivos", f"extuf{a % 100:02d}.dbf") for a in range(primeiro, dt.date.today().year + 1)]
    campos += [("SGrande_Grupo_CID10", g) for g in grupos]
    for n in ["SRegião", "SUnidade_da_Federação", "SGrupo_CID10", "SCategoria_CID10", "SFaixa_Etária",
              "SFaixa_Etária_OPS", "SFaixa_Etária_det", "SFx.Etária_Menor_1A", "SSexo", "SCor/raça",
              "SEscolaridade", "SEstado_civil", "SLocal_ocorrência", "SAcid._Trabalho"]:
        campos.append((n, "TODAS_AS_CATEGORIAS__"))
    campos += [("formato", "prn"), ("mostre", "Mostra")]
    from urllib.parse import urlencode
    r = requests.post(SIM_URL, data=urlencode(campos, encoding="latin1"), timeout=120,
                      headers={"Content-Type": "application/x-www-form-urlencoded"})
    r.raise_for_status()
    txt = r.content.decode("latin1")
    out = {a: float(v) for a, v in re.findall(r'^"(\d{4})";(?:\d+;)*?(\d+)\s*$', txt, re.M)}
    if len(out) < 10:
        raise ValueError("resposta do TabNet sem a tabela esperada")
    return out


def baixar_sidra(path, chave):
    js = _get("https://apisidra.ibge.gov.br/values" + path)
    head, rows = js[0], js[1:]
    out = {}
    for r in rows:
        nome = r.get("D2N", "")
        per = r.get("D3C") or r.get("D3N")
        v = r.get("V")
        if v in (None, "", "-", "...", "X"):
            continue
        if chave == "ibge_pibpc" and "PIB per capita - variação em volume" not in nome:
            continue
        if chave == "ibge_7435" and "Coeficiente" in nome:
            continue
        if chave == "ibge_4099":
            per = f"{per[:4]}Q{int(per[4:])}"
        out[str(per)] = float(v)
    return out


def extrair(offline):
    os.makedirs(BRUTOS, exist_ok=True)
    with open(os.path.join(AQUI, "cache_referencia.json"), encoding="utf-8") as fh:
        ref = json.load(fh)
    if offline:
        print("Modo offline: usando cache_referencia.json")
        return ref["series"], {k: ref["extraido_em"] for k in ref["series"]}, ref
    S, quando, erros = {}, {}, []
    tarefas = [(k, lambda c=c: baixar_sgs(c)) for k, (_, c) in SGS.items()]
    tarefas += [(k, lambda c=c, s=s: baixar_wb(c, s)) for k, (_, c, s) in WB.items()]
    tarefas += [(k, lambda p=p, k=k: baixar_sidra(p, k)) for k, (_, p) in SIDRA.items()]
    tarefas += [(k, lambda g=g: baixar_sim(g)) for k, (_, g) in SIM.items()]
    for k, fn in tarefas:
        try:
            S[k] = fn()
            quando[k] = agora_brasilia().isoformat(timespec="seconds")
            with open(os.path.join(BRUTOS, f"{k}.json"), "w", encoding="utf-8") as fh:
                json.dump({"serie": k, "extraido_em": quando[k], "dados": S[k]}, fh, ensure_ascii=False, indent=0)
            print(f"ok   {k}: {len(S[k])} pontos")
        except Exception as e:  # cai para o cache e registra
            if k not in ref["series"]:
                quando[k] = f"FALHOU ({e.__class__.__name__}); sem cópia no cache"
                erros.append(k)
                print(f"ERRO {k}: {e} -> sem cópia no cache; fica de fora")
                continue
            S[k] = ref["series"][k]
            quando[k] = f"FALHOU ({e.__class__.__name__}); usado cache de {ref['extraido_em']}"
            erros.append(k)
            print(f"ERRO {k}: {e} -> usando cache")
    if erros:
        print("Séries que não puderam ser baixadas:", ", ".join(erros))
    return S, quando, ref


# ---------------------------------------------------------------- ferramentas
class Serie(dict):
    """dicionário (ano, mês) -> valor que lembra o nome da série, para os avisos"""
    nome = "série"


def mensal(S, k):
    """dicionário (ano, mês) -> valor"""
    s = Serie({(int(a[:4]), int(a[5:7])): v for a, v in S[k].items()})
    s.nome = k
    return s


def anual(S, k):
    return {int(a): v for a, v in S[k].items()}


def ultimo(m):
    return max(m)


def em(m, ano, mes):
    """valor no mês; se não houver, o último disponível antes (e registra o aviso)"""
    if (ano, mes) in m:
        return m[(ano, mes)]
    k = max(k for k in m if k <= (ano, mes))
    AVISOS.add(f"{getattr(m, 'nome', 'série')}: {mes:02d}/{ano} ausente; usado o valor de {k[1]:02d}/{k[0]}")
    return m[k]


def meses(a, b):
    y, mm = a
    out = []
    while (y, mm) <= b:
        out.append((y, mm))
        mm += 1
        if mm > 12:
            y, mm = y + 1, 1
    return out


def anualiza(fator, anos):
    return (fator ** (1 / anos) - 1) * 100


def taxa_homicidios(S, com_indeterminadas=False):
    """Homicídios por 100 mil habitantes, ano -> taxa. Usa até dois anos antes do mais recente do SIM:
    o mais recente é parcial e o anterior, preliminar (os números ainda sobem quando consolidam)."""
    obitos, pop = anual(S, "sim_homicidios"), anual(S, "wb_SP.POP.TOTL")
    if com_indeterminadas:
        ind = anual(S, "sim_indeterminadas")
        obitos = {y: v + ind[y] for y, v in obitos.items() if y in ind}
    ate = max(obitos) - 2
    return {y: obitos[y] / pop[y] * 1e5 for y in sorted(obitos) if y <= ate and y in pop}


def salario_minimo(S):
    sm = mensal(S, "bcb_1619")
    for k, v in MANUAL["salario_minimo_decretos"]["dados"].items():
        sm.setdefault((int(k[:4]), int(k[5:7])), v)
    return sm


def despesa_gc():
    return {(int(k[:4]), int(k[5:7])): v for k, v in MANUAL["despesa_gc"]["dados"].items()}


def interpola(m, ano, mes, nome):
    """valor no mês; se faltar, reta entre os pontos vizinhos (e registra o aviso)"""
    if (ano, mes) in m:
        return m[(ano, mes)]
    t = ano * 12 + mes
    antes = max(k for k in m if k[0] * 12 + k[1] < t)
    depois = min(k for k in m if k[0] * 12 + k[1] > t)
    ta, td = antes[0] * 12 + antes[1], depois[0] * 12 + depois[1]
    AVISOS.add(f"{nome}: {mes:02d}/{ano} interpolado entre {antes[1]:02d}/{antes[0]} e {depois[1]:02d}/{depois[0]}")
    return m[antes] + (m[depois] - m[antes]) * (t - ta) / (td - ta)


# ---------------------------------------------------------------- indicadores
def indicadores(S, atribui16="split", excluir=(), precat=False, com_indeterminadas=False):
    """excluir: anos tirados do mandato de Bolsonaro (cenários da pandemia)"""
    ipca, inpc = mensal(S, "bcb_433"), mensal(S, "bcb_188")
    dbgg, dbgg_ant, dlsp = mensal(S, "bcb_13762"), mensal(S, "bcb_4537"), mensal(S, "bcb_4513")
    prim, sm = mensal(S, "bcb_5793"), salario_minimo(S)
    pibpc = anual(S, "ibge_pibpc")
    for y, v in MANUAL["pibpc_trimestral"]["dados"].items():
        pibpc.setdefault(y, v)  # anos que a tabela anual ainda não publicou
    q = {(int(k[:4]), int(k[-1])): v for k, v in S["ibge_4099"].items()}
    des = anual(S, "wb_SL.UEM.TOTL.ZS")
    gini, pob = anual(S, "wb_SI.POV.GINI"), anual(S, "wb_SI.POV.UMIC")
    for s in (gini, pob):
        s[2010] = (s[2009] + s[2011]) / 2  # não houve PNAD em 2010
    prod, fbcf = anual(S, "wb_SL.GDP.PCAP.EM.KD"), anual(S, "wb_NE.GDI.FTOT.ZS")
    edu, sau = anual(S, "wb_SE.XPD.TOTL.GD.ZS"), anual(S, "wb_SH.XPD.GHED.GD.ZS")
    wgi = anual(S, "wb_GOV_WGI_CC.EST")
    meta = MANUAL["metas_cmn"]["dados"]
    ct_old, ct = MANUAL["carga_antiga"]["dados"], MANUAL["carga_tesouro"]["dados"]
    dgc = despesa_gc()

    fim = ultimo(ipca)                 # último mês de IPCA
    fim_fis = ultimo(dbgg)             # último mês fiscal
    fim_inpc = ultimo(inpc)
    corte = {"split": (2016, 4), "dilma": (2016, 12), "temer": (2015, 12)}[atribui16]
    ini_temer = (corte[0] + (corte[1] == 12), corte[1] % 12 + 1)
    janelas_m = {"Lula I": ((2003, 1), (2006, 12)), "Lula II": ((2007, 1), (2010, 12)), "Dilma I": ((2011, 1), (2014, 12)),
                 "Dilma II": ((2015, 1), corte), "Temer": (ini_temer, (2018, 12)), "Bolsonaro": ((2019, 1), (2022, 12)),
                 "Lula III": ((2023, 1), fim)}
    f = {"split": F16, "dilma": 1.0, "temer": 0.0}[atribui16]
    R = {}

    # 1. crescimento: PIB per capita, média geométrica anual
    def cresc(anos, pesos=None):
        pesos = pesos or {}
        lf = sum(pesos.get(y, 1) * math.log1p(pibpc[y] / 100) for y in anos)
        n = sum(pesos.get(y, 1) for y in anos)
        return (math.exp(lf / n) - 1) * 100
    anos_l3 = [y for y in (2023, 2024, 2025, 2026) if y in pibpc]
    R["PIB per capita (%/ano)"] = {
        "Lula I": cresc(range(2003, 2007)), "Lula II": cresc(range(2007, 2011)), "Dilma I": cresc(range(2011, 2015)),
        "Dilma II": cresc([2015, 2016], {2016: f}) if f > 0 else cresc([2015]),
        "Temer": cresc([2016, 2017, 2018], {2016: 1 - f}) if f < 1 else cresc([2017, 2018]),
        "Bolsonaro": cresc(range(2019, 2023)), "Lula III": cresc(anos_l3)}

    # 2. inflação: desvio médio absoluto em relação à meta (ponderado por meses)
    def desvio(a, b):
        por_ano = {}
        for y, mm in meses(a, b):
            por_ano.setdefault(y, []).append(ipca[(y, mm)])
        tot = n = 0
        for y, vs in por_ano.items():
            fat = np.prod([1 + v / 100 for v in vs])
            tot += len(vs) * abs((fat ** (12 / len(vs)) - 1) * 100 - meta[y])
            n += len(vs)
        return tot / n
    R["Desvio da meta de inflação (p.p.)"] = {k: desvio(*v) for k, v in janelas_m.items()}

    # 3. fiscal: dívida bruta (p.p./ano) e déficit primário médio
    def dur(a, b):
        return (b[0] - a[0]) + (b[1] - a[1]) / 12
    m16 = corte
    R["Dívida bruta (p.p./ano)"] = {
        "Lula I": (em(dbgg_ant, 2006, 12) - em(dbgg_ant, 2002, 12)) / 4,
        "Lula II": (em(dbgg, 2010, 12) - em(dbgg, 2006, 12)) / 4,
        "Dilma I": (em(dbgg, 2014, 12) - em(dbgg, 2010, 12)) / 4,
        "Dilma II": (em(dbgg, *m16) - em(dbgg, 2014, 12)) / dur((2014, 12), m16),
        "Temer": (em(dbgg, 2018, 12) - em(dbgg, *m16)) / dur(m16, (2018, 12)),
        "Bolsonaro": (em(dbgg, 2022, 12) - em(dbgg, 2018, 12)) / 4,
        "Lula III": (em(dbgg, *fim_fis) - em(dbgg, 2022, 12)) / dur((2022, 12), fim_fis)}
    p = lambda y, mm=12: em(prim, y, mm)
    if atribui16 == "split":
        pd2, pt = (p(2015) * 12 + p(2016, 4) * 4) / 16, (p(2016) * 8 + p(2017) * 12 + p(2018) * 12) / 32
    elif atribui16 == "dilma":
        pd2, pt = (p(2015) + p(2016)) / 2, (p(2017) + p(2018)) / 2
    else:
        pd2, pt = p(2015), (p(2016) + p(2017) + p(2018)) / 3
    l3 = [p(2023) - (MANUAL["precatorios_2023"]["dados"] if precat else 0)] + \
         [p(y) for y in range(2024, fim_fis[0])] + [p(*fim_fis)]
    R["Déficit primário médio (% PIB)"] = {
        "Lula I": np.mean([p(y) for y in range(2003, 2007)]), "Lula II": np.mean([p(y) for y in range(2007, 2011)]),
        "Dilma I": np.mean([p(y) for y in range(2011, 2015)]), "Dilma II": pd2, "Temer": pt,
        "Bolsonaro": np.mean([p(y) for y in range(2019, 2023)]),
        "Lula III": np.mean(l3)}

    # 4. emprego: estimativa anual da OIT até Dilma I (uma série só no mandato inteiro);
    #    PNAD Contínua trimestral a partir de Dilma II
    uq = max(q)
    E = {"Lula I": (des[2006] - des[2002]) / 4, "Lula II": (des[2010] - des[2006]) / 4,
         "Dilma I": (des[2014] - des[2010]) / 4,
         "Bolsonaro": (q[(2022, 4)] - q[(2018, 4)]) / 4,
         "Lula III": (q[uq] - q[(2022, uq[1])]) / (uq[0] - 2022)}
    if atribui16 == "split":
        E["Dilma II"], E["Temer"] = (q[(2016, 1)] - q[(2014, 4)]) / 1.25, (q[(2018, 4)] - q[(2016, 1)]) / 2.75
    elif atribui16 == "dilma":
        E["Dilma II"], E["Temer"] = (q[(2016, 4)] - q[(2014, 4)]) / 2, (q[(2018, 4)] - q[(2016, 4)]) / 2
    else:
        E["Dilma II"], E["Temer"] = q[(2015, 4)] - q[(2014, 4)], (q[(2018, 4)] - q[(2015, 4)]) / 3
    R["Desemprego (p.p./ano)"] = E

    # 5. social e corrupção: variações anuais com 2016 dividido
    def var_anual(s):
        last = max(s)
        mid = s[2015] + f * (s[2016] - s[2015])
        o = {"Lula I": (s[2006] - s[2002]) / 4, "Lula II": (s[2010] - s[2006]) / 4, "Dilma I": (s[2014] - s[2010]) / 4,
             "Bolsonaro": (s[2022] - s[2018]) / 4, "Lula III": (s[last] - s[2022]) / (last - 2022)}
        o["Dilma II"] = (mid - s[2014]) / (1 + f) if f > 0 else s[2015] - s[2014]
        o["Temer"] = (s[2018] - mid) / (3 - f)
        return o
    R["Pobreza (p.p./ano)"] = var_anual(pob)
    R["Gini (pontos/ano)"] = var_anual(gini)
    R["Controle da corrupção (variação por ano)"] = var_anual(wgi)
    R["Homicídios por 100 mil (variação por ano)"] = var_anual(taxa_homicidios(S, com_indeterminadas))

    # 6. peso do Estado e retorno
    mid = ct[2015] + f * (ct[2016] - ct[2015])
    R["Carga tributária (p.p./ano)"] = {
        "Lula I": (ct_old[2006] - ct_old[2002]) / 4, "Lula II": (ct_old[2010] - ct_old[2006]) / 4,
        "Dilma I": (ct[2014] - ct[2010]) / 4, "Dilma II": (mid - ct[2014]) / (1 + f), "Temer": (ct[2018] - mid) / (3 - f),
        "Bolsonaro": (ct[2022] - ct[2018]) / 4, "Lula III": (ct[max(ct)] - ct[2022]) / (max(ct) - 2022)}
    fd = max(dgc)
    dgc16 = interpola(dgc, *corte, "Despesa do governo central")
    R["Despesa do governo central (p.p./ano)"] = {
        "Lula I": (dgc[(2006, 12)] - dgc[(2002, 12)]) / 4, "Lula II": (dgc[(2010, 12)] - dgc[(2006, 12)]) / 4,
        "Dilma I": (dgc[(2014, 12)] - dgc[(2010, 12)]) / 4, "Dilma II": (dgc16 - dgc[(2014, 12)]) / dur((2014, 12), corte),
        "Temer": (dgc[(2018, 12)] - dgc16) / dur(corte, (2018, 12)), "Bolsonaro": (dgc[(2022, 12)] - dgc[(2018, 12)]) / 4,
        "Lula III": (dgc[fd] - dgc[(2022, 12)]) / dur((2022, 12), fd)}
    pmid = prod[2015] * (prod[2016] / prod[2015]) ** f
    lp = max(prod)
    R["Produtividade por trabalhador (%/ano)"] = {
        "Lula I": anualiza(prod[2006] / prod[2002], 4), "Lula II": anualiza(prod[2010] / prod[2006], 4),
        "Dilma I": anualiza(prod[2014] / prod[2010], 4), "Dilma II": anualiza(pmid / prod[2014], 1 + f),
        "Temer": anualiza(prod[2018] / pmid, 3 - f), "Bolsonaro": anualiza(prod[2022] / prod[2018], 4),
        "Lula III": anualiza(prod[lp] / prod[2022], lp - 2022)}
    media = lambda ys, w=None: sum(fbcf[y] * (w or {}).get(y, 1) for y in ys) / sum((w or {}).get(y, 1) for y in ys)
    R["Investimento médio (% PIB)"] = {
        "Lula I": media(range(2003, 2007)), "Lula II": media(range(2007, 2011)), "Dilma I": media(range(2011, 2015)),
        "Dilma II": media([2015, 2016], {2016: f}), "Temer": media([2016, 2017, 2018], {2016: 1 - f}),
        "Bolsonaro": media(range(2019, 2023)), "Lula III": media([y for y in fbcf if y >= 2023])}

    # 7. saúde e educação: gasto real por habitante
    def real_pc(s):
        def g(a, b, pa=None):  # anos completos de a+1..b
            fat = s[b] / s[a]
            n = 0
            for y in range(a + 1, b + 1):
                fat *= 1 + pibpc[y] / 100
                n += 1
            return anualiza(fat, n)
        mid = s[2015] + f * (s[2016] - s[2015])
        o = {"Lula I": g(2002, 2006) if 2002 in s else float("nan"), "Lula II": g(2006, 2010), "Dilma I": g(2010, 2014),
             "Dilma II": anualiza((mid / s[2014]) * (1 + pibpc[2015] / 100) * (1 + pibpc[2016] / 100) ** f, 1 + f),
             "Temer": anualiza((s[2018] / mid) * (1 + pibpc[2016] / 100) ** (1 - f) * (1 + pibpc[2017] / 100) * (1 + pibpc[2018] / 100), 3 - f),
             "Bolsonaro": g(2018, 2022)}
        last = max(s)
        o["Lula III"] = g(2022, last) if last > 2022 else float("nan")
        return o
    R["Gasto em educação, real por habitante (%/ano)"] = real_pc(edu)
    R["Gasto em saúde, real por habitante (%/ano)"] = real_pc(sau)

    # 8. poder de compra: salário mínimo real (INPC)
    def inpc_fat(a, b):
        return np.prod([1 + inpc[k] / 100 for k in meses(a, b)])
    fs = min(fim_inpc, ultimo(sm))
    R["Salário mínimo real (%/ano)"] = {
        "Lula I": anualiza(em(sm, 2006, 12) / em(sm, 2002, 12) / inpc_fat((2003, 1), (2006, 12)), 4),
        "Lula II": anualiza(em(sm, 2010, 12) / em(sm, 2006, 12) / inpc_fat((2007, 1), (2010, 12)), 4),
        "Dilma I": anualiza(em(sm, 2014, 12) / em(sm, 2010, 12) / inpc_fat((2011, 1), (2014, 12)), 4),
        "Dilma II": anualiza(sm[corte] / em(sm, 2014, 12) / inpc_fat((2015, 1), corte), dur((2014, 12), corte)),
        "Temer": anualiza(em(sm, 2018, 12) / sm[corte] / inpc_fat(ini_temer, (2018, 12)), dur(corte, (2018, 12))),
        "Bolsonaro": anualiza(em(sm, 2022, 12) / em(sm, 2018, 12) / inpc_fat((2019, 1), (2022, 12)), 4),
        "Lula III": anualiza(em(sm, *fs) / em(sm, 2022, 12) / inpc_fat((2023, 1), fs), dur((2022, 12), fs))}

    if excluir:
        for ind, v in bolsonaro_por_ano(S, excluir).items():
            if v is None:
                AVISOS.add(f"{ind}: sem dado anual para tirar {sorted(excluir)} de Bolsonaro; mantido o mandato inteiro")
            else:
                R[ind]["Bolsonaro"] = v
    return R


def bolsonaro_por_ano(S, excluir):
    """Indicadores de Bolsonaro (2019–2022) calculados ano a ano, sem os anos em `excluir`.

    Sem excluir nada, reproduz o cálculo do mandato inteiro. Variação de nível = média das
    variações anuais dos anos mantidos; taxa = média geométrica; nível médio = média simples.
    Devolve None para o indicador que não tem dado anual.
    """
    K = [y for y in range(2019, 2023) if y not in excluir]
    ipca, inpc = mensal(S, "bcb_433"), mensal(S, "bcb_188")
    dbgg, prim, sm = mensal(S, "bcb_13762"), mensal(S, "bcb_5793"), salario_minimo(S)
    q = {(int(k[:4]), int(k[-1])): v for k, v in S["ibge_4099"].items()}
    pibpc = anual(S, "ibge_pibpc")
    meta = MANUAL["metas_cmn"]["dados"]
    ct, dgc = MANUAL["carga_tesouro"]["dados"], despesa_gc()

    def fat_ano(m, y):
        return np.prod([1 + m[(y, mm)] / 100 for mm in range(1, 13)])

    def delta(serie):  # série: ano -> nível
        return np.mean([serie[y] - serie[y - 1] for y in K])

    def geo(fatores):
        return (np.prod(fatores) ** (1 / len(fatores)) - 1) * 100

    def real_pc(s):
        if any(y not in s or y - 1 not in s for y in K):
            return None
        return geo([s[y] / s[y - 1] * (1 + pibpc[y] / 100) for y in K])

    dez = lambda m: {y: m[(y, 12)] for y in range(2018, 2023) if (y, 12) in m}
    des = {y: q[(y, 4)] for y in range(2018, 2023)}
    prod = anual(S, "wb_SL.GDP.PCAP.EM.KD")
    o = {
        "PIB per capita (%/ano)": geo([1 + pibpc[y] / 100 for y in K]),
        "Desvio da meta de inflação (p.p.)": np.mean([abs((fat_ano(ipca, y) - 1) * 100 - meta[y]) for y in K]),
        "Dívida bruta (p.p./ano)": delta(dez(dbgg)),
        "Déficit primário médio (% PIB)": np.mean([prim[(y, 12)] for y in K]),
        "Desemprego (p.p./ano)": delta(des),
        "Pobreza (p.p./ano)": delta(anual(S, "wb_SI.POV.UMIC")),
        "Gini (pontos/ano)": delta(anual(S, "wb_SI.POV.GINI")),
        "Controle da corrupção (variação por ano)": delta(anual(S, "wb_GOV_WGI_CC.EST")),
        "Homicídios por 100 mil (variação por ano)": delta(taxa_homicidios(S)),
        "Carga tributária (p.p./ano)": delta(ct),
        "Produtividade por trabalhador (%/ano)": geo([prod[y] / prod[y - 1] for y in K]),
        "Investimento médio (% PIB)": np.mean([anual(S, "wb_NE.GDI.FTOT.ZS")[y] for y in K]),
        "Gasto em educação, real por habitante (%/ano)": real_pc(anual(S, "wb_SE.XPD.TOTL.GD.ZS")),
        "Gasto em saúde, real por habitante (%/ano)": real_pc(anual(S, "wb_SH.XPD.GHED.GD.ZS")),
        "Salário mínimo real (%/ano)": geo([sm[(y, 12)] / sm[(y - 1, 12)] / fat_ano(inpc, y) for y in K]),
    }
    dd = dez(dgc)
    if all(y in dd and y - 1 in dd for y in K):
        o["Despesa do governo central (p.p./ano)"] = delta(dd)
    elif not excluir:
        o["Despesa do governo central (p.p./ano)"] = (dgc[(2022, 12)] - dgc[(2018, 12)]) / 4
    else:
        o["Despesa do governo central (p.p./ano)"] = None
    return {k: (float(v) if v is not None else None) for k, v in o.items()}


# ---------------------------------------------------------------- cálculo por janela de tempo
# Cada mandato vira uma janela (t0, t1) em anos: t = A é o fim de dezembro de A, e 2015 + F16 é o
# fim de abril de 2016. Serve ao cenário de defasagem (todas as janelas andam um ano) e, com
# defasagem 0, reproduz o cálculo padrão (um teste confere). Sem o ponto exato de que a janela
# precisa, o indicador fica de fora daquele mandato, com aviso: nada é inventado. A única exceção
# é um ano isolado sem dado numa série anual, preenchido pela média dos vizinhos (como 2010 na PNAD).

def janelas_tempo(defasagem=0):
    J = {"Lula I": (2002, 2006), "Lula II": (2006, 2010), "Dilma I": (2010, 2014), "Dilma II": (2014, 2015 + F16),
         "Temer": (2015 + F16, 2018), "Bolsonaro": (2018, 2022), "Lula III": (2022, None)}
    return {m: (a + defasagem, None if b is None else b + defasagem) for m, (a, b) in J.items()}


def mes_de(t):
    y = math.floor(t + 1e-9)
    fr = t - y
    return (y, 12) if fr < 1e-9 else (y + 1, round(fr * 12))


def t_de_mes(k):
    return k[0] - 1 + k[1] / 12


def anos_pesos(t0, t1):
    """ano -> fração do ano dentro da janela"""
    out = {}
    for y in range(math.floor(t0 + 1e-9) + 1, math.ceil(t1 - 1e-9) + 1):
        w = min(t1, y) - max(t0, y - 1)
        if w > 1e-9:
            out[y] = w
    return out


MESES_PT = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"]


def rotulo_mes(k):
    return f"{MESES_PT[k[1] - 1]}/{k[0]}"


def rotulo_t(t):
    """fim de ano inteiro vira "fim de 2006"; fração vira o mês ("abr/2016")"""
    y = math.floor(t + 1e-9)
    return f"fim de {y}" if t - y < 1e-9 else rotulo_mes(mes_de(t))


def ponto_anual(t, v):
    """ponta da conta numa série anual; no meio do ano (abr/2016), o valor é estimado entre dois anos"""
    p = {"quando": rotulo_t(t), "valor": v}
    if t - math.floor(t + 1e-9) > 1e-9:
        p["estimado"] = True
    return p


def refaz(conta):
    """Refaz o resultado a partir dos valores de partida guardados em `conta` (o app faz o mesmo)."""
    tipo = conta["tipo"]
    if tipo == "variacao":
        return (conta["fim"]["valor"] - conta["inicio"]["valor"]) / conta["anos"]
    if tipo == "crescimento":
        return anualiza(conta["fim"]["valor"] / conta["inicio"]["valor"], conta["anos"])
    if tipo == "media":
        it = conta["itens"]
        return sum(i["valor"] * i["peso"] for i in it) / sum(i["peso"] for i in it)
    if tipo == "media_crescimento":
        it = conta["itens"]
        return (math.exp(sum(i["peso"] * math.log1p(i["valor"] / 100) for i in it) / sum(i["peso"] for i in it)) - 1) * 100
    if tipo == "distancia_meta":
        it = conta["itens"]
        return sum(i["peso"] * abs(i["valor"] - i["meta"]) for i in it) / sum(i["peso"] for i in it)
    if tipo == "real":
        fat = conta["fim"]["valor"] / conta["inicio"]["valor"] * (1 + conta["economia_cresceu"] / 100)
        return anualiza(fat, conta["anos"])
    if tipo == "salario":
        fat = conta["fim"]["valor"] / conta["inicio"]["valor"] / (1 + conta["inflacao"] / 100)
        return anualiza(fat, conta["anos"])
    raise ValueError(tipo)


def indicadores_janelas(S, defasagem=0, contas=None):
    """Indicadores por janela de tempo. Se `contas` for um dicionário, guarda nele, para cada
    indicador e mandato, os valores de partida da conta (o app mostra "de onde vem o número")."""
    ipca, inpc = mensal(S, "bcb_433"), mensal(S, "bcb_188")
    dbgg, dbgg_ant = mensal(S, "bcb_13762"), mensal(S, "bcb_4537")
    prim, sm = mensal(S, "bcb_5793"), salario_minimo(S)
    pibpc = anual(S, "ibge_pibpc")
    for y, v in MANUAL["pibpc_trimestral"]["dados"].items():
        pibpc.setdefault(y, v)
    q = {(int(k[:4]), int(k[-1])): v for k, v in S["ibge_4099"].items()}
    oit = anual(S, "wb_SL.UEM.TOTL.ZS")
    gini, pob = anual(S, "wb_SI.POV.GINI"), anual(S, "wb_SI.POV.UMIC")
    prod, fbcf = anual(S, "wb_SL.GDP.PCAP.EM.KD"), anual(S, "wb_NE.GDI.FTOT.ZS")
    edu, sau = anual(S, "wb_SE.XPD.TOTL.GD.ZS"), anual(S, "wb_SH.XPD.GHED.GD.ZS")
    wgi = anual(S, "wb_GOV_WGI_CC.EST")
    meta = MANUAL["metas_cmn"]["dados"]
    ct_old, ct = MANUAL["carga_antiga"]["dados"], MANUAL["carga_tesouro"]["dados"]
    dgc = despesa_gc()
    J = janelas_tempo(defasagem)
    rotulo = f" (defasagem de {defasagem} ano)" if defasagem else ""
    C = contas if contas is not None else {}
    faltas = {}

    def falta(ind, m):
        faltas.setdefault(ind, []).append(m)
        return None

    def guarda(ind, m, conta):
        C.setdefault(ind, {})[m] = conta
        return refaz(conta)

    def ano(s, y, nome):
        if y in s:
            return s[y]
        if y - 1 in s and y + 1 in s:
            AVISOS.add(f"{nome}: {y} sem dado; usada a média de {y - 1} e {y + 1}")
            return (s[y - 1] + s[y + 1]) / 2
        return None

    def nivel(s, t, nome, geo=False):
        y = math.floor(t + 1e-9)
        a = ano(s, y, nome)
        fr = t - y
        if fr < 1e-9:
            return a
        b = ano(s, y + 1, nome)
        if a is None or b is None:
            return None
        return a * (b / a) ** fr if geo else a + fr * (b - a)

    def mes(m, k, nome):
        """valor no mês; falta e os vizinhos estão a até 12 meses: reta entre eles (com aviso)"""
        if k in m:
            return m[k]
        t = k[0] * 12 + k[1]
        antes = [x for x in m if t - 12 <= x[0] * 12 + x[1] < t]
        depois = [x for x in m if t < x[0] * 12 + x[1] <= t + 12]
        if not antes or not depois:
            return None
        return interpola(m, k[0], k[1], nome)

    def variacao_anual(ind, s, nome, m, serie, geo=False):
        t0, t1 = J[m]
        t1 = max(s) if t1 is None else t1
        if t1 - t0 < 0.5:
            return None
        a, b = nivel(s, t0, nome, geo), nivel(s, t1, nome, geo)
        if a is None or b is None:
            return falta(nome, m)
        return guarda(ind, m, {"tipo": "crescimento" if geo else "variacao", "serie": serie, "anos": t1 - t0,
                                "inicio": ponto_anual(t0, a), "fim": ponto_anual(t1, b)})

    R = {}
    # 1. PIB per capita: média geométrica do crescimento de cada ano, pesada pela fração do ano
    ind = "PIB per capita (%/ano)"
    o = {}
    for m, (t0, t1) in J.items():
        t1 = max(pibpc) if t1 is None else t1
        w = anos_pesos(t0, t1)
        if not w or any(y not in pibpc for y in w):
            o[m] = falta("PIB per capita", m)
            continue
        o[m] = guarda(ind, m, {"tipo": "media_crescimento", "serie": "Crescimento do PIB por pessoa (%)",
                               "itens": [{"quando": str(y), "valor": pibpc[y], "peso": w[y]} for y in sorted(w)]})
    R[ind] = o

    # 2. inflação: distância da meta em cada ano (inflação do ano, ou do trecho do ano no mandato,
    #    levada a 12 meses), pesada pelos meses
    ind = "Desvio da meta de inflação (p.p.)"
    o = {}
    for m, (t0, t1) in J.items():
        a = mes_de(t0)
        a = (a[0] + 1, 1) if a[1] == 12 else (a[0], a[1] + 1)
        b = ultimo(ipca) if t1 is None else mes_de(t1)
        por_ano = {}
        for k in meses(a, b):
            if k not in ipca:
                por_ano = None
                break
            por_ano.setdefault(k[0], []).append(ipca[k])
        if not por_ano:
            o[m] = falta("Inflação", m)
            continue
        itens = []
        for y, vs in por_ano.items():
            fat = np.prod([1 + v / 100 for v in vs])
            itens.append({"quando": str(y) if len(vs) == 12 else f"{y} ({len(vs)} meses)",
                          "valor": float((fat ** (12 / len(vs)) - 1) * 100), "meta": meta[y], "peso": len(vs)})
        o[m] = guarda(ind, m, {"tipo": "distancia_meta", "serie": "Inflação (IPCA) e meta do ano (%)", "itens": itens})
    R[ind] = o

    # 3. dívida bruta: forma antiga até 12/2006, emendada pela diferença de nível nesse mês
    ind = "Dívida bruta (p.p./ano)"
    ajuste = dbgg[(2006, 12)] - dbgg_ant[(2006, 12)]
    def divida(k):
        if k >= (2006, 12):
            return mes(dbgg, k, "Dívida bruta")
        v = mes(dbgg_ant, k, "Dívida bruta (forma antiga)")
        return None if v is None else v + ajuste
    o = {}
    for m, (t0, t1) in J.items():
        a = mes_de(t0)
        b = ultimo(dbgg) if t1 is None else mes_de(t1)
        va, vb = divida(a), divida(b)
        if va is None or vb is None:
            o[m] = falta("Dívida bruta", m)
            continue
        o[m] = guarda(ind, m, {"tipo": "variacao", "serie": "Dívida bruta do governo (% do PIB)",
                               "anos": t_de_mes(b) - t_de_mes(a),
                               "inicio": {"quando": rotulo_mes(a), "valor": va}, "fim": {"quando": rotulo_mes(b), "valor": vb}})
    R[ind] = o

    # resultado primário em 12 meses: média dos fins de ano, pesada pelos meses do ano dentro do
    # mandato; o último valor de um mandato em andamento já cobre 12 meses e pesa como um ano
    ind = "Déficit primário médio (% PIB)"
    o = {}
    for m, (t0, t1) in J.items():
        b = ultimo(prim) if t1 is None else mes_de(t1)
        a = mes_de(t0)
        itens = []
        for y in range(a[0] + (a[1] == 12), b[0] + 1):
            ini = a[1] + 1 if y == a[0] else 1
            fim_m = b[1] if y == b[0] else 12
            v = mes(prim, (y, fim_m), "Resultado primário")
            if v is None:
                itens = None
                break
            peso = 12 if t1 is None else fim_m - ini + 1
            itens.append({"quando": str(y) if fim_m == 12 else f"12 meses até {rotulo_mes((y, fim_m))}", "valor": v, "peso": peso})
        o[m] = guarda(ind, m, {"tipo": "media", "serie": "Resultado antes dos juros em 12 meses (% do PIB)", "itens": itens}) \
            if itens else falta("Resultado primário", m)
    R[ind] = o

    # 4. desemprego: estimativa da OIT para os três primeiros mandatos, PNAD Contínua para os demais
    #    (uma pesquisa só dentro de cada mandato); na PNAD, o trimestre fechado mais próximo da data
    ind = "Desemprego (p.p./ano)"
    def trimestre(t):
        y = math.floor(t + 1e-9)
        k = round((t - y) * 4)
        return (y, 4) if k == 0 else ((y + 1, 4) if k == 4 else (y + 1, k))
    rot_q = lambda k: f"{k[1]}º tri/{k[0]}"
    o = {}
    for m, (t0, t1) in J.items():
        if m in ("Lula I", "Lula II", "Dilma I"):
            o[m] = variacao_anual(ind, oit, "Desemprego (OIT)", m, "Desemprego, estimativa da OIT (%)")
            continue
        if t1 is None:  # o último trimestre contra o mesmo trimestre do ano de partida (sazonalidade)
            uq = max(q)
            ka = (math.floor(t0 + 1e-9), uq[1])
            kb = uq
        else:
            ka, kb = trimestre(t0), trimestre(t1)
        if ka not in q or kb not in q or kb <= ka:
            o[m] = falta("Desemprego", m)
            continue
        anos = (kb[0] + kb[1] / 4) - (ka[0] + ka[1] / 4)
        o[m] = guarda(ind, m, {"tipo": "variacao", "serie": "Desemprego, PNAD Contínua (%)", "anos": anos,
                               "inicio": {"quando": rot_q(ka), "valor": q[ka]}, "fim": {"quando": rot_q(kb), "valor": q[kb]}})
    R[ind] = o

    # 5. social e corrupção
    for s in (gini, pob):
        s.setdefault(2010, (s[2009] + s[2011]) / 2)
    ind = "Pobreza (p.p./ano)"
    R[ind] = {m: variacao_anual(ind, pob, "Pobreza", m, "Pobreza (% da população)") for m in J}
    ind = "Gini (pontos/ano)"
    R[ind] = {m: variacao_anual(ind, gini, "Gini", m, "Índice de Gini (0 a 100)") for m in J}
    ind = "Controle da corrupção (variação por ano)"
    R[ind] = {m: variacao_anual(ind, wgi, "Controle da corrupção", m, "Controle da corrupção (−2,5 a +2,5)") for m in J}
    ind = "Homicídios por 100 mil (variação por ano)"
    hom = taxa_homicidios(S)
    R[ind] = {m: variacao_anual(ind, hom, "Homicídios", m, "Homicídios por 100 mil habitantes") for m in J}

    # 6. Estado. Carga: forma antiga (um ponto a cada 4 anos) emendada em 2010 pela diferença de nível
    carga = dict(ct)
    for y, v in ct_old.items():
        if y < 2010:
            carga[y] = v + (ct[2010] - ct_old[2010])
    ind = "Carga tributária (p.p./ano)"
    o = {}
    for m, (t0, t1) in J.items():
        t1 = max(ct) if t1 is None else t1
        anos_q = [math.floor(t0 + 1e-9), math.floor(t1 + 1e-9)] + ([math.floor(t1) + 1] if t1 % 1 > 1e-9 else []) \
            + ([math.floor(t0) + 1] if t0 % 1 > 1e-9 else [])
        if any(y not in carga for y in anos_q):
            o[m] = falta("Carga tributária", m)
            continue
        o[m] = guarda(ind, m, {"tipo": "variacao", "serie": "Impostos (% do PIB)", "anos": t1 - t0,
                               "inicio": ponto_anual(t0, nivel(carga, t0, "Carga tributária")),
                               "fim": ponto_anual(t1, nivel(carga, t1, "Carga tributária"))})
    R[ind] = o
    ind = "Despesa do governo central (p.p./ano)"
    o = {}
    for m, (t0, t1) in J.items():
        a = mes_de(t0)
        b = max(dgc) if t1 is None else mes_de(t1)
        if a not in dgc or b not in dgc:
            o[m] = falta("Despesa do governo central", m)
            continue
        o[m] = guarda(ind, m, {"tipo": "variacao", "serie": "Gasto do governo federal em 12 meses (% do PIB)",
                               "anos": t_de_mes(b) - t_de_mes(a),
                               "inicio": {"quando": rotulo_mes(a), "valor": dgc[a]}, "fim": {"quando": rotulo_mes(b), "valor": dgc[b]}})
    R[ind] = o
    ind = "Produtividade por trabalhador (%/ano)"
    R[ind] = {m: variacao_anual(ind, prod, "Produtividade", m, "Produção por pessoa ocupada (dólares de 2021)", geo=True)
              for m in J}
    ind = "Investimento médio (% PIB)"
    o = {}
    for m, (t0, t1) in J.items():
        t1 = max(fbcf) if t1 is None else t1
        w = anos_pesos(t0, t1)
        if not w or any(y not in fbcf for y in w):
            o[m] = falta("Investimento", m)
            continue
        o[m] = guarda(ind, m, {"tipo": "media", "serie": "Investimento (% do PIB)",
                               "itens": [{"quando": str(y), "valor": fbcf[y], "peso": w[y]} for y in sorted(w)]})
    R[ind] = o

    # 7. gasto real por habitante: parte do PIB no começo e no fim × quanto a economia por pessoa cresceu
    def real_pc(ind, s, nome, serie):
        out = {}
        for m, (t0, t1) in J.items():
            t1 = max(s) if t1 is None else t1
            if t1 - t0 < 0.5:
                out[m] = float("nan")
                continue
            a, b = nivel(s, t0, nome), nivel(s, t1, nome)
            w = anos_pesos(t0, t1)
            if a is None or b is None or any(y not in pibpc for y in w):
                out[m] = falta(nome, m)
                continue
            cresceu = (float(np.prod([(1 + pibpc[y] / 100) ** w[y] for y in w])) - 1) * 100
            out[m] = guarda(ind, m, {"tipo": "real", "serie": serie, "anos": t1 - t0, "economia_cresceu": cresceu,
                                     "inicio": ponto_anual(t0, a), "fim": ponto_anual(t1, b)})
        return out
    ind = "Gasto em educação, real por habitante (%/ano)"
    R[ind] = real_pc(ind, edu, "Gasto em educação", "Gasto público em educação (% do PIB)")
    ind = "Gasto em saúde, real por habitante (%/ano)"
    R[ind] = real_pc(ind, sau, "Gasto em saúde", "Gasto público em saúde (% do PIB)")

    # 8. salário mínimo real: valor vigente em cada ponta, descontada a inflação (INPC) entre elas
    ind = "Salário mínimo real (%/ano)"
    o = {}
    for m, (t0, t1) in J.items():
        a = mes_de(t0)
        b = min(ultimo(inpc), ultimo(sm)) if t1 is None else mes_de(t1)
        nxt = (a[0] + 1, 1) if a[1] == 12 else (a[0], a[1] + 1)
        ks = meses(nxt, b)
        if a not in sm or b not in sm or any(k not in inpc for k in ks):
            o[m] = falta("Salário mínimo", m)
            continue
        infl = (float(np.prod([1 + inpc[k] / 100 for k in ks])) - 1) * 100
        o[m] = guarda(ind, m, {"tipo": "salario", "serie": "Salário mínimo (R$) e inflação (INPC)", "anos": t_de_mes(b) - t_de_mes(a),
                               "inflacao": infl, "inicio": {"quando": rotulo_mes(a), "valor": sm[a]},
                               "fim": {"quando": rotulo_mes(b), "valor": sm[b]}})
    R[ind] = o
    for ind, ms in faltas.items():
        ms = [m for m in MANDATOS if m in ms]
        quem = "nenhum mandato" if not ms else ("todos os mandatos" if len(ms) == len(MANDATOS) else ", ".join(ms))
        AVISOS.add(f"{ind}{rotulo}: sem o dado exato de que a janela precisa; fica de fora para {quem}")
    return {i: {m: (float("nan") if v is None else float(v)) for m, v in d.items()} for i, d in R.items()}


PILARES = {  # (indicador, maior é melhor?)
    "Crescimento": [("PIB per capita (%/ano)", True)],
    "Inflação": [("Desvio da meta de inflação (p.p.)", False)],
    "Fiscal": [("Dívida bruta (p.p./ano)", False), ("Déficit primário médio (% PIB)", False)],
    "Emprego": [("Desemprego (p.p./ano)", False)],
    "Social": [("Pobreza (p.p./ano)", False), ("Gini (pontos/ano)", False)],
    "Estado": [("Carga tributária (p.p./ano)", False), ("Despesa do governo central (p.p./ano)", False),
               ("Produtividade por trabalhador (%/ano)", True), ("Investimento médio (% PIB)", True)],
    "Corrupção": [("Controle da corrupção (variação por ano)", True)],
    "Saúde e educação": [("Gasto em educação, real por habitante (%/ano)", True),
                         ("Gasto em saúde, real por habitante (%/ano)", True)],
    "Poder de compra": [("Salário mínimo real (%/ano)", True)],
    "Segurança": [("Homicídios por 100 mil (variação por ano)", False)],
}


def z(v, maior_melhor):
    x = np.array([np.nan if a is None else a for a in v], float)
    ok = ~np.isnan(x)
    s = np.full(len(x), np.nan)
    if ok.sum() < 2:  # indicador sem dado (ou com um só mandato) fica fora deste cenário
        return s
    s[ok] = (x[ok] - x[ok].mean()) / x[ok].std()
    return s if maior_melhor else -s


def pontuar(R, tirar=(), pesos=None):
    """Pilar = média dos escores z dos seus indicadores; total = média ponderada dos pilares.
    Um pilar sem nenhum indicador para um mandato fica fora da média desse mandato (com aviso)."""
    P = {}
    for pil, inds in PILARES.items():
        if pil in tirar:
            continue
        Z = np.vstack([z([R[i][m] for m in MANDATOS], hi) for i, hi in inds])
        n = (~np.isnan(Z)).sum(axis=0)
        P[pil] = np.where(n > 0, np.nansum(Z, axis=0) / np.maximum(n, 1), np.nan)
        for m in np.array(MANDATOS)[n == 0]:
            AVISOS.add(f"{m}: pilar {pil} sem nenhum indicador; fica fora da média desse mandato")
    pesos = pesos or {}
    W = np.vstack([np.where(np.isnan(P[p]), 0.0, pesos.get(p, 1)) for p in P])
    V = np.vstack([np.nan_to_num(P[p]) for p in P])
    tot = (W * V).sum(axis=0) / W.sum(axis=0)
    return P, tot


def ordem(t):
    return [MANDATOS[i] for i in np.argsort(-t)]


# ---------------------------------------------------------------- dados para o app
PILAR_ID = {"Crescimento": "crescimento", "Inflação": "inflacao", "Fiscal": "fiscal", "Emprego": "emprego",
            "Social": "social", "Estado": "estado", "Corrupção": "corrupcao",
            "Saúde e educação": "saude_educacao", "Poder de compra": "poder_compra",
            "Segurança": "seguranca"}

# id estável de cada indicador e de onde vem (o texto para o leigo mora no app)
INDICADORES = {
    "PIB per capita (%/ano)": {"id": "pib_pc", "series": ["ibge_pibpc"], "manual": ["pibpc_trimestral"]},
    "Desvio da meta de inflação (p.p.)": {"id": "inflacao_meta", "series": ["bcb_433"], "manual": ["metas_cmn"]},
    "Dívida bruta (p.p./ano)": {"id": "divida_bruta", "series": ["bcb_4537", "bcb_13762"],
                                "emendadas": [["bcb_4537", "bcb_13762"]]},
    "Déficit primário médio (% PIB)": {"id": "primario", "series": ["bcb_5793"]},
    "Desemprego (p.p./ano)": {"id": "desemprego", "series": ["wb_SL.UEM.TOTL.ZS", "ibge_4099"]},
    "Pobreza (p.p./ano)": {"id": "pobreza", "series": ["wb_SI.POV.UMIC"]},
    "Gini (pontos/ano)": {"id": "gini", "series": ["wb_SI.POV.GINI"]},
    "Controle da corrupção (variação por ano)": {"id": "corrupcao", "series": ["wb_GOV_WGI_CC.EST"]},
    "Carga tributária (p.p./ano)": {"id": "carga", "series": [], "manual": ["carga_antiga", "carga_tesouro"],
                                    "emendadas": [["carga_antiga", "carga_tesouro"]]},
    "Despesa do governo central (p.p./ano)": {"id": "despesa", "series": [], "manual": ["despesa_gc"]},
    "Produtividade por trabalhador (%/ano)": {"id": "produtividade", "series": ["wb_SL.GDP.PCAP.EM.KD"]},
    "Investimento médio (% PIB)": {"id": "investimento", "series": ["wb_NE.GDI.FTOT.ZS"]},
    "Gasto em educação, real por habitante (%/ano)": {"id": "gasto_educacao", "series": ["wb_SE.XPD.TOTL.GD.ZS", "ibge_pibpc"]},
    "Gasto em saúde, real por habitante (%/ano)": {"id": "gasto_saude", "series": ["wb_SH.XPD.GHED.GD.ZS", "ibge_pibpc"]},
    "Salário mínimo real (%/ano)": {"id": "salario_minimo", "series": ["bcb_1619", "bcb_188"], "manual": ["salario_minimo_decretos"],
                                    "emendadas": [["bcb_1619", "salario_minimo_decretos"]]},
    "Homicídios por 100 mil (variação por ano)": {"id": "homicidios", "series": ["sim_homicidios", "wb_SP.POP.TOTL"]},
}

MANDATOS_INFO = [  # (mandato, início, fim, em andamento)
    ("Lula I", "2003-01", "2006-12", False), ("Lula II", "2007-01", "2010-12", False),
    ("Dilma I", "2011-01", "2014-12", False), ("Dilma II", "2015-01", "2016-04", False),
    ("Temer", "2016-05", "2018-12", False), ("Bolsonaro", "2019-01", "2022-12", False),
    ("Lula III", "2023-01", "2026-12", True),
]


def info_mandatos():
    out = []
    for m, ini, fim, andamento in MANDATOS_INFO:
        meses = (int(fim[:4]) - int(ini[:4])) * 12 + int(fim[5:]) - int(ini[5:]) + 1
        out.append({"mandato": m, "inicio": ini, "fim": fim, "meses": meses, "em_andamento": andamento})
    return out


def link_fonte(k):
    if k in SGS:
        return f"https://api.bcb.gov.br/dados/serie/bcdata.sgs.{SGS[k][1]}/dados?formato=json"
    if k in WB:
        return f"https://data.worldbank.org/indicator/{WB[k][1]}?locations=BR"
    if k in SIDRA:
        return "https://sidra.ibge.gov.br/tabela/" + SIDRA[k][1].split("/")[2]
    if k in SIM:
        return SIM_URL.replace("tabcgi.exe", "deftohtm.exe")
    return None


def ultimo_periodo(S, k):
    if k in S:
        return max(S[k])
    d = MANUAL[k]["dados"]
    return str(max(d)) if isinstance(d, dict) else None


def info_indicadores(S, R):
    maior = {i: hi for ii in PILARES.values() for i, hi in ii}
    pilar_de = {i: p for p, ii in PILARES.items() for i, _ in ii}
    out = []
    for nome, meta in INDICADORES.items():
        fontes = [{"serie": k, "descricao": (SGS.get(k) or WB.get(k) or SIDRA.get(k) or SIM.get(k))[0], "link": link_fonte(k)}
                  for k in meta["series"]]
        fontes += [{"serie": k, "descricao": MANUAL[k]["fonte"], "link": None} for k in meta.get("manual", [])]
        # cada fonte é exigida até o fim; séries que se emendam (forma antiga e atual, ou série
        # oficial completada por decretos) contam como uma só, até o fim da mais nova
        grupos = [g for g in meta.get("emendadas", [])]
        soltas = [k for k in meta["series"] + meta.get("manual", []) if not any(k in g for g in grupos)]
        ate = [ultimo_periodo(S, k) for k in soltas]
        ate += [max((a for a in (ultimo_periodo(S, k) for k in g) if a), default=None) for g in grupos]
        out.append({"id": meta["id"], "indicador": nome, "pilar": PILAR_ID[pilar_de[nome]],
                    "maior_melhor": maior[nome], "fontes": fontes,
                    "dados_ate": min(a for a in ate if a) if any(ate) else None})
    return out


def cenarios(S, R):
    """Os cenários de teste, cada um com grupo, ordem, notas totais e, quando é só troca de
    pesos dos pilares, os pesos (o app refaz essa conta e o teste confere que bate)."""
    out = []

    def add(nome, grupo, RR, pesos=None, tirar=()):
        P, tot = pontuar(RR, tirar, pesos)
        w = None
        if RR is R:
            w = {PILAR_ID[p]: (0 if p in tirar else (pesos or {}).get(p, 1)) for p in PILARES}
        out.append({"cenario": nome, "grupo": grupo, "ordem": ordem(tot), "pesos": w,
                    "totais": {m: float(t) for m, t in zip(MANDATOS, tot)}})

    add("10 pilares (base)", "base", R)
    add("8 pilares (sem saúde/educação e poder de compra)", "temas", R, tirar=("Saúde e educação", "Poder de compra"))
    add("5 pilares originais", "temas", R, tirar=("Saúde e educação", "Poder de compra", "Estado", "Corrupção", "Segurança"))
    add("2016 inteiro para Dilma", "2016", indicadores(S, "dilma"))
    add("2016 inteiro para Temer", "2016", indicadores(S, "temer"))
    add("Sem 2020 (pandemia, só o choque)", "crises", indicadores(S, excluir={2020}))
    add("Sem 2020 e 2021 (choque e recuperação)", "crises", indicadores(S, excluir={2020, 2021}))
    add("Sem precatórios de 2023", "conta", indicadores(S, precat=True))
    if "sim_indeterminadas" in S:
        add("Homicídios somando as mortes de causa indeterminada", "conta", indicadores(S, com_indeterminadas=True))
    else:
        AVISOS.add("Série de mortes de causa indeterminada (SIM) indisponível: cenário que as soma aos homicídios não foi calculado")
    add("Efeitos com um ano de atraso", "defasagem", indicadores_janelas(S, defasagem=1))
    for p in PILARES:
        add(f"Sem o pilar {p.lower()}", "peso", R, tirar=(p,))
        add(f"{p} com peso 2x", "peso", R, pesos={p: 2})
    # o app usa os pesos por id de pilar
    return out


def sorteio_pesos(P, n=20000, semente=2026):
    """% das vezes em que cada mandato fica em cada posição (1º a 7º), com pesos dos pilares
    sorteados (Dirichlet com todos os parâmetros 1: qualquer combinação de pesos é igualmente provável)."""
    rng = np.random.default_rng(semente)
    V = np.vstack([np.nan_to_num(P[p]) for p in P])
    ok = np.vstack([~np.isnan(P[p]) for p in P])
    cont = np.zeros((len(MANDATOS), len(MANDATOS)))
    for _ in range(n):
        w = rng.dirichlet(np.ones(len(P)))[:, None] * ok
        tot = (w * V).sum(axis=0) / w.sum(axis=0)
        for pos, i in enumerate(np.argsort(-tot)):
            cont[i, pos] += 1
    return {m: [round(float(x), 2) for x in cont[i] / n * 100] for i, m in enumerate(MANDATOS)}


LIMIAR_FAIXA = 90  # % dos sorteios na mesma posição para chamar a posição de estável


def faixas(sorteio, cen, limiar=LIMIAR_FAIXA, folga=1):
    """Regra declarada na tela: um mandato tem posição estável quando fica na mesma posição em pelo
    menos `limiar`% dos sorteios de pesos e em todos os cenários menos `folga`, no máximo. As
    posições estáveis contíguas a partir do topo formam o grupo de cima; a partir da base, o de
    baixo; o resto é o grupo do meio. Dentro de cada grupo, ordem de data."""
    n = len(MANDATOS)
    estavel = {}
    for m in MANDATOS:
        freq = sorteio[m]
        pos = int(np.argmax(freq)) + 1
        nos_cen = sum(1 for c in cen if c["ordem"].index(m) + 1 == pos)
        if freq[pos - 1] >= limiar and nos_cen >= len(cen) - folga:
            estavel[m] = {"posicao": pos, "pct_sorteio": freq[pos - 1], "cenarios": nos_cen, "de": len(cen)}
    por_pos = {v["posicao"]: m for m, v in estavel.items()}
    topo, base = [], []
    p = 1
    while p in por_pos:
        topo.append(por_pos[p])
        p += 1
    q = n
    while q in por_pos and q >= p:
        base.append(por_pos[q])
        q -= 1
    crono = lambda ms: [m for m in MANDATOS if m in ms]
    return {"topo": crono(topo), "meio": crono([m for m in MANDATOS if m not in topo and m not in base]),
            "base": crono(base), "estavel": estavel, "limiar": limiar, "folga": folga}


def dados_do_app_contas(S):
    """Para cada indicador (id) e mandato, os valores de partida da conta do cálculo padrão.
    Um teste confere que refazer a conta com eles dá exatamente o número usado."""
    contas = {}
    indicadores_janelas(S, 0, contas)
    return {INDICADORES[ind]["id"]: {m: _limpa(c) for m, c in por_m.items()} for ind, por_m in contas.items()}


def _limpa(x):
    if isinstance(x, dict):
        return {k: _limpa(v) for k, v in x.items()}
    if isinstance(x, list):
        return [_limpa(v) for v in x]
    if isinstance(x, (float, np.floating)):
        return round(float(x), 6)
    return x


def series_anuais(S):
    """Séries ano a ano para o gráfico 'ano a ano' (nível 2). Valor como a pessoa lê: o resultado
    primário vem com sinal trocado (positivo = sobrou)."""
    ipca = mensal(S, "bcb_433")
    anos_ipca = sorted({y for y, _ in ipca if all((y, mm) in ipca for mm in range(1, 13))})
    pibpc = anual(S, "ibge_pibpc")
    for y, v in MANUAL["pibpc_trimestral"]["dados"].items():
        pibpc.setdefault(y, v)
    dez = lambda k: sorted((y, v) for (y, mm), v in mensal(S, k).items() if mm == 12)
    q = {(int(k[:4]), int(k[-1])): v for k, v in S["ibge_4099"].items()}
    an = lambda k, a=2002: sorted((y, v) for y, v in anual(S, k).items() if y >= a)
    r = lambda pts: [[y, round(float(v), 3)] for y, v in pts]
    return {
        "pib_pc": {"series": [{"nome": "Crescimento da renda por pessoa (%)", "pontos": r(sorted(pibpc.items()))}]},
        "inflacao_meta": {"series": [
            {"nome": "Inflação no ano, IPCA (%)", "pontos": r([(y, (np.prod([1 + ipca[(y, mm)] / 100 for mm in range(1, 13)]) - 1) * 100) for y in anos_ipca])},
            {"nome": "Meta de inflação (%)", "pontos": r(sorted((y, v) for y, v in MANUAL["metas_cmn"]["dados"].items() if y in anos_ipca))}]},
        "divida_bruta": {"series": [
            {"nome": "Dívida bruta, % do PIB (forma antiga, até 2008)", "pontos": r(dez("bcb_4537"))},
            {"nome": "Dívida bruta, % do PIB (forma atual, desde 2006)", "pontos": r(dez("bcb_13762"))}]},
        "primario": {"series": [{"nome": "Resultado antes dos juros, % do PIB (positivo = sobrou)", "pontos": r([(y, -v) for y, v in dez("bcb_5793")])}]},
        "desemprego": {"series": [
            {"nome": "Desemprego, estimativa da OIT (%)", "pontos": r(an("wb_SL.UEM.TOTL.ZS"))},
            {"nome": "Desemprego, PNAD Contínua, 4º trimestre (%)", "pontos": r(sorted((y, v) for (y, t), v in q.items() if t == 4))}]},
        "pobreza": {"series": [{"nome": "Pobreza, % da população", "pontos": r(an("wb_SI.POV.UMIC"))}]},
        "gini": {"series": [{"nome": "Índice de Gini (0 a 100)", "pontos": r(an("wb_SI.POV.GINI"))}]},
        "corrupcao": {"series": [{"nome": "Controle da corrupção, Banco Mundial (−2,5 a +2,5)", "pontos": r(an("wb_GOV_WGI_CC.EST"))}]},
        "carga": {"series": [
            {"nome": "Carga tributária, % do PIB (forma antiga, PIB antes de 2015)", "pontos": r(sorted(MANUAL["carga_antiga"]["dados"].items()))},
            {"nome": "Carga tributária, % do PIB (forma atual)", "pontos": r(sorted(MANUAL["carga_tesouro"]["dados"].items()))}]},
        "despesa": {"series": [{"nome": "Gasto do governo federal, % do PIB (um ponto por mandato)", "pontos": r(sorted((int(k[:4]) + (int(k[5:]) - 1) / 12, v) for k, v in MANUAL["despesa_gc"]["dados"].items()))}]},
        "produtividade": {"series": [{"nome": "Produção por pessoa ocupada (dólares de 2021, ajustados)", "pontos": r(an("wb_SL.GDP.PCAP.EM.KD"))}]},
        "investimento": {"series": [{"nome": "Investimento, % do PIB", "pontos": r(an("wb_NE.GDI.FTOT.ZS"))}]},
        "gasto_educacao": {"series": [{"nome": "Gasto público em educação, % do PIB", "pontos": r(an("wb_SE.XPD.TOTL.GD.ZS"))}]},
        "gasto_saude": {"series": [{"nome": "Gasto público em saúde, % do PIB", "pontos": r(an("wb_SH.XPD.GHED.GD.ZS"))}]},
        "salario_minimo": {"series": []},
        "homicidios": {"series": [
            {"nome": "Homicídios por 100 mil habitantes", "pontos": r(sorted(taxa_homicidios(S).items()))},
            *([{"nome": "Homicídios + mortes violentas de causa indeterminada, por 100 mil",
                "pontos": r(sorted(taxa_homicidios(S, True).items()))}] if "sim_indeterminadas" in S else [])]},
    }


# ---------------------------------------------------------------- execução
def agora_brasilia():
    """Hora de Brasília (UTC−3, sem horário de verão desde 2019), também dentro de container em UTC."""
    return dt.datetime.now(dt.timezone(dt.timedelta(hours=-3)))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--offline", action="store_true", help="usar só cache_referencia.json")
    a = ap.parse_args()
    S, quando, ref = extrair(a.offline)
    os.makedirs(SAIDA, exist_ok=True)

    R = indicadores(S)
    P, tot = pontuar(R)
    lista_cen = cenarios(S, R)
    cen = {c["cenario"]: c["ordem"] for c in lista_cen}
    sorteio = sorteio_pesos(P)

    with open(os.path.join(SAIDA, "indicadores.csv"), "w", newline="", encoding="utf-8") as fh:
        w = csv.writer(fh)
        w.writerow(["indicador"] + MANDATOS)
        for k, v in R.items():
            w.writerow([k] + [("" if (isinstance(v[m], float) and math.isnan(v[m])) else round(float(v[m]), 3)) for m in MANDATOS])
    with open(os.path.join(SAIDA, "pilares.csv"), "w", newline="", encoding="utf-8") as fh:
        w = csv.writer(fh)
        w.writerow(["pilar"] + MANDATOS)
        for k, v in P.items():
            w.writerow([k] + [round(float(x), 3) for x in v])
        w.writerow(["TOTAL"] + [round(float(x), 3) for x in tot])
    with open(os.path.join(SAIDA, "cenarios.csv"), "w", newline="", encoding="utf-8") as fh:
        w = csv.writer(fh)
        w.writerow(["cenário"] + [f"{i}º" for i in range(1, 8)])
        for k, o in cen.items():
            w.writerow([k] + o)

    pos = {m: [o.index(m) + 1 for o in cen.values()] for m in MANDATOS}
    refT = ref["referencia"]["tot9"]
    L = [f"# Relatório do ranking — gerado em {agora_brasilia():%d/%m/%Y %H:%M} (Brasília)", "",
         "## Ranking geral (10 pilares)", "", "| Pos. | Mandato | Total | Referência da análise (9 pilares) | Diferença |", "|---:|---|---:|---:|---:|"]
    for i, idx in enumerate(np.argsort(-tot)):
        m = MANDATOS[idx]
        L.append(f"| {i+1} | {m} | {tot[idx]:+.2f} | {refT[m]:+.2f} | {tot[idx]-refT[m]:+.2f} |")
    L += ["", f"## Faixa de posições em {len(cen)} cenários", "", "| Mandato | Melhor | Pior |", "|---|---:|---:|"]
    L += [f"| {m} | {min(pos[m])}º | {max(pos[m])}º |" for m in MANDATOS]
    L += ["", "## Cenários", ""] + [f"- **{k}:** " + " > ".join(o) for k, o in cen.items()]
    L += ["", "## Fontes e data de extração", "", "| Série | Descrição | Extraída em |", "|---|---|---|"]
    for k in list(SGS) + list(WB) + list(SIDRA) + list(SIM):
        desc = (SGS.get(k) or WB.get(k) or SIDRA.get(k) or SIM.get(k))[0]
        L.append(f"| {k} | {desc} | {quando.get(k, '')} |")
    L += ["", "## Séries digitadas de publicações (sem API estável)", ""]
    L += [f"- **{k}:** {v['fonte']}" for k, v in MANUAL.items()]
    if AVISOS:
        L += ["", "## Aproximações feitas neste cálculo", ""] + [f"- {a}" for a in sorted(AVISOS)]
    L += ["", "## Limitações", "",
          "- Pobreza e Gini até 2024 são calculados pelo Banco Mundial a partir dos microdados do IBGE; 2010 é interpolado.",
          "- Desemprego até Dilma I (2014) é a estimativa anual da OIT; a partir de Dilma II, PNAD Contínua.",
          "- Educação só tem dado até 2022: Lula III é avaliado só pela saúde nesse pilar.",
          "- A despesa do governo central foi digitada de republicação; conferir no RTN.",
          "- Cenários da pandemia: só o mandato de Bolsonaro muda; a despesa do governo central fica com o "
          "mandato inteiro, porque a série digitada não tem pontos anuais.",
          "- Tirar só 2020 deixa a recuperação de 2021 e favorece o mandato; o cenário 2020 e 2021 tira os dois.",
          "- O cenário 'descontando herança' e os testes do crítico não estão neste script.",
          "- Homicídios: segurança pública é sobretudo dos estados (Constituição, art. 144); o tema mede o que "
          "aconteceu no país durante o mandato, não só o que o governo federal fez. O ano mais recente do SIM é "
          "parcial e o anterior é preliminar: o cálculo usa até dois anos antes do mais recente. As mortes violentas de "
          "causa indeterminada (Y10–Y34) quase dobraram de 2017 a 2019; o cenário que as soma mostra quanto isso pesa."]
    with open(os.path.join(SAIDA, "relatorio.md"), "w", encoding="utf-8") as fh:
        fh.write("\n".join(L))

    limpa = lambda v: None if (v is None or (isinstance(v, float) and math.isnan(v))) else round(float(v), 6)
    info = {x["indicador"]: x for x in info_indicadores(S, R)}
    limpa_cen = lambda c: {**c, "totais": {m: limpa(v) for m, v in c["totais"].items()}}
    dados = {
        "versao": 2,
        "gerado_em": agora_brasilia().isoformat(timespec="seconds"),
        "modo": "offline" if a.offline else "online",
        "mandatos": info_mandatos(),
        "pilares": [{"id": PILAR_ID[k], "pilar": k, "indicadores": [INDICADORES[i]["id"] for i, _ in PILARES[k]],
                     "valores": {m: limpa(x) for m, x in zip(MANDATOS, v)}} for k, v in P.items()],
        "indicadores": [{**info[k], "valores": {m: limpa(v[m]) for m in MANDATOS}} for k, v in R.items()],
        "total": {m: limpa(x) for m, x in zip(MANDATOS, tot)},
        "referencia_total": refT,
        "cenarios": [limpa_cen(c) for c in lista_cen],
        "sorteio_pesos": {"n": 20000, "semente": 2026, "frequencia": sorteio},
        "faixas": faixas(sorteio, lista_cen),
        "series": series_anuais(S),
        "contas": dados_do_app_contas(S),
        "fontes": [{"serie": k, "descricao": (SGS.get(k) or WB.get(k) or SIDRA.get(k) or SIM.get(k))[0], "link": link_fonte(k),
                    "extraida_em": quando.get(k, "")} for k in list(SGS) + list(WB) + list(SIDRA)],
        "manuais": [{"serie": k, "fonte": v["fonte"]} for k, v in MANUAL.items()],
        "avisos": sorted(AVISOS),
    }
    with open(os.path.join(SAIDA, "dados.json"), "w", encoding="utf-8") as fh:
        json.dump(dados, fh, ensure_ascii=False, indent=1)
    print("\n".join(L[:14]))
    print(f"\nArquivos gerados em {SAIDA}")


if __name__ == "__main__":
    main()

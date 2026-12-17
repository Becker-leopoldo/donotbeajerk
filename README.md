# Ranking dos mandatos 2003–2026: pacote reproduzível

Este pacote baixa os dados direto das fontes oficiais, refaz todo o cálculo do ranking de 10 pilares e compara o resultado com os números da análise (que tinha 9: a conferência com ela é feita sem o pilar Segurança).

## Como rodar

1. Instale o Python 3.9 ou mais novo.
2. No terminal, dentro desta pasta:

```
pip install requests numpy
python ranking_mandatos.py
```

Para só conferir o cálculo sem internet, usando os valores da análise:

```
python ranking_mandatos.py --offline
```

## O app (PWA "Mandatos em Números")

```
docker compose up -d --build                 # modo offline, com o cache
MODO=online docker compose up -d --build     # baixa das APIs oficiais
```

Abre em http://127.0.0.1:8170. São dois serviços:

- `calculo` (Python): roda os testes, recalcula tudo em `saida/` e termina.
- `web` (nginx sem root, só leitura): serve o PWA montado de `app/` e, de `saida/`, só o
  `dados.json`, os três CSVs, o relatório e o `ranking_mandatos.py` para baixar.

Para hospedar (Render ou outro serviço que monta um Dockerfile), o `Dockerfile` da raiz
faz tudo numa imagem só: roda os testes e o cálculo offline no build, monta o PWA e serve
com nginx na porta da variável `PORT` (padrão 8080). Se um teste falhar, o build falha.

O app (Vue 3 + TypeScript + Tailwind, em `app/`) segue `REVISAO_UX.md`: faixas em vez de fila,
ordem de data, nota em palavras, "Teste você" com a conta feita no aparelho,
passo a passo ("Como funciona?") e instalação no celular. O service worker guarda só o casco
estático; o `dados.json` vai sempre à rede, para nunca mostrar número velho como atual.

Uma versão só, escrita para uma criança entender (decisão do dono, 12/2026). O Início abre num
quadro dos 10 temas × 7 mandatos, em palavras (acima / na média / abaixo da média dos 7), com um
desenho por tema (`app/src/conteudo/icones.ts`). Cada número tem uma história com exemplo do dia a
dia (`app/src/conteudo/historias.ts`) e "De onde vem esse número?" conta a conta em frases, com os
valores de partida que o script grava em `dados.json` (`contas`). A parte técnica (método em
linguagem técnica, regras exatas, os cenários de teste e os sorteios de pesos) fica em "Como foi
feito"; os arquivos para baixar trazem todos os números.

Em "Teste você", "Qual destas prioridades combina mais com você?" traz 7 perfis de eleitor
(`app/src/conteudo/perfis.ts`), três de cada lado do centro. Cada perfil tem pesos por tema e pode
deixar de fora números de "Escolha de valor"; a conta (`app/src/lib/perfis.ts`) é a do script e
reproduz o `dados.json` quando a régua é a padrão. O perfil escolhido fica só no endereço, depois do
"#" (não vai ao servidor nem ao `localStorage`): opinião política é dado sensível.

Cores dos dados: azul acima da média, laranja abaixo, cinza perto (sem vermelho/verde, sem cor de
partido, seguro para daltonismo). Cada mandato tem a "mandala dos temas" (gráfico em teia), com
opção de comparar com outro mandato.

Base técnica: cada número tem "Por que este número está aqui" (por que entra, por que subir ou
cair conta a favor, quem mede e a referência), em `app/src/conteudo/fundamentos.ts`; "Como foi
feito" diz em que se baseia o método (manual da OCDE e do JRC, 2008) e como conferir sem confiar
no app.

A aba "Visões" (`app/src/views/VisoesView.vue`, textos em `app/src/conteudo/visoes.ts`) explica
direita, esquerda e centro em dois eixos (economia e costumes), com 9 correntes descritas no mesmo
formato, cada uma com uma crítica comum; quatro de cada lado do centro. O quiz de 6 perguntas
(`app/src/conteudo/quiz.ts`, conta em `app/src/lib/quiz.ts`) acha a corrente mais próxima. As
respostas ficam só na memória da página: não vão para o endereço, o `localStorage` nem a rede.

A conta refeita no app (`app/src/lib/contas.ts`) é conferida, em teste, contra cada valor do
`dados.json`. A escolha do modo fica só no aparelho (`localStorage`, chave `mandatos:v1:modo`).

Desenvolvimento do app:

```
cd app
npm ci
npm run dev        # serve /dados.json direto de ../saida (rode o cálculo antes)
npm run check      # ESLint + vue-tsc + Vitest
npm run build
```

## Testes

```
python -m unittest -v test_ranking.py     # cálculo
cd app && npm run check                    # app: confere a conta contra saida/dados.json,
                                           # faixas, pt-BR, palavras proibidas, PWA e componentes
```

## O que ele gera

- `dados_brutos/`: uma cópia de cada série baixada, com data e hora da extração.
- `saida/indicadores.csv`: os 16 indicadores por mandato.
- `saida/pilares.csv`: a nota de cada pilar e o total.
- `saida/cenarios.csv`: a ordem em cada um dos 27 cálculos (o padrão e 26 testes de cenário).
- `saida/dados.json`: tudo isso junto, para a tela.
- `saida/relatorio.md`: ranking, diferença em relação à análise, faixa de posições, aproximações feitas, fontes e datas.

## De onde vem cada dado

| Grupo | Fonte | Como chega |
|---|---|---|
| IPCA, INPC, salário mínimo, dívida bruta e líquida, resultado primário | Banco Central (SGS 433, 188, 1619, 13762, 4537, 4513, 5793) | API oficial |
| PIB per capita, desemprego desde 2012, Gini de 2025 | IBGE (SIDRA 6784, 4099, 7435) | API oficial |
| Pobreza e Gini até 2024, desemprego até 2014, produtividade, investimento, gasto em educação e saúde, controle da corrupção | Banco Mundial (calculado por ele, pela OIT, pela OMS ou pela UNESCO a partir de dados do governo brasileiro) | API oficial do Banco Mundial |
| Homicídios (agressões X85–Y09 + intervenções legais Y35–Y36, por residência; critério do Atlas da Violência) e população | Ministério da Saúde, SIM, pelo TabNet do DATASUS; população do Banco Mundial (SP.POP.TOTL) | Formulário oficial do TabNet (POST) e API do Banco Mundial |
| Metas de inflação, carga tributária, despesa do governo central, precatórios, PIB per capita de 2025 | Publicações do CMN, Tesouro, Receita/TCU e IBGE | Digitadas no script, com a fonte anotada |

Se alguma API falhar, o script usa o valor do `cache_referencia.json` e avisa no relatório qual série não foi atualizada.

## O que ainda depende de conferência manual

- **Despesa do governo central:** foi lida de uma republicação da série do Tesouro (ValorFinal). Confira na planilha oficial do Resultado do Tesouro Nacional, série 10.03.1.
- **Carga tributária de 2002 a 2010:** vem da série antiga da Receita Federal (via TCU), calculada sobre o PIB antes da revisão de 2015.
- **Valores digitados:** confira cada um na publicação indicada no próprio script, no dicionário `MANUAL`.

## Escolhas de método (contestáveis)

- 2016 dividido: janeiro a abril para Dilma, maio a dezembro para Temer.
- 2010 sem pesquisa domiciliar: pobreza e Gini pela média de 2009 e 2011.
- Cada indicador vira nota padronizada (escore z) entre os 7 mandatos; o pilar é a média dos seus indicadores e o total é a média dos 10 pilares, com o mesmo peso.
- Corrupção entra como variação por ano do índice do Banco Mundial, como os outros indicadores.
- Segurança entra como variação por ano da taxa de homicídios por 100 mil. Usa até dois anos antes do ano mais recente do SIM (o mais recente é parcial; o anterior, preliminar). As polícias são dos estados (Constituição, art. 144): o app marca o tema com o selo "Responsabilidade dividida". Roubos e furtos não entram: não há série nacional comparável no período.
- Carga e despesa em alta contam contra; gasto em saúde e educação em alta conta a favor. São escolhas de valor.
- Cenários de 2016: os 16 indicadores seguem o corte escolhido. Onde a série digitada de despesa não tem o mês do corte, o valor é interpolado (o relatório avisa).
- Cenários da pandemia: "sem 2020" tira só o ano do choque e deixa a recuperação de 2021, o que favorece o mandato; "sem 2020 e 2021" tira os dois. Valem para todos os indicadores com dado anual; a despesa do governo central fica com o mandato inteiro.
- O cenário "descontando herança" e os testes do crítico não estão no script.

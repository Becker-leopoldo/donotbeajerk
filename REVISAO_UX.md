# Revisão de UX/UI: ranking dos mandatos 2003–2026 (protótipo `web/index.html`)

Revisão independente (regra 12 da `padrao-stack-up`), feita em 16/12/2026 sobre o código de
`web/index.html`, o `saida/dados.json`, o `ranking_mandatos.py`, a `REVISAO_METODOLOGICA.md` e
as capturas em 1280 px e 390 px. Quem revisou não fez a tela.

**O objetivo da tela, como o dono definiu**: mostrar dados factuais sobre os mandatos,
independentemente de posição política, de um jeito que uma pessoa sem nenhuma noção de economia
ou de estatística entenda e que um especialista confie. O critério da revisão é esse. Nenhuma
recomendação aqui parte de qual mandato fica na frente; as que citam nomes usam o que o
`dados.json` e a revisão metodológica já dizem.

---

## 1. Diagnóstico da tela atual

### 1.1 O que um leigo não entende hoje

A tela foi escrita para quem já sabe estatística. Para quem chega sem esse repertório, quase
todo número da primeira dobra é ilegível:

| Onde | O que aparece | O que o leigo entende (ou não) |
|---|---|---|
| Subtítulo | "Cada indicador vira escore z entre os 7 mandatos" | Nada. "Escore z" não é palavra do dia a dia. |
| Frase de abertura | "nota +0.90" | Lê como nota escolar: "0,9 de 10? de 1?". Não sabe que a escala é relativa nem que 0 é a média. |
| Nota total | "Acima de zero, melhor que a média dos mandatos" | Não percebe a consequência: **nota positiva não quer dizer que o período foi bom**, só que foi melhor que os outros seis. Se todos tivessem sido ruins, alguém ainda teria nota +0,9. |
| Mapa de pilares | linha "Inflação" com "+0.89" | Conclui que a inflação foi alta (número positivo ao lado da palavra "inflação"). O certo é o contrário: inflação mais perto da meta. O mesmo vale para "Corrupção +1.67" (leia: percepção de **menos** corrupção) e "Estado". |
| Seletor de indicador | "Dívida bruta (p.p./ano)", "Desvio da meta de inflação (p.p.)" | "p.p." (ponto percentual) e "/ano" não são explicados em lugar nenhum. |
| Seletor de indicador | "Déficit primário médio (% PIB)" com valor −3,46 | "Déficit negativo" é dupla negação: significa que sobrou dinheiro (superávit). Ninguém de fora do ramo lê assim. |
| Faixa de posições | "Posição em 26 cenários de teste" | Não sabe o que é um cenário, por que existem 26, nem o que significa a linha clara. |
| Tabela de cenários | "Sem precatórios de 2023", "5 pilares originais", "2016 inteiro para Dilma" | Jargão e referências internas ("originais" de quê?). |
| Dica ao passar o mouse | "análise original +0.36" | Referência a uma análise que a tela não apresenta. |
| Rodapé | "modo offline (cache_referencia.json)" | Detalhe de quem desenvolve; para o leitor parece erro ou "dado velho". |
| Números | "+0.90", "−4.23" | Ponto como separador decimal. Em pt-BR é vírgula (regra 11 da `padrao-stack-up`). |

### 1.2 O que um especialista sente falta

- **Fonte por indicador**: as fontes estão numa tabela única no rodapé, por código de série
  (`bcb_433`, `wb_SI.POV.UMIC`), sem ligação com o indicador que o usuário está vendo.
- **Fórmula de cada indicador**: média geométrica? variação ponta a ponta dividida pelos anos?
  média do nível? Nada disso aparece. A revisão metodológica mostra que a mistura de níveis e
  variações é uma das limitações; a tela esconde.
- **Período coberto de cada mandato**: Dilma II tem 16 meses; Lula III está em andamento e com
  dados faltando (educação sem nenhum ano, corrupção até 2025, saúde até 2023, pobreza e Gini até
  2024). A tela trata os sete mandatos como iguais.
- **Incerteza**: a faixa de posições usa só os 26 cenários, dos quais 18 são "tirar ou dobrar
  um pilar". O teste mais forte (20 mil sorteios de pesos, que dá 92% / 93% / 97% para as
  pontas) não está no `dados.json` nem na tela.
- **Quebras de série**: dívida (2007), carga tributária (2010), desemprego (2012) mudam de
  metodologia em fronteiras de mandato. Não há marca disso.
- **Margem de erro do indicador de corrupção (WGI)**: maior que as variações medidas; a tela
  mostra como se fosse dado exato, com o mesmo peso dos outros pilares.
- **Valores embutidos**: carga e despesa em alta contam contra, salário mínimo e gasto social
  em alta contam a favor. A tela escreve "↑ maior é melhor" como fato, não como escolha.
- **Dados abertos**: não há botão para baixar os CSV nem link para o script.

### 1.3 Onde a tela pode parecer tendenciosa

Nenhum destes pontos é desonesto nos números; o problema é de **enquadramento**. Para um produto
que precisa ser aceito por leitores de qualquer lado, enquadramento é tão importante quanto o dado.

1. **O título "Ranking" e a frase de abertura** ("X lidera com nota +0.90; Y vem em segundo…
   e Z fica por último") transformam o painel em placar de corrida. É a primeira coisa lida, antes
   de qualquer ressalva, e é exatamente a frase que circula em print de rede social sem o resto.
   Pior: afirma um "segundo lugar" que a própria revisão metodológica diz não ser sustentável.
2. **Posição exata para o meio do ranking.** A tela mostra 2º, 3º, 4º e 5º como ordem firme. A
   revisão metodológica conclui que esses quatro mandatos são um grupo cujas diferenças
   (0,45 / 0,37 / 0,20 / −0,04) são menores que o efeito das escolhas de método. Mostrar a ordem
   é tomar partido sem querer.
3. **Cores como "bom" e "ruim".** Azul = acima da média, laranja = abaixo. Azul e
   vermelho/laranja carregam associação partidária no Brasil, e a cor pinta o mandato inteiro de
   "bom" ou "ruim" antes de a pessoa ler o número. Além disso, a identidade visual da UP para POC
   pede preto, branco e cinza.
4. **Destaque do "melhor" no gráfico de indicador.** A barra mais escura marca o mandato com o
   melhor valor (`opacity: d.v === best ? 1 : 0.5`) e a dica diz "(melhor)". Isso premia um
   vencedor por indicador, inclusive nos indicadores que são escolha de valor (carga, despesa,
   salário mínimo).
5. **Ordenação por nota em todos os gráficos de resumo.** Ordem por nota é ordem de pódio. A
   ordem cronológica é a única que não favorece ninguém e ainda ensina a história do período.
6. **"↑ maior é melhor" apresentado como fato.** Em carga tributária, despesa, gasto social e
   salário mínimo, "melhor" depende da visão de cada um sobre o papel do Estado. Escrever como
   fato faz o leitor de um lado sentir que o índice foi feito pelo outro.
7. **Assimetria de cenários.** Só a pandemia (2020–2021) ganhou cenário de exclusão. A crise de
   2008–2009 e a recessão de 2015–2016 não. Para o leitor atento, parece que só um mandato teve
   direito a "desconto". Isso é método, mas a tela precisa dizer, ou o produto perde a confiança
   de quem percebe.
8. **Lula III sem marca de provisório.** Mandato em andamento e com indicadores faltando é
   comparado de igual para igual com mandatos fechados. Qualquer que seja a posição, um lado vai
   reclamar.
9. **Siglas no celular** (L1, L2, D1, Te, Bo): abreviar nome de pessoa em contexto político soa
   pejorativo para parte do público ("Bo", "Te"). Use o nome inteiro em duas linhas ou o período
   (2003–06).

---

## 2. Problemas por severidade

Formato: **onde** · por que é problema · público afetado · correção proposta.

### Crítico (corrigir antes de publicar qualquer versão)

**C1. Frase de abertura de placar.**
Onde: `#lede` (função `desenhaLede`). Problema: resume o produto em "quem ganhou", afirma 2º
lugar não sustentável, e é a frase que vai circular sem contexto. Público: todos; quem
compartilha. Correção: frase descritiva e sem posição, seguida do aviso do que o índice não mede:

> "Como o país andou em 7 mandatos presidenciais, de 2003 a 2026, medido por 15 números
> oficiais do Banco Central, do IBGE e do Banco Mundial. Os números mostram o que aconteceu
> durante cada mandato, não o quanto foi mérito ou culpa de cada governo."

**C2. Posição exata para o meio do ranking.**
Onde: gráfico "Nota total", frase de abertura, tabela de cenários, dica "2º lugar". Problema:
apresenta como certo o que o método não sustenta (ver `REVISAO_METODOLOGICA.md`, "Veredito").
Público: todos; especialista vai descartar o produto por isso. Correção: mostrar **faixas**
(seção 5.1), não posições, no nível 1; posição só aparece no nível 3, sempre com a frequência.

**C3. Nota relativa lida como nota absoluta.**
Onde: "Nota total", mapa de pilares. Problema: "+0,90" parece "bom" e "−0,52" parece "ruim" em
termos absolutos; na verdade são distâncias até a média dos sete. Público: leigo. Correção:
no nível 1, trocar o número por palavras ("bem acima da média do período", "perto da média",
"abaixo da média"), com a régua explicada ao lado; o número fica no nível 2. Texto fixo sob o
gráfico:

> "A nota compara os mandatos entre si. Zero é a média dos 7. Nota acima de zero quer dizer
> 'melhor que a média deste período', não 'bom'. Nota abaixo de zero quer dizer 'pior que a
> média deste período', não 'ruim'."

**C4. Rótulos de pilar que invertem o sentido.**
Onde: linhas do mapa de pilares ("Inflação", "Corrupção", "Estado", "Fiscal"). Problema: nota
positiva ao lado de "Inflação" ou "Corrupção" é lida como "muita inflação" ou "muita corrupção".
Público: leigo (e é o erro mais provável de virar print errado). Correção: nomear cada pilar
pelo resultado, sempre na forma "quanto maior a nota, mais disto" (glossário, seção 4.2). Ex.:
"Inflação perto da meta", "Percepção de controle da corrupção".

**C5. Cor partidária e cor de julgamento.**
Onde: `--pos` azul e `--neg` laranja em todos os gráficos. Problema: pinta mandato de bom/ruim
antes da leitura; azul e vermelho/laranja têm leitura partidária; fere a identidade da UP
(preto, branco e cinza). Público: todos. Correção: seção 5.3 (escala de cinza, sentido pela
posição em relação ao zero e por símbolo ▲/▼ com texto).

**C6. Celular: a tabela de cenários some.**
Onde: "Ordem em cada cenário" em 390 px. Problema: só a coluna "Cenário" aparece; as sete
posições ficam fora da tela, sem nenhuma pista de que dá para rolar. A tarefa "ver o que muda em
cada teste" não se completa no celular (regra 13). Público: todos no celular. Correção: trocar
a tabela por lista de cartões agrupados por tipo de teste e mostrar **só o que muda** em relação
ao base (seção 6).

### Alto

**A1. Valores apresentados como fato ("↑ maior é melhor").**
Onde: `#ind-dir`. Correção: "Neste índice, **subir conta a favor**" ou "**cair conta a
favor**", e, nos indicadores de valor, um selo "Escolha de valor" que abre a explicação
(seção 4.1). Público: todos; é o ponto que mais afeta a confiança de leitores de lados opostos.

**A2. Destaque do "melhor" no gráfico de indicador.**
Onde: `desenhaIndicador`, `opacity` e "(melhor)" na dica. Correção: todas as barras na mesma cor;
linha de referência da média do período; sem marca de vencedor.

**A3. Ordenação por nota.**
Onde: "Nota total", "Posição nos cenários". Correção: ordem cronológica por padrão em todos
os gráficos; "Ordenar por nota" como opção explícita do usuário (nível 2), nunca padrão.

**A4. Lula III sem selo de provisório e sem aviso de dados faltando.**
Onde: todos os gráficos. Correção: selo "Em andamento · dados até mm/aaaa" no nome do mandato
e, no pilar "Gasto em saúde e educação", célula com "só saúde" (educação sem dado). O mesmo tipo
de selo para Dilma II ("16 meses") e Temer ("32 meses"): mandato curto tende a ficar nos extremos
por efeito de conta. Precisa de dado novo no JSON (seção 9, item 2).

**A5. Indicador de corrupção sem margem de erro.**
Onde: pilar "Corrupção", seletor de indicador. Correção: selo "Medida frágil", texto da
seção 4.1, e no gráfico do indicador uma barra de erro (± a margem publicada pelo WGI). Mostrar
também, ao lado da nota total, o que acontece sem esse pilar (já existe o cenário).

**A6. Tooltips só com mouse.**
Onde: `alvo()` usa `pointermove`/`pointerleave`. Problema: no celular o toque mostra a dica e ela
não some, ou não aparece; teclado e leitor de tela não chegam nela. Correção: o valor fica
escrito no próprio gráfico (já está na maior parte); detalhes vão para uma folha inferior
(bottom sheet) ao tocar na linha do mandato, com botão "Fechar" de 44 px.

**A7. Assimetria do tratamento de choques externos.**
Onde: cenários "Sem 2020" e "Sem 2020 e 2021". Correção de interface (a de método é do dono):
agrupar os cenários de choque sob o título "Descontando crises" e dizer na própria lista:

> "Só a pandemia tem cenário de exclusão por enquanto. A crise mundial de 2008–2009 e a
> recessão de 2015–2016 ainda não têm. Isso está na lista de melhorias do método."

**A8. Teste de pesos sorteados ausente da tela e do JSON.**
Onde: `dados.json` não tem a frequência de posições nos 20 mil sorteios. Problema: a faixa
"2º–5º" sozinha não diz se o 5º aconteceu uma vez ou metade das vezes. Correção: o script grava
`sorteio_pesos: {mandato: [frequência da posição 1..7]}` com semente fixa, e a tela mostra a
distribuição (seção 6).

### Médio

**M1. Números em formato inglês.** "+0.90" → "+0,90"; datas "16/12/2026"; `toLocaleString`
já está certo para a data, falta para os números (`Intl.NumberFormat('pt-BR', {signDisplay:
'exceptZero'})`).

**M2. "Déficit primário" com sinal invertido.** Mostrar como "Resultado das contas do governo
antes dos juros" com texto: "Sobrou 3,5% do PIB" / "Faltou 2,0% do PIB". Internamente o sinal
continua o mesmo.

**M3. Unidades sem explicação.** "p.p./ano", "% PIB", "pontos/ano", "%/ano" precisam de uma
linha de tradução embaixo do gráfico, sempre que o indicador é escolhido (textos na seção 4.1).

**M4. Mapa de pilares ilegível no celular.** Fonte de ~10 px, uma casa decimal, siglas de nomes.
Correção: no celular, o mapa vira "um cartão por mandato" com os 9 pilares em barras horizontais
(ou "um cartão por pilar" com os 7 mandatos). Mapa de calor só a partir de `md`.

**M5. Página única muito longa, sem navegação.** No celular são ~3.200 px sem âncora. Correção:
navegação por abas (seção 3).

**M6. Termos internos expostos.** "modo offline (cache_referencia.json)", "análise original",
"5 pilares originais". Correção: no nível 1, "Dados atualizados em 16/12/2026". O modo e a
referência vão para "Como foi feito" (nível 3).

**M7. Sem link de dados abertos.** Botão "Baixar os dados (CSV)" e "Ver o código do cálculo" em
"Como foi feito". Para um produto que pede confiança, reprodutibilidade é argumento de UX.

**M8. Estados de tela.** Hoje só há "Carregando…" e um erro técnico ("Rode o script antes
(python ranking_mandatos.py --offline)"). Correção: esqueleto cinza com a altura final dos
gráficos (não pula layout); erro em linguagem de usuário: "Não conseguimos carregar os dados
agora. Verifique a conexão e tente de novo." + botão "Tentar de novo". A instrução técnica vai
para o console.

### Baixo

**B1. Tipografia fora da identidade.** Título em Georgia, corpo em `system-ui`. A identidade
de POC da UP pede DM Sans em tudo.

**B2. Alvos de toque pequenos.** `summary` dos `details` tem ~24 px de altura; mínimo 40 px
(regra 13), ideal 44 px.

**B3. Legenda repetida e solta.** A mesma legenda de cor aparece em dois cartões; com a correção
C5 ela vira uma régua única explicada uma vez.

**B4. `aria-label` genérico no mapa.** "Nota de cada pilar por mandato" não entrega nenhum dado
ao leitor de tela. Correção na seção 7.

**B5. Modo escuro sem conferência.** Existe, mas cores de dados escuras (`--neg #e76624`) não
foram verificadas contra o fundo. Com a escala de cinza, revalidar os contrastes nos dois modos.

---

## 3. Arquitetura de informação para o PWA

### 3.1 Três camadas de profundidade

| Camada | Para quem | Pergunta que responde | Forma |
|---|---|---|---|
| **1. Entender** | quem nunca ouviu falar de PIB | "Como o país andou em cada mandato, em português simples?" | palavras, faixas, poucos números, uma ideia por tela |
| **2. Explorar** | o curioso | "E no desemprego? E na inflação? Ano a ano?" | gráficos por tema, valores reais com unidade traduzida, comparação |
| **3. Conferir** | especialista, jornalista, professor | "Como foi calculado? Resiste a outras escolhas? Posso refazer?" | fórmulas, notas padronizadas, cenários, sorteio de pesos, fontes, CSV, código |

Regra de ouro: **toda tela da camada 1 tem um link "Ver os números" para a 2, e toda da 2 um
"Como foi calculado" para a 3**. Ninguém é obrigado a descer; ninguém fica preso em cima.

### 3.2 Abas (barra inferior no celular, barra superior no desktop)

Cinco abas, ícone + texto (nunca só ícone):

1. **Início** (camada 1)
   - Frase de abertura neutra (C1).
   - "Como ler este painel" em 3 cartões curtos (o que é a nota, o que é a média, o que o índice
     não diz).
   - **Faixas** (seção 5.1): "posição estável" e "grupo do meio", mandatos em ordem cronológica
     dentro de cada faixa.
   - Cartão fixo "O que este painel não mede" (seção 4.3).
   - Rodapé: "Dados atualizados em dd/mm/aaaa · Fontes: Banco Central, IBGE, Banco Mundial".

2. **Mandatos** (camadas 1 → 2)
   - Linha do tempo horizontal com os 7 mandatos (datas, duração, selo "em andamento").
   - Tocar num mandato abre a ficha: o contexto do período (fatos neutros e simétricos, ver
     abaixo), os 9 temas com a frase "acima / perto / abaixo da média do período" e o valor real
     de cada indicador ("O desemprego caiu 0,9 ponto por ano").
   - Ficha mostra pontos fortes e fracos **pelo mesmo número de itens** (ex.: os 2 temas mais
     acima e os 2 mais abaixo da média), para não virar elogio nem acusação.

3. **Temas** (camada 2)
   - Lista dos 9 temas (pilares) com nome de resultado (seção 4.2).
   - Dentro de cada tema: os indicadores, cada um com "o que mede", "subir conta a favor/contra",
     selo "Escolha de valor" ou "Medida frágil" quando couber, gráfico por mandato **e gráfico
     ano a ano** com as faixas dos mandatos ao fundo.

4. **Teste você** (camadas 2 → 3)
   - "Monte o seu índice": um controle de peso por tema (0 = não conta, 1 = normal, 2 = conta
     em dobro, 3 = conta em triplo), com conjuntos prontos e declarados (seção 5.2).
   - O resultado aparece em faixas, não em pódio, e com a frase "Com os seus pesos, a ordem das
     pontas não muda / muda".
   - Cenários de teste agrupados por tipo (seção 6).

5. **Como foi feito** (camada 3)
   - Método passo a passo, fórmula de cada indicador, nota padronizada, sorteio de pesos,
     limitações (texto da revisão metodológica em linguagem direta), quebras de série,
     aproximações (`avisos`), fontes por indicador com link, data de extração, baixar CSV, link
     do código, como citar.

**Contexto do período** (na ficha do mandato): só fatos datados e de fonte pública, com o mesmo
formato para todos, por exemplo "2008–2009: crise financeira mundial", "2014–2016: recessão",
"2020–2021: pandemia de covid-19", "2021: Banco Central passa a ter autonomia (Lei Complementar
179)". Nenhum adjetivo. A lista de eventos é a mesma para todos e fica em "Como foi feito".

### 3.3 Fluxo da primeira visita

1. Abre o app (ou o link). **Sem tela de bloqueio, sem modal obrigatório.**
2. Topo da aba Início: faixa de 3 cartões "Como ler este painel", deslizável, com "Pular" visível.
   - Cartão 1 — "O que é": "15 números oficiais sobre economia, emprego, pobreza e contas do
     governo, calculados para cada mandato de 2003 a 2026."
   - Cartão 2 — "Como ler a nota": "Zero é a média dos 7 mandatos. Acima de zero: melhor que a
     média deste período. Abaixo: pior. Não é nota de 0 a 10."
   - Cartão 3 — "O que isto não diz": "Os números mostram como o país andou durante o mandato.
     Crises mundiais, preços de exportação e decisões de governos anteriores também influenciam.
     O painel não diz quanto foi mérito ou culpa de cada presidente."
3. Abaixo, as faixas. Ao terminar os cartões, eles recolhem para um link "Como ler este painel"
   no topo (sempre disponível).
4. Depois da segunda visita (ou de 30 s de uso), o convite discreto "Instalar o app"
   (`UpInstalarApp`), nunca na primeira tela.
5. A preferência "já vi os cartões" fica em `localStorage` como booleano; nada mais (seção 7.3).

### 3.4 Navegação no celular

- Barra inferior fixa com as 5 abas, 56 px de altura, alvo ≥ 44 px, rótulo sempre visível.
- Cabeçalho mínimo: nome do app, botão "?" ("Como ler este painel") e, no desktop, "Instalar".
- Ficha de mandato e detalhe de indicador abrem como página (com voltar do sistema funcionando),
  não como modal; detalhes curtos (definição de termo) abrem em folha inferior.
- Todo termo técnico sublinhado pontilhado abre a definição do glossário em folha inferior.
- A URL guarda o estado (aba, mandato, indicador, pesos) para que o link compartilhado abra
  exatamente o que a pessoa viu, **com as ressalvas visíveis** (o print compartilhado sai do
  app com o contexto, não só com o número).

---

## 4. Linguagem: textos prontos

Regras de escrita para todo o app:
- Frase curta, voz ativa, sem adjetivo de juízo ("bom", "ruim", "desastroso", "excelente").
- Verbo neutro: "subiu", "caiu", "ficou", "acima da média", "abaixo da média".
- Para cada número, a unidade em palavras na primeira vez: "0,9 ponto percentual por ano".
- Nunca "melhor mandato", "pior mandato", "vencedor", "lidera", "fica por último".
- Os nomes dos mandatos sempre completos e com período: "Lula I (2003–2006)".

### 4.1 Indicadores (15)

Formato: **Nome na tela** — *o que mede* · **sentido no índice** · *por que é (ou não) uma
escolha*. Selos: [Escolha de valor], [Medida frágil], [Muda de pesquisa no período].

1. **Crescimento da renda por pessoa** (PIB per capita, %/ano) — *Quanto a riqueza produzida no
   país, dividida pelo número de habitantes, cresceu por ano, em média.* · **Subir conta a favor.**
   · Quase todo mundo concorda que crescer é bom; o número não diz como essa renda foi dividida.
2. **Distância da inflação até a meta** (p.p.) — *Quanto a inflação de cada ano ficou longe da
   meta oficial, para cima ou para baixo, em média.* · **Menor distância conta a favor.** · Desde
   2021 o Banco Central é autônomo e decide os juros sozinho; a partir daí, a inflação depende
   menos do presidente. Ficar abaixo da meta também conta como distância. [Escolha de valor]
3. **Dívida do governo** (p.p. do PIB por ano) — *Quanto a dívida do governo, comparada ao
   tamanho da economia, subiu ou caiu por ano.* · **Cair conta a favor.** · Dívida pode subir
   para enfrentar uma crise; o número não separa isso. [Muda de pesquisa no período: 2007]
4. **Sobra ou falta nas contas do governo antes dos juros** (resultado primário, % do PIB) —
   *Em média, quanto sobrou (ou faltou) no caixa do governo por ano, antes de pagar os juros da
   dívida, comparado ao tamanho da economia.* · **Sobrar mais conta a favor.** · Há quem defenda
   gastar mais em momentos de crise. Mostrar como "Sobrou 3,5% do PIB" / "Faltou 2,0% do PIB".
   [Escolha de valor]
5. **Desemprego** (p.p. por ano) — *Quanto a parte das pessoas que procuram trabalho e não
   encontram subiu ou caiu por ano.* · **Cair conta a favor.** · Pouco controverso. A pesquisa do
   IBGE mudou em 2012; antes disso o número é uma estimativa da Organização Internacional do
   Trabalho. [Muda de pesquisa no período: 2012]
6. **Pobreza** (p.p. por ano) — *Quanto a parte da população que vive com menos de US$ 8,30 por
   dia (valor corrigido pelo custo de vida de cada país) subiu ou caiu por ano.* · **Cair conta a
   favor.** · Reduzir a pobreza é mais fácil quando ela está alta: o ponto de partida pesa.
7. **Desigualdade de renda** (índice de Gini, pontos por ano) — *O Gini vai de 0 (todos ganham
   igual) a 100 (uma só pessoa fica com tudo). Aqui: quanto ele subiu ou caiu por ano.* · **Cair
   conta a favor.** · Dar prioridade à igualdade é uma posição de valor, compartilhada pela
   maioria das correntes, mas não por todas. [Escolha de valor]
8. **Percepção de controle da corrupção** (Banco Mundial, variação no mandato) — *Nota dada pelo
   Banco Mundial a partir de pesquisas de opinião e de avaliações de especialistas sobre o
   quanto a corrupção é controlada no país. Aqui: quanto mudou durante o mandato.* · **Subir conta
   a favor.** · Mede percepção, não casos. A margem de erro é maior que as mudanças medidas, e
   investigar mais pode piorar a percepção. [Medida frágil]
9. **Impostos** (carga tributária, p.p. do PIB por ano) — *Quanto o total de impostos pagos pela
   sociedade, comparado ao tamanho da economia, subiu ou caiu por ano.* · **Cair conta a favor.**
   · Quem defende mais serviços públicos pode ver aumento de imposto como necessário. A forma de
   calcular muda em 2010. [Escolha de valor] [Muda de pesquisa no período: 2010]
10. **Gasto do governo federal** (despesa do governo central, p.p. do PIB por ano) — *Quanto o
    gasto do governo federal, comparado ao tamanho da economia, subiu ou caiu por ano.* · **Cair
    conta a favor.** · Mesmo argumento dos impostos. Valor digitado de publicação, com só um ponto
    por mandato; ainda falta conferência na fonte oficial. [Escolha de valor]
11. **Produtividade** (por pessoa ocupada, %/ano) — *Quanto cada pessoa que trabalha produz, em
    média, e quanto isso cresceu por ano.* · **Subir conta a favor.** · Pouco controverso; muda
    devagar e depende de décadas, não só de um mandato.
12. **Investimento** (% do PIB, média do mandato) — *Quanto do que o país produz vai para
    máquinas, prédios, estradas e obras, somando setor público e privado, na média do mandato.*
    · **Mais conta a favor.** · Aqui se usa o nível, não a mudança, diferente da maioria dos
    outros indicadores.
13. **Gasto público em educação por pessoa** (descontada a inflação, %/ano) — *Quanto o gasto
    público em educação, por habitante e já descontada a inflação, cresceu por ano.* · **Subir
    conta a favor.** · Mede quanto se gasta, não quanto os alunos aprendem. E o índice conta gasto
    maior como ruim no tema "Tamanho do Estado" e como bom aqui. [Escolha de valor] Lula III: sem
    dado.
14. **Gasto público em saúde por pessoa** (descontada a inflação, %/ano) — *Igual ao anterior,
    para a saúde.* · **Subir conta a favor.** · Mesmas ressalvas: mede gasto, não saúde da
    população. [Escolha de valor]
15. **Salário mínimo acima da inflação** (%/ano) — *Quanto o salário mínimo cresceu por ano além
    da inflação.* · **Subir conta a favor.** · É uma decisão do governo, não um resultado; tem
    custo para as contas públicas e pode afetar empregos, e esse custo não aparece aqui.
    [Escolha de valor]

### 4.2 Temas (pilares, 9) — renomeados para o sentido da nota

Regra: o nome diz o que **sobe** quando a nota sobe.

| Hoje | Nome proposto | Frase de leigo (aparece sob o nome) |
|---|---|---|
| Crescimento | **Crescimento da economia** | "Nota alta: a renda por pessoa cresceu mais que a média do período." |
| Inflação | **Inflação perto da meta** | "Nota alta: a inflação ficou mais perto da meta oficial." |
| Fiscal | **Contas do governo** | "Nota alta: a dívida subiu menos (ou caiu) e sobrou mais dinheiro no caixa." |
| Emprego | **Emprego** | "Nota alta: o desemprego caiu mais (ou subiu menos)." |
| Social | **Pobreza e desigualdade em queda** | "Nota alta: a pobreza e a desigualdade caíram mais." |
| Estado | **Peso e eficiência do Estado** | "Nota alta: impostos e gasto federal subiram menos, e produtividade e investimento foram maiores." [Escolha de valor] |
| Corrupção | **Percepção de controle da corrupção** | "Nota alta: a percepção sobre o controle da corrupção melhorou mais." [Medida frágil] |
| Saúde e educação | **Gasto público em saúde e educação** | "Nota alta: o gasto por pessoa nessas áreas cresceu mais." [Escolha de valor] |
| Poder de compra | **Salário mínimo** | "Nota alta: o salário mínimo cresceu mais acima da inflação." [Escolha de valor] |

Texto do selo **[Escolha de valor]**, ao tocar:

> "Este número depende de uma opinião sobre o que é desejável. Neste índice, [subir / cair]
> conta a favor. Quem pensa diferente pode mudar o peso deste tema na aba 'Teste você' e ver o
> que acontece."

Texto do selo **[Medida frágil]**:

> "Este número tem margem de erro maior que as diferenças entre os mandatos. Ele aparece por
> transparência, mas é bom não tirar conclusões só dele. Veja o resultado sem este tema na aba
> 'Teste você'."

Texto do selo **[Muda de pesquisa no período]**:

> "A forma de medir mudou em [ano]. Parte da diferença entre mandatos antes e depois dessa data
> pode ser da mudança de pesquisa, não do país."

### 4.3 Conceitos

- **Mandato** — "O período de um presidente no cargo. Reeleição conta como mandato novo (Lula I
  e Lula II). Dilma II teve 16 meses e Temer, 32: mandatos curtos tendem a ter números mais
  extremos, para cima ou para baixo, só por serem curtos."
- **Em andamento** — "Lula III ainda não terminou e alguns dados ainda não foram publicados. Os
  números deste mandato vão mudar."
- **Média do período** — "A média dos 7 mandatos. Ela é o 'zero' da régua. Não é uma meta nem um
  padrão ideal: é só o meio do grupo."
- **Nota** (nota padronizada / escore z) — "Para comparar coisas com medidas diferentes (inflação
  em %, dívida em % do PIB), cada número vira uma nota na mesma régua. Zero é a média dos 7
  mandatos. +1 é um mandato bem acima da média; −1, bem abaixo. A nota compara os mandatos entre
  si: se todos tivessem ido mal, algum ainda teria nota positiva."
  - Nível 3 acrescenta: "Tecnicamente: (valor do mandato − média dos 7) ÷ desvio-padrão dos 7,
    com o sinal trocado quando cair conta a favor."
- **Tema** (pilar) — "Um assunto, como emprego ou inflação. A nota do tema é a média das notas
  dos números que fazem parte dele."
- **Nota geral** (total) — "A média das notas dos 9 temas, cada tema com o mesmo peso. Dar o
  mesmo peso também é uma escolha: você pode mudar na aba 'Teste você'."
- **Ponto percentual (p.p.)** — "A diferença entre duas porcentagens. Se o desemprego vai de 10%
  para 9%, caiu 1 ponto percentual."
- **% do PIB** — "O tamanho de algo comparado a tudo o que o país produz em um ano. Dívida de 70%
  do PIB quer dizer que a dívida equivale a 70% de um ano de produção."
- **Descontada a inflação** (real) — "O valor depois de tirar o efeito do aumento de preços. Mostra
  se dá para comprar mais ou menos coisas."
- **Cenário de teste** — "O mesmo cálculo refeito com uma escolha diferente: um tema a mais ou a
  menos, um tema valendo o dobro, um ano de crise fora da conta, ou o ano de 2016 contado para um
  presidente ou outro. Serve para ver se o resultado depende dessas escolhas."
- **Robustez** (resultado estável) — "Um resultado é estável quando continua igual mesmo mudando
  as escolhas do cálculo. Se muda com qualquer ajuste, ele não é confiável."
- **Sorteio de pesos** — "O computador refaz a conta 20 mil vezes, cada vez com pesos diferentes
  e aleatórios para os 9 temas, e conta quantas vezes cada mandato ficou em cada posição."
- **Margem de incerteza** — "O quanto um número pode estar errado para cima ou para baixo por
  causa da forma de medir. Quando duas notas estão dentro da margem uma da outra, não dá para
  dizer qual é maior."
- **Grupo do meio** — "Mandatos cujas notas são tão próximas que a ordem entre eles muda
  conforme as escolhas do cálculo. Por isso aparecem juntos, em ordem de data, e não numa fila."

### 4.4 Cartão fixo "O que este painel não mede" (aba Início)

> - "Não separa o que foi decisão do governo do que veio de fora (crises mundiais, preço das
>   exportações, juros no exterior)."
> - "Não separa o efeito de decisões de governos anteriores. Uma decisão leva um a dois anos para
>   aparecer nos números."
> - "Não mede tudo: segurança, meio ambiente, educação aprendida, saúde da população, democracia
>   e liberdades não estão aqui."
> - "Vários números medem quanto se gastou, não o resultado do gasto."
> - "Os números são oficiais e públicos. As escolhas de como juntá-los são do autor e estão em
>   'Como foi feito'."

---

## 5. Incerteza e neutralidade

### 5.1 Faixas em vez de posições

No nível 1, o "ranking" vira **faixas**, com regra declarada e calculada pelo script (não à mão):

- **Regra proposta**: um mandato tem "posição estável" quando fica na mesma posição em pelo
  menos 90% dos 20 mil sorteios de pesos **e** em todos os 26 cenários, ou em todos menos um.
  Mandatos sem posição estável e com posições que se cruzam formam um grupo. A regra é escrita na
  tela, com o número usado (90%).
- **Apresentação**: três blocos em coluna, do topo para baixo, cada um com os mandatos em ordem
  **cronológica**:
  - "Acima dos demais em quase todos os testes" — mandato(s) com posição estável no topo.
  - "Grupo do meio: a ordem entre estes muda conforme o cálculo" — os demais, em ordem de data.
  - "Abaixo dos demais em quase todos os testes" — posição estável na base.
- Abaixo de cada bloco, a prova em uma linha: "Ficou em 1º em 92% dos 20 mil sorteios de pesos
  e em 26 de 26 cenários." Os números vêm do JSON; a frase é a mesma para qualquer mandato.
- **Por que não "1º, 2º…"**: a revisão metodológica mostra que as diferenças no meio são menores
  que o efeito das escolhas. Uma fila sugere uma precisão que não existe.
- Com os dados atuais o resultado das faixas é o que a revisão metodológica descreve (pontas
  estáveis, quatro mandatos no meio). Se o cálculo mudar, as faixas se recalculam sozinhas; o
  app nunca escreve nomes fixos.

### 5.2 Mostrar que valores são escolhas: "Monte o seu índice"

- Um controle por tema, de 0 a 3 (segmentado, não deslizante: mais fácil de tocar e de ler em
  voz alta), começando todos em 1.
- **Conjuntos prontos**, declarados e simétricos:
  - "Pesos iguais" (padrão do autor).
  - "Ênfase em contas públicas e eficiência" (Contas do governo ×2, Peso e eficiência do Estado
    ×2, Inflação ×2; gasto social e salário mínimo ×1).
  - "Ênfase em renda e proteção social" (Pobreza e desigualdade ×2, Salário mínimo ×2, Gasto em
    saúde e educação ×2, Emprego ×2).
  - "Só resultados, sem escolhas de valor" (zera os temas com selo [Escolha de valor] e o de
    [Medida frágil]).
  - A descrição de cada conjunto diz quem costuma defendê-lo em termos de ideia, não de partido
    ("quem prioriza equilíbrio das contas", "quem prioriza redução da desigualdade").
- O cálculo é feito no próprio aparelho: as notas de tema já estão no JSON, e a nota geral é a
  média ponderada delas. Nada vai para servidor (seção 7.3).
- O resultado aparece em faixas (mesma regra), com a frase "Com os seus pesos: [a ordem das pontas
  não muda | a ordem das pontas muda: …]".
- Rodapé do controle: "Não existe conjunto de pesos neutro. Pesos iguais também são uma escolha."

### 5.3 Evitar viés visual

- **Cor**: interface e dados em preto, branco e cinza (identidade da UP). O sentido "acima /
  abaixo da média" é mostrado por **posição** (barra para a direita ou para a esquerda do zero),
  por **símbolo** (▲ acima, ▼ abaixo, ● perto) e por **texto**. Intensidade de cinza só codifica
  distância da média, igual dos dois lados (cinza-escuro = longe, claro = perto), para não haver
  "lado bom" colorido. Nenhum vermelho, azul, verde ou amarelo em dado: todos têm leitura
  partidária no Brasil.
- **Ordem**: cronológica por padrão em todo gráfico; "Ordenar por nota" só como ação do usuário.
- **Destaque**: nada de "melhor" em negrito ou cor. A linha da média do período é a única marca de
  referência.
- **Simetria de texto**: a ficha de cada mandato tem o mesmo número de destaques acima e abaixo
  da média; os mesmos verbos; o mesmo tamanho de texto. Revisão de texto com uma lista de
  palavras proibidas (lidera, vence, fracasso, desastre, sucesso, herança maldita, etc.).
- **Fotos e símbolos**: nada de foto, caricatura, cor de partido, sigla partidária, bandeira ou
  verde-amarelo. Só o nome e o período.
- **Escala**: o mesmo eixo para todos os mandatos no mesmo gráfico; eixo do zero sempre visível;
  nunca cortar o eixo para ampliar diferenças.
- **Teste com usuários**: mostrar a tela a pelo menos uma pessoa de cada campo político e uma
  sem preferência e perguntar "esta tela torce por alguém?". Ponto de validação na seção 9.

---

## 6. Visualização: gráfico a gráfico

| Gráfico atual | Decisão | Por quê / como |
|---|---|---|
| **Nota total** (barras divergentes, ordenadas por nota, azul/laranja) | **Trocar** no nível 1 pelas **faixas** (5.1). **Manter** no nível 3, em ordem cronológica, cinza, com intervalo (mínimo–máximo nos sorteios) sobre cada barra. | Barra ordenada = pódio. Com intervalo, o especialista vê a sobreposição. |
| **Posição nos cenários** (linha mín–máx + ponto do base) | **Trocar** por **distribuição de posições**: para cada mandato, 7 quadradinhos (1º a 7º) com a porcentagem dos sorteios em cada posição, em tons de cinza e com o número escrito. | Mín–máx não diz a frequência; "2º–5º" pode ser 2º quase sempre ou de vez em quando. Precisa do `sorteio_pesos` no JSON (A8). |
| **Mapa de calor dos pilares** | **Manter no desktop** (nível 2), em cinza por distância e ▲/▼ por sentido, nomes de tema novos (4.2), ordem cronológica, cabeçalho com nome completo e período. **Trocar no celular** por um cartão por mandato com 9 barras horizontais. | Bom para o especialista ver o padrão; ilegível em 390 px; hoje inverte o sentido nos rótulos (C4). |
| **Indicador por mandato** (barras verticais, "melhor" destacado) | **Manter**, sem destaque do melhor, com linha da média, unidade em palavras, selos e fonte embaixo. **Acrescentar** a alternância "Por mandato / Ano a ano". | É o gráfico mais concreto da tela; precisa só de neutralidade e tradução. |
| **Tabela "Ordem em cada cenário"** (26 × 8) | **Trocar** por lista agrupada por tipo de teste, cada item mostrando **só as trocas** em relação ao base ("Lula I e Dilma I trocam de lugar") ou "Nenhuma mudança na ordem". Tabela completa vai para "Baixar os dados". | No celular, a tabela some (C6). 20 dos 26 cenários não mudam nada e escondem os 6 que mudam. |
| **Aproximações / Fontes** (`details`) | **Mover** para "Como foi feito" e para o pé de cada indicador (fonte daquele indicador). | Fonte longe do número não é lida. |

Grupos de cenários propostos (com contagem do JSON atual):
- "Mudando quais temas entram" (2): 7 temas, 5 temas.
- "Mudando o peso de um tema" (18): sem cada tema, cada tema em dobro.
- "Mudando a quem se atribui 2016" (2).
- "Descontando crises" (2): sem 2020; sem 2020 e 2021 (com o aviso A7).
- "Mudando uma conta" (1): sem o pagamento extra de precatórios de 2023 ("dívidas judiciais do
  governo pagas de uma vez em 2023").

**Gráficos novos que ajudam o leigo:**

1. **Ano a ano com os mandatos ao fundo** (nível 2, por indicador): linha da série anual (ou
   trimestral, no desemprego) com faixas alternadas de cinza marcando cada mandato e os nomes no
   topo; marcas verticais nas mudanças de pesquisa e nos eventos externos (a mesma lista para
   todos). É o gráfico mais honesto do produto: mostra o dado antes de qualquer conta e deixa ver
   herança, defasagem e choques. Precisa das séries anuais no JSON (`dados_brutos/` já tem).
2. **Começo e fim do mandato** (nível 1, na ficha do mandato): "Desemprego: 11,6% no início →
   9,3% no fim" em texto grande, com seta ▲/▼. Valores absolutos são o que o leigo entende;
   a nota padronizada vem depois.
3. **Régua da nota** (nível 1, explicativa): uma régua horizontal de −2 a +2 com o zero marcado
   "média do período" e três zonas rotuladas "abaixo da média / perto da média / acima da média".
   Aparece no cartão "Como ler a nota" e como legenda única.
4. **"O que muda com os seus pesos"** (aba Teste você): as faixas atualizando na hora, com as
   trocas destacadas por texto ("Mudou: …").

Faixas de palavras para a nota (nível 1), declaradas em "Como foi feito": abaixo de −0,75 "bem
abaixo da média"; −0,75 a −0,25 "abaixo"; −0,25 a +0,25 "perto da média"; +0,25 a +0,75 "acima";
acima de +0,75 "bem acima". Os cortes também são escolha e precisam estar escritos.

---

## 7. Celular, acessibilidade e PWA

### 7.1 Celular (regra 13)

- Uma coluna em 390 px; colunas a partir de `md`. Nenhuma rolagem horizontal da página.
- Toque mínimo 44 px (barra inferior, controles de peso, itens de lista, botões de folha).
- Gráficos com altura fixa por linha (32–40 px por mandato) e nomes completos em duas linhas
  quando não couberem, nunca siglas.
- Texto mínimo de 14 px em gráfico no celular (hoje ~10 px no mapa).
- Valores escritos no gráfico; dica por toque abre folha inferior, não balão.
- Testar em 390 px e 1440 px antes da próxima revisão.

### 7.2 Acessibilidade

- **Contraste**: texto ≥ 4,5:1, elementos gráficos ≥ 3:1, nos modos claro e escuro. Com a escala
  de cinza, o cinza mais claro de barra precisa de borda de 1 px escura para chegar a 3:1 contra o
  fundo.
- **Daltonismo**: resolvido por construção com cinza + posição + símbolo + texto; nenhuma
  informação só por cor.
- **Leitor de tela**: cada gráfico com botão "Ver como tabela" que troca o SVG por uma `<table>`
  real com `<caption>`, cabeçalhos `scope` e os mesmos números; o `aria-label` do SVG resume o
  gráfico em uma frase ("Desemprego, variação por ano: Lula I caiu 0,24 ponto; …"). O mapa de
  calor hoje tem `aria-label` sem dado (B4).
- **Sinal de menos**: o "−" Unicode é lido como "menos" por NVDA e TalkBack, mas não por todos;
  na tabela acessível, escrever "menos 0,52" no `aria-label` da célula.
- **Teclado**: ordem do Tab igual à visual; foco visível (anel de 2 px preto com contorno branco);
  controles de peso como `radiogroup`; folhas inferiores prendem o foco e fecham com Esc.
- **Movimento**: animação de transição das faixas desligada com `prefers-reduced-motion`.
- **Linguagem**: `lang="pt-BR"`, números com `Intl.NumberFormat('pt-BR')`, abreviações com
  `<abbr title>` ("p.p." → "pontos percentuais").
- **Zoom**: tela usável com zoom de 200% e fonte do sistema grande (sem `px` fixo em texto).

### 7.3 Privacidade (importante neste produto)

O que uma pessoa consulta e os pesos que escolhe podem revelar **opinião política**, dado pessoal
sensível pela LGPD (art. 5º, II). Portanto:
- Sem analytics que registre eventos por usuário (aba aberta, pesos escolhidos, mandato tocado).
  Se precisar de métrica, só contagem agregada de acessos, sem identificador e sem cookie.
- Pesos ficam só na memória e na URL; não vão para servidor nem para `localStorage`.
- `localStorage` guarda apenas "já vi os cartões" e o tema claro/escuro.
- Sem login, sem formulário, sem campo livre; nada de dado pessoal a proteger além disso.

### 7.4 PWA (regra 15)

- **Manifesto**: `name` "Mandatos em Números 2003–2026", `short_name` "Mandatos" (≤ 12
  letras), `description` "Como o Brasil andou em cada mandato presidencial, com dados oficiais
  e explicação simples.", `start_url` "/", `display` "standalone", `lang` "pt-BR",
  `theme_color` e `background_color` em preto/branco da identidade.
- **Ícone**: neutro, em preto e branco: três barras de alturas diferentes ou uma linha do tempo
  com 7 marcas. Sem bandeira, sem verde-amarelo, sem vermelho, sem estrela, sem rosto. Versão
  "maskable" com o desenho dentro dos 80% centrais.
- **Tela inicial (splash)**: fundo branco, ícone e nome; sem slogan.
- **Botão de instalar**: `UpInstalarApp` no cabeçalho, aparece só depois do primeiro uso (3.3,
  passo 4). No iPhone, um texto em "Como foi feito → Instalar no celular": "No Safari, toque em
  Compartilhar e depois em 'Adicionar à Tela de Início'."
- **Service worker** (regra 15): guarda **só o casco estático** (HTML de casca, JS/CSS com hash,
  ícones, manifesto, `offline.html`). **Não guarda `dados.json`** nem respostas de API. Aqui a
  razão principal não é a do logout (não há dado pessoal), mas a de **dado velho apresentado como
  atual**: um painel político com números desatualizados e sem aviso é pior que nenhum. Ao subir
  versão do `sw.js` ou do manifesto, subir `VERSAO`.
- **Sem conexão**: `offline.html` com o texto: "Você está sem internet. Este painel busca os
  dados oficiais a cada abertura para nunca mostrar números desatualizados. Conecte-se e toque em
  'Tentar de novo'." Botão de 44 px.
- **Se o dono quiser leitura sem internet** (os dados são públicos, então é aceitável), isso entra
  como funcionalidade decidida, com teste: guardar o `dados.json` com a data de geração e mostrar,
  sempre que vier do cache, a faixa "Dados de dd/mm/aaaa, salvos no aparelho. Conecte-se para
  conferir se há atualização." Nunca silenciosamente.
- **Stack**: o padrão da UP é Laravel + Inertia + Vue com componentes `Up*`. Este produto é
  público, sem login e sem escrita; a escolha entre seguir a stack inteira ou um front estático
  (Vue + Vite servindo o JSON gerado pelo script) é do dono. Em qualquer caso, os componentes
  sugeridos abaixo valem.

### 7.5 Componentes sugeridos (Vue 3 + TypeScript)

- `src/views/`: `InicioView`, `MandatosView`, `MandatoDetalheView`, `TemasView`,
  `IndicadorDetalheView`, `TesteVoceView`, `ComoFoiFeitoView`.
- `src/components/painel/`: `FaixasResultado`, `CartaoComoLer`, `CartaoNaoMede`,
  `ReguaNota`, `SeloIndicador` (escolha de valor / medida frágil / muda de pesquisa),
  `LinhaDoTempoMandatos`, `FichaMandato`, `GraficoPorMandato`, `GraficoAnoAno`,
  `MapaTemas` (desktop), `CartoesTemas` (celular), `DistribuicaoPosicoes`,
  `ControlePesos`, `ListaCenarios`, `TabelaAcessivel`, `TermoGlossario`.
- `src/components/up/`: `UpInstalarApp`, `UpBottomSheet`, `UpTabBar` (se ainda não existirem,
  nascem na biblioteca com teste, regra 9).
- Testes Vitest obrigatórios: cálculo da nota com pesos (bate com o Python para os 26 cenários),
  regra das faixas, formatação pt-BR, e um teste que reprova se algum texto da interface contiver
  as palavras da lista proibida (5.3).

---

## 8. Tutorial

O padrão da UP pede **perguntar ao dono** se quer tutorial (skill `padrao-tutorial-up`). A
decisão é do dono. A recomendação desta revisão:

- **Passo a passo de tela ("Como funciona?"): recomendado**, sob demanda, pelo botão "?" no
  cabeçalho, com 4 a 5 passos na aba Início (o que é a nota → a régua → as faixas → o cartão "o
  que não mede" → onde mudar os pesos) e 3 passos na aba Teste você. Para um público que inclui
  quem nunca leu um gráfico, é a peça que mais reduz abandono. Os cartões "Como ler este painel"
  da primeira visita (3.3) fazem o papel de introdução e não abrem modal.
- **Aviso de novidade: não no lançamento** (não há usuário antigo para avisar). Útil depois para
  **atualização de dados** ("Dados atualizados em dd/mm/aaaa: entrou o PIB de 2026") e mudança de
  método, com o prazo máximo de 14 dias do padrão. Em mudança de método, o aviso deve dizer o que
  mudou no resultado, inclusive se alguma faixa mudou, sem adjetivo.

---

## 9. O que fazer primeiro (prioridade)

1. **Trocar a frase de abertura e o título** (C1): "Mandatos em Números 2003–2026" e o texto da
   seção C1. Sai o "lidera / segundo / último".
2. **Completar o `dados.json`** (pré-requisito de quase tudo): `sorteio_pesos` (frequência de
   posição por mandato, semente fixa), `faixas` calculadas pela regra 5.1, por indicador
   `descricao`, `unidade_texto`, `fonte` com link, `selos`, `quebras_de_serie`, por mandato
   `inicio`, `fim`, `meses`, `em_andamento`, `dados_ate`, `faltando`, e as séries anuais para o
   gráfico ano a ano.
3. **Faixas em vez de posições no nível 1** (C2) e **nota em palavras com régua** (C3).
4. **Renomear os temas pelo sentido da nota** (C4) e aplicar os textos do glossário (seção 4).
5. **Escala de cinza + posição + símbolo**, ordem cronológica e fim do destaque de "melhor"
   (C5, A2, A3).
6. **Celular**: lista de cenários por tipo com "só o que muda" (C6), mapa vira cartões (M4),
   folha inferior no lugar das dicas (A6), navegação por abas (M5).
7. **Selos** de provisório, mandato curto, escolha de valor, medida frágil e mudança de pesquisa
   (A1, A4, A5), e o aviso de assimetria dos cenários de crise (A7).
8. **"Monte o seu índice"** com conjuntos declarados (5.2).
9. **Formato pt-BR, estados de carregando/erro, DM Sans, alvos de 44 px** (M1, M8, B1, B2).
10. **Acessibilidade**: "Ver como tabela" em todo gráfico, `aria-label` com dado, foco visível.
11. **PWA** conforme 7.4 (manifesto, ícone neutro, SW só com o casco, `offline.html`) e a
    política de privacidade de 7.3.
12. **Gráfico ano a ano** com mandatos ao fundo e eventos simétricos.
13. **Perguntar ao dono sobre o tutorial** (seção 8).

### Pontos de validação com o dono e com usuários

- Uma pessoa sem estudo de economia consegue dizer, depois de 1 minuto na aba Início, o que
  significa "acima da média do período" e que o painel **não** diz quanto foi mérito do governo?
- Consegue achar o desemprego de um mandato e dizer se subiu ou caiu?
- Um especialista consegue, em 3 toques, chegar à fórmula e à fonte de qualquer indicador?
- Pessoas de campos políticos diferentes, vendo a mesma tela, respondem "não" a "esta tela torce
  por alguém?". Se uma delas disser "sim", anotar onde e por quê: é defeito de produto.
- No celular, todas as tarefas acima se completam sem rolar para o lado.

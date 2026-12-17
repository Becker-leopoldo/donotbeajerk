# Revisão metodológica do ranking dos mandatos (16/12/2026)

Revisão técnica do índice, como faria um parecerista de ciência política. O critério é se o
número mede o que diz medir e se a ordem resiste a escolhas razoáveis. Quem fica na frente não entra no critério.
Os testes de robustez citados foram rodados sobre os dados do `cache_referencia.json`, já com as
correções de código da seção 7.

## Veredito

- **As pontas são robustas.** Com 20 mil sorteios de pesos para os 9 pilares, Lula II fica em 1º
  em 92% dos casos, Temer em 6º em 96% e Dilma II em 7º em 98%.
- **O meio não sustenta uma ordem.** Lula III, Lula I, Dilma I e Bolsonaro trocam de lugar conforme
  o peso, a padronização e o tratamento da pandemia. As diferenças entre eles (0,47 / 0,40 / 0,23 / −0,02)
  são menores que o efeito dessas escolhas. O correto é apresentá-los como um grupo intermediário, não em 2º a 5º.
- **O índice descreve como o país andou durante cada mandato, não o efeito de cada governo.** Se for
  apresentado como "desempenho do presidente", a afirmação vai além do que o método permite.

## 1. Atribuição: o que é do governo e o que é do contexto

O índice soma resultados do período sem separar o que veio de fora:

- **Ciclo externo.** O boom de commodities (2003–2011) e a melhora dos termos de troca ajudaram Lula I,
  Lula II e Dilma I. A crise de 2008–09, a pandemia (2020–21) e o aperto monetário global de 2022–23
  pesaram sobre outros mandatos.
- **Defasagem.** Política econômica age com atraso de um a dois anos. Parte da recessão de 2015–16 tem
  origem em decisões de 2012–14; parte da inflação de 2003 veio da crise de 2002. A janela do mandato
  corta esses efeitos no lugar errado.
- **Inflação e Banco Central autônomo.** Desde a Lei Complementar 179/2021 a política monetária não é
  do Executivo. Atribuir o desvio da meta ao presidente a partir de 2021 é discutível.

**Recomendação:** medir cada indicador como diferença entre o Brasil e um grupo de comparação
(América Latina ou emergentes de renda média) no mesmo período, com dados do Banco Mundial ou do FMI.
É a forma padrão de separar o ciclo global do desempenho doméstico.

**Cenário com defasagem de um ano (acrescentado em 16/12/2026).** Todas as janelas andam 12 meses:
Lula I passa a responder por 2004–2007, Dilma II por jan/2016–abr/2017, Temer por mai/2017–2019,
Bolsonaro por 2020–2023, Lula III por 2024 em diante. O cálculo por janela, com defasagem zero,
reproduz o padrão (teste). Onde falta o dado exato, o número fica de fora daquele mandato: o gasto
federal (um ponto por mandato) sai para todos, os impostos para Lula I e Lula II, o gasto em
educação para Bolsonaro. Resultado:

| Mandato | Padrão | Com um ano de atraso |
|---|---|---|
| Lula I | +0,40 (3º) | +0,73 (2º) |
| Lula II | +0,90 (1º) | +0,87 (1º) |
| Dilma I | +0,23 (4º) | −0,49 (6º) |
| Dilma II | −1,39 (7º) | −0,91 (7º) |
| Temer | −0,53 (6º) | −0,20 (5º) |
| Bolsonaro | −0,02 (5º) | −0,05 (4º) |
| Lula III | +0,47 (2º) | +0,20 (3º) |

Leitura: o 1º e o 7º lugares não mudam. Dilma I é o mandato mais sensível à defasagem, porque
herda 2015. Temer sai do 6º lugar, e esse é o único dos 27 cálculos em que isso acontece; a faixa de
baixo continua com Temer pela regra declarada (todos os cálculos menos um), mas no limite. A
defasagem é a mesma para todos os números, o que é uma simplificação: o salário mínimo muda no ano
da decisão; investimento, emprego e dívida respondem mais devagar.

## 2. Robustez: o que muda a ordem

| Teste | Ordem do 2º ao 5º |
|---|---|
| Base (escore z, pesos iguais) | Lula III, Lula I, Dilma I, Bolsonaro |
| Padronização por posição (1 a 7) | Lula III, Lula I, Dilma I, Bolsonaro |
| Escore z robusto (mediana e desvio absoluto, corte em ±3) | Lula I, Lula III, Dilma I, Bolsonaro |
| Média e desvio calculados sem Dilma II | Lula III, Lula I (0,06), Dilma I (−0,02), Bolsonaro (−0,24) |
| Sem 2020 e 2021 | Lula III, Lula I (+0,36), Bolsonaro (+0,33), Dilma I |
| Pesos sorteados (frequência do 2º lugar) | Lula III 53%, Lula I 30%, Dilma I 9% |

**Valor extremo.** Dilma II fica 9,7 desvios acima dos outros no desemprego e 6,8 na inflação.
Com 7 observações, esse ponto infla o desvio-padrão e comprime a distância entre os demais. Sem ele
na referência, Lula I cai de 0,40 para 0,06 e fica empatado com Dilma I. O meio do ranking depende
da padronização escolhida.

**Pilares correlacionados.** Entre os 7 mandatos, crescimento tem correlação de 0,82 a 0,89 com inflação,
fiscal, emprego, social e saúde e educação; social e saúde e educação chegam a 0,97. Com n = 7 a
estimativa é instável, mas o sinal é claro: os 9 pilares medem 3 ou 4 dimensões, e o ciclo econômico
entra com peso de mais ou menos 5/9. Recomendação: agrupar em dimensões (economia, fiscal, social,
instituições) ou reportar a análise de componentes principais junto.

## 3. Validade de cada indicador

- **Corrupção (WGI).** É índice de percepção, com erro-padrão da ordem de 0,1 a 0,2 por ano para o
  Brasil (conferir as margens publicadas pelo WGI). A variação entre dois anos tem erro de uns 0,18;
  nenhuma variação de mandato passa de duas vezes isso. O índice também sobe ou cai com a exposição de
  escândalos: mais investigação pode piorar a percepção. Hoje um pilar inteiro (1/9 da nota) se apoia
  em ruído, e tirá-lo troca Lula I e Lula III de lugar. Recomendação: tirar, ou mostrar com a faixa de
  erro e sem peso no total.
- **Salário mínimo real.** É instrumento de política, não resultado. Medir o instrumento premia quem
  o usou mais, e o custo fiscal e de emprego não aparece no mesmo pilar. Alternativa de resultado:
  rendimento médio real e massa salarial da PNAD Contínua (desde 2012, o que cria quebra de série).
- **Gasto em saúde e educação.** Também é insumo, não resultado. O índice conta mais despesa como
  ruim no pilar Estado e mais gasto em saúde e educação como bom: a mesma decisão é premiada e
  punida ao mesmo tempo. Alternativas de resultado: mortalidade infantil, expectativa de vida, IDEB e
  PISA, com a defasagem que esses dados exigem.
- **Níveis misturados com variações.** Investimento e déficit primário entram como média do nível;
  dívida, desemprego, pobreza, Gini e carga entram como variação. O nível favorece períodos de
  investimento estruturalmente alto. A variação depende do ponto de partida (herança) e tem efeito
  piso: reduzir pobreza em pontos percentuais é mais fácil quando ela é alta.
- **Quebras de série alinhadas com os mandatos.** Dívida bruta muda de metodologia em 2007 (Lula I na
  antiga). Carga tributária usa o PIB antigo até 2010 (Lula I e II). Desemprego usa a estimativa anual da OIT
  até Dilma I e a PNAD Contínua a partir de Dilma II. Pobreza e Gini de
  2010 são interpolados. Quando a quebra coincide com a troca de governo, diferença de medida vira
  diferença de mandato. Recomendação: usar séries retropoladas com fonte declarada, ou mostrar a
  quebra no gráfico.
- **Despesa do governo central.** Digitada de republicação, com só um ponto a cada mandato. Não
  permite tirar anos nem mudar o corte de 2016 sem interpolar.

## 4. Mandatos curtos e incompletos

- Dilma II tem 16 meses, todos dentro da recessão; Temer, 32. Anualizar janela curta aumenta a
  variância e empurra para os extremos: parte da posição de Dilma II é mecânica.
- Lula III está incompleto e com dados faltando: corrupção até 2025, saúde até 2023, pobreza e Gini
  até 2024, educação nenhuma (o pilar saúde e educação se apoia num único indicador). A nota é provisória
  e deveria aparecer marcada assim.

## 5. Cenários da pandemia (corrigidos nesta revisão)

Antes, tirar 2020 só mudava PIB e déficit primário. Agora vale para todos os indicadores com dado
anual. Ainda assim, não existe tratamento neutro:

- **Sem 2020 (só o choque):** tira a queda e deixa a recuperação de 2021. Favorece o mandato. Bolsonaro
  fica com −0,06.
- **Sem 2020 e 2021:** tira choque e recuperação. Bolsonaro sobe para +0,33, fica a 0,03 de Lula I e passa
  Dilma I.
- **Assimetria:** só a pandemia ganhou cenário de exclusão. Por coerência, ou se aplica o mesmo a
  outros choques externos (crise de 2008–09 em Lula II, por exemplo), ou a nenhum.

## 6. Valores embutidos

Carga e despesa em alta contam contra; salário mínimo e gasto social em alta contam a favor; os
pilares têm peso igual. São preferências normativas legítimas, mas são preferências. Para um índice
não partidário, o caminho é publicar o resultado sob conjuntos de valores alternativos, declarados
(por exemplo, um conjunto de ênfase fiscal e outro de ênfase distributiva), e mostrar onde a ordem
muda. Os cenários de 7 e 5 pilares já vão nessa direção.

## 7. Código

Corrigido nesta revisão, com teste:

- Cenários "2016 inteiro para Dilma/Temer": salário mínimo e despesa agora seguem o corte. No
  cenário "2016 inteiro para Temer", o salário mínimo real de Dilma II passou de +4,06%/ano (errado)
  para −2,19%/ano.
- Cenários da pandemia, como descrito na seção 5.
- Corrupção passou a ser variação por ano, como os demais indicadores (antes era a variação no
  mandato inteiro, o que punia ou premiava mandatos pela duração).
- Desemprego de Dilma I usa uma série só (OIT, 2010 a 2014); antes juntava duas pesquisas e pulava a
  passagem de 2011 para 2012.
- `em()` continua usando o último valor anterior quando falta o mês, mas agora registra no relatório.
- Pilar sem nenhum indicador para um mandato fica fora da média desse mandato, com aviso; antes o
  total virava NaN e o mandato caía para último em silêncio.

Efeito no cenário base: a ordem não mudou; as notas mudaram até 0,09 (Lula III +0,47, Lula I +0,40,
Dilma I +0,23, Bolsonaro −0,02, Temer −0,53, Dilma II −1,39; Lula II segue +0,90).

## Prioridades

1. Apresentar o meio do ranking como grupo, com a frequência de cada posição nos sorteios de pesos.
2. Comparar com pares internacionais para separar o ciclo externo.
3. Tirar ou rebaixar o pilar corrupção (WGI) e trocar insumos (salário mínimo, gasto) por resultados.
4. Marcar Lula III como provisório.
5. Tratar choques externos de forma simétrica entre os mandatos.

# Notas do projeto Front-Intrusão

Registro contínuo de tudo o que é feito no projeto: ambiente, decisões, execuções e diferenças de
metodologia em relação a Vieira (2024). Serve de fonte para a escrita do TCC, principalmente do
Capítulo 3 (Método) e do Capítulo 4 (Resultados).

**Como ler:** a seção 1 descreve o ambiente; a seção 2 é a tabela de execuções dos experimentos;
a seção 3 lista as diferenças de metodologia; a seção 4 é o diário, em ordem cronológica.

---

## 1. Ambiente de execução

| Item | Versão |
|---|---|
| Sistema operacional | Windows 11 Pro (10.0.26200) |
| Processador | AMD Ryzen 5 5500 (6 núcleos) |
| Memória RAM | 16 GB |
| Placa de vídeo | AMD Radeon RX 6600 (8 GB) — não usada pelos algoritmos da Etapa 2 (scikit-learn roda na CPU) |
| Node.js | 26.14.0 (camada View) |
| Python | 3.14.7 |
| numpy | 2.5.5 |
| pandas | 3.1.1 |
| scikit-learn | 1.9.1 |
| scipy | 1.18.1 |
| FastAPI | 0.165.0 |
| Uvicorn | 0.54.0 |
| Git | 2.56.1 |

As bibliotecas foram instaladas em um ambiente virtual (`.venv`) a partir do `requirements.txt`,
que fixa apenas versões mínimas (`>=`). As versões acima são as efetivamente instaladas.

**Observação para o texto:** essas versões são mais recentes que as disponíveis em 2024, quando
Vieira realizou o estudo. Mudanças internas das bibliotecas (por exemplo, o pandas 3 alterou o
tratamento de colunas de texto e de cópias de tabelas) podem causar pequenas diferenças numéricas
nos resultados, mesmo com a mesma metodologia.

---

## 2. Execuções dos experimentos

| Data | Dia | Algoritmo | Treino usado | F1 Ataque obtido | F1 Vieira | Observação |
|------|-----|-----------|--------------|------------------|-----------|------------|
| 08/12/2026 | Terça | Isolation Forest | 302.269 (completo) | 0,00 (P=0,00 R=0,00) | 0,26 (P=0,16 R=0,79) | Normal: P=0,90 R=0,92 F1=0,91 (Vieira 0,96/0,55/0,70). Treino em 1,1 s. Ver diagnóstico no diário de 08/12. |
| 08/12/2026 | Sexta | Isolation Forest | 289.753 (completo) | 0,37 (P=0,85 R=0,23) | 0,50 (P=0,67 R=0,39) | Normal: P=0,34 R=0,91 F1=0,49 (Vieira 0,28/0,56/0,37). Treino em 1,9 s. |
| 08/12/2026 | Terça | LOF-Novelty | 302.269 (completo) | 0,25 (P=0,22 R=0,28) | 0,22 (P=0,17 R=0,31) | Normal: P=0,92 R=0,90 F1=0,91 (Vieira 0,92/0,83/0,87). Matriz: VP=3.804 FP=13.173 VN=116.371 FN=10.028 (Vieira: 4.270 / 21.463 / 108.081 / 9.562). Tempo: 171,6 s. **Resultado próximo ao de Vieira.** |
| 08/12/2026 | Sexta | LOF-Novelty | 289.753 (completo) | 0,88 (P=0,95 R=0,82) | 0,55 (P=0,85 R=0,41) | Normal: P=0,68 R=0,89 F1=0,77 (Vieira 0,38/0,83/0,52). Matriz: VP=236.377 FP=13.061 VN=111.119 FN=52.408 (Vieira: 118.979 / 21.046 / 103.134 / 169.806). Tempo: 249,6 s. **Bem acima de Vieira.** |

Saídas completas (matriz de confusão e métricas das duas classes): `resultados/terca_if.json` e
`resultados/sexta_if.json`.

---

## 3. Diferenças de metodologia em relação a Vieira (2024)

- **LOF-Stream:** implementação própria com janela deslizante (`backend/model/detectors.py`,
  classe `LOFStream`), equivalente à abordagem PySAD/PyOD de Vieira. O trabalho de Vieira não
  informa o tamanho da janela nem o limiar. Valores adotados aqui:
  - modelo inicial: 100 primeiras instâncias do treino (igual a Vieira);
  - janela de referência: 1000 instâncias;
  - passo de retreino: a cada 1000 instâncias de teste;
  - vizinhos (k): 20 (padrão do scikit-learn);
  - limiar: o padrão do LOF do scikit-learn.

  Funcionamento: as instâncias de teste chegam em blocos; cada bloco é classificado pelo modelo
  atual, entra na janela, e o LOF é retreinado com as últimas 1000 instâncias.

  **Pendente:** a Seção 1.5 do documento do TCC prevê o uso da biblioteca **PySAD** para o
  LOF-Stream, como em Vieira, com esta implementação própria como alternativa. A PySAD ainda não
  foi instalada. Se não for compatível com o Python 3.14, a implementação própria passa a ser a
  principal, e isso deve ser justificado no Capítulo 3.

  **A conferir no texto de Vieira:** se, após o modelo inicial de 100 instâncias, o restante do
  conjunto de **treino** também é processado em fluxo antes do teste. A implementação atual passa
  direto do modelo inicial para o conjunto de **teste**.
- **Limiar de decisão do Isolation Forest (em investigação):** com os parâmetros padrão do
  scikit-learn 1.9.1 (`contamination="auto"`, limiar fixo em escore 0,5), o IF marca como ataque
  cerca de 8–9% do tráfego normal de teste. Os resultados de Vieira implicam que o IF dela marcou
  cerca de 44–45% do tráfego normal (revocação da classe Normal de 0,55 na terça e 0,56 na sexta).
  O texto de Vieira não descreve como a decisão Normal/Ataque foi tomada nos algoritmos em lote
  (só cita limiar para o LOF-Stream) e não disponibiliza o código. Ver diagnóstico no diário de
  08/12/2026.
- **Versões das bibliotecas:** mais recentes que as de Vieira (ver seção 1).
- **Semente aleatória:** 42, usada na divisão treino/teste e nos algoritmos que têm aleatoriedade.
  Vieira não informa a semente usada.

---

## 4. Diário de atividades

### 26/11/2026 — Preparação do ambiente e do repositório
- Verificado o Python 3.14.7 já instalado. Instalado o Git 2.56.1 pelo gerenciador `winget`.
- Criado o ambiente virtual `.venv` e instaladas as dependências do `requirements.txt` (versões
  na seção 1). Testada a importação de numpy, pandas, scikit-learn e FastAPI: sem erros.
- Criado o repositório Git (branch `main`) e publicado no GitHub:
  https://github.com/JoaoPauloCostaNobre/front-intrusao
- Conferido que os dados do CICIDS2017 (`dados/*.csv`) e o arquivo de segredos `.env` não são
  versionados (`.gitignore`).
- Estado do código nesse momento (Etapa 2 da metodologia — integração do módulo de detecção):
  - `backend/model/preprocessing.py`: carga dos CSVs por dia, pré-processamento em 7 etapas
    (seção 3.2 de Vieira) e divisão treino/teste (70% dos Normais / 30% dos Normais + 100% dos
    Ataques);
  - `backend/model/detectors.py`: Isolation Forest, LOF (novelty), One-Class SVM e LOF-Stream,
    todos com parâmetros padrão; a saída é convertida para 0 = Normal e 1 = Ataque;
  - `backend/model/metrics.py`: matriz de confusão, precisão, revocação e F1 para as duas
    classes;
  - `replicacao/outliers_replication.py`: script que executa o experimento e salva
    `resultados/<dia>_<algoritmo>.json`.
- README reescrito com a documentação completa do projeto: objetivo, arquitetura MVC,
  metodologia, resultados de referência, instalação e execução.
- **Próximo passo:** baixar os CSVs do CICIDS2017 e executar o Isolation Forest no cenário de
  terça-feira, conferindo se o pré-processamento chega a 445.645 instâncias (13.832 ataques).

### 08/12/2026 — Alinhamento do repositório com os Capítulos 1 e 2 (revisão de 08/12/2026)
- O repositório foi conferido contra o documento dos Capítulos 1 e 2. Pontos já coerentes:
  pré-processamento, divisão treino/teste, os quatro algoritmos com parâmetros padrão e as
  métricas para as duas classes.
- Conferido que a divisão implementada em `separar_treino_teste` produz os mesmos tamanhos da
  Figura 5 (conta feita a partir do número de instâncias normais esperadas):
  terça 302.269 treino / 143.376 teste; sexta 289.753 treino / 412.965 teste.
- Numeração de etapas unificada com a Seção 1.5 do documento (antes o repositório usava outra
  numeração): Etapa 1 = levantamento bibliográfico e de aplicações; Etapa 2 = integração do
  módulo de detecção (replicação); Etapa 3 = Controller + View; Etapa 4 = LLM; Etapa 5 =
  comparação qualitativa. Arquivos ajustados: `README.md`, `requirements.txt`,
  `backend/controller/README.md`, `frontend/README.md`, `replicacao/outliers_replication.py`.
- README: incluídos o título completo do trabalho, o nome completo do orientador (Prof. Dr.
  Rodrigo Elias Francisco), o público-alvo, a tabela de tamanhos de treino/teste, a tabela das
  5 etapas, a seção "Como citar" e as referências completas (Vieira, Houssel et al., PySAD).
- **Para o documento do TCC:** a referência NOBRE (2026) está com "[INSERIR LINK DO
  REPOSITÓRIO]". Link: https://github.com/JoaoPauloCostaNobre/front-intrusao. Para a banca
  conseguir acessar, o repositório precisa estar público.
- Pendências identificadas para etapas futuras:
  - LOF-Stream com PySAD (ver seção 3);
  - Etapa 4: o documento prevê enviar ao LLM o **escore de anomalia**, além da classificação e
    das métricas; os detectores hoje devolvem apenas 0/1 e precisarão expor o escore.
- **Próximo passo:** (1) decidir sobre a instalação da PySAD; (2) baixar os CSVs do CICIDS2017 e
  executar a Etapa 2 com a base real.

### 08/12/2026 — Primeira execução da Etapa 2 com a base real (Isolation Forest)
- Baixado o arquivo `MachineLearningCSV.zip` (235 MB) do site oficial do CIC/UNB. Conferido o
  conteúdo antes de extrair: apenas os 8 arquivos CSV esperados. Extraídos para `dados/` somente
  os 4 usados no trabalho (terça e as três partes de sexta). Os CSVs não são versionados.
- **Pré-processamento validado — reproduz Vieira exatamente:**
  - terça: 445.909 linhas → **445.645 instâncias** (264 removidas por nulos/infinitos),
    **13.832 ataques**, 79 → **74 colunas**;
  - divisão terça: **302.269 treino / 143.376 teste** (13.832 ataques no teste);
  - divisão sexta: **289.753 treino / 412.965 teste** (288.785 ataques no teste).
  Todos os valores são idênticos aos de Vieira (2024) (Figura 5 do documento do TCC).
- **Isolation Forest (parâmetros padrão, semente 42)** — resultados na seção 2:
  - terça: F1 Ataque 0,00 (o IF marcou só 2 dos 13.832 ataques); Vieira: 0,26;
  - sexta: F1 Ataque 0,37; Vieira: 0,50.
- **Diagnóstico da diferença (scripts auxiliares, sem alterar o código do projeto):**
  1. *Divisão aleatória × sequencial:* repetir com os 70% de treino tomados na ordem do arquivo
     (em vez de sorteados) e com outra semente (0) não mudou o resultado da terça (F1 0,00).
     Hipótese descartada.
  2. *Escore × limiar:* o IF atribui um escore de anomalia a cada fluxo; o rótulo "ataque" é
     dado quando o escore passa de um limiar (0,5 no padrão do scikit-learn). Na terça, a AUC
     do escore é 0,687 (os ataques tendem a ter escore maior que os normais, mas com muita
     sobreposição). Ajustando o limiar para marcar 45% dos normais — a proporção que os
     resultados de Vieira implicam —, o IF obtém **revocação 0,79 e precisão 0,16 na classe
     Ataque, exatamente os valores de Vieira**. Conclusão para a terça: a ordenação dos escores
     é a mesma de Vieira; a diferença está no **limiar de decisão**.
  3. *Sexta com o mesmo raciocínio:* marcando 44% dos normais, o IF obtém revocação 0,65 e
     precisão 0,78 (AUC 0,652), enquanto os números de Vieira implicam revocação ≈ 0,40 e
     precisão ≈ 0,67. O limiar sozinho **não** explica a sexta.
  4. *Normalização ajustada separadamente no treino e no teste* (StandardScaler e MinMaxScaler):
     não reproduz Vieira em nenhum dos dias (resultados iguais ou piores). Hipótese descartada.
     Com a normalização feita corretamente, o IF dá o mesmo resultado que sem normalização, o
     que é esperado: o IF não depende da escala dos atributos.
- O diagnóstico do item 2 ficou salvo no projeto como `replicacao/diagnostico_limiar_if.py`
  (`python replicacao/diagnostico_limiar_if.py --dia terca`). Saída: terça, com o limiar de
  Vieira, **F1 Ataque = 0,26 (igual a Vieira)**; sexta, com o limiar de Vieira, F1 = 0,71
  (Vieira: 0,50).
- **Conclusão parcial:** o pré-processamento e a divisão reproduzem Vieira com exatidão. Para o
  IF, a terça é reproduzida exatamente se o limiar marcar 45% dos normais; a sexta ainda tem uma
  diferença não explicada. É preciso consultar no texto (ou código) de Vieira como a decisão
  Normal/Ataque foi tomada (limiar, parâmetro `contamination`, uso de `predict` ou de escore).
- **LOF-Novelty, terça (parâmetros padrão):** F1 Ataque 0,25 (P=0,22, R=0,28) contra 0,22
  (P=0,17, R=0,31) de Vieira; classe Normal: F1 0,91 contra 0,87. Resultado próximo ao publicado,
  com a mesma ordem de grandeza na matriz de confusão. Tempo: 171,6 s.

### 08/12/2026 — Leitura do TCC de Vieira (2024) e consolidação do diagnóstico do IF
- Lido o texto completo de Vieira (2024), disponível no Repositório Institucional da UFU
  (https://repositorio.ufu.br/handle/123456789/41849, arquivo "DeteccaoIntrusaoRedes.pdf", 65 f.).
  Orientadora: Elaine Ribeiro de Faria Paiva. Aprovado em 26/04/2024.
- O que o texto informa (com páginas da monografia):
  - Ferramentas: Python com "Pandas, NumPy, Matplotlib e Scikit-Learn" para o cenário em lote;
    PySAD e PyOD para o fluxo contínuo (p. 40–41). Versões das bibliotecas: **não informadas**.
  - Algoritmos em lote: Isolation Forest, LOF e One-Class SVM com **valores padrão** ("os
    parâmetros dos algoritmos não foram explorados, sendo que os valores padrão foram usados",
    p. 49). Como a decisão Normal/Ataque foi tomada nesses três: **não informado**.
  - LOF-Stream: "foi necessário configurar um parâmetro threshold, que é um limiar para separar
    normal de ataque" (p. 41). O valor do limiar e o tamanho da janela: **não informados**.
  - Divisão (Seção 3.4, p. 41): "Dos normais, 70% (aleatório) foi reservado para treino"; teste =
    "30% (aleatório) do vetor de normais, concatenado com 100% do vetor de ataques". Semente:
    **não informada**. Stream: "o modelo inicial foi treinado com os cem primeiros exemplos do
    vetor de treino" (p. 41). Se o restante do treino é processado em fluxo antes do teste:
    **não informado**.
  - Normalização: **não mencionada** (nenhum passo de normalização na Seção 3.2).
  - Código-fonte: **não disponibilizado** no texto.
  - Tabelas 9 e 10 (p. 44–45): base bruta terça 445.909 instâncias (13.835 ataques), sexta 703.245
    (288.923 ataques); após o pré-processamento, 445.645 (13.832) e 702.718 (288.785). Os valores
    obtidos neste trabalho são idênticos (as 264 linhas removidas na terça também coincidem).
  - Matrizes de confusão completas nos Apêndices A–D (p. 58–65). IF terça (Ataque positivo):
    VP=10.902, FN=2.930, FP=57.969, VN=71.575. IF sexta: VP=113.902, FN=174.883, FP=55.252,
    VN=68.928. Ou seja, o IF de Vieira marcou como ataque cerca de 45% do tráfego normal de teste
    **nos dois dias**, enquanto os demais algoritmos dela marcaram entre 10% e 24%.
- Mais uma hipótese testada e **descartada**: IF treinado com poucas instâncias (100, 256 ou 1.000,
  como o modelo inicial do stream). Com treino pequeno, o IF fica ainda mais conservador
  (marca menos normais como ataque), e não mais alarmista; não reproduz Vieira.
- **Conclusão sobre o IF:** pré-processamento, divisão e ordenação dos escores reproduzem Vieira
  (na terça, com o mesmo limiar, o F1 é idêntico: 0,26). O limiar que gerou ~45% de alarmes falsos
  no IF dela não é o padrão do scikit-learn atual e não está documentado no texto. Na sexta, mesmo
  com esse limiar, há diferença (F1 0,71 contra 0,50). Como o objetivo da Etapa 2 é validar a
  implementação, e não reproduzir números de uma configuração não documentada, a proposta é
  registrar essa divergência no Capítulo 4, mantendo os parâmetros padrão. **Decisão a confirmar
  com o orientador.**
- **Próximo passo:** executar LOF-Novelty na sexta, LOF-Stream e One-Class SVM; protótipo da tela
  de métricas (Etapa 3).

### 08/12/2026 — Protótipo da tela de métricas (início da Etapa 3, camada View)
- Instalado o Node.js 26.14.0 (LTS) pelo `winget`.
- Criado o projeto da camada View em `frontend/` com React 18.3.1 e Vite 5.4.10, com arquivos
  escritos à mão (sem gerador), para cada parte ser explicável. Estrutura descrita em
  `frontend/README.md`.
- A tela implementa o "painel de métricas e matriz de confusão" e a "comparação entre algoritmos"
  da Figura 4 do documento do TCC:
  - seletor de dia (terça/sexta);
  - três blocos que conferem o pré-processamento e a divisão com os números de Vieira;
  - gráfico de barras agrupadas (SVG próprio, sem biblioteca de gráficos) com o F1 da classe
    Ataque por algoritmo, "Este trabalho" x "Vieira (2024)"; algoritmos ainda não executados
    aparecem como "não executado";
  - ao clicar num algoritmo: as duas matrizes de confusão lado a lado e a tabela com precisão,
    revocação e F1 das duas classes e a diferença para Vieira;
  - área reservada para a explicação do LLM (Etapa 4);
  - modo claro e escuro, conforme o sistema operacional.
- Cores: azul para "Este trabalho" e laranja para "Vieira (2024)", tiradas de uma paleta
  validada para daltonismo (as duas primeiras cores de uma paleta categórica testada).
- Valores de Vieira usados na tela: Tabelas 12 e 13 e matrizes dos Apêndices A–D
  (`frontend/src/vieira.js`).
- **Limitação registrada:** no protótipo a View lê os arquivos `resultados/*.json` diretamente;
  na arquitetura final (MVC), esses dados virão da API REST do Controller.
- Verificação: compilação de produção sem erros (`npm run build`) e conferência visual da tela
  renderizada no navegador.

### 08/12/2026 — LOF-Novelty na sexta-feira
- Resultado (parâmetros padrão, semente 42): F1 Ataque **0,88** (P=0,95, R=0,82) contra **0,55**
  (P=0,85, R=0,41) de Vieira. Classe Normal: F1 0,77 contra 0,52. Tempo: 249,6 s.
- Observação (sem conclusão ainda): a fração de tráfego normal marcada como ataque é parecida
  (10,5% aqui, 17,0% em Vieira), mas aqui o LOF detecta 82% dos ataques, contra 41% em Vieira.
  O mesmo padrão apareceu no IF da sexta: com a mesma fração de alarmes falsos, a revocação aqui é
  maior (0,65 contra 0,39). Na terça, os resultados ficam próximos aos de Vieira (LOF-Novelty) ou
  idênticos com o mesmo limiar (IF). Ou seja, **a divergência se concentra na sexta-feira e vai
  na direção de detectar mais ataques**. As contagens da sexta (instâncias, ataques, treino e
  teste) são idênticas às de Vieira, então a causa não está no pré-processamento nem no tamanho da
  divisão. Fica como ponto a investigar e a discutir com o orientador.
- **Próximo passo:** executar LOF-Stream e One-Class SVM (o OCSVM pode levar horas com o treino
  completo).

### 08/12/2026 — Preparação da reunião de orientação (18h30)
- Preparado um roteiro com o estado do projeto, os resultados da Etapa 2, o protótipo da tela e
  as questões em aberto para o orientador:
  1. IF: manter parâmetros padrão e registrar a divergência, ou ajustar o limiar?
  2. Sexta-feira: registrar a divergência ou investigar mais?
  3. One-Class SVM: é permitido amostrar o treino?
  4. LOF-Stream: PySAD ou implementação própria; o restante do treino passa pelo fluxo antes do
     teste?
  5. Etapa 4: preferência de API de LLM?
  6. O repositório pode ficar público?
- As respostas devem ser registradas aqui depois da reunião.

### 14/12/2026 — Camada Controller: API REST (Etapa 3)
- Respostas da reunião de 08/12 ainda não registradas; esta etapa foi escolhida por não depender
  de nenhuma das questões em aberto.
- **Camada Model reorganizada** (sem mudar nenhum resultado):
  - `backend/model/experimento.py`: concentra a execução de um experimento completo
    (carregar → pré-processar → dividir → treinar → classificar → métricas → salvar JSON). É usado
    pelo script de replicação e pela API, para que os dois produzam o mesmo resultado. Os dados
    pré-processados de cada dia ficam guardados em memória após a primeira leitura.
  - `backend/model/referencia.py`: resultados publicados por Vieira (Tabelas 10–13 e Apêndices
    A–D). Antes esses valores estavam na tela (View); no MVC, dados pertencem ao Model.
  - Conferência: o Isolation Forest da terça, rodado pelo script já refatorado, gerou um JSON
    idêntico ao anterior (exceto o tempo de execução).
- **API REST com FastAPI** (`backend/controller/api.py`), rotas documentadas em
  `backend/controller/README.md`: saúde, configuração, resultados, referência de Vieira, execução
  de detecção e andamento de tarefa; a rota de explicação (Etapa 4) responde "não implementado".
- **Decisão de projeto — execução em segundo plano:** como alguns algoritmos levam minutos ou
  horas, `POST /api/deteccao` cria uma tarefa e responde na hora (HTTP 202); o algoritmo roda numa
  thread separada, uma execução por vez, e a tela consulta o andamento a cada 2 s. Sem isso, a
  tela ficaria travada e a conexão poderia expirar.
- **Validação de entrada:** dias e algoritmos inválidos são recusados pela própria API
  (ex.: `"quarta"` → erro 422); uma segunda execução simultânea é recusada (erro 409).
- Testes manuais realizados: todas as rotas de consulta, erro 404 para algoritmo não executado,
  erro 422 para dia inválido, erro 409 para execução simultânea e uma execução completa do
  Isolation Forest (terça) pela API, passando pelas etapas "carregando" → "treinando" →
  "concluída", com o mesmo resultado do script.
- **Ainda não implementado:** upload de CSV (Figura 4). Depende de uma decisão de método: com
  quais dados treinar o algoritmo quando o usuário envia um arquivo qualquer (questão para o
  orientador).

### 14/12/2026 — Nova interface (View) integrada à API
- A tela deixou de ler os arquivos JSON do disco e passou a obter todos os dados da API
  (`frontend/src/api.js`). O servidor do Vite repassa as chamadas `/api/...` para o Controller.
  Com isso, a limitação registrada no protótipo de 08/12 foi resolvida: o fluxo agora segue a
  Figura 4 (View → Controller → Model → Controller → View).
- Os resultados de Vieira usados na comparação saíram da View e passaram a vir do Model
  (`backend/model/referencia.py`), pela rota `GET /api/referencia/{dia}`.
- Interface redesenhada, pensada para o público não especialista:
  - barra lateral com navegação e indicador de conexão com a API;
  - indicadores de conferência do pré-processamento e da divisão ("igual a Vieira");
  - gráfico do F1 da classe Ataque (este trabalho x Vieira) e um guia "Como ler as métricas" em
    linguagem simples (precisão, revocação, F1);
  - um cartão por algoritmo, com descrição em uma frase, F1 comparado, estado e botão
    **Executar**. Durante a execução, o cartão mostra a etapa atual e o tempo decorrido; ao
    terminar, um aviso informa a conclusão e a tela se atualiza sozinha;
  - o One-Class SVM pede confirmação antes de executar, porque pode levar horas;
  - detalhes do algoritmo escolhido: matrizes de confusão lado a lado e tabela das métricas;
  - área reservada para a explicação do LLM (Etapa 4);
  - modo claro e escuro e layout adaptado a telas pequenas;
  - se a API estiver fora do ar, a tela mostra o comando para iniciá-la.
- API: incluída a rota `GET /api/tarefas`, para a tela retomar o acompanhamento de uma execução
  em andamento quando a página é recarregada.
- Verificação: compilação sem erros; telas conferidas em modo claro e escuro; uma execução do
  Isolation Forest (sexta) disparada pela API durante o teste gerou o mesmo resultado já salvo
  (só o tempo mudou: 1,9 s → 2,0 s).
- Um defeito encontrado e corrigido durante a conferência visual: um nome de classe CSS repetido
  (barra lateral e cabeçalho da matriz de confusão) deformava a matriz.

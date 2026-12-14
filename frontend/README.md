# View (Etapa 3) — React + Vite

Camada de interface do Front-Intrusão. Só exibe dados e repassa pedidos: todo processamento fica
no Model (Python), e toda troca de dados passa pela API REST (Controller).

## O que a tela tem

- **Barra lateral:** navegação entre as seções e indicador de conexão com a API.
- **Seletor de dia** (terça/sexta) e o tipo de ataque presente em cada dia.
- **Indicadores:** instâncias após o pré-processamento, tamanhos de treino e teste (com a
  conferência "igual a Vieira") e quantos algoritmos já foram executados.
- **Gráfico de F1 da classe Ataque** por algoritmo: "Este trabalho" (azul) x "Vieira (2024)" (laranja).
- **Como ler as métricas:** guia em linguagem simples para o público não especialista.
- **Cartões dos algoritmos:** o que cada um faz, F1 comparado, estado (executado / não executado /
  executando) e botão **Executar**. Durante a execução, o cartão mostra a etapa e o tempo decorrido.
- **Detalhes do algoritmo escolhido:** matrizes de confusão lado a lado e tabela com precisão,
  revocação e F1 das duas classes.
- **Explicação em linguagem natural:** área reservada para o LLM (Etapa 4).
- Modo claro e escuro (segue o sistema operacional) e layout adaptado a telas pequenas.

## Como executar

A API precisa estar rodando (ver o README principal). Depois, na pasta `frontend/`:

```powershell
npm install      # só na primeira vez
npm run dev      # abre em http://localhost:5173
```

O Vite repassa tudo o que a tela pede em `/api/...` para a API em `http://127.0.0.1:8000`
(configuração em `vite.config.js`). Se a API estiver fora do ar, a tela mostra o comando para
iniciá-la e um botão "Tentar de novo".

## Organização

```
frontend/
├── index.html                  # página base
├── vite.config.js              # Vite + repasse de /api para o Controller
└── src/
    ├── main.jsx                # ponto de entrada
    ├── App.jsx                 # tela principal: estado, chamadas à API, acompanhamento de tarefas
    ├── App.css                 # estilos (tokens de cor, modo claro/escuro, responsivo)
    ├── api.js                  # toda a comunicação com a API + formatação de números
    └── componentes/
        ├── BarraLateral.jsx    # navegação e estado da conexão
        ├── CartaoAlgoritmo.jsx # cartão com F1, estado e botão de executar
        ├── GraficoF1.jsx       # gráfico de barras em SVG (sem biblioteca)
        ├── MatrizConfusao.jsx  # matriz 2x2
        ├── TabelaMetricas.jsx  # precisão, revocação e F1 das duas classes
        ├── ComoLer.jsx         # guia das métricas para não especialistas
        ├── Avisos.jsx          # avisos de conclusão/erro
        └── Icone.jsx           # ícones em SVG
```

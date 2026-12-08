# View (Etapa 3) — React + Vite

Telas previstas: envio dos dados, painel de métricas e matriz de confusão, comparação entre
algoritmos e painel de explicações (LLM). Só interface: todo processamento fica no back-end.

## Estado atual: protótipo do painel de métricas

Uma tela que mostra os resultados já obtidos na Etapa 2 (replicação de Vieira, 2024):

- conferência do pré-processamento e da divisão treino/teste (contagens comparadas com Vieira);
- gráfico de barras do F1 da classe Ataque por algoritmo, "Este trabalho" x "Vieira (2024)";
- matriz de confusão e tabela de precisão, revocação e F1 (duas classes) do algoritmo escolhido;
- espaço reservado para a explicação do LLM (Etapa 4).

**Limitação do protótipo:** os dados são lidos direto dos arquivos `resultados/*.json` no momento
da compilação. Na versão final, a tela receberá esses dados da API REST (camada Controller).

## Como executar

Requer Node.js (LTS). Na pasta `frontend/`:

```powershell
npm install      # só na primeira vez
npm run dev      # abre em http://localhost:5173
```

## Organização

```
frontend/
├── index.html              # página base
├── vite.config.js          # configuração do Vite
└── src/
    ├── main.jsx            # ponto de entrada
    ├── App.jsx             # tela principal (painel de métricas)
    ├── App.css             # estilos (modo claro e escuro)
    ├── dados.js            # leitura dos resultados JSON
    ├── vieira.js           # resultados publicados por Vieira (2024), para comparação
    └── componentes/
        ├── GraficoF1.jsx       # gráfico de barras em SVG
        ├── MatrizConfusao.jsx  # matriz 2x2
        └── TabelaMetricas.jsx  # precisão, revocação e F1
```

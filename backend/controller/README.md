# Controller (Etapa 3) — API REST

API em FastAPI (`api.py`). Recebe as requisições da View, valida os dados e chama a camada Model.
Nenhum processamento de dados acontece aqui.

## Como executar

Na pasta do projeto, com o ambiente virtual ativo:

```powershell
uvicorn controller.api:app --app-dir backend --port 8000 --reload
```

Documentação interativa (gerada automaticamente pelo FastAPI): http://localhost:8000/docs

## Rotas

| Método | Rota | Função |
|---|---|---|
| `GET` | `/api/saude` | A tela verifica se a API está no ar |
| `GET` | `/api/configuracao` | Dias da base, algoritmos e tamanhos esperados |
| `GET` | `/api/resultados` | Todos os resultados já executados, por dia |
| `GET` | `/api/resultados/{dia}/{algoritmo}` | Um resultado (404 se ainda não executado) |
| `GET` | `/api/referencia/{dia}` | Resultados publicados por Vieira (2024) |
| `POST` | `/api/deteccao` | Pede a execução de um algoritmo; devolve o id da tarefa (202) |
| `GET` | `/api/tarefas` | Tarefas desta sessão (a tela retoma o acompanhamento após recarregar) |
| `GET` | `/api/tarefas/{id}` | Andamento da execução (na fila → executando → concluída/erro) |
| `POST` | `/api/explicacao` | Reservada para a Etapa 4 (LLM); hoje responde 501 |

## Por que a execução roda "em segundo plano"

Alguns algoritmos levam minutos (LOF-Novelty) ou horas (One-Class SVM com o treino completo).
Se a API só respondesse no fim, a tela ficaria travada e a conexão poderia expirar. Por isso:

1. `POST /api/deteccao` cria uma **tarefa** e responde imediatamente com o id dela;
2. o algoritmo roda numa *thread* separada (uma execução por vez);
3. a tela consulta `GET /api/tarefas/{id}` a cada 2 segundos até o estado ser `concluida` ou `erro`.

O resultado é salvo em `resultados/<dia>_<algoritmo>.json` (persistência da camada Model), pelo
mesmo código usado no script de replicação (`backend/model/experimento.py`).

## Ainda não implementado

- **Upload de CSV** (`POST /upload`, previsto na Figura 4): depende de uma decisão de método —
  com quais dados o algoritmo é treinado quando o usuário envia um arquivo qualquer.

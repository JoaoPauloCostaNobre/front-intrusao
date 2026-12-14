"""Camada Controller: API REST do Front-Intrusão (FastAPI).

Papel no MVC (Figura 4 do TCC): recebe as requisições da View (React), valida os dados e chama
a camada Model. Aqui NÃO há processamento de dados: tudo isso fica em backend/model.

Como executar (na pasta do projeto, com o ambiente virtual ativo):
    uvicorn controller.api:app --app-dir backend --port 8000 --reload
Documentação interativa gerada automaticamente: http://localhost:8000/docs
"""
from __future__ import annotations

import threading
import time
import traceback
import uuid
from typing import Literal

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field

from model import experimento
from model.detectors import NOMES
from model.referencia import TAMANHOS, VIEIRA

app = FastAPI(
    title="Front-Intrusão — API",
    version="0.1.0",
    description="Controller do Front-Intrusão: executa a detecção de outliers e devolve as métricas.",
)

Dia = Literal["terca", "sexta"]
Algoritmo = Literal["if", "lofn", "ocsvm", "lofs"]

DIAS = [
    {"id": "terca", "nome": "Terça-feira", "ataques": "Força bruta (FTP e SSH)"},
    {"id": "sexta", "nome": "Sexta-feira", "ataques": "Botnet, varredura de portas e DDoS"},
]

# Descrições em linguagem simples, pensadas para o público não especialista.
ALGORITMOS = [
    {"id": "if", "nome": "Isolation Forest", "tipo": "lote",
     "resumo": "Isola fluxos com árvores aleatórias: quanto mais fácil isolar, mais suspeito.",
     "duracao": "segundos"},
    {"id": "lofn", "nome": "LOF-Novelty", "tipo": "lote",
     "resumo": "Compara a densidade de cada fluxo com a dos vizinhos: fluxos isolados são suspeitos.",
     "duracao": "3 a 5 minutos"},
    {"id": "ocsvm", "nome": "One-Class SVM", "tipo": "lote",
     "resumo": "Aprende uma fronteira em volta do tráfego normal: o que fica fora é suspeito.",
     "duracao": "pode levar horas"},
    {"id": "lofs", "nome": "LOF-Stream", "tipo": "fluxo contínuo",
     "resumo": "LOF em fluxo contínuo: o modelo se atualiza à medida que os dados chegam.",
     "duracao": "ainda não medido"},
]


# ---------------------------------------------------------------------------------------------
# Tarefas em segundo plano
# Alguns algoritmos levam minutos (ou horas). Se a API esperasse o fim para responder, a tela
# ficaria travada. Por isso, POST /api/deteccao só CRIA uma tarefa e responde na hora; o
# trabalho roda numa thread separada e a tela consulta o andamento em GET /api/tarefas/{id}.
# ---------------------------------------------------------------------------------------------
tarefas: dict[str, dict] = {}
_trava = threading.Lock()  # garante uma execução por vez (CPU e memória são limitadas)


def _executar_tarefa(tid: str) -> None:
    t = tarefas[tid]

    def progresso(texto: str) -> None:
        t["etapa"] = texto

    try:
        with _trava:
            t["estado"] = "executando"
            t["inicio"] = time.time()
            t["resultado"] = experimento.executar(t["dia"], t["algoritmo"], max_treino=t["max_treino"],
                                                  progresso=progresso)
            t["estado"] = "concluida"
            t["etapa"] = "concluída"
    except Exception as erro:  # noqa: BLE001 — qualquer falha vira mensagem para a tela
        t["estado"] = "erro"
        t["erro"] = str(erro)
        traceback.print_exc()
    finally:
        t["fim"] = time.time()


class PedidoDeteccao(BaseModel):
    dia: Dia
    algoritmo: Algoritmo
    max_treino: int | None = Field(None, ge=1000, description="Amostra do treino (diferença de metodologia)")


# ---------------------------------------------------------------------------------------------
# Rotas
# ---------------------------------------------------------------------------------------------
@app.get("/api/saude")
def saude():
    """Usada pela tela para saber se a API está no ar."""
    return {"ok": True}


@app.get("/api/configuracao")
def configuracao():
    """Dias da base, algoritmos disponíveis e tamanhos esperados (Vieira, 2024)."""
    return {"dias": DIAS, "algoritmos": ALGORITMOS, "tamanhos": TAMANHOS}


@app.get("/api/resultados")
def resultados():
    """Todos os resultados já executados, agrupados por dia."""
    return experimento.listar_resultados()


@app.get("/api/resultados/{dia}/{algoritmo}")
def resultado(dia: Dia, algoritmo: Algoritmo):
    res = experimento.listar_resultados()[dia].get(algoritmo)
    if res is None:
        nome_dia = next(d["nome"] for d in DIAS if d["id"] == dia)
        raise HTTPException(404, f"{NOMES[algoritmo]} ainda não foi executado na {nome_dia}.")
    return res


@app.get("/api/referencia/{dia}")
def referencia(dia: Dia):
    """Resultados publicados por Vieira (2024) para o dia, usados na comparação."""
    return VIEIRA[dia]


@app.post("/api/deteccao", status_code=202)
def iniciar_deteccao(pedido: PedidoDeteccao):
    """Pede a execução de um algoritmo. Responde na hora com o id da tarefa (202 = aceito)."""
    if any(t["estado"] in ("na_fila", "executando") for t in tarefas.values()):
        raise HTTPException(409, "Já existe uma execução em andamento. Aguarde ela terminar.")
    tid = uuid.uuid4().hex[:8]
    tarefas[tid] = {"id": tid, "dia": pedido.dia, "algoritmo": pedido.algoritmo,
                    "max_treino": pedido.max_treino, "estado": "na_fila", "etapa": "na fila",
                    "criada": time.time(), "inicio": None, "fim": None, "resultado": None, "erro": None}
    threading.Thread(target=_executar_tarefa, args=(tid,), daemon=True).start()
    return {"tarefa_id": tid}


def _com_tempo(t: dict) -> dict:
    """Cópia da tarefa com o tempo decorrido calculado."""
    t = dict(t)
    agora = t["fim"] or time.time()
    t["decorrido_s"] = round(agora - t["inicio"], 1) if t["inicio"] else 0
    return t


@app.get("/api/tarefas")
def listar_tarefas():
    """Tarefas desta sessão da API, da mais recente para a mais antiga.
    A tela usa isto para retomar o acompanhamento se a página for recarregada."""
    return [_com_tempo(t) for t in sorted(tarefas.values(), key=lambda t: t["criada"], reverse=True)]


@app.get("/api/tarefas/{tid}")
def tarefa(tid: str):
    if tid not in tarefas:
        raise HTTPException(404, "Tarefa não encontrada.")
    return _com_tempo(tarefas[tid])


@app.post("/api/explicacao", status_code=501)
def explicacao():
    """Reservada para a Etapa 4 (serviço de LLM)."""
    raise HTTPException(501, "Explicação por LLM será implementada na Etapa 4.")

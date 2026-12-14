"""Execução de um experimento completo da Etapa 2, em um só lugar.

    pré-processamento -> divisão treino/teste -> treino do detector -> predição -> métricas -> JSON

É usado por dois "clientes" da camada Model:
  - o script de replicação (replicacao/outliers_replication.py);
  - a API REST (backend/controller/api.py), quando a tela pede para rodar um algoritmo.
Assim os dois produzem exatamente o mesmo resultado.
"""
from __future__ import annotations

import json
import time
from functools import lru_cache
from pathlib import Path
from typing import Callable

import numpy as np

from .detectors import NOMES, criar_detector
from .metrics import REFERENCIA_VIEIRA, avaliar
from .preprocessing import ROTULO, carregar_dia, preprocessar, separar_treino_teste

RAIZ = Path(__file__).resolve().parents[2]
PASTA_DADOS = RAIZ / "dados"
PASTA_RESULTADOS = RAIZ / "resultados"


@lru_cache(maxsize=2)
def dados_divididos(dia: str, seed: int = 42):
    """Carrega, pré-processa e divide os dados de um dia.

    O resultado fica guardado em memória (lru_cache): a segunda execução no mesmo dia
    não precisa ler os CSVs de novo (economiza ~10 s por execução).
    Retorna (X_treino, X_teste, y_teste, n_instancias, n_ataques).
    """
    df = preprocessar(carregar_dia(PASTA_DADOS, dia), verbose=False)
    X_tr, X_te, y_te = separar_treino_teste(df, seed=seed)
    return X_tr, X_te, y_te, len(df), int(df[ROTULO].sum())


def rodar(dia: str, alg: str, X_tr, X_te, y_te, seed: int = 42, max_treino: int | None = None,
          progresso: Callable[[str], None] = lambda _: None) -> dict:
    """Treina um detector, classifica o teste e calcula as métricas. Não salva nada."""
    Xt = X_tr
    if max_treino and len(Xt) > max_treino and alg != "lofs":
        # Amostra do treino (diferença de metodologia: registrar no TCC se for usada)
        idx = np.random.default_rng(seed).choice(len(Xt), max_treino, replace=False)
        Xt = Xt[idx]
    progresso("treinando e classificando")
    t0 = time.time()
    pred = criar_detector(alg, seed=seed).fit(Xt).predict(X_te)
    seg = time.time() - t0
    progresso("calculando métricas")
    return {
        "dia": dia, "algoritmo": NOMES[alg], "seed": seed, "max_treino": max_treino,
        "n_treino": int(len(Xt)), "n_teste": int(len(X_te)), "tempo_s": round(seg, 1),
        "metricas": avaliar(y_te, pred), "referencia_vieira": REFERENCIA_VIEIRA[dia][alg],
    }


def salvar(resultado: dict, alg: str, pasta: Path = PASTA_RESULTADOS) -> Path:
    """Persistência: grava o resultado em resultados/<dia>_<algoritmo>.json."""
    pasta = Path(pasta)
    pasta.mkdir(parents=True, exist_ok=True)
    caminho = pasta / f"{resultado['dia']}_{alg}.json"
    caminho.write_text(json.dumps(resultado, indent=2, ensure_ascii=False), encoding="utf-8")
    return caminho


def executar(dia: str, alg: str, seed: int = 42, max_treino: int | None = None,
             progresso: Callable[[str], None] = lambda _: None) -> dict:
    """Experimento completo: carrega (ou reaproveita) os dados, roda o detector e salva o JSON."""
    progresso("carregando e pré-processando os dados")
    X_tr, X_te, y_te, _, _ = dados_divididos(dia, seed)
    resultado = rodar(dia, alg, X_tr, X_te, y_te, seed=seed, max_treino=max_treino, progresso=progresso)
    salvar(resultado, alg)
    return resultado


def listar_resultados(pasta: Path = PASTA_RESULTADOS) -> dict:
    """Lê os resultados já salvos. Retorna {dia: {alg: resultado}}."""
    saida: dict = {"terca": {}, "sexta": {}}
    for arq in sorted(Path(pasta).glob("*_*.json")):
        dia, _, alg = arq.stem.partition("_")
        if dia in saida and alg in NOMES:
            saida[dia][alg] = json.loads(arq.read_text(encoding="utf-8"))
    return saida

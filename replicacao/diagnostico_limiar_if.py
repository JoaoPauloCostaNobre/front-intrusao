"""Diagnóstico do limiar de decisão do Isolation Forest (Etapa 2 do TCC Front-Intrusão).

Pergunta: a diferença entre o nosso IF e o de Vieira (2024) está na ORDENAÇÃO dos escores
de anomalia (o algoritmo "pensa" diferente) ou só no LIMIAR que separa Normal de Ataque?

Como funciona:
  1. treina o IF (parâmetros padrão) com o mesmo treino do script de replicação;
  2. calcula o escore de anomalia de cada fluxo de teste (maior = mais anômalo);
  3. mede a AUC: a chance de um ataque sorteado ter escore maior que um normal sorteado
     (0,5 = acaso; 1,0 = separação perfeita);
  4. em vez do limiar padrão, escolhe o limiar que marca como ataque a MESMA fração de
     tráfego normal que Vieira marcou (1 - revocação da classe Normal publicada por ela)
     e mostra a precisão e a revocação da classe Ataque nesse ponto.

Exemplo (na pasta do projeto, com o ambiente virtual ativo):
    python replicacao/diagnostico_limiar_if.py --dia terca
"""
from __future__ import annotations

import argparse
import sys
from pathlib import Path

import numpy as np
from sklearn.ensemble import IsolationForest
from sklearn.metrics import roc_auc_score

RAIZ = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(RAIZ / "backend"))

from model.metrics import REFERENCIA_VIEIRA  # noqa: E402
from model.preprocessing import carregar_dia, preprocessar, separar_treino_teste  # noqa: E402


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--dia", choices=["terca", "sexta"], required=True)
    ap.add_argument("--seed", type=int, default=42)
    a = ap.parse_args()

    df = preprocessar(carregar_dia(RAIZ / "dados", a.dia), verbose=False)
    X_tr, X_te, y_te = separar_treino_teste(df, seed=a.seed)

    modelo = IsolationForest(random_state=a.seed).fit(X_tr)
    # score_samples: quanto MENOR, mais anômalo. Invertemos o sinal para "maior = mais anômalo".
    escore = -modelo.score_samples(X_te)
    limiar_padrao = -modelo.offset_  # limiar usado pelo predict() do scikit-learn
    normais, ataques = escore[y_te == 0], escore[y_te == 1]

    print(f"Dia: {a.dia}")
    print(f"AUC do escore: {roc_auc_score(y_te, escore):.3f}")
    print(f"Escore mediano: normal={np.median(normais):.3f} | ataque={np.median(ataques):.3f} "
          f"| limiar padrão={limiar_padrao:.3f}")

    # Fração de normais marcados como ataque: pelo limiar padrão e pelo implícito em Vieira
    fpr_padrao = float((normais > limiar_padrao).mean())
    fpr_vieira = 1 - REFERENCIA_VIEIRA[a.dia]["if"]["normal"][1]
    for rotulo, fpr in (("limiar padrão", fpr_padrao), ("mesma fração de Vieira", fpr_vieira)):
        limiar = np.quantile(normais, 1 - fpr)
        vp, fp = int((ataques > limiar).sum()), int((normais > limiar).sum())
        rev = vp / len(ataques)
        prec = vp / (vp + fp) if vp + fp else 0.0
        f1 = 2 * prec * rev / (prec + rev) if prec + rev else 0.0
        print(f"[{rotulo}] {fpr:.0%} dos normais marcados -> Ataque: P={prec:.2f} R={rev:.2f} F1={f1:.2f}")
    print(f"Vieira (2024): F1 Ataque = {REFERENCIA_VIEIRA[a.dia]['if']['f1_ataque']:.2f}")


if __name__ == "__main__":
    main()

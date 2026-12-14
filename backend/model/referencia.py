"""Resultados publicados por Vieira (2024), usados como referência de validação (Etapa 2).

Fonte: VIEIRA, Y. M. (2024) — Tabelas 10 e 11 (tamanhos), Tabelas 12 e 13 (métricas) e
Apêndices A–D (matrizes de confusão, com a classe Ataque como positiva).

Cada métrica é uma lista [precisão, revocação, F1].
"""

VIEIRA = {
    "terca": {
        "if": {"normal": [0.96, 0.55, 0.70], "ataque": [0.16, 0.79, 0.26],
               "matriz": {"VP": 10902, "FN": 2930, "FP": 57969, "VN": 71575}},
        "lofn": {"normal": [0.92, 0.83, 0.87], "ataque": [0.17, 0.31, 0.22],
                 "matriz": {"VP": 4270, "FN": 9562, "FP": 21463, "VN": 108081}},
        "ocsvm": {"normal": [0.95, 0.90, 0.92], "ataque": [0.36, 0.52, 0.43],
                  "matriz": {"VP": 7160, "FN": 6672, "FP": 12639, "VN": 116905}},
        "lofs": {"normal": [0.91, 0.76, 0.83], "ataque": [0.12, 0.31, 0.17],
                 "matriz": {"VP": 4249, "FN": 9583, "FP": 31479, "VN": 98065}},
    },
    "sexta": {
        "if": {"normal": [0.28, 0.56, 0.37], "ataque": [0.67, 0.39, 0.50],
               "matriz": {"VP": 113902, "FN": 174883, "FP": 55252, "VN": 68928}},
        "lofn": {"normal": [0.38, 0.83, 0.52], "ataque": [0.85, 0.41, 0.55],
                 "matriz": {"VP": 118979, "FN": 169806, "FP": 21046, "VN": 103134}},
        "ocsvm": {"normal": [0.32, 0.90, 0.48], "ataque": [0.82, 0.20, 0.32],
                  "matriz": {"VP": 56932, "FN": 231853, "FP": 12594, "VN": 111586}},
        "lofs": {"normal": [0.32, 0.75, 0.45], "ataque": [0.75, 0.33, 0.45],
                 "matriz": {"VP": 93900, "FN": 194885, "FP": 30618, "VN": 93562}},
    },
}

# Tamanhos esperados após o pré-processamento e a divisão treino/teste (Tabelas 10 e 11).
TAMANHOS = {
    "terca": {"instancias": 445645, "ataques": 13832, "treino": 302269, "teste": 143376},
    "sexta": {"instancias": 702718, "ataques": 288785, "treino": 289753, "teste": 412965},
}

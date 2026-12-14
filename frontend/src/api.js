// Comunicação da View com o Controller (API REST). Toda troca de dados da tela passa por aqui.

async function pedir(caminho, opcoes) {
  const resposta = await fetch(`/api${caminho}`, opcoes)
  const corpo = await resposta.json().catch(() => ({}))
  if (!resposta.ok) {
    // A API devolve o motivo do erro no campo "detail"
    const motivo = typeof corpo.detail === 'string' ? corpo.detail : `Erro ${resposta.status} na API`
    throw new Error(motivo)
  }
  return corpo
}

export const api = {
  configuracao: () => pedir('/configuracao'),
  resultados: () => pedir('/resultados'),
  referencia: (dia) => pedir(`/referencia/${dia}`),
  tarefas: () => pedir('/tarefas'),
  tarefa: (id) => pedir(`/tarefas/${id}`),
  executar: (dia, algoritmo) =>
    pedir('/deteccao', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ dia, algoritmo }),
    }),
}

// Formatação no padrão brasileiro
export const num2 = (v) => (v == null ? '—' : v.toFixed(2).replace('.', ','))
export const milhar = (n) => (n == null ? '—' : n.toLocaleString('pt-BR'))
export function duracao(seg) {
  if (seg == null) return '—'
  if (seg < 60) return `${seg.toFixed(1).replace('.', ',')} s`
  const m = Math.floor(seg / 60)
  const s = Math.round(seg % 60)
  return `${m} min ${String(s).padStart(2, '0')} s`
}

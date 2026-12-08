// Matriz de confusão 2x2 (classe Ataque como positiva).
// A cor de cada célula fica mais forte quanto maior a fração da linha (classe real) que ela representa.
const fmt = (n) => n.toLocaleString('pt-BR')

export default function MatrizConfusao({ titulo, matriz }) {
  if (!matriz) {
    return (
      <div className="matriz vazia">
        <h4>{titulo}</h4>
        <p>Ainda não executado.</p>
      </div>
    )
  }
  const { VP, FN, FP, VN } = matriz
  const linhas = [
    { real: 'Ataque', celulas: [{ nome: 'VP', v: VP, certo: true }, { nome: 'FN', v: FN }] },
    { real: 'Normal', celulas: [{ nome: 'FP', v: FP }, { nome: 'VN', v: VN, certo: true }] },
  ]
  return (
    <div className="matriz">
      <h4>{titulo} <span className="leg">· cor mais forte = maior parte da linha</span></h4>
      <div className="matriz-grade" role="table" aria-label={`Matriz de confusão — ${titulo}`}>
        <div />
        <div className="cab" role="columnheader">Previsto: Ataque</div>
        <div className="cab" role="columnheader">Previsto: Normal</div>
        {linhas.map((l) => {
          const total = l.celulas[0].v + l.celulas[1].v
          return [
            <div key={l.real} className="cab lateral" role="rowheader">Real: {l.real}</div>,
            ...l.celulas.map((c) => {
              const fracao = total ? c.v / total : 0
              return (
                <div key={c.nome} role="cell" className={`celula ${c.certo ? 'certo' : 'erro'}`}
                     style={{ '--forca': `${Math.round(8 + fracao * 50)}%` }}
                     title={`${c.nome}: ${fmt(c.v)} (${(fracao * 100).toFixed(1).replace('.', ',')}% da linha)`}>
                  <span className="sigla">{c.nome}</span>
                  <strong>{fmt(c.v)}</strong>
                  <span className="frac">{(fracao * 100).toFixed(1).replace('.', ',')}%</span>
                </div>
              )
            }),
          ]
        })}
      </div>
    </div>
  )
}

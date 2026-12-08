// Tabela com precisão, revocação e F1 das duas classes, lado a lado com Vieira (2024).
const num = (v) => (v == null ? '—' : v.toFixed(2).replace('.', ','))

function diferenca(a, b) {
  if (a == null || b == null) return '—'
  const d = a - b
  const s = d > 0 ? '+' : d < 0 ? '−' : ''
  return `${s}${Math.abs(d).toFixed(2).replace('.', ',')}`
}

export default function TabelaMetricas({ nosso, vieira }) {
  const linhas = []
  for (const [classe, chave, idx] of [['Ataque', 'ataque', 0], ['Normal', 'normal', 1]]) {
    ;['Precisão', 'Revocação', 'F1'].forEach((metrica, i) => {
      const chaveNossa = ['precisao', 'revocacao', 'f1'][i]
      linhas.push({
        classe: i === 0 ? classe : '',
        metrica,
        nosso: nosso ? nosso[chave][chaveNossa] : null,
        vieira: vieira[chave][i],
        primeira: i === 0 && idx === 1,
      })
    })
  }
  return (
    <table className="tabela">
      <thead>
        <tr><th>Classe positiva</th><th>Métrica</th><th>Este trabalho</th><th>Vieira (2024)</th><th>Diferença</th></tr>
      </thead>
      <tbody>
        {linhas.map((l, i) => (
          <tr key={i} className={l.primeira ? 'separa' : ''}>
            <td>{l.classe}</td>
            <td>{l.metrica}</td>
            <td className="n">{num(l.nosso)}</td>
            <td className="n">{num(l.vieira)}</td>
            <td className="n suave">{diferenca(l.nosso, l.vieira)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

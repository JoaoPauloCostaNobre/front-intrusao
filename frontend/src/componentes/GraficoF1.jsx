// Gráfico de barras agrupadas: F1 da classe Ataque, por algoritmo, "Este trabalho" x "Vieira (2024)".
// Feito em SVG puro (sem biblioteca), para cada parte poder ser explicada na banca.
import { useState } from 'react'

const LARG = 640          // largura lógica do desenho (o SVG se ajusta à tela pelo viewBox)
const ALT = 260
const MARGEM = { topo: 16, dir: 8, baixo: 44, esq: 40 }
const BARRA = 30          // largura de cada barra
const ESPACO_PAR = 2      // espaço entre as duas barras de um mesmo algoritmo
const MARCAS_Y = [0, 0.25, 0.5, 0.75, 1]

/** Caminho de uma barra com os cantos de cima arredondados (raio 4) e base reta. */
function caminhoBarra(x, y, l, h) {
  const r = Math.min(4, h, l / 2)
  if (h <= 0) return ''
  return `M${x},${y + h} V${y + r} Q${x},${y} ${x + r},${y} H${x + l - r} Q${x + l},${y} ${x + l},${y + r} V${y + h} Z`
}

export default function GraficoF1({ linhas, selecionado, aoSelecionar }) {
  const [dica, setDica] = useState(null) // tooltip: { x, y, texto }
  const areaL = LARG - MARGEM.esq - MARGEM.dir
  const areaA = ALT - MARGEM.topo - MARGEM.baixo
  const grupo = areaL / linhas.length
  const yDe = (v) => MARGEM.topo + areaA * (1 - v)

  return (
    <div className="grafico">
      <div className="legenda" aria-hidden="true">
        <span><i className="amostra s1" /> Este trabalho</span>
        <span><i className="amostra s2" /> Vieira (2024)</span>
      </div>
      <svg viewBox={`0 0 ${LARG} ${ALT}`} role="img"
           aria-label="F1 da classe Ataque por algoritmo, comparando este trabalho com Vieira (2024)">
        {MARCAS_Y.map((v) => (
          <g key={v}>
            <line x1={MARGEM.esq} x2={LARG - MARGEM.dir} y1={yDe(v)} y2={yDe(v)} className="grade" />
            <text x={MARGEM.esq - 6} y={yDe(v)} className="eixo" textAnchor="end" dominantBaseline="middle">
              {v.toFixed(2).replace('.', ',')}
            </text>
          </g>
        ))}
        {linhas.map((l, i) => {
          const centro = MARGEM.esq + grupo * i + grupo / 2
          const x1 = centro - BARRA - ESPACO_PAR / 2
          const x2 = centro + ESPACO_PAR / 2
          const ativo = l.id === selecionado
          const barras = [
            { x: x1, v: l.nosso, classe: 's1', rotulo: 'Este trabalho' },
            { x: x2, v: l.vieira, classe: 's2', rotulo: 'Vieira (2024)' },
          ]
          return (
            <g key={l.id} className={`grupo ${ativo ? 'ativo' : ''}`}
               onClick={() => aoSelecionar(l.id)} style={{ cursor: 'pointer' }}>
              {/* área de clique maior que as barras */}
              <rect x={centro - grupo / 2 + 4} y={MARGEM.topo} width={grupo - 8} height={areaA + 30}
                    className={ativo ? 'fundo-ativo' : 'fundo'} rx="6" />
              {barras.map((b) =>
                b.v == null ? (
                  <g key={b.classe}>
                    <rect x={b.x} y={yDe(0.12)} width={BARRA} height={areaA * 0.12}
                          className="pendente" rx="4" />
                    <text x={b.x + BARRA / 2} y={yDe(0.12) - 6} className="eixo" textAnchor="middle">—</text>
                  </g>
                ) : (
                  <g key={b.classe}
                     onMouseEnter={() => setDica({
                       x: ((b.x + BARRA / 2) / LARG) * 100,
                       y: (yDe(b.v) / ALT) * 100,
                       texto: `${l.nome} · ${b.rotulo}: F1 = ${b.v.toFixed(2).replace('.', ',')}`,
                     })}
                     onMouseLeave={() => setDica(null)}>
                    {/* valor zero: um traço de 2px na base, para a barra não "sumir" */}
                    {b.v < 0.01
                      ? <rect x={b.x} y={yDe(0) - 2} width={BARRA} height={2} className={`barra ${b.classe}`} />
                      : <path d={caminhoBarra(b.x, yDe(b.v), BARRA, areaA * b.v)} className={`barra ${b.classe}`} />}
                    <text x={b.x + BARRA / 2} y={yDe(b.v) - 7} className="valor" textAnchor="middle">
                      {b.v.toFixed(2).replace('.', ',')}
                    </text>
                  </g>
                ),
              )}
              <text x={centro} y={ALT - MARGEM.baixo + 18} className={`rotulo-x ${ativo ? 'forte' : ''}`}
                    textAnchor="middle">{l.nome}</text>
              {l.nosso == null && (
                <text x={centro} y={ALT - MARGEM.baixo + 34} className="eixo" textAnchor="middle">
                  não executado
                </text>
              )}
            </g>
          )
        })}
        <line x1={MARGEM.esq} x2={LARG - MARGEM.dir} y1={yDe(0)} y2={yDe(0)} className="base" />
      </svg>
      {dica && (
        <div className="dica" style={{ left: `${dica.x}%`, top: `${dica.y}%` }}>{dica.texto}</div>
      )}
    </div>
  )
}

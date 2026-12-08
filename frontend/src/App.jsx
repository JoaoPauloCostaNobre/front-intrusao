// Tela principal do protótipo: painel de métricas e matriz de confusão (camada View).
// Esta tela só EXIBE resultados; todo o processamento acontece no Model (Python).
import { useMemo, useState } from 'react'
import { ALGORITMOS, DIAS, resultadosDoDia } from './dados.js'
import { ESPERADO, VIEIRA } from './vieira.js'
import GraficoF1 from './componentes/GraficoF1.jsx'
import MatrizConfusao from './componentes/MatrizConfusao.jsx'
import TabelaMetricas from './componentes/TabelaMetricas.jsx'

const fmt = (n) => (n == null ? '—' : n.toLocaleString('pt-BR'))

export default function App() {
  const [dia, setDia] = useState('terca')
  const [algoritmo, setAlgoritmo] = useState('if')

  const resultados = useMemo(() => resultadosDoDia(dia), [dia])
  const infoDia = DIAS.find((d) => d.id === dia)
  const esperado = ESPERADO[dia]
  const algNome = ALGORITMOS.find((a) => a.id === algoritmo).nome
  const atual = resultados[algoritmo]          // resultado deste trabalho (ou undefined)
  const ref = VIEIRA[dia][algoritmo]           // resultado publicado por Vieira

  const linhasGrafico = ALGORITMOS.map((a) => ({
    id: a.id,
    nome: a.nome,
    nosso: resultados[a.id] ? resultados[a.id].metricas.ataque.f1 : null,
    vieira: VIEIRA[dia][a.id].ataque[2],
  }))

  // Qualquer execução do dia serve para mostrar os tamanhos de treino e teste obtidos.
  const algumaExecucao = Object.values(resultados)[0]
  const treinoOk = algumaExecucao && algumaExecucao.n_treino === esperado.treino
  const testeOk = algumaExecucao && algumaExecucao.n_teste === esperado.teste

  return (
    <div className="app">
      <header className="topo">
        <div>
          <h1>Front-Intrusão</h1>
          <p className="sub">Detecção de intrusão com detecção de <em>outliers</em> · base CICIDS2017</p>
        </div>
        <span className="selo">Protótipo · painel de métricas</span>
      </header>

      <nav className="filtros" aria-label="Escolha do dia da base">
        {DIAS.map((d) => (
          <button key={d.id} className={d.id === dia ? 'on' : ''} onClick={() => setDia(d.id)}
                  aria-pressed={d.id === dia}>
            {d.nome}
          </button>
        ))}
        <span className="nota">Ataques do dia: {infoDia.ataque}</span>
      </nav>

      <section className="blocos" aria-label="Conferência do pré-processamento e da divisão">
        <div className="bloco">
          <span className="rot">Instâncias após pré-processamento</span>
          <strong>{fmt(esperado.instancias)}</strong>
          <span className="det">{fmt(esperado.ataques)} ataques · igual a Vieira</span>
        </div>
        <div className="bloco">
          <span className="rot">Treino (70% dos normais)</span>
          <strong>{fmt(algumaExecucao?.n_treino)}</strong>
          <span className="det">{algumaExecucao ? (treinoOk ? 'igual a Vieira' : `Vieira: ${fmt(esperado.treino)}`) : 'sem execução'}</span>
        </div>
        <div className="bloco">
          <span className="rot">Teste (30% normais + ataques)</span>
          <strong>{fmt(algumaExecucao?.n_teste)}</strong>
          <span className="det">{algumaExecucao ? (testeOk ? 'igual a Vieira' : `Vieira: ${fmt(esperado.teste)}`) : 'sem execução'}</span>
        </div>
      </section>

      <section className="cartao">
        <h2>F1 da classe Ataque por algoritmo</h2>
        <p className="ajuda">Clique em um algoritmo para ver a matriz de confusão e todas as métricas.</p>
        <GraficoF1 linhas={linhasGrafico} selecionado={algoritmo} aoSelecionar={setAlgoritmo} />
      </section>

      <section className="cartao">
        <h2>{algNome} · {infoDia.nome}</h2>
        {atual && <p className="ajuda">Treino em {String(atual.tempo_s).replace('.', ',')} s · semente {atual.seed}</p>}
        <div className="matrizes">
          <MatrizConfusao titulo="Este trabalho" matriz={atual?.metricas.matriz} />
          <MatrizConfusao titulo="Vieira (2024)" matriz={ref.matriz} />
        </div>
        <TabelaMetricas nosso={atual?.metricas} vieira={ref} />
      </section>

      <section className="cartao explicacao" aria-label="Explicação em linguagem natural">
        <h2>Explicação (LLM)</h2>
        <p className="ajuda">
          Nesta área, o serviço de LLM (Etapa 4) vai explicar em linguagem natural o que estas
          métricas significam e o que fazer diante dos alertas.
        </p>
      </section>

      <footer className="rodape">
        Dados: arquivos <code>resultados/*.json</code> gerados pelo script de replicação. Na versão
        final, a tela receberá estes dados da API REST (camada Controller). Referência: Vieira (2024),
        Tabelas 12 e 13 e Apêndices A–D.
      </footer>
    </div>
  )
}

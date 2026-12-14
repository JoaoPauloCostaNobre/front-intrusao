// Tela principal (camada View). Só exibe dados e repassa pedidos: todo processamento
// acontece no Model, e toda troca de dados passa pela API (Controller) — ver api.js.
import { useCallback, useEffect, useState } from 'react'
import { api, duracao, milhar } from './api.js'
import Avisos from './componentes/Avisos.jsx'
import BarraLateral from './componentes/BarraLateral.jsx'
import CartaoAlgoritmo from './componentes/CartaoAlgoritmo.jsx'
import ComoLer from './componentes/ComoLer.jsx'
import GraficoF1 from './componentes/GraficoF1.jsx'
import Icone from './componentes/Icone.jsx'
import MatrizConfusao from './componentes/MatrizConfusao.jsx'
import TabelaMetricas from './componentes/TabelaMetricas.jsx'

const EM_ANDAMENTO = ['na_fila', 'executando']

export default function App() {
  const [conexao, setConexao] = useState('carregando') // carregando | ok | offline
  const [config, setConfig] = useState(null)
  const [resultados, setResultados] = useState({ terca: {}, sexta: {} })
  const [referencia, setReferencia] = useState(null)
  const [dia, setDia] = useState('terca')
  const [selecionado, setSelecionado] = useState('if')
  const [tarefa, setTarefa] = useState(null)
  const [avisos, setAvisos] = useState([])

  const avisar = useCallback((texto, tipo = 'ok') => {
    const id = Math.random().toString(36).slice(2)
    setAvisos((a) => [...a, { id, texto, tipo }])
    setTimeout(() => setAvisos((a) => a.filter((x) => x.id !== id)), 7000)
  }, [])

  // Carrega tudo da API ao abrir a tela (e quando o usuário pede para tentar de novo)
  const carregar = useCallback(async () => {
    setConexao('carregando')
    try {
      const [cfg, res, refT, refS, tarefas] = await Promise.all([
        api.configuracao(), api.resultados(), api.referencia('terca'), api.referencia('sexta'), api.tarefas(),
      ])
      setConfig(cfg)
      setResultados(res)
      setReferencia({ terca: refT, sexta: refS })
      const emCurso = tarefas.find((t) => EM_ANDAMENTO.includes(t.estado))
      if (emCurso) setTarefa(emCurso) // retoma o acompanhamento após recarregar a página
      setConexao('ok')
    } catch {
      setConexao('offline')
    }
  }, [])

  useEffect(() => { carregar() }, [carregar])

  // Enquanto houver tarefa em andamento, consulta a API a cada 2 segundos
  useEffect(() => {
    if (!tarefa || !EM_ANDAMENTO.includes(tarefa.estado)) return
    const relogio = setTimeout(async () => {
      try {
        const t = await api.tarefa(tarefa.id)
        setTarefa(t)
        const nome = config?.algoritmos.find((a) => a.id === t.algoritmo)?.nome ?? t.algoritmo
        if (t.estado === 'concluida') {
          setResultados(await api.resultados())
          avisar(`${nome} concluído em ${duracao(t.decorrido_s)}.`)
        } else if (t.estado === 'erro') {
          avisar(`${nome}: ${t.erro}`, 'erro')
        }
      } catch {
        setConexao('offline')
      }
    }, 2000)
    return () => clearTimeout(relogio)
  }, [tarefa, config, avisar])

  async function executar(alg) {
    if (alg === 'ocsvm' && !window.confirm(
      'Com o treino completo, o One-Class SVM pode levar horas e deixar o computador lento.\n\nExecutar mesmo assim?')) return
    try {
      const { tarefa_id } = await api.executar(dia, alg)
      setSelecionado(alg)
      setTarefa({ id: tarefa_id, dia, algoritmo: alg, estado: 'na_fila', etapa: 'na fila', decorrido_s: 0 })
    } catch (e) {
      avisar(e.message, 'erro')
    }
  }

  if (conexao !== 'ok' && !config) {
    return (
      <div className="layout">
        <BarraLateral conexao={conexao} />
        <main className="conteudo">
          {conexao === 'carregando' ? (
            <div className="estado-vazio"><span className="giro grande" /><p>Conectando à API…</p></div>
          ) : (
            <div className="estado-vazio">
              <span className="vazio-icone"><Icone nome="alerta" tamanho={28} /></span>
              <h2>A API não está respondendo</h2>
              <p>Inicie o Controller num terminal, na pasta do projeto:</p>
              <code>uvicorn controller.api:app --app-dir backend --port 8000</code>
              <button className="botao" onClick={carregar}><Icone nome="repetir" tamanho={14} />Tentar de novo</button>
            </div>
          )}
        </main>
      </div>
    )
  }

  const infoDia = config.dias.find((d) => d.id === dia)
  const tam = config.tamanhos[dia]
  const resDia = resultados[dia] ?? {}
  const refDia = referencia[dia]
  const algSel = config.algoritmos.find((a) => a.id === selecionado)
  const atual = resDia[selecionado]
  const execucao = Object.values(resDia)[0] // qualquer execução serve para conferir treino/teste
  const executados = Object.keys(resDia).length
  const ocupado = tarefa && EM_ANDAMENTO.includes(tarefa.estado)

  const indicadores = [
    { rot: 'Instâncias após pré-processamento', val: milhar(tam.instancias),
      det: `${milhar(tam.ataques)} ataques (${((tam.ataques / tam.instancias) * 100).toFixed(1).replace('.', ',')}%)`, ok: true },
    { rot: 'Treino · 70% dos normais', val: milhar(execucao?.n_treino ?? tam.treino),
      det: execucao ? 'igual a Vieira (2024)' : 'esperado', ok: execucao?.n_treino === tam.treino },
    { rot: 'Teste · 30% normais + ataques', val: milhar(execucao?.n_teste ?? tam.teste),
      det: execucao ? 'igual a Vieira (2024)' : 'esperado', ok: execucao?.n_teste === tam.teste },
    { rot: 'Algoritmos executados', val: `${executados} de ${config.algoritmos.length}`,
      det: null, barra: executados / config.algoritmos.length },
  ]

  return (
    <div className="layout">
      <BarraLateral conexao={conexao} />

      <main className="conteudo">
        <header className="cabecalho" id="painel">
          <div>
            <h1>Painel de detecção</h1>
            <p>Detecção de <em>outliers</em> no tráfego da CICIDS2017, comparada com Vieira (2024).</p>
          </div>
          <div className="seletor-dia" role="radiogroup" aria-label="Dia da base">
            {config.dias.map((d) => (
              <button key={d.id} role="radio" aria-checked={d.id === dia}
                      className={d.id === dia ? 'on' : ''} onClick={() => setDia(d.id)}>
                {d.nome}
              </button>
            ))}
          </div>
        </header>

        <p className="faixa-dia">
          <Icone nome="alerta" tamanho={14} /> Ataques presentes neste dia: <strong>{infoDia.ataques}</strong>
        </p>

        {conexao === 'offline' && (
          <div className="faixa-erro">
            <Icone nome="alerta" tamanho={16} /> A conexão com a API caiu. Os dados abaixo podem estar desatualizados.
            <button className="botao leve" onClick={carregar}>Reconectar</button>
          </div>
        )}

        <section className="indicadores" aria-label="Conferência do pré-processamento e da divisão">
          {indicadores.map((i) => (
            <div className="indicador" key={i.rot}>
              <span className="ind-rot">{i.rot}</span>
              <strong>{i.val}</strong>
              {i.barra != null ? (
                <span className="ind-barra"><span style={{ width: `${i.barra * 100}%` }} /></span>
              ) : (
                <span className={`ind-det ${i.ok ? 'ok' : ''}`}>
                  {i.ok && <Icone nome="check" tamanho={13} />}{i.det}
                </span>
              )}
            </div>
          ))}
        </section>

        <div className="grade-dupla">
          <section className="cartao">
            <div className="cartao-topo">
              <h2>F1 da classe Ataque por algoritmo</h2>
              <span className="dica-topo">Clique numa barra para ver os detalhes</span>
            </div>
            <GraficoF1
              linhas={config.algoritmos.map((a) => ({
                id: a.id, nome: a.nome, nosso: resDia[a.id]?.metricas.ataque.f1 ?? null, vieira: refDia[a.id].ataque[2],
              }))}
              selecionado={selecionado}
              aoSelecionar={setSelecionado}
            />
          </section>
          <ComoLer />
        </div>

        <h2 className="titulo-secao" id="algoritmos">Algoritmos</h2>
        <section className="grade-alg">
          {config.algoritmos.map((a) => (
            <CartaoAlgoritmo
              key={a.id}
              alg={a}
              nosso={resDia[a.id]}
              vieira={refDia[a.id]}
              ativo={a.id === selecionado}
              tarefa={tarefa && tarefa.dia === dia && tarefa.algoritmo === a.id ? tarefa : null}
              bloqueado={ocupado}
              aoSelecionar={() => setSelecionado(a.id)}
              aoExecutar={() => executar(a.id)}
            />
          ))}
        </section>

        <section className="cartao" id="detalhes">
          <div className="cartao-topo">
            <h2>{algSel.nome} · {infoDia.nome}</h2>
            {atual && (
              <span className="dica-topo">
                Treino em {duracao(atual.tempo_s)} · {milhar(atual.n_treino)} instâncias · semente {atual.seed}
              </span>
            )}
          </div>
          <div className="matrizes">
            <MatrizConfusao titulo="Este trabalho" matriz={atual?.metricas.matriz} />
            <MatrizConfusao titulo="Vieira (2024)" matriz={refDia[selecionado].matriz} />
          </div>
          <TabelaMetricas nosso={atual?.metricas} vieira={refDia[selecionado]} />
        </section>

        <section className="cartao llm" id="explicacao">
          <span className="llm-icone"><Icone nome="mensagem" tamanho={22} /></span>
          <div>
            <h2>Explicação em linguagem natural <span className="selo">Etapa 4</span></h2>
            <p>
              Nesta área, um modelo de linguagem (LLM) vai explicar o que as métricas de {algSel.nome} significam
              e o que fazer diante dos alertas, para quem não é especialista em aprendizado de máquina.
            </p>
          </div>
        </section>

        <footer className="rodape">
          Dados fornecidos pela API (camada Controller). Referência: Vieira (2024), Tabelas 12 e 13 e Apêndices A–D.
        </footer>
      </main>

      <Avisos avisos={avisos} aoFechar={(id) => setAvisos((a) => a.filter((x) => x.id !== id))} />
    </div>
  )
}

// Cartão de um algoritmo: o que ele faz, F1 obtido x F1 de Vieira, estado e botão de executar.
import Icone from './Icone.jsx'
import { duracao, num2 } from '../api.js'

function Barra({ rotulo, valor, serie }) {
  return (
    <div className="mini">
      <span className="mini-rot">{rotulo}</span>
      <span className="mini-trilho">
        {valor != null && <span className={`mini-barra ${serie}`} style={{ width: `${Math.max(valor * 100, 1.5)}%` }} />}
      </span>
      <span className="mini-val">{num2(valor)}</span>
    </div>
  )
}

export default function CartaoAlgoritmo({ alg, nosso, vieira, ativo, tarefa, bloqueado, aoSelecionar, aoExecutar }) {
  const rodando = tarefa && ['na_fila', 'executando'].includes(tarefa.estado)
  let estado
  if (rodando) estado = <span className="chip rodando"><span className="giro" />Executando</span>
  else if (nosso) estado = <span className="chip ok"><Icone nome="check" tamanho={13} />Executado</span>
  else estado = <span className="chip neutro">Não executado</span>

  return (
    <article className={`alg ${ativo ? 'ativo' : ''}`} tabIndex={0} onClick={aoSelecionar}
             onKeyDown={(e) => e.key === 'Enter' && aoSelecionar()} aria-pressed={ativo}>
      <header>
        <div>
          <h3>{alg.nome}</h3>
          <span className="tipo">{alg.tipo}</span>
        </div>
        {estado}
      </header>
      <p className="resumo">{alg.resumo}</p>

      <div className="f1">
        <span className="f1-titulo">F1 da classe Ataque</span>
        <Barra rotulo="Este trabalho" valor={nosso?.metricas.ataque.f1} serie="s1" />
        <Barra rotulo="Vieira (2024)" valor={vieira?.ataque[2]} serie="s2" />
      </div>

      {rodando ? (
        <div className="progresso" role="status">
          <div className="trilho-indef"><span /></div>
          <span>{tarefa.etapa} · {duracao(tarefa.decorrido_s)}</span>
        </div>
      ) : (
        <footer>
          <span className="tempo">
            <Icone nome="relogio" tamanho={13} />
            {nosso ? `último: ${duracao(nosso.tempo_s)}` : `estimado: ${alg.duracao}`}
          </span>
          <button className="botao" disabled={bloqueado}
                  title={bloqueado ? 'Aguarde a execução em andamento' : undefined}
                  onClick={(e) => { e.stopPropagation(); aoExecutar() }}>
            <Icone nome={nosso ? 'repetir' : 'play'} tamanho={14} preenchido={!nosso} />
            {nosso ? 'Executar de novo' : 'Executar'}
          </button>
        </footer>
      )}
    </article>
  )
}
